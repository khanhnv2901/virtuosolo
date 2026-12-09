/**
 * Bộ chạy một lượt bài tập (không React). Con trỏ, metronome, máy đàn mẫu và chấm điểm CÙNG DÙNG một đồng hồ:
 * `AudioContext.currentTime` qua bộ lập lịch lookahead của metronome (SPEC §9.1). Không dùng callback thời gian của abcjs.
 */
import { MetronomeScheduler, METERS, type BeatEvent, type Meter } from '../metronome/scheduler'
import { scheduleTick, scheduleNote, type ToneHandle } from '../synth/synth'
import { unlockAudio } from '../engine'
import { timeline, type Exercise, type Timeline } from '../../music/exercise'
import { midiToHz } from '../../music/notes'
import { scoreNote, scoreRun, type NoteResult, type PitchFrame, type ScoreOptions } from '../pitch/scoring'

export type RunPhase = 'idle' | 'countin' | 'playing' | 'done'

export interface RunnerConfig {
  exercise: Exercise
  bpm: number
  /** 'listen' = máy đàn mẫu, không chấm; còn lại: chấm qua micro */
  mode: 'listen' | 'look' | 'self'
  /** Tiếng tick trong lúc chơi (đếm vào luôn có tiếng) */
  metronome: boolean
  score: ScoreOptions
  /** Bù trễ micro chỉnh tay (ms, có thể âm), cộng vào độ trễ tự tính — SPEC §10.5. Mặc định 0. */
  latencyOffsetMs?: number
}

export interface RunSnapshot {
  phase: RunPhase
  /** Phách đang đếm vào (1…), chỉ có khi phase = 'countin' */
  countBeat: number
  countTotal: number
  /** Giây kể từ phách đầu tiên sau đếm vào, theo thứ ta NGHE (đã bù độ trễ đầu ra); âm khi đang đếm vào */
  seconds: number
  /** Chỉ số nốt đang vang, hoặc -1 */
  noteIndex: number
  /** Tiến độ trong nốt, 0..1 */
  progress: number
}

const LOOKAHEAD_NOTE = 0.3
/** Chờ thêm sau nốt cuối trước khi kết thúc (để khung cuối được chấm) */
const TAIL_SECONDS = 0.35

export function meterFor(exercise: Pick<Exercise, 'meter'>): Meter {
  const id = `${exercise.meter[0]}/${exercise.meter[1]}`
  return METERS.find((m) => m.id === id) ?? (METERS[2] as Meter)
}

export class ExerciseRunner {
  private ctx: AudioContext | null = null
  private scheduler: MetronomeScheduler | null = null
  private timer: number | null = null
  private tl: Timeline
  private firstBeatTime = Number.NaN
  private t0 = Number.NaN
  private nextToSchedule = 0
  private tones: ToneHandle[] = []
  private frames: PitchFrame[] = []
  private phase: RunPhase = 'idle'
  private endedAt = Number.NaN
  private starting = false
  private readonly meter: Meter

  constructor(
    private readonly cfg: RunnerConfig,
    private readonly onFinish: () => void,
  ) {
    this.tl = timeline(cfg.exercise, cfg.bpm)
    this.meter = meterFor(cfg.exercise)
  }

  get currentPhase(): RunPhase {
    return this.phase
  }

  /** Độ trễ bù cho khung micro: đầu vào + đầu ra + phân tích (nửa cửa sổ + trễ bộ lọc trung vị ~2 khung). */
  frameLatency(): number {
    const ctx = this.ctx
    if (!ctx) return (this.cfg.latencyOffsetMs ?? 0) / 1000
    const base = ctx.baseLatency || 0
    const out = (ctx as AudioContext & { outputLatency?: number }).outputLatency || 0
    const analysis = 1024 / ctx.sampleRate + 2 / 60
    return base + out + analysis + (this.cfg.latencyOffsetMs ?? 0) / 1000
  }

  /** Gọi trong cử chỉ người dùng. */
  async start(): Promise<void> {
    // Idempotent: gọi lần hai (khi đang mở khoá audio hoặc đã chạy) không tạo thêm bộ lập lịch.
    if (this.phase !== 'idle' || this.starting) return
    this.starting = true
    const ctx = await unlockAudio()
    this.starting = false
    // `stop()` đến trong lúc chờ → huỷ lần khởi động đang treo.
    if ((this.phase as RunPhase) === 'done') return
    this.ctx = ctx
    const scheduler = new MetronomeScheduler({
      now: () => ctx.currentTime,
      schedule: (e: BeatEvent) => this.onBeat(ctx, e),
      setTimer: (fn, ms) => window.setTimeout(fn, ms),
      clearTimer: (h) => window.clearTimeout(h as number),
    })
    this.scheduler = scheduler
    scheduler.setMeter(this.meter)
    scheduler.setBpm(this.cfg.bpm)
    this.phase = 'countin'
    scheduler.start()
    this.t0 = this.firstBeatTime + this.meter.beats * this.tl.secondsPerBeat
    this.timer = window.setInterval(() => this.pump(), 25)
  }

