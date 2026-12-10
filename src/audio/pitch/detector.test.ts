import { describe, expect, it } from 'vitest'
import { centsBetween, midiToHz } from '../../music/notes'
import { VIOLIN_STRINGS } from '../../music/violin'
import { PitchTracker, type PitchReading } from './detector'
import { detuneHz, synthSignal, whiteNoise } from './testSignals'

const SR = 48000
const N = 2048
const HOP = 512

/** Chạy tracker trên `frames` khung liên tiếp của một tín hiệu liên tục. */
function run(tracker: PitchTracker, hz: number, frames: number, opts?: Parameters<typeof synthSignal>[3], startFrame = 0) {
  let last: PitchReading | null = null
  for (let f = 0; f < frames; f++) {
    const frame = synthSignal(hz, N, SR, { ...opts, startSample: (startFrame + f) * HOP })
    last = tracker.process(frame, SR)
  }
  return last
}

describe('PitchTracker — độ chính xác trên tín hiệu hoạ âm kiểu violin', () => {
  for (const s of VIOLIN_STRINGS) {
    for (const off of [0, 5, -5, 20, -20, 50, -50]) {
      it(`${s.noteName} lệch ${off} cent → sai số < 3 cent`, () => {
        const target = midiToHz(s.midi, 440)
        const hz = detuneHz(target, off)
        const tracker = new PitchTracker({ a4: 440 })
        const r = run(tracker, hz, 12)
        expect(r).not.toBeNull()
        expect(Math.abs(centsBetween(r!.hz, hz))).toBeLessThan(3)
      })
    }
  }

  it('báo đúng tên nốt và cent cho dây A hơi cao', () => {
    const tracker = new PitchTracker({ a4: 440 })
    const r = run(tracker, detuneHz(440, 20), 12)!
    expect(r.name).toBe('A4')
    expect(r.cents).toBeGreaterThan(17)
    expect(r.cents).toBeLessThan(23)
  })

  it('tôn trọng A4 cấu hình (442)', () => {
    const tracker = new PitchTracker({ a4: 442 })
    const r = run(tracker, 442, 12)!
    expect(r.name).toBe('A4')
    expect(Math.abs(r.cents)).toBeLessThan(3)
  })
})

describe('PitchTracker — im lặng và nhiễu', () => {
  it('im lặng → không ra nốt', () => {
    const tracker = new PitchTracker()
    for (let i = 0; i < 20; i++) expect(tracker.process(new Float32Array(N), SR)).toBeNull()
  })
  it('tiếng ồn rất nhỏ (dưới cổng RMS) → không ra nốt', () => {
    const tracker = new PitchTracker()
    for (let i = 0; i < 20; i++) expect(tracker.process(whiteNoise(N, 0.005, i + 1), SR)).toBeNull()
  })
  it('nhiễu trắng to → không ra nốt', () => {
    const tracker = new PitchTracker()
    let reported = 0
    for (let i = 0; i < 60; i++) if (tracker.process(whiteNoise(N, 0.4, i + 1), SR)) reported++
    expect(reported).toBe(0)
  })
  it('sau khi ngừng kéo, nốt biến mất sau vài khung', () => {
    const tracker = new PitchTracker()
    run(tracker, 440, 12)
    let r: PitchReading | null = null
    for (let i = 0; i < 20; i++) r = tracker.process(new Float32Array(N), SR)
    expect(r).toBeNull()
  })
})

describe('PitchTracker — chống lỗi quãng tám', () => {
  it('hoạ âm bậc 2 rất mạnh không làm nhảy quãng tám', () => {
    const tracker = new PitchTracker()
    const harmonics = [0.35, 1, 0.5, 0.25, 0.1]
    const readings: number[] = []
    for (let f = 0; f < 30; f++) {
      const r = tracker.process(synthSignal(440, N, SR, { harmonics, startSample: f * HOP }), SR)
      if (r) readings.push(r.hz)
    }
    expect(readings.length).toBeGreaterThan(20)
    for (const hz of readings.slice(5)) expect(Math.abs(centsBetween(hz, 440))).toBeLessThan(10)
  })

  it('một vài khung lệch đúng 1 quãng tám bị bỏ qua', () => {
    const tracker = new PitchTracker()
    run(tracker, 440, 10)
    const frame880 = (f: number) => synthSignal(880, N, SR, { startSample: f * HOP })
    const r1 = tracker.process(frame880(10), SR)
    expect(r1?.name).toBe('A4')
    const r2 = tracker.process(frame880(11), SR)
    expect(r2?.name).toBe('A4')
  })

  it('đủ 3 khung liên tiếp thì chấp nhận quãng tám mới', () => {
    const tracker = new PitchTracker()
    run(tracker, 440, 10)
    let r: PitchReading | null = null
    for (let f = 10; f < 16; f++) r = tracker.process(synthSignal(880, N, SR, { startSample: f * HOP }), SR)
    expect(r?.name).toBe('A5')
  })
})

describe('PitchTracker — hysteresis', () => {
  it('không nhấp nháy giữa hai nốt khi hơi quá nửa cung', () => {
    const tracker = new PitchTracker()
    run(tracker, 440, 10)
    // 55 cent trên A4: gần A♯4 hơn nhưng chưa vượt ngưỡng hysteresis 62
    const r = run(tracker, detuneHz(440, 55), 10, undefined, 10)!
    expect(r.name).toBe('A4')
    expect(r.cents).toBeGreaterThan(50)
  })
  it('đổi nốt khi đã rõ ràng sang nốt khác', () => {
    const tracker = new PitchTracker()
    run(tracker, 440, 10)
    const r = run(tracker, detuneHz(440, 100), 14, undefined, 10)!
    expect(r.name).toBe('A♯4')
  })
})

describe('PitchTracker — chống nhảy quãng tám khi không làm trơn (medianSize 1)', () => {
  it('một khung nhảy lên quãng tám không được chấp nhận; nhảy bền vững (≥ 3 khung) thì được', () => {
    const tracker = new PitchTracker({ a4: 440, medianSize: 1 })
    run(tracker, 440, 8)
    const one = tracker.process(synthSignal(880, N, SR, { startSample: 8 * HOP }), SR)
    expect(one).not.toBeNull()
    expect(Math.abs(centsBetween(one!.hz, 440))).toBeLessThan(5)
    const back = run(tracker, 440, 2, undefined, 9)
    expect(Math.abs(centsBetween(back!.hz, 440))).toBeLessThan(5)
    const jump = run(tracker, 880, 4, undefined, 11)
    expect(Math.abs(centsBetween(jump!.hz, 880))).toBeLessThan(5)
  })
})
