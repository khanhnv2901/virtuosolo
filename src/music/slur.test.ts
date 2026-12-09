import ABCJS from 'abcjs'
import { describe, expect, it } from 'vitest'
import { getExercise, getExercises } from '../content/violin'
import { SLUR_BASE_IDS } from '../content/violin/exercises/stage5'
import { slurVariant, toAbc, totalBeats, type Exercise } from './exercise'
import { parseNote } from './notes'

const n = (name: string, beats = 1) => ({ midi: parseNote(name), beats, string: 'A' as const, finger: 0 as const })

describe('slurVariant — biến thể luyến sinh từ âm giai gốc (SPEC §10.4)', () => {
  const base: Exercise = {
    id: 'b',
    title: 'B',
    kind: 'scale',
    stage: 3,
    key: 'A',
    meter: [4, 4],
    bpm: 60,
    bpmMin: 40,
    bpmMax: 90,
    notes: ['A4', 'B4', 'C#5', 'D5', 'E5', 'F#5', 'G#5', 'A5', 'G#5', 'F#5'].map((x) => n(x)),
  }

  it('luyến 2: từng cặp một dấu luyến, vĩ xuống/lên luân phiên', () => {
    const v = slurVariant(base, 2, { id: 'b-slur2', title: 'B — slur 2' })
    expect(v.notes.map((x) => x.slur ?? '-')).toEqual(['start', 'end', 'start', 'end', 'start', 'end', 'start', 'end', 'start', 'end'])
    expect(v.notes.filter((x) => x.bow).map((x) => x.bow)).toEqual(['down', 'up', 'down', 'up', 'down'])
    expect(v.id).toBe('b-slur2')
    expect(v.title).toBe('B — slur 2')
  })
  it('luyến 4: nhóm bốn nốt; nốt lẻ ở cuối không luyến và có vĩ riêng', () => {
    const v = slurVariant(base, 4, { id: 'b-slur4', title: 't' })
    expect(v.notes.map((x) => x.slur ?? '-')).toEqual(['start', '-', '-', 'end', 'start', '-', '-', 'end', 'start', 'end'])
    expect(v.notes.filter((x) => x.bow).map((x) => x.bow)).toEqual(['down', 'up', 'down'])
  })
  it('một nốt lẻ cuối không có dấu luyến (không luyến một nốt)', () => {
    const v = slurVariant({ ...base, notes: base.notes.slice(0, 5) }, 4, { id: 'x', title: 'x' })
    expect(v.notes.map((x) => x.slur ?? '-')).toEqual(['start', '-', '-', 'end', '-'])
    expect(v.notes[4]?.bow).toBe('up')
  })
  it('giữ nguyên cao độ, độ dài, dây, ngón; không đổi bài gốc', () => {
    const before = JSON.stringify(base)
    const v = slurVariant(base, 2, { id: 'x', title: 'x' })
    expect(JSON.stringify(base)).toBe(before)
    expect(v.notes.map((x) => [x.midi, x.beats, x.string, x.finger])).toEqual(base.notes.map((x) => [x.midi, x.beats, x.string, x.finger]))
    expect(totalBeats(v)).toBe(totalBeats(base))
  })
  it('dấu lặng cắt nhóm luyến và đặt lại vĩ về xuống; bài gốc có luyến/vĩ cũ thì được thay mới', () => {
    const withRest: Exercise = {
      ...base,
      notes: [{ ...n('A4'), slur: 'start' as const, bow: 'up' as const }, { ...n('B4'), slur: 'end' as const }, { midi: null, beats: 1 }, n('C#5'), n('D5'), n('E5')],
    }
    const v = slurVariant(withRest, 2, { id: 'x', title: 'x' })
    expect(v.notes.map((x) => x.slur ?? '-')).toEqual(['start', 'end', '-', 'start', 'end', '-'])
    expect(v.notes.map((x) => x.bow ?? '-')).toEqual(['down', '-', '-', 'down', '-', 'up'])
    // dấu lặng không bị trùm
    expect(v.notes[2]?.slur).toBeUndefined()
  })
})

