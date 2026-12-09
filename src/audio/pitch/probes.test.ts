import { describe, expect, it } from 'vitest'
import { centsBetween, midiToHz } from '../../music/notes'
import { PitchTracker, type PitchReading } from './detector'
import { VIOLIN_HARMONICS, detuneHz, seededRandom, synthSignal, whiteNoise } from './testSignals'

const N = 2048
const HOP = 512
const G3 = midiToHz(55)
const A4 = 440

/** Tín hiệu có tần số thay đổi theo thời gian (tích phân pha) — dùng cho vibrato và "trượt" lúc vào nốt. */
function chirp(hzAt: (t: number) => number, frames: number, sr: number, harmonics: readonly number[] = VIOLIN_HARMONICS) {
  const total = N + HOP * frames
  const out = new Float32Array(total)
  let phase = 0
  for (let i = 0; i < total; i++) {
    phase += (2 * Math.PI * hzAt(i / sr)) / sr
    let v = 0
    for (let h = 0; h < harmonics.length; h++) v += (harmonics[h] as number) * Math.sin(phase * (h + 1) + h * 0.7)
    out[i] = (0.3 * v) / 2
  }
  return out
}

function run(tracker: PitchTracker, signal: Float32Array, sr: number): (PitchReading | null)[] {
  const res: (PitchReading | null)[] = []
  for (let off = 0; off + N <= signal.length; off += HOP) res.push(tracker.process(signal.subarray(off, off + N), sr))
  return res
}
const last = (r: (PitchReading | null)[]) => r[r.length - 1] ?? null

describe('dải tần mở rộng xuống 140 Hz: dây Sol chùng nhiều vẫn đọc được', () => {
  for (const off of [-150, -250]) {
    it(`G3 lệch ${off} cent vẫn có kết quả đúng (sai số < 3 cent)`, () => {
      const hz = detuneHz(G3, off)
      const readings = run(new PitchTracker(), chirp(() => hz, 14, 48000), 48000)
      const r = last(readings)
      expect(r).not.toBeNull()
      expect(Math.abs(centsBetween(r!.hz, hz))).toBeLessThan(3)
      expect(readings.filter(Boolean).length).toBeGreaterThan(8)
    })
  }
  it('âm dưới 140 Hz bị bỏ qua', () => {
    const readings = run(new PitchTracker(), chirp(() => 110, 12, 48000), 48000)
    expect(readings.every((r) => r === null)).toBe(true)
  })
})

describe('các tình huống thực tế', () => {
  it('lấy mẫu 44,1 kHz', () => {
    const r = last(run(new PitchTracker(), chirp(() => A4, 12, 44100), 44100))
    expect(Math.abs(centsBetween(r!.hz, A4))).toBeLessThan(3)
  })

  it('vibrato ±25 cent ở 5,5 Hz: tâm đúng, dao động trong khoảng hợp lý', () => {
    const sig = chirp((t) => A4 * Math.pow(2, (25 * Math.sin(2 * Math.PI * 5.5 * t)) / 1200), 40, 48000)
    const rs = run(new PitchTracker(), sig, 48000).filter((r): r is PitchReading => r !== null)
    expect(rs.length).toBeGreaterThan(30)
    expect(rs.every((r) => r.name === 'A4')).toBe(true)
    const cents = rs.slice(5).map((r) => r.cents)
    const mean = cents.reduce((a, b) => a + b, 0) / cents.length
    expect(Math.abs(mean)).toBeLessThan(8)
    expect(Math.max(...cents.map(Math.abs))).toBeLessThan(35)
  })

  it('có thêm nhiễu: sai số vẫn < 5 cent', () => {
    const clean = chirp(() => A4, 14, 48000)
    const noise = whiteNoise(clean.length, 0.02, 7)
    const mixed = clean.map((v, i) => v + (noise[i] as number))
    const r = last(run(new PitchTracker(), mixed, 48000))
    expect(r).not.toBeNull()
    expect(Math.abs(centsBetween(r!.hz, A4))).toBeLessThan(5)
  })

  it('âm cơ bản yếu, hoạ âm 2 và 3 mạnh: không nhảy quãng tám', () => {
    const sig = chirp(() => A4, 20, 48000, [0.25, 1, 0.8, 0.3, 0.15])
    const rs = run(new PitchTracker(), sig, 48000).filter((r): r is PitchReading => r !== null)
    expect(rs.length).toBeGreaterThan(10)
    for (const r of rs.slice(4)) expect(Math.abs(centsBetween(r.hz, A4))).toBeLessThan(10)
  })

  it('vào nốt bị "trượt" từ −60 cent lên: ổn định đúng nốt sau vài khung', () => {
    const sig = chirp((t) => A4 * Math.pow(2, (-60 * Math.exp(-t / 0.05)) / 1200), 20, 48000)
    const r = last(run(new PitchTracker(), sig, 48000))
    expect(r?.name).toBe('A4')
    expect(Math.abs(centsBetween(r!.hz, A4))).toBeLessThan(5)
  })

  it('nhảy quãng tám thật (A4 → A5) được chấp nhận sau vài khung', () => {
    const tracker = new PitchTracker()
    const sig = chirp((t) => (t < 0.3 ? A4 : 2 * A4), 30, 48000)
    const rs = run(tracker, sig, 48000)
    expect(last(rs)?.name).toBe('A5')
  })

  it('tạp âm ngẫu nhiên to không ra nốt giả', () => {
    const rand = seededRandom(3)
    const tracker = new PitchTracker()
    let n = 0
    for (let i = 0; i < 40; i++) {
      const f = new Float32Array(N)
      for (let k = 0; k < N; k++) f[k] = (rand() * 2 - 1) * 0.3
      if (tracker.process(f, 48000)) n++
    }
    expect(n).toBe(0)
  })

  it('chuyển dây A → D được theo kịp', () => {
    const d4 = midiToHz(62)
    const r = last(run(new PitchTracker(), chirp((t) => (t < 0.3 ? A4 : d4), 30, 48000), 48000))
    expect(r?.name).toBe('D4')
  })

  it('synthSignal cũ vẫn dùng được', () => {
    expect(synthSignal(A4, N, 48000).length).toBe(N)
  })
})
