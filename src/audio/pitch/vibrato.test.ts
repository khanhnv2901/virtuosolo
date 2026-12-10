import { describe, expect, it } from 'vitest'
import { seededRandom } from './testSignals'
import {
  analyzeVibrato,
  percentile,
  rateBand,
  rateMatches,
  targetRateHz,
  widthBand,
  type VibratoFrame,
} from './vibrato'

const FRAME_DT = 1 / 60

/** Dãy khung tổng hợp: sin `rate` Hz, biên độ `amp` cent quanh `center`, `seconds` giây, nhiễu ± `noise`. */
function synth(rate: number, amp: number, seconds: number, opts: { center?: number; noise?: number; seed?: number; jitter?: number } = {}): VibratoFrame[] {
  const rand = seededRandom(opts.seed ?? 3)
  const out: VibratoFrame[] = []
  let phase = 0
  for (let t = 0; t <= seconds; t += FRAME_DT) {
    const r = rate * (1 + (opts.jitter ?? 0) * (rand() * 2 - 1))
    phase += 2 * Math.PI * r * FRAME_DT
    out.push({ t, cents: (opts.center ?? 0) + amp * Math.sin(phase) + (opts.noise ?? 0) * (rand() * 2 - 1) })
  }
  return out
}

describe('analyzeVibrato', () => {
  it('đo sin 5 Hz ±15 cent: rate ≈ 5, width ≈ 30', () => {
    const s = analyzeVibrato(synth(5, 15, 4))
    expect(s).not.toBeNull()
    expect(s!.rateHz).toBeGreaterThan(4.7)
    expect(s!.rateHz).toBeLessThan(5.3)
    expect(s!.widthCents).toBeGreaterThan(26)
    expect(s!.widthCents).toBeLessThan(34)
    expect(s!.regular).toBe(true)
  })

  it('mức đỉnh và tâm: rung đi xuống từ cao độ đúng (đỉnh 0, đáy −30)', () => {
    const s = analyzeVibrato(synth(5.5, 15, 4, { center: -15 }))!
    expect(s.topCents).toBeGreaterThan(-4)
    expect(s.topCents).toBeLessThan(1)
    expect(s.centerCents).toBeGreaterThan(-17)
    expect(s.centerCents).toBeLessThan(-13)
  })

  it('nốt đứng yên ±2 cent nhiễu → null', () => {
    expect(analyzeVibrato(synth(0, 0, 4, { noise: 2 }))).toBeNull()
  })

  it('dao động hẹp (±3 cent) → null (chưa thấy rung)', () => {
    expect(analyzeVibrato(synth(5, 3, 4))).toBeNull()
  })

  it('rung không đều (tốc độ lúc nhanh lúc chậm) → regularity > 0,25', () => {
    const frames: VibratoFrame[] = []
    let phase = 0
    for (let t = 0; t <= 4; t += FRAME_DT) {
      phase += 2 * Math.PI * (5.5 + 2.8 * Math.sin(2 * Math.PI * 0.9 * t)) * FRAME_DT
      frames.push({ t, cents: 15 * Math.sin(phase) })
    }
    const s = analyzeVibrato(frames)
    expect(s).not.toBeNull()
    expect(s!.regularity).toBeGreaterThan(0.25)
    expect(s!.regular).toBe(false)
  })

  it('dao động 2 Hz (chế độ theo nhịp) vẫn đo được trong cửa sổ 3 giây', () => {
    const s = analyzeVibrato(synth(2, 15, 4))
    expect(s).not.toBeNull()
    expect(s!.rateHz).toBeGreaterThan(1.7)
    expect(s!.rateHz).toBeLessThan(2.3)
    expect(s!.widthCents).toBeGreaterThan(22)
  })

  it('chịu được nhiễu và dao động 6 Hz ±10 cent', () => {
    const s = analyzeVibrato(synth(6, 10, 4, { noise: 2 }))!
    expect(s.rateHz).toBeGreaterThan(5.5)
    expect(s.rateHz).toBeLessThan(6.5)
    expect(s.widthCents).toBeGreaterThan(16)
    expect(s.widthCents).toBeLessThan(24)
  })

  it('chịu được xu hướng trôi cao độ chậm', () => {
    const frames = synth(5, 15, 4).map((f) => ({ t: f.t, cents: (f.cents as number) + 8 * f.t }))
    const s = analyzeVibrato(frames)!
    expect(s.rateHz).toBeGreaterThan(4.6)
    expect(s.rateHz).toBeLessThan(5.4)
  })

  it('ít hơn 1,5 giây có tiếng → null', () => {
    expect(analyzeVibrato(synth(5, 15, 1.2))).toBeNull()
  })

  it('khung không có tiếng bị bỏ: nửa cửa sổ im lặng → null', () => {
    const frames = synth(5, 15, 4).map((f) => (f.t > 1 && f.t < 3.2 ? { t: f.t, cents: null } : f))
    expect(analyzeVibrato(frames)).toBeNull()
  })

  it('chỉ dùng 3 giây gần nhất', () => {
    const early = synth(0, 0, 3, { noise: 1 })
    const late = synth(5, 15, 3.5).map((f) => ({ t: f.t + 3, cents: f.cents }))
    const s = analyzeVibrato([...early, ...late])
    expect(s).not.toBeNull()
    expect(s!.rateHz).toBeGreaterThan(4.6)
  })

  it('ngoài dải 1,5–9 Hz → null', () => {
    expect(analyzeVibrato(synth(12, 15, 4))).toBeNull()
    expect(analyzeVibrato([])).toBeNull()
  })
})

