import { unlockAudio } from '../engine'
import { scheduleTick } from '../synth/synth'
import { MetronomeScheduler, type BeatEvent, type Meter } from './scheduler'

/** Gắn bộ lập lịch vào AudioContext dùng chung. */
export class MetronomePlayer {
  private scheduler: MetronomeScheduler | null = null
  private ctx: AudioContext | null = null
  private bpm = 60
  private meter: Meter | null = null

  get isRunning(): boolean {
    return this.scheduler?.isRunning ?? false
  }

  /** Gọi trong cử chỉ người dùng. */
  async start(bpm: number, meter: Meter): Promise<void> {
    const ctx = await unlockAudio()
    this.ctx = ctx
    this.scheduler?.stop()
    const scheduler = new MetronomeScheduler({
      now: () => ctx.currentTime,
      schedule: (e: BeatEvent) => scheduleTick(ctx, e.time, e.accent),
      setTimer: (fn, ms) => window.setTimeout(fn, ms),
      clearTimer: (h) => window.clearTimeout(h as number),
    })
    this.scheduler = scheduler
    this.bpm = bpm
    this.meter = meter
    scheduler.setBpm(bpm)
    scheduler.setMeter(meter)
    scheduler.start()
  }

  stop(): void {
    this.scheduler?.stop()
  }

  setBpm(bpm: number): void {
    this.bpm = bpm
    this.scheduler?.setBpm(bpm)
  }

  setMeter(meter: Meter): void {
    this.meter = meter
    this.scheduler?.setMeter(meter)
  }

  /** Phách đang vang theo giờ audio (có bù độ trễ đầu ra) để vẽ chỉ báo. */
  currentBeat(): BeatEvent | null {
    const ctx = this.ctx
    if (!ctx || !this.scheduler) return null
    const latency = (ctx.outputLatency || ctx.baseLatency || 0) as number
    return this.scheduler.currentBeat(ctx.currentTime - latency)
  }

  get settings(): { bpm: number; meter: Meter | null } {
    return { bpm: this.bpm, meter: this.meter }
  }
}
