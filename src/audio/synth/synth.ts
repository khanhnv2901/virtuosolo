/**
 * Âm tổng hợp: tick metronome, âm mẫu dây, drone. Chỉ dùng oscillator + lowpass + envelope mềm
 * (không click khi bật/tắt) — không dùng file mẫu âm thanh.
 */
import { getMaster } from '../engine'

const TICK_FREQ = [1000, 1500, 2000] as const // thường, vừa, mạnh
const TICK_GAIN = [0.35, 0.5, 0.7] as const

/** Một tiếng tick: sin ngắn với attack 2 ms rồi tắt dần — không click. */
export function scheduleTick(ctx: AudioContext, time: number, accent: 0 | 1 | 2): void {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'sine'
  osc.frequency.value = TICK_FREQ[accent]
  const peak = TICK_GAIN[accent]
  gain.gain.setValueAtTime(0, time)
  gain.gain.linearRampToValueAtTime(peak, time + 0.002)
  gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.06)
  osc.connect(gain).connect(getMaster(ctx))
  osc.start(time)
  osc.stop(time + 0.08)
}

/**
 * Dừng một AudioParam êm: giữ nguyên giá trị đang chạy rồi giảm về 0.
 * Dùng cancelAndHoldAtTime nếu có (giữ đúng giá trị giữa đường dốc); nếu không thì
 * đọc giá trị hiện tại (an toàn trên trình duyệt trả giá trị trực tiếp).
 */
function fadeOutParam(param: AudioParam, from: number, seconds: number): void {
  const p = param as AudioParam & { cancelAndHoldAtTime?: (t: number) => AudioParam }
  if (typeof p.cancelAndHoldAtTime === 'function') {
    p.cancelAndHoldAtTime(from)
  } else {
    param.cancelScheduledValues(from)
    param.setValueAtTime(param.value, from)
  }
  param.linearRampToValueAtTime(0, from + seconds)
}

/** Dựng một "giọng nhạc cụ dây: sawtooth + triangle qua lowpass. */
function buildVoice(ctx: AudioContext, hz: number, destination: AudioNode) {
  const lowpass = ctx.createBiquadFilter()
  lowpass.type = 'lowpass'
  lowpass.frequency.value = Math.min(4200, hz * 6)
  lowpass.Q.value = 0.5
  const env = ctx.createGain()
  env.gain.value = 0
  lowpass.connect(env).connect(destination)

  const saw = ctx.createOscillator()
  saw.type = 'sawtooth'
  saw.frequency.value = hz
  const sawGain = ctx.createGain()
  sawGain.gain.value = 0.28
  const tri = ctx.createOscillator()
  tri.type = 'triangle'
  tri.frequency.value = hz
  const triGain = ctx.createGain()
  triGain.gain.value = 0.5
  saw.connect(sawGain).connect(lowpass)
  tri.connect(triGain).connect(lowpass)
  const oscillators = [saw, tri]
  return {
    env,
    oscillators,
    setFrequency(newHz: number, at: number, glide = 0.03) {
      for (const o of [saw, tri]) o.frequency.setTargetAtTime(newHz, at, glide)
      lowpass.frequency.setTargetAtTime(Math.min(4200, newHz * 6), at, glide)
    },
    start(at: number) {
      for (const o of oscillators) o.start(at)
    },
    stop(at: number) {
      for (const o of oscillators) o.stop(at)
    },
  }
}

export interface ToneHandle {
  stop(): void
}

/** Âm mẫu một dây: vào nhẹ 40 ms, giữ `durationSec`, tắt 250 ms. */
export function playReferenceTone(ctx: AudioContext, hz: number, durationSec = 2.5): ToneHandle {
  const now = ctx.currentTime
  const voice = buildVoice(ctx, hz, getMaster(ctx))
  const peak = 0.5
  voice.env.gain.setValueAtTime(0, now)
  voice.env.gain.linearRampToValueAtTime(peak, now + 0.04)
  voice.env.gain.setValueAtTime(peak, now + durationSec)
  voice.env.gain.linearRampToValueAtTime(0, now + durationSec + 0.25)
  voice.start(now)
  voice.stop(now + durationSec + 0.3)
  let stopped = false
  return {
    stop() {
      if (stopped) return
      stopped = true
      const t = ctx.currentTime
      fadeOutParam(voice.env.gain, t, 0.12)
      voice.stop(t + 0.15)
    },
  }
}

/**
 * Một nốt của máy đàn mẫu (chế độ "Nghe" của trình chơi bài tập): lên lịch theo đồng hồ audio,
 * vào nhẹ 15 ms và tắt 40 ms trước hết nốt để hai nốt liền nhau không dính và không click.
 */
export function scheduleNote(ctx: AudioContext, hz: number, startTime: number, durationSec: number): ToneHandle {
  const voice = buildVoice(ctx, hz, getMaster(ctx))
  const peak = 0.42
  const attack = Math.min(0.015, durationSec / 4)
  const release = Math.min(0.04, durationSec / 4)
  const endTime = startTime + durationSec
  voice.env.gain.setValueAtTime(0, startTime)
  voice.env.gain.linearRampToValueAtTime(peak, startTime + attack)
  voice.env.gain.setValueAtTime(peak, endTime - release)
  voice.env.gain.linearRampToValueAtTime(0, endTime)
  voice.start(startTime)
  voice.stop(endTime + 0.02)
  let stopped = false
  return {
    stop() {
      if (stopped) return
      stopped = true
      const t = Math.max(ctx.currentTime, startTime)
      fadeOutParam(voice.env.gain, t, 0.05)
      voice.stop(t + 0.08)
    },
  }
}

/** Drone: nốt nền liên tục, tuỳ chọn thêm quãng 5 đúng. */
export class Drone {
  private voices: ReturnType<typeof buildVoice>[] = []
  private out: GainNode | null = null

  constructor(private readonly ctx: AudioContext) {}

  get isPlaying(): boolean {
    return this.voices.length > 0
  }

  start(hz: number, withFifth: boolean): void {
    this.stopNow()
    const ctx = this.ctx
    const now = ctx.currentTime
    const out = ctx.createGain()
    out.gain.setValueAtTime(0, now)
    out.gain.linearRampToValueAtTime(0.55, now + 0.35)
    out.connect(getMaster(ctx))
    this.out = out
    const freqs = withFifth ? [hz, hz * 1.5] : [hz]
    this.voices = freqs.map((f) => {
      const v = buildVoice(ctx, f, out)
      v.env.gain.value = withFifth ? 0.55 : 0.8
      v.start(now)
      return v
    })
  }

  /** Đổi nốt/quãng 5 mà không ngắt (trượt mượt). */
  update(hz: number, withFifth: boolean): void {
    if (!this.isPlaying) return
    if ((this.voices.length === 2) !== withFifth) {
      this.start(hz, withFifth)
      return
    }
    const t = this.ctx.currentTime
    this.voices[0]?.setFrequency(hz, t)
    this.voices[1]?.setFrequency(hz * 1.5, t)
  }

  stop(): void {
    const out = this.out
    if (!out) return
    const voices = this.voices
    const t = this.ctx.currentTime
    fadeOutParam(out.gain, t, 0.3)
    for (const v of voices) v.stop(t + 0.35)
    this.voices = []
    this.out = null
  }

  private stopNow(): void {
    this.stop()
  }
}