/** Nhiễu Gauss (Box–Muller) từ bộ sinh xác định. */
function gauss(rand: () => number): number {
  return Math.sqrt(-2 * Math.log(Math.max(1e-12, rand()))) * Math.cos(2 * Math.PI * rand())
}

describe('nốt đứng yên có nhiễu từng khung KHÔNG bị nhận là rung', () => {
  for (const sigma of [2, 3]) {
    it(`Gauss σ=${sigma} cent, 50 hạt giống → null`, () => {
      let seen = 0
      for (let seed = 1; seed <= 50; seed++) {
        const rand = seededRandom(seed * 7919)
        const frames: VibratoFrame[] = []
        for (let t = 0; t <= 4; t += FRAME_DT) frames.push({ t, cents: sigma * gauss(rand) })
        if (analyzeVibrato(frames) !== null) seen++
      }
      expect(seen).toBe(0)
    })
  }
  it('đều ±5 cent (uniform) trên 50 hạt giống → null', () => {
    let seen = 0
    for (let seed = 1; seed <= 50; seed++) if (analyzeVibrato(synth(0, 0, 4, { noise: 5, seed })) !== null) seen++
    expect(seen).toBe(0)
  })
  it('vẫn đo được 2 Hz, 5 Hz ±15, 6,5 Hz ±20, 8,5 Hz (kể cả có nhiễu σ=2)', () => {
    const cases: Array<[number, number]> = [[2, 15], [5, 15], [6.5, 20], [8.5, 15]]
    for (const [rate, amp] of cases) {
      for (const seed of [1, 2, 3]) {
        const rand = seededRandom(seed)
        const frames = synth(rate, amp, 4).map((fr) => ({ t: fr.t, cents: (fr.cents as number) + 2 * gauss(rand) }))
        const st = analyzeVibrato(frames)
        expect(st, `${rate} Hz seed ${seed}`).not.toBeNull()
        expect(Math.abs((st as { rateHz: number }).rateHz - rate), `${rate} Hz`).toBeLessThan(rate * 0.12 + 0.2)
        expect((st as { widthCents: number }).widthCents).toBeGreaterThan(amp)
      }
    }
  })
  it('beat mode thấp nhất: 40 BPM × 2 nhịp = 1,33 Hz vẫn đọc được (tối thiểu 1,2 Hz)', () => {
    const st = analyzeVibrato(synth(1.33, 20, 4))
    expect(st).not.toBeNull()
    expect(st!.rateHz).toBeGreaterThan(1.2)
    expect(st!.rateHz).toBeLessThan(1.5)
  })
})

describe('quãng im lặng ngắn không làm rung đều thành "chưa đều"', () => {
  it('khoảng trống 0,1–0,15 giây giữa nốt rung đều 5 Hz: vẫn đều', () => {
    for (const [gap, start] of [[0.1, 2.3], [0.1, 2.34], [0.1, 2.38], [0.1, 2.0], [0.1, 1.8], [0.13, 2.3], [0.15, 2.3]] as const) {
      const frames = synth(5, 15, 4).map((fr) => (fr.t > start && fr.t < start + gap ? { t: fr.t, cents: null } : fr))
      const st = analyzeVibrato(frames)
      expect(st, `gap ${gap}`).not.toBeNull()
      expect(st!.regularity, `gap ${gap}`).toBeLessThan(0.25)
      expect(st!.rateHz).toBeGreaterThan(4.6)
      expect(st!.rateHz).toBeLessThan(5.4)
    }
  })
})

describe('quãng trống 0,1 giây ở 60 khung/giây (khung bị bỏ hẳn, không phải khung im)', () => {
  it('vẫn đều, ≈ 5 Hz, ở nhiều pha khác nhau của chu kỳ', () => {
    for (const start of [1.8, 1.9, 2.0, 2.05, 2.1, 2.15, 2.2]) {
      const frames = synth(5, 15, 4).filter((fr) => !(fr.t > start && fr.t < start + 0.1))
      const st = analyzeVibrato(frames)
      expect(st, `start ${start}`).not.toBeNull()
      expect(st!.regular, `start ${start}: ${st!.regularity}`).toBe(true)
      expect(Math.abs(st!.rateHz - 5)).toBeLessThan(0.3)
    }
  })
})

