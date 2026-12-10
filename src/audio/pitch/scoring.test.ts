import { describe, expect, it } from 'vitest'
import { midiToHz, parseNote } from '../../music/notes'
import { scoreNote, scoreRun, summarize, type NoteWindow, type PitchFrame } from './scoring'

const opts = { a4: 440, tolGood: 10, tolNear: 25 }
const FPS = 60

/** Khung tổng hợp 60 fps trong [from, to): cao độ `midi` lệch `cents`, tuỳ chọn rung và nhiễu. */
function frames(from: number, to: number, midi: number | null, cents = 0, extra: { vibrato?: number; noiseEvery?: number } = {}): PitchFrame[] {
  const out: PitchFrame[] = []
  let k = 0
  for (let t = from; t < to - 1e-9; t += 1 / FPS, k++) {
    if (midi === null) {
      out.push({ t, hz: null })
      continue
    }
    if (extra.noiseEvery && k % extra.noiseEvery === 0) {
      out.push({ t, hz: midiToHz(midi + 7, 440) })
      continue
    }
    const vib = extra.vibrato ? extra.vibrato * Math.sin(2 * Math.PI * 5.5 * t) : 0
    out.push({ t, hz: midiToHz(midi + (cents + vib) / 100, 440) })
  }
  return out
}

const A4 = parseNote('A4')
const win = (index: number, midi: number | null, start: number, end: number): NoteWindow => ({ index, midi, start, end })

describe('scoreNote', () => {
  const w = { index: 0, midi: A4, start: 1, end: 2 }
  it('đúng → good, lệch ~0', () => {
    const r = scoreNote(w, frames(1, 2, A4), opts)
    expect(r.grade).toBe('good')
    expect(Math.abs(r.cents ?? 99)).toBeLessThan(1)
  })
  it('lệch +15 → near (cao); lệch −30 → off (thấp)', () => {
    const near = scoreNote(w, frames(1, 2, A4, 15), opts)
    expect(near.grade).toBe('near')
    expect(near.cents).toBeGreaterThan(0)
    const off = scoreNote(w, frames(1, 2, A4, -30), opts)
    expect(off.grade).toBe('off')
    expect(off.cents).toBeLessThan(0)
  })
  it('biên: sát ngưỡng', () => {
    expect(scoreNote(w, frames(1, 2, A4, 9.5), opts).grade).toBe('good')
    expect(scoreNote(w, frames(1, 2, A4, 24), opts).grade).toBe('near')
  })
  it('sai nốt: lệch > 50 cent, kèm nốt nghe được', () => {
    const r = scoreNote(w, frames(1, 2, A4 + 2), opts)
    expect(r.grade).toBe('wrong')
    expect(r.heardMidi).toBe(A4 + 2)
    expect(scoreNote(w, frames(1, 2, A4, -60), opts).grade).toBe('wrong')
  })
  it('im lặng → missed', () => {
    expect(scoreNote(w, frames(1, 2, null), opts).grade).toBe('missed')
    expect(scoreNote(w, [], opts).grade).toBe('missed')
  })
  it('vào trễ 100 ms vẫn chuẩn nhờ cắt 25 % đầu', () => {
    const f = [...frames(1, 1.1, null), ...frames(1.1, 2, A4)]
    expect(scoreNote(w, f, opts).grade).toBe('good')
  })
  it('vào trễ quá nửa nốt → missed', () => {
    const f = [...frames(1, 1.7, null), ...frames(1.7, 2, A4)]
    expect(scoreNote(w, f, opts).grade).toBe('missed')
  })
  it('rung nhẹ ±8 cent quanh đúng → vẫn chuẩn', () => {
    expect(scoreNote(w, frames(1, 2, A4, 0, { vibrato: 8 }), opts).grade).toBe('good')
  })
  it('lẫn khung nhiễu (1/6 số khung sai quãng) → trung vị vẫn chuẩn', () => {
    expect(scoreNote(w, frames(1, 2, A4, 0, { noiseEvery: 6 }), opts).grade).toBe('good')
  })
  it('chỉ lấy khung trong cửa sổ: nốt kề bên không ảnh hưởng', () => {
    const f = [...frames(0, 1, A4 + 5), ...frames(1, 2, A4), ...frames(2, 3, A4 - 3)]
    expect(scoreNote(w, f, opts).grade).toBe('good')
  })
  it('nốt rất ngắn không đủ khung → missed, không đoán', () => {
    const short = { index: 0, midi: A4, start: 1, end: 1.25 }
    expect(scoreNote(short, frames(1.07, 1.07 + 3 / FPS, A4), opts).grade).toBe('missed')
  })
  it('nốt ngắn nhưng đủ khung thì vẫn chấm', () => {
    const short = { index: 0, midi: A4, start: 1, end: 1.4 }
    expect(scoreNote(short, frames(1, 1.4, A4), opts).grade).toBe('good')
  })
  it('tôn trọng A4 khác 440', () => {
    const f: PitchFrame[] = []
    for (let t = 1; t < 2; t += 1 / FPS) f.push({ t, hz: 442 })
    expect(scoreNote(w, f, { ...opts, a4: 442 }).grade).toBe('good')
    expect(scoreNote(w, f, opts).grade).toBe('good') // 442 so với 440 ≈ +7,9 cent, vẫn trong ngưỡng chuẩn
    expect(scoreNote(w, f, { ...opts, tolGood: 5 }).grade).toBe('near')
  })
})

