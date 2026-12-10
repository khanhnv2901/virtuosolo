import { PitchDetector } from 'pitchy'
import { DEFAULT_A4, hzToPitch, midiToHz, type PitchInfo } from '../../music/notes'

export interface TrackerOptions {
  a4: number
  /** RMS dưới ngưỡng này = im lặng */
  rmsGate: number
  clarityThreshold: number
  minHz: number
  maxHz: number
  /** Số khung dùng cho trung vị */
  medianSize: number
  /** Số khung liên tiếp cần để chấp nhận bước nhảy ~1 quãng tám */
  octaveConfirmFrames: number
  /** Chỉ đổi nốt hiển thị khi lệch > nốt hiện tại bấy nhiêu cent (50 = không hysteresis) */
  hysteresisCents: number
  /** Số khung không có tín hiệu trước khi coi là dừng hẳn */
  holdFrames: number
}

export const DEFAULT_TRACKER_OPTIONS: TrackerOptions = {
  a4: DEFAULT_A4,
  rmsGate: 0.01,
  clarityThreshold: 0.9,
  minHz: 140,
  maxHz: 3600,
  medianSize: 5,
  octaveConfirmFrames: 3,
  hysteresisCents: 62,
  holdFrames: 6,
}

/** Số khung thô giữ lại để so với khung nhảy quãng tám. */
const OCTAVE_HISTORY = 5

export interface PitchReading extends PitchInfo {
  /** Tần số đã làm mượt (Hz) */
  hz: number
  clarity: number
  rms: number
}

export function rms(buf: ArrayLike<number>): number {
  let sum = 0
  for (let i = 0; i < buf.length; i++) {
    const v = buf[i] as number
    sum += v * v
  }
  return Math.sqrt(sum / buf.length)
}

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b)
  const mid = sorted.length >> 1
  return sorted.length % 2 ? (sorted[mid] as number) : ((sorted[mid - 1] as number) + (sorted[mid] as number)) / 2
}

/** Lệch ~1 quãng tám (1200 cent ± 100) so với tần số tham chiếu? */
function isOctaveAway(hz: number, ref: number): boolean {
  const c = Math.abs(1200 * Math.log2(hz / ref))
  return c > 1100 && c < 1300
}

/**
 * Bộ theo dõi cao độ thuần: nhận từng khung mẫu miền thời gian, trả nốt đã làm mượt (hoặc null).
 * Cổng RMS → pitchy (MPM) → lọc clarity/dải tần → chống nhảy quãng tám → trung vị → hysteresis nốt.
 */
export class PitchTracker {
  readonly options: TrackerOptions
  private detector: PitchDetector<Float32Array> | null = null
  private detectorLength = 0
  private history: number[] = []
  /** Lịch sử thô để kiểm tra nhảy quãng tám, độc lập với medianSize (medianSize 1 vẫn có chống nhảy quãng tám). */
  private octaveHistory: number[] = []
  private octaveCandidates = 0
  private silentFrames = 0
  private displayedMidi: number | null = null
  private last: PitchReading | null = null

  constructor(options: Partial<TrackerOptions> = {}) {
    this.options = { ...DEFAULT_TRACKER_OPTIONS, ...options }
  }

  setA4(a4: number): void {
    this.options.a4 = a4
    this.displayedMidi = null
  }

  reset(): void {
    this.history = []
    this.octaveHistory = []
    this.octaveCandidates = 0
    this.silentFrames = 0
    this.displayedMidi = null
    this.last = null
  }

  process(frame: Float32Array, sampleRate: number): PitchReading | null {
    const o = this.options
    if (!this.detector || this.detectorLength !== frame.length) {
      this.detector = PitchDetector.forFloat32Array(frame.length)
      this.detectorLength = frame.length
    }
    const level = rms(frame)
    let hz = 0
    let clarity = 0
    if (level >= o.rmsGate) {
      const result = this.detector.findPitch(frame, sampleRate)
      hz = result[0]
      clarity = result[1]
    }
    const valid = level >= o.rmsGate && clarity >= o.clarityThreshold && hz >= o.minHz && hz <= o.maxHz
    if (!valid) {
      this.silentFrames++
      if (this.silentFrames > o.holdFrames) {
        this.reset()
        return null
      }
      return this.last ? { ...this.last, rms: level } : null
    }
    this.silentFrames = 0

    if (this.octaveHistory.length >= 3) {
      const ref = median(this.octaveHistory)
      if (isOctaveAway(hz, ref)) {
        this.octaveCandidates++
        if (this.octaveCandidates < o.octaveConfirmFrames) {
          return this.last ? { ...this.last, rms: level } : null
        }
        // đủ khung liên tiếp: chấp nhận bước nhảy thật
        this.history = []
        this.octaveHistory = []
        this.octaveCandidates = 0
      } else {
        this.octaveCandidates = 0
      }
    }
    this.history.push(hz)
    if (this.history.length > o.medianSize) this.history.shift()
    this.octaveHistory.push(hz)
    if (this.octaveHistory.length > Math.max(o.medianSize, OCTAVE_HISTORY)) this.octaveHistory.shift()
    const smoothed = median(this.history)

    const nearest = hzToPitch(smoothed, o.a4)
    if (this.displayedMidi === null) {
      this.displayedMidi = nearest.midi
    } else if (nearest.midi !== this.displayedMidi) {
      const currentHz = midiToHz(this.displayedMidi, o.a4)
      const centsFromCurrent = Math.abs(1200 * Math.log2(smoothed / currentHz))
      if (centsFromCurrent > o.hysteresisCents) this.displayedMidi = nearest.midi
    }
    const shown = hzToPitch(midiToHz(this.displayedMidi, o.a4), o.a4)
    const cents = 1200 * Math.log2(smoothed / shown.targetHz)
    this.last = { ...shown, hz: smoothed, cents, clarity, rms: level }
    return this.last
  }
}