describe('các biến thể luyến của âm giai trong nội dung', () => {
  it('mỗi âm giai gốc có luyến 2 và luyến 4, cùng nốt với bài gốc', () => {
    for (const id of SLUR_BASE_IDS) {
      const base = getExercise(id)
      expect(base, id).toBeDefined()
      for (const size of [2, 4]) {
        const v = getExercise(`${id}-slur${size}`)
        expect(v, `${id}-slur${size}`).toBeDefined()
        expect(v?.notes.map((x) => x.midi)).toEqual(base?.notes.map((x) => x.midi))
        expect(v?.kind).toBe('scale')
        expect(v?.key).toBe(base?.key)
        expect(v?.title).toContain(size === 2 ? 'luyến 2' : 'luyến 4')
        expect(v?.notes.some((x) => x.slur === 'start')).toBe(true)
      }
    }
  })
  it('abcjs vẽ được bản ABC của biến thể, không cảnh báo', () => {
    for (const ex of getExercises().filter((e) => /-slur[24]$/.test(e.id))) {
      const tune = ABCJS.parseOnly(toAbc(ex))[0]
      expect(tune?.warnings ?? [], ex.id).toEqual([])
    }
  })
})

describe('bài tập Chặng 5 theo đặc tả', () => {
  const fingering = (id: string) => (getExercise(id)?.notes ?? []).filter((x) => x.midi !== null).map((x) => `${x.string}${x.finger}`)
  it('hợp âm rải La trưởng: A4 C♯5 E5 A5 → dây La 0, 2; dây Mi 0, 3', () => {
    expect(getExercise('arp-a-major')?.notes.slice(0, 4).map((x) => [x.midi, x.string, x.finger])).toEqual([
      [parseNote('A4'), 'A', 0],
      [parseNote('C#5'), 'A', 2],
      [parseNote('E5'), 'E', 0],
      [parseNote('A5'), 'E', 3],
    ])
  })
  it('hợp âm rải Rê trưởng: D4 F♯4 A4 D5', () => {
    expect(fingering('arp-d-major').slice(0, 4)).toEqual(['D0', 'D2', 'A0', 'A3'])
  })
  it('hợp âm rải Sol trưởng hai quãng tám: G 0,2; D 0,3; A 1,3; E 2 thấp', () => {
    expect(fingering('arp-g-major-2oct').slice(0, 7)).toEqual(['G0', 'G2', 'D0', 'D3', 'A1', 'A3', 'E2'])
    expect(getExercise('arp-g-major-2oct')?.notes.slice(0, 7).map((x) => x.midi)).toEqual(['G3', 'B3', 'D4', 'G4', 'B4', 'D5', 'G5'].map(parseNote))
  })
  it('Đô trưởng: dây Sol ngón 3, dây Rê 0 1 2(thấp) 3, dây La 0 1 2(thấp)', () => {
    expect(fingering('scale-c-major-1oct').slice(0, 8)).toEqual(['G3', 'D0', 'D1', 'D2', 'D3', 'A0', 'A1', 'A2'])
    expect(getExercise('scale-c-major-1oct')?.notes.slice(0, 8).map((x) => x.midi)).toEqual(['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'].map(parseNote))
    expect(fingering('arp-c-major').slice(0, 4)).toEqual(['G3', 'D1', 'D3', 'A2'])
  })
  it('có đủ bốn hợp âm rải, loại arpeggio, ở Chặng 5', () => {
    for (const id of ['arp-a-major', 'arp-d-major', 'arp-g-major-2oct', 'arp-c-major']) {
      expect(getExercise(id)?.kind).toBe('arpeggio')
      expect(getExercise(id)?.stage).toBe(5)
    }
  })
})

describe('biến thể luyến không dài quá 4 phách một đường vĩ', () => {
  it('âm giai La và Rê trưởng sinh từ bản nốt đen; luyến 2 = 2 phách, luyến 4 = 4 phách một vĩ', () => {
    for (const id of ['scale-a-major-1oct', 'scale-d-major-1oct']) {
      expect(getExercise(`${id}-quarters`)?.notes.every((x) => x.beats <= 2)).toBe(true)
      for (const size of [2, 4]) {
        const v = getExercise(`${id}-slur${size}`)
        let beats = 0
        let max = 0
        for (const x of v?.notes ?? []) {
          if (x.slur === 'start' || (!x.slur && x.bow)) beats = 0
          beats += x.beats
          if (x.slur === 'end' || (!x.slur && x.bow)) max = Math.max(max, beats)
        }
        expect(max, `${id} luyến ${size}`).toBeLessThanOrEqual(4)
      }
    }
  })
})
