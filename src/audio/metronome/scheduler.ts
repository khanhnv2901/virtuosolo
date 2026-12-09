/**
 * Bộ lập lịch metronome kiểu "lookahead": một timer ~25 ms nhìn trước ~100 ms và đặt lịch tiếng tick
 * theo đồng hồ audio. Timer chỉ dùng để *đánh thức* bộ lập lịch, không quyết định thời điểm phát tiếng.
 * Module thuần: đồng hồ, bộ hẹn giờ và hàm phát tiếng đều được truyền vào (dễ test bằng đồng hồ giả).
 */

export interface Meter {
  /** 'flat' = đều, không nhấn phách nào (4 tiếng mỗi nhịp) */
  id: '2/4' | '3/4' | '4/4' | '6/8' | 'flat'
  label: string
  beats: number
  /** Mức nhấn mỗi phách: 2 = mạnh, 1 = vừa, 0 = thường */
  accents: readonly (0 | 1 | 2)[]
  note: string
}

export const METERS: readonly Meter[] = [
  { id: '2/4', label: '2/4', beats: 2, accents: [2, 0], note: 'Hai phách, mỗi phách một nốt đen.' },
  { id: '3/4', label: '3/4', beats: 3, accents: [2, 0, 0], note: 'Ba phách, như nhịp valse.' },
  { id: '4/4', label: '4/4', beats: 4, accents: [2, 0, 1, 0], note: 'Bốn phách, phách 3 nhấn nhẹ.' },
  {
    id: '6/8',
    label: '6/8',
    beats: 6,
    accents: [2, 0, 0, 1, 0, 0],
    note: 'Sáu tiếng tick mỗi nhịp (mỗi tiếng là một nốt móc đơn), nhấn ở tiếng 1 và 4.',
  },
  { id: 'flat', label: 'Không nhấn', beats: 4, accents: [0, 0, 0, 0], note: 'Mọi tiếng tick như nhau, không nhấn phách mạnh.' },
]

/** Nhịp "Không nhấn": mọi tiếng tick như nhau — dùng khi chỉ cần giữ tốc độ đều. */
export const NO_ACCENT_ID = 'flat'

export const MIN_BPM = 30
export const MAX_BPM = 240

export function clampBpm(bpm: number): number {
  return Math.min(MAX_BPM, Math.max(MIN_BPM, Math.round(bpm)))
}

export interface BeatEvent {
  /** Thời điểm audio (giây) tiếng tick sẽ phát */
  time: number
  /** Phách trong ô nhịp, bắt đầu từ 0 */
  beat: number
  accent: 0 | 1 | 2
}

export interface SchedulerDeps {
  /** Đồng hồ audio (AudioContext.currentTime) */
  now: () => number
  /** Đặt lịch phát một tiếng tick */
  schedule: (event: BeatEvent) => void
  setTimer: (fn: () => void, ms: number) => unknown
  clearTimer: (handle: unknown) => void
}

export interface SchedulerOptions {
  /** Chu kỳ đánh thức (ms) */
  intervalMs: number
  /** Nhìn trước bao xa (giây) */
  lookaheadSec: number
  /** Trễ bắt đầu để tiếng đầu không bị cắt (giây) */
  startDelaySec: number
}

export const DEFAULT_SCHEDULER_OPTIONS: SchedulerOptions = {
  intervalMs: 25,
  lookaheadSec: 0.1,
  startDelaySec: 0.06,
}

export class MetronomeScheduler {
  private bpm = 60
  private meter: Meter = METERS[2] as Meter
  private nextTime = 0
  private beat = 0
  private timer: unknown = null
  private running = false
  /** Các tiếng đã đặt lịch, dùng để đồng bộ hình ảnh theo giờ audio. */
  private queue: BeatEvent[] = []
  private readonly opts: SchedulerOptions

  constructor(
    private readonly deps: SchedulerDeps,
    options: Partial<SchedulerOptions> = {},
  ) {
    this.opts = { ...DEFAULT_SCHEDULER_OPTIONS, ...options }
  }

  get isRunning(): boolean {
    return this.running
  }

  setBpm(bpm: number): void {
    this.bpm = clampBpm(bpm)
  }

  setMeter(meter: Meter): void {
    this.meter = meter
    if (this.beat >= meter.beats) this.beat = 0
  }

  start(): void {
    if (this.running) return
    this.running = true
    this.beat = 0
    this.queue = []
    this.nextTime = this.deps.now() + this.opts.startDelaySec
    this.tick()
  }

  stop(): void {
    this.running = false
    if (this.timer !== null) this.deps.clearTimer(this.timer)
    this.timer = null
    this.queue = []
  }

  /** Phách đang "vang" tại giờ audio `time` (để hiển thị), hoặc null. */
  currentBeat(time: number): BeatEvent | null {
    let current: BeatEvent | null = null
    for (const e of this.queue) {
      if (e.time <= time) current = e
      else break
    }
    // dọn các sự kiện cũ, giữ lại sự kiện hiện tại
    while (this.queue.length > 1 && (this.queue[1] as BeatEvent).time <= time) this.queue.shift()
    return current
  }

  /** Chạy một vòng lập lịch (public để test). */
  tick(): void {
    if (!this.running) return
    const horizon = this.deps.now() + this.opts.lookaheadSec
    while (this.nextTime < horizon) {
      const event: BeatEvent = {
        time: this.nextTime,
        beat: this.beat,
        accent: (this.meter.accents[this.beat] ?? 0) as 0 | 1 | 2,
      }
      this.queue.push(event)
      this.deps.schedule(event)
      this.nextTime += 60 / this.bpm
      this.beat = (this.beat + 1) % this.meter.beats
    }
    this.timer = this.deps.setTimer(() => this.tick(), this.opts.intervalMs)
  }
}

/** Tap tempo: trung bình các khoảng giữa các lần chạm gần nhất. */
export class TapTempo {
  private taps: number[] = []
  constructor(
    private readonly maxTaps = 6,
    private readonly resetAfterMs = 2000,
  ) {}

  /** Ghi một lần chạm (ms). Trả BPM ước lượng, hoặc null nếu chưa đủ hai lần chạm. */
  tap(timeMs: number): number | null {
    const last = this.taps[this.taps.length - 1]
    if (last !== undefined && timeMs - last > this.resetAfterMs) this.taps = []
    this.taps.push(timeMs)
    if (this.taps.length > this.maxTaps) this.taps.shift()
    if (this.taps.length < 2) return null
    const first = this.taps[0] as number
    const avg = (timeMs - first) / (this.taps.length - 1)
    return clampBpm(60000 / avg)
  }

  reset(): void {
    this.taps = []
  }
}