  private onBeat(ctx: AudioContext, e: BeatEvent): void {
    if (Number.isNaN(this.firstBeatTime)) this.firstBeatTime = e.time
    const inCountIn = Number.isNaN(this.t0) || e.time < this.t0 - 1e-6
    if (inCountIn || this.cfg.metronome) scheduleTick(ctx, e.time, e.accent)
  }

  /** Mỗi 25 ms: lên lịch nốt (chế độ Nghe), cập nhật pha, kết thúc khi xong. */
  private pump(): void {
    const ctx = this.ctx
    if (!ctx || this.phase === 'idle' || this.phase === 'done') return
    const now = ctx.currentTime
    if (this.cfg.mode === 'listen') {
      while (this.nextToSchedule < this.tl.notes.length) {
        const n = this.tl.notes[this.nextToSchedule]
        if (!n || this.t0 + n.start > now + LOOKAHEAD_NOTE) break
        if (n.midi !== null) this.tones.push(scheduleNote(ctx, midiToHz(n.midi, this.cfg.score.a4), this.t0 + n.start, n.end - n.start))
        this.nextToSchedule++
      }
    }
    if (this.phase === 'countin' && now >= this.t0) this.phase = 'playing'
    // Khung micro của nốt cuối đến muộn hơn đúng độ trễ (tự tính + bù tay) nên đuôi cũng dài thêm tương ứng.
    if (now >= this.t0 + this.tl.total + this.tailSeconds()) this.finish()
  }

  /** Thời gian chờ thêm sau nốt cuối để nhận đủ khung micro. */
  tailSeconds(): number {
    return TAIL_SECONDS + Math.max(0, this.frameLatency())
  }

  private finish(): void {
    if (this.phase === 'done') return
    this.phase = 'done'
    this.endedAt = this.ctx?.currentTime ?? 0
    this.teardown()
    this.onFinish()
  }

  /** Dừng giữa chừng (không gọi onFinish). */
  stop(): void {
    this.phase = 'done'
    this.teardown()
  }

  private teardown(): void {
    if (this.timer !== null) window.clearInterval(this.timer)
    this.timer = null
    this.scheduler?.stop()
    for (const t of this.tones) t.stop()
    this.tones = []
  }

  /** Nhận một khung từ micro: `time` là currentTime lúc đọc. */
  addFrame(time: number, hz: number | null): void {
    if (this.phase === 'idle' || this.phase === 'done') return
    this.frames.push({ t: time - this.frameLatency(), hz })
  }

  snapshot(): RunSnapshot {
    const ctx = this.ctx
    const total = this.meter.beats
    if (!ctx || this.phase === 'idle' || Number.isNaN(this.t0)) {
      return { phase: this.phase, countBeat: 0, countTotal: total, seconds: -Infinity, noteIndex: -1, progress: 0 }
    }
    const out = (ctx as AudioContext & { outputLatency?: number }).outputLatency || 0
    const heard = (this.phase === 'done' ? this.endedAt : ctx.currentTime) - out
    const seconds = heard - this.t0
    if (seconds < 0) {
      const beat = Math.min(total, Math.max(1, Math.floor((heard - this.firstBeatTime) / this.tl.secondsPerBeat) + 1))
      return { phase: this.phase, countBeat: beat, countTotal: total, seconds, noteIndex: -1, progress: 0 }
    }
    const n = this.tl.notes.find((x) => seconds >= x.start && seconds < x.end)
    return {
      phase: this.phase,
      countBeat: 0,
      countTotal: total,
      seconds,
      noteIndex: n ? n.index : -1,
      progress: n ? (seconds - n.start) / (n.end - n.start) : 0,
    }
  }

  /** Khoá khuynh hướng "midi:dây:ngón" của nốt thứ `index` (nếu bài tập có ghi dây/ngón). */
  private tagOf(index: number): string | undefined {
    const n = this.cfg.exercise.notes[index]
    if (!n || n.midi === null || n.string === undefined || n.finger === undefined) return undefined
    return `${n.midi}:${n.string}:${n.finger}`
  }

  /** Các nốt đã kết thúc (đủ thời gian để chấm), chấm ngay — dùng cho chế độ "Nhìn". */
  finishedResults(): NoteResult[] {
    const ctx = this.ctx
    if (!ctx || Number.isNaN(this.t0)) return []
    const now = (this.phase === 'done' ? this.endedAt : ctx.currentTime) - ((ctx as AudioContext & { outputLatency?: number }).outputLatency || 0)
    const out: NoteResult[] = []
    for (const n of this.tl.notes) {
      if (n.midi === null) continue
      if (now - this.t0 < n.end + 0.12 + Math.max(0, this.frameLatency())) break
      out.push(scoreNote({ index: n.index, midi: n.midi, start: this.t0 + n.start, end: this.t0 + n.end, tag: this.tagOf(n.index) }, this.frames, this.cfg.score))
    }
    return out
  }

  /** Chấm toàn bộ lượt. */
  results(): NoteResult[] {
    if (Number.isNaN(this.t0)) return []
    const windows = this.tl.notes.map((n) => ({ index: n.index, midi: n.midi, start: this.t0 + n.start, end: this.t0 + n.end, tag: this.tagOf(n.index) }))
    return scoreRun(windows, this.frames, this.cfg.score)
  }
}
