import { describe, expect, it } from 'vitest'
import ABCJS from 'abcjs'
import { abcLength, barCount, barIndexOfNotes, sliceBars, positionLabels, timeline, toAbc, tonicMidi, type Exercise, type ExerciseNote } from './exercise'
import { parseNote } from './notes'

const n = (name: string, beats = 1, extra: Partial<ExerciseNote> = {}): ExerciseNote => ({ midi: parseNote(name), beats, ...extra })
const rest = (beats = 1): ExerciseNote => ({ midi: null, beats })

function make(partial: Partial<Exercise>): Exercise {
  return { id: 't', title: 'T', kind: 'pattern', stage: 3, key: 'A', meter: [4, 4], bpm: 60, bpmMin: 40, bpmMax: 90, notes: [], ...partial }
}

const PLAIN = { fingers: false, bows: false }

describe('abcLength', () => {
  it('đổi số phách sang độ dài ABC', () => {
    expect(abcLength(1)).toBe('')
    expect(abcLength(2)).toBe('2')
    expect(abcLength(4)).toBe('4')
    expect(abcLength(0.5)).toBe('/2')
    expect(abcLength(1.5)).toBe('3/2')
    expect(abcLength(0.25)).toBe('/4')
    expect(abcLength(3)).toBe('3')
  })
  it('từ chối độ dài không biểu diễn được', () => {
    expect(() => abcLength(0)).toThrow()
    expect(() => abcLength(1 / 3)).toThrow()
  })
})

describe('toAbc', () => {
  it('tiêu đề, nhịp, đơn vị, giọng', () => {
    const abc = toAbc(make({ notes: [n('A4', 4)] }), { title: true })
    expect(abc).toContain('T:T')
    expect(abc).toContain('M:4/4')
    expect(abc).toContain('L:1/4')
    expect(abc).toContain('K:A')
  })
  it('quãng tám: G3 có dấu phẩy (và dấu bình trong La trưởng), A4 chữ hoa, E5 chữ thường', () => {
    const abc = toAbc(make({ notes: [n('A4', 1), n('E5', 1), n('G3', 2)] }), PLAIN)
    expect(abc).toContain('A e =G,2 |]') // G tự nhiên ngoài giọng La trưởng
  })
  it('nốt thuộc giọng không có dấu hoá thừa (C♯5 trong La trưởng)', () => {
    const abc = toAbc(make({ notes: [n('B4'), n('C#5'), n('D5'), n('C#5')] }), PLAIN)
    expect(abc).toContain('B c d c |]')
  })
  it('nốt tự nhiên ngoài giọng dùng dấu bình (C5 trong La trưởng) và nhớ trong ô nhịp', () => {
    const abc = toAbc(make({ notes: [n('B4'), n('C5'), n('B4'), n('C5')] }), PLAIN)
    expect(abc).toContain('B =c B c |]')
    // sang ô nhịp mới thì dấu hoá trở về khoá nhạc → phải ghi lại
    const abc2 = toAbc(make({ notes: [n('C5', 2), n('C#5', 2), n('C5', 4)] }), PLAIN)
    expect(abc2).toContain('=c2 ^c2')
    expect(abc2).toContain('| =c4 |]')
  })
  it('dấu thăng ngoài giọng (G♯ trong Rê trưởng)', () => {
    const abc = toAbc(make({ key: 'D', notes: [n('G#4'), n('G#4'), n('A4'), n('A4')] }), PLAIN)
    expect(abc).toContain('^G G A A |]')
  })
  it('lặng, luyến, nhóm móc theo phách, vạch ô nhịp', () => {
    const ex = make({
      key: 'G',
      notes: [n('B4', 0.5, { slur: 'start' }), n('C5', 0.5, { slur: 'end' }), n('D5', 1), n('B4', 1), rest(1), n('G4', 4)],
    })
    expect(toAbc(ex, PLAIN)).toContain('(B/2c/2) d B z | G4 |]')
  })
  it('số ngón và ký hiệu vĩ có thể bật tắt', () => {
    const ex = make({ notes: [n('A4', 1, { finger: 0, bow: 'down' }), n('B4', 1, { finger: 1, bow: 'up' }), rest(2)] })
    expect(toAbc(ex)).toContain('!0!!downbow!A !1!!upbow!B z2')
    expect(toAbc(ex, PLAIN)).not.toContain('!')
    expect(toAbc(ex, { fingers: false })).toContain('!downbow!A')
  })
  it('abcjs đọc được và số nốt khớp', () => {
    const ex = make({ notes: [n('A4', 1, { finger: 0 }), n('B4', 1, { finger: 1, slur: 'start' }), n('C#5', 1, { finger: 2, slur: 'end' }), rest(1), n('D5', 4, { finger: 3 })] })
    const tune = ABCJS.parseOnly(toAbc(ex))[0]
    expect(tune).toBeDefined()
    const voice = (tune?.lines[0] as { staff?: { voices: { el_type: string }[][] }[] }).staff?.[0]?.voices[0] ?? []
    expect(voice.filter((e) => e.el_type === 'note').length).toBe(5)
  })
})