describe('khuynh hướng theo cao độ + dây + ngón', () => {
  const E5 = parseNote('E5')
  const tagged = (index: number, tag: string, from: number, cents: number): [NoteWindow, PitchFrame[]] => [{ index, midi: E5, start: from, end: from + 1, tag }, frames(from, from + 1, E5, cents)]
  it('Mi5 bằng ngón 4 và Mi5 dây buông không bị gộp', () => {
    const parts = [tagged(0, `${E5}:A:4`, 0, -18), tagged(1, `${E5}:A:4`, 1, -20), tagged(2, `${E5}:E:0`, 2, 0), tagged(3, `${E5}:E:0`, 3, -3)]
    const res = scoreRun(parts.map((p) => p[0]), parts.flatMap((p) => p[1]), opts)
    const s = summarize(res, opts)
    expect(s.tendencies).toHaveLength(1)
    expect(s.tendencies[0]?.key).toBe(`${E5}:A:4`)
    expect(Object.keys(s.meanByKey).sort()).toEqual([`${E5}:A:4`, `${E5}:E:0`].sort())
  })
  it('dây buông không thành khuynh hướng dù lệch', () => {
    const parts = [tagged(0, `${E5}:E:0`, 0, -25), tagged(1, `${E5}:E:0`, 1, -26)]
    const s = summarize(scoreRun(parts.map((p) => p[0]), parts.flatMap((p) => p[1]), opts), opts)
    expect(s.tendencies).toEqual([])
  })
})

describe('scoreRun + summarize', () => {
  const B4 = A4 + 2
  const windows = [win(0, A4, 0, 1), win(1, null, 1, 2), win(2, B4, 2, 3), win(3, A4, 3, 4), win(4, B4, 4, 5), win(5, A4, 5, 6)]
  it('bỏ qua dấu lặng và chấm từng nốt', () => {
    const f = [...frames(0, 1, A4), ...frames(2, 3, B4, 20), ...frames(3, 4, A4 + 3), ...frames(4, 5, B4, 22), ...frames(5, 6, null)]
    const res = scoreRun(windows, f, opts)
    expect(res.map((r) => r.index)).toEqual([0, 2, 3, 4, 5])
    expect(res.map((r) => r.grade)).toEqual(['good', 'near', 'wrong', 'near', 'missed'])
  })
  it('tổng kết: độ chính xác = (chuẩn + gần) / số nốt được chấm', () => {
    const f = [...frames(0, 1, A4), ...frames(2, 3, B4, 20), ...frames(3, 4, A4 + 3), ...frames(4, 5, B4, 22)]
    const s = summarize(scoreRun(windows, f, opts), opts)
    expect(s.scored).toBe(5)
    expect(s.counts).toMatchObject({ good: 1, near: 2, wrong: 1, missed: 1, off: 0 })
    expect(s.accuracy).toBeCloseTo(3 / 5)
  })
  it('khuynh hướng: cần ≥ 2 lần và trung bình vượt tolGood', () => {
    const f = [...frames(0, 1, A4), ...frames(2, 3, B4, -18), ...frames(3, 4, A4, 4), ...frames(4, 5, B4, -22), ...frames(5, 6, A4, 6)]
    const s = summarize(scoreRun(windows, f, opts), opts)
    expect(s.tendencies).toHaveLength(1)
    expect(s.tendencies[0]?.midi).toBe(B4)
    expect(s.tendencies[0]?.meanCents).toBeCloseTo(-20, 0)
    expect(s.tendencies[0]?.count).toBe(2)
    expect(s.meanByKey[String(B4)]).toBeCloseTo(-20, 0)
  })
  it('một lần duy nhất thì chưa thành khuynh hướng', () => {
    const s = summarize(scoreRun([win(0, B4, 2, 3)], frames(2, 3, B4, -22), opts), opts)
    expect(s.tendencies).toEqual([])
  })
  it('không có nốt → độ chính xác 0', () => {
    expect(summarize([], opts).accuracy).toBe(0)
  })
  it('im lặng cả lượt → tất cả missed, độ chính xác 0', () => {
    const s = summarize(scoreRun(windows, frames(0, 6, null), opts), opts)
    expect(s.counts.missed).toBe(5)
    expect(s.accuracy).toBe(0)
  })
})