/** Dãy khung có nhiễu: sin `rate` Hz ±amp, rung chậm dần/nhanh dần (period CV ~ cv) nếu cv > 0; nhiễu do `noise`. */
function noisy(rate: number, amp: number, seed: number, noise: (r: () => number) => number, cv = 0): VibratoFrame[] {
  const r = seededRandom(seed * 7919 + 13)
  const out: VibratoFrame[] = []
  let phase = 0
  for (let t = 0; t <= 4; t += FRAME_DT) {
    const rr = cv ? rate * (1 + cv * Math.sin(2 * Math.PI * 0.7 * t + seed)) : rate
    phase += 2 * Math.PI * rr * FRAME_DT
    out.push({ t, cents: (amp ? amp * Math.sin(phase) : 0) + noise(r) })
  }
  return out
}
const count = (fn: (seed: number) => VibratoFrame[]): number => {
  let n = 0
  for (let seed = 1; seed <= 50; seed++) if (analyzeVibrato(fn(seed)) !== null) n++
  return n
}

describe('nhiễu nặng (cổng lọc, ngưỡng chọn từ số đo)', () => {
  // Đo trên 50 hạt giống (xem báo cáo PR): Gauss σ=4 → 0/50, đều ±8 → 2/50, Gauss σ=5 → 0/50.
  it('nốt đứng yên: Gauss σ=4 và đều ±8 cent cho tối đa 3/50 kết quả sai', () => {
    expect(count((s) => noisy(0, 0, s, (r) => 4 * gauss(r)))).toBeLessThanOrEqual(3)
    expect(count((s) => noisy(0, 0, s, (r) => (r() * 2 - 1) * 8))).toBeLessThanOrEqual(3)
    expect(count((s) => noisy(0, 0, s, (r) => 5 * gauss(r)))).toBeLessThanOrEqual(3)
  })
  it('rung thật rộng ≥ 15 cent (±8) kèm nhiễu σ=3: 1,33–6,5 Hz đo được ≥ 48/50', () => {
    for (const rate of [1.33, 2, 3, 4, 5, 6.5]) {
      expect(count((s) => noisy(rate, 8, s, (r) => 3 * gauss(r))), `${rate} Hz`).toBeGreaterThanOrEqual(48)
    }
  })
  it('8,5 Hz ±10 cent kèm nhiễu σ=3: ≥ 45/50; 8,5 Hz ±15: 50/50', () => {
    expect(count((s) => noisy(8.5, 10, s, (r) => 3 * gauss(r)))).toBeGreaterThanOrEqual(45)
    expect(count((s) => noisy(8.5, 15, s, (r) => 3 * gauss(r)))).toBe(50)
  })
  it('rung người mới không đều (chu kỳ CV ~0,3) kèm nhiễu vẫn hiện số đo và đánh dấu "chưa đều"', () => {
    let shown = 0
    let uneven = 0
    for (let seed = 1; seed <= 20; seed++) {
      const st = analyzeVibrato(noisy(5, 15, seed, (r) => 3 * gauss(r), 0.55))
      if (st) {
        shown++
        if (!st.regular) uneven++
      }
    }
    expect(shown).toBeGreaterThanOrEqual(19)
    expect(uneven).toBeGreaterThanOrEqual(15)
  })
})

describe('mốc tham khảo', () => {
  it('rateBand / widthBand', () => {
    expect(rateBand(3)).toBe('slow')
    expect(rateBand(5)).toBe('ok')
    expect(rateBand(8)).toBe('fast')
    expect(widthBand(5)).toBe('barely')
    expect(widthBand(12)).toBe('narrow')
    expect(widthBand(30)).toBe('good')
    expect(widthBand(45)).toBe('broad')
    expect(widthBand(60)).toBe('wide')
  })

  it('tần số mong muốn = BPM × nhịp / 60; khớp trong ±0,4 Hz', () => {
    expect(targetRateHz(60, 4)).toBe(4)
    expect(targetRateHz(80, 3)).toBe(4)
    expect(rateMatches(4.3, 4)).toBe(true)
    expect(rateMatches(4.5, 4)).toBe(false)
  })

  it('percentile nội suy tuyến tính', () => {
    expect(percentile([0, 10], 50)).toBe(5)
    expect(percentile([1, 2, 3, 4, 5], 85)).toBeCloseTo(4.4)
    expect(percentile([], 50)).toBeNaN()
  })
})