describe('timeline', () => {
  it('cửa sổ thời gian theo BPM', () => {
    const tl = timeline(make({ notes: [n('A4', 1), n('B4', 0.5), rest(0.5), n('C#5', 2)] }), 120)
    expect(tl.secondsPerBeat).toBeCloseTo(0.5)
    expect(tl.notes.map((x) => [x.start, x.end])).toEqual([
      [0, 0.5],
      [0.5, 0.75],
      [0.75, 1],
      [1, 2],
    ])
    expect(tl.total).toBeCloseTo(2)
    expect(tl.notes[1]?.startBeat).toBe(1)
  })
})

describe('ô nhịp và giọng', () => {
  it('đếm ô nhịp và chỉ số ô của từng nốt', () => {
    const ex = make({ meter: [3, 4], notes: [n('A4', 2), n('B4', 1), n('C#5', 3)] })
    expect(barCount(ex)).toBe(2)
    expect(barIndexOfNotes(ex)).toEqual([0, 0, 1])
  })
  it('chủ âm trong tầm violin', () => {
    expect(tonicMidi('A')).toBe(parseNote('A4'))
    expect(tonicMidi('D')).toBe(parseNote('D4'))
    expect(tonicMidi('G')).toBe(parseNote('G3'))
  })
})

describe('thế tay trong bản nhạc (SPEC §11.1)', () => {
  const shifty = make({
    key: 'A',
    notes: [
      n('B4', 2, { string: 'A', finger: 1 }),
      n('D5', 2, { string: 'A', finger: 1, position: 3, shift: true }),
      n('D5', 2, { string: 'A', finger: 1, position: 3 }),
      n('B4', 2, { string: 'A', finger: 1, position: 1, shift: true }),
    ],
  })
  it('positionLabels: "III" ở nốt đầu tiên ở thế 3, "I" khi về thế 1, không nhãn khi giữ thế', () => {
    expect(positionLabels(shifty)).toEqual([null, 'III', null, 'I'])
    expect(positionLabels(make({ notes: [n('G4', 1, { position: 3 }), n('A4', 1, { position: 3 })] }))).toEqual(['III', null])
    expect(positionLabels(make({ notes: [n('A4'), rest(), n('B4')] }))).toEqual([null, null, null])
  })
  it('toAbc: có chú thích "III"/"I" phía trên nốt không dùng !slide! (đường nối do ScoreView vẽ)', () => {
    const abc = toAbc(shifty, { bows: false })
    expect(abc).toContain('"^III"')
    expect(abc).toContain('"^I"')
    expect(abc).not.toContain('slide')
  })
  it('toAbc: tắt nhãn thế tay bằng positions:false; bài không có thế tay không có nhãn', () => {
    expect(toAbc(shifty, { positions: false })).not.toMatch(/III|slide/)
    expect(toAbc(make({ notes: [n('A4', 4)] }))).not.toMatch(/\^|slide/)
  })
  it('abcjs đọc được chuỗi có nhãn và đường đổi thế, không cảnh báo, đủ số nốt', () => {
    const tune = ABCJS.parseOnly(toAbc(shifty))[0]
    expect(tune?.warnings ?? []).toEqual([])
    const lines = (tune?.lines ?? []) as { staff?: { voices: { el_type: string }[][] }[] }[]
    expect(lines.flatMap((l) => l.staff?.[0]?.voices[0] ?? []).filter((e) => e.el_type === 'note')).toHaveLength(4)
  })
})