describe('scoreNote với opts.vibrato (SPEC §12.4)', () => {
  const w = { index: 0, midi: A4, start: 1, end: 3 }
  const vib = { ...opts, vibrato: true }
  it('nốt rung đúng (đỉnh ≈ 0, đáy −30) → good; không có cờ thì chấm theo trung vị (thấp ~−15 → near)', () => {
    const fr = frames(1, 3, A4, -15, { vibrato: 15 })
    const r = scoreNote(w, fr, vib)
    expect(r.grade).toBe('good')
    expect(r.cents).toBeGreaterThan(-5)
    const plain = scoreNote(w, fr, opts)
    expect(plain.grade).toBe('near')
    expect(plain.cents).toBeLessThan(-10)
  })
  it('cùng nốt nhưng đỉnh +20 (rung quanh +5) → lệch cao', () => {
    const r = scoreNote(w, frames(1, 3, A4, 5, { vibrato: 15 }), vib)
    expect(r.grade).not.toBe('good')
    expect(r.cents).toBeGreaterThan(10)
  })
  it('nốt không rung trong bài có cờ → chấm như cũ', () => {
    for (const c of [0, -15, 15]) {
      const fr = frames(1, 3, A4, c)
      const a = scoreNote(w, fr, vib)
      const b = scoreNote(w, fr, opts)
      expect(a.grade).toBe(b.grade)
      expect(a.cents).toBeCloseTo(b.cents ?? 0, 6)
    }
  })
  it('rung rất hẹp (±4 cent) → vẫn theo trung vị', () => {
    const fr = frames(1, 3, A4, -6, { vibrato: 4 })
    expect(scoreNote(w, fr, vib).cents).toBeCloseTo(scoreNote(w, fr, opts).cents ?? 0, 6)
  })
})

describe('scoreNote vibrato: khung lỗi quãng tám', () => {
  const w = { index: 0, midi: A4, start: 1, end: 3 }
  const vib = { ...opts, vibrato: true }
  it('nốt thẳng có 20% khung nhảy lên một quãng tám vẫn chấm đúng', () => {
    const fr = frames(1, 3, A4, 0).map((f, i) => (i % 5 === 0 && f.hz !== null ? { t: f.t, hz: f.hz * 2 } : f))
    const r = scoreNote(w, fr, vib)
    expect(r.grade).toBe('good')
  })
  it('nốt rung đúng có vài khung lỗi quãng tám (lên và xuống) vẫn "đúng"', () => {
    const fr = frames(1, 3, A4, -15, { vibrato: 15 }).map((f, i) => (i % 7 === 0 && f.hz !== null ? { t: f.t, hz: f.hz * (i % 14 === 0 ? 2 : 0.5) } : f))
    expect(scoreNote(w, fr, vib).grade).toBe('good')
  })
})