describe('ký hiệu rung ngón "vib." (SPEC §12.1)', () => {
  const notes = [n('E5', 4, { position: 3 }), n('E5', 2, { position: 3 }), n('E5', 1, { position: 3 }), n('E5', 1, { position: 3 })]
  const count = (abc: string) => (abc.match(/vib\./g) ?? []).length

  it('chỉ nốt ≥ 2 phách của bài có cờ vibrato; nhãn thế tay đi cùng', () => {
    const abc = toAbc(make({ stage: 7, vibrato: true, notes }), PLAIN)
    expect(count(abc)).toBe(2)
    expect(abc).toContain('"^III vib."')
    expect(abc).toContain('"^vib."')
  })
  it('bài không có cờ, hoặc tắt bằng tuỳ chọn → không có "vib."', () => {
    expect(count(toAbc(make({ notes }), PLAIN))).toBe(0)
    expect(count(toAbc(make({ vibrato: true, notes }), { ...PLAIN, vibrato: false }))).toBe(0)
  })
  it('abcjs đọc được chuỗi có chú thích', () => {
    const tune = ABCJS.parseOnly(toAbc(make({ vibrato: true, notes }), PLAIN))[0]
    expect(tune).toBeDefined()
  })
})

describe('sliceBars (SPEC §14.2)', () => {
  const ex = make({ meter: [4, 4], notes: [n('A4'), n('B4'), n('C#5'), n('D5'), n('E5', 2), rest(2), n('A4', 3), rest(1)] })
  it('cắt đúng các nốt của khoảng ô và nhớ vị trí đầu', () => {
    const s = sliceBars(ex, 2, 2)
    expect(s.offset).toBe(4)
    expect(s.exercise.notes.map((x) => x.midi)).toEqual([parseNote('E5'), null])
    expect(s.exercise.meter).toEqual([4, 4])
    expect(barCount(s.exercise)).toBe(1)
  })
  it('hai ô liền nhau, cả bài, và không đổi bài gốc', () => {
    expect(sliceBars(ex, 1, 3).exercise.notes).toHaveLength(ex.notes.length)
    expect(sliceBars(ex, 1, 1).exercise.notes).toHaveLength(4)
    expect(sliceBars(ex, 3, 3).offset).toBe(6)
    expect(ex.notes).toHaveLength(8)
  })
  it('nốt nối qua vạch nhịp thuộc ô bắt đầu', () => {
    const tied = make({ meter: [4, 4], notes: [n('A4', 3), n('B4', 2), n('C#5', 3)] })
    // B4 bắt đầu ở phách 3 (ô 1) nhưng kéo sang ô 2.
    expect(barIndexOfNotes(tied)).toEqual([0, 0, 1])
    expect(sliceBars(tied, 1, 1).exercise.notes.map((x) => x.midi)).toEqual([parseNote('A4'), parseNote('B4')])
    expect(sliceBars(tied, 2, 2).exercise.notes.map((x) => x.midi)).toEqual([parseNote('C#5')])
  })
  it('dấu lặng được giữ trong đoạn', () => {
    expect(sliceBars(ex, 2, 3).exercise.notes.some((x) => x.midi === null)).toBe(true)
  })
  it('ô ngoài khoảng, đảo ngược hoặc không nguyên → RangeError rõ ràng', () => {
    expect(() => sliceBars(ex, 0, 1)).toThrow(RangeError)
    expect(() => sliceBars(ex, 1, 4)).toThrow(/3 bars/)
    expect(() => sliceBars(ex, 3, 2)).toThrow(RangeError)
    expect(() => sliceBars(ex, 1.5, 2)).toThrow(RangeError)
  })
  it('ô không có nốt nào bắt đầu → RangeError', () => {
    const long = make({ meter: [4, 4], notes: [n('A4', 4), n('B4', 8), n('C#5', 4)] })
    expect(barCount(long)).toBe(4)
    expect(() => sliceBars(long, 3, 3)).toThrow(/No note starts/)
  })
  it('dấu luyến bị cắt ở biên đoạn thì bỏ, luyến trọn vẹn thì giữ', () => {
    const slurred = make({ meter: [4, 4], notes: [n('A4', 1, { slur: 'start' }), n('B4', 1), n('C#5', 1), n('D5', 1, { slur: 'end' }), n('E5', 1, { slur: 'start' }), n('F#5', 1, { slur: 'end' }), n('E5', 2)] })
    expect(sliceBars(slurred, 1, 1).exercise.notes.map((x) => x.slur)).toEqual(['start', undefined, undefined, 'end'])
    // Cắt giữa luyến (chỉ ô 2): "end" mồ côi bị bỏ, không để lại "start" treo.
    const cut = make({ meter: [2, 4], notes: [n('A4', 1, { slur: 'start' }), n('B4', 1), n('C#5', 1), n('D5', 1, { slur: 'end' })] })
    expect(sliceBars(cut, 2, 2).exercise.notes.map((x) => x.slur)).toEqual([undefined, undefined])
    expect(sliceBars(cut, 1, 1).exercise.notes.map((x) => x.slur)).toEqual([undefined, undefined])
  })
})
