import { describe, expect, it } from 'vitest'
import { parseNote } from './notes'
import { FINGER_PATTERNS, VIOLIN_STRINGS, fingerFor, fingerPosition, firstPositionMap, fretFraction, nearestString, parseNoteParam, thirdPositionMap } from './violin'

describe('violin', () => {
  it('bốn dây G D A E', () => {
    expect(VIOLIN_STRINGS.map((s) => s.noteName)).toEqual(['G3', 'D4', 'A4', 'E5'])
  })
  it('mẫu "2 cao" trên dây La: La Si Đô♯ Rê Mi', () => {
    const a = VIOLIN_STRINGS[2]!
    const names = ([0, 1, 2, 3, 4] as const).map((f) => fingerPosition(a, f, 'high2', 440).note.name)
    expect(names).toEqual(['A4', 'B4', 'C♯5', 'D5', 'E5'])
  })
  it('mẫu "2 thấp" trên dây La: La Si Đô Rê Mi', () => {
    const a = VIOLIN_STRINGS[2]!
    const names = ([0, 1, 2, 3, 4] as const).map((f) => fingerPosition(a, f, 'low2', 440).note.name)
    expect(names).toEqual(['A4', 'B4', 'C5', 'D5', 'E5'])
  })
  it('mẫu "2 thấp" trên dây Sol: ngón 2 viết là Si♭3 (không phải La♯3)', () => {
    const g = VIOLIN_STRINGS[0]!
    const p = fingerPosition(g, 2, 'low2', 440)
    expect(p.note.name).toBe('B♭3')
    expect(p.midi).toBe(58)
    const names = ([0, 1, 2, 3, 4] as const).map((f) => fingerPosition(g, f, 'low2', 440).note.name)
    expect(names).toEqual(['G3', 'A3', 'B♭3', 'C4', 'D4'])
  })
  it('mẫu "2 thấp" trên các dây khác không có dấu hoá: Rê → Fa, La → Đô, Mi → Sol', () => {
    const second = VIOLIN_STRINGS.slice(1).map((s) => fingerPosition(s, 2, 'low2', 440).note.name)
    expect(second).toEqual(['F4', 'C5', 'G5'])
  })
  it('mẫu "2 cao" vẫn dùng dấu thăng (F♯, C♯, G♯)', () => {
    const second = VIOLIN_STRINGS.slice(1).map((s) => fingerPosition(s, 2, 'high2', 440).note.name)
    expect(second).toEqual(['F♯4', 'C♯5', 'G♯5'])
  })
  it('ngón 4 trùng dây buông kế tiếp (G→D, D→A, A→E)', () => {
    const map = firstPositionMap('high2', 440)
    for (let i = 0; i < 3; i++) {
      expect(map[i]![4]!.midi).toBe(VIOLIN_STRINGS[i + 1]!.midi)
    }
  })
  it('mẫu có nửa cung đúng chỗ', () => {
    expect(FINGER_PATTERNS.high2.offsets[3] - FINGER_PATTERNS.high2.offsets[2]).toBe(1)
    expect(FINGER_PATTERNS.low2.offsets[2] - FINGER_PATTERNS.low2.offsets[1]).toBe(1)
  })
  it('vị trí dọc dây tăng đơn điệu, 12 nửa cung = nửa dây', () => {
    expect(fretFraction(0)).toBe(0)
    expect(fretFraction(12)).toBeCloseTo(0.5, 9)
    expect(fretFraction(7)).toBeGreaterThan(fretFraction(5))
  })
  it('nearestString', () => {
    expect(nearestString(440, 440)?.string.id).toBe('A')
    expect(nearestString(200, 440)?.string.id).toBe('G')
    expect(nearestString(1500, 440)).toBeNull()
  })
})

describe('thế 3 và fingerFor (SPEC §11.1)', () => {
  // Bảng cao độ thế 3 chép nguyên từ SPEC §11.1 (ngón 1 → 4), tách khỏi mã nguồn để đối chiếu độc lập.
  const TABLE: Record<'G' | 'D' | 'A' | 'E', string[]> = {
    G: ['C4', 'D4', 'E4', 'F4'],
    D: ['G4', 'A4', 'B4', 'C5'],
    A: ['D5', 'E5', 'F#5', 'G5'],
    E: ['A5', 'B5', 'C#6', 'D6'],
  }
  it('fingerFor khớp bảng thế 3 trên cả bốn dây', () => {
    for (const [string, names] of Object.entries(TABLE) as ['G' | 'D' | 'A' | 'E', string[]][]) {
      names.forEach((name, i) => expect(fingerFor(parseNote(name), string, 3), `${string} ${name}`).toBe(i + 1))
    }
  })
  it('thế 3: dây buông luôn là ngón 0; nốt ngoài tầm tay → null', () => {
    for (const s of VIOLIN_STRINGS) expect(fingerFor(s.midi, s.id, 3)).toBe(0)
    expect(fingerFor(parseNote('B4'), 'A', 3)).toBeNull() // ngón 1 của thế 1
    expect(fingerFor(parseNote('C#5'), 'A', 3)).toBeNull() // ngón 2 của thế 1
    expect(fingerFor(parseNote('F5'), 'A', 3)).toBeNull() // thế 3 là F♯5 (mẫu 3 sát 4)
    expect(fingerFor(parseNote('G#5'), 'A', 3)).toBeNull()
    expect(fingerFor(parseNote('A5'), 'A', 3)).toBeNull() // quá ngón 4
    expect(fingerFor(parseNote('C4'), 'D', 3)).toBeNull() // thấp hơn dây buông
  })
  it('thế 1: hai mẫu ngón, ngón 4, và nốt ngoài tầm tay', () => {
    expect(fingerFor(parseNote('B4'), 'A', 1)).toBe(1)
    expect(fingerFor(parseNote('C5'), 'A', 1)).toBe(2)
    expect(fingerFor(parseNote('C#5'), 'A', 1)).toBe(2)
    expect(fingerFor(parseNote('D5'), 'A', 1)).toBe(3)
    expect(fingerFor(parseNote('E5'), 'A', 1)).toBe(4)
    expect(fingerFor(parseNote('E5'), 'E', 1)).toBe(0)
    expect(fingerFor(parseNote('F5'), 'A', 1)).toBeNull()
    expect(fingerFor(parseNote('D5'), 'A', 3)).toBe(1)
  })
  it('thế 3: ngón 1 ở đúng chỗ ngón 3 của thế 1 (cùng nốt, ngón khác)', () => {
    for (const s of VIOLIN_STRINGS) {
      expect(fingerFor(s.midi + 5, s.id, 3)).toBe(1)
      expect(fingerFor(s.midi + 5, s.id, 1)).toBe(3)
    }
  })
  it('thirdPositionMap: 4 dây × 5 vị trí, tên nốt đúng bảng; E5 ngón 2 dây A trùng dây Mi buông', () => {
    const map = thirdPositionMap(440)
    expect(map).toHaveLength(4)
    expect(map.map((row) => row.slice(1).map((p) => p.note.name))).toEqual([
      ['C4', 'D4', 'E4', 'F4'],
      ['G4', 'A4', 'B4', 'C5'],
      ['D5', 'E5', 'F♯5', 'G5'],
      ['A5', 'B5', 'C♯6', 'D6'],
    ])
    expect(map[2]?.[2]?.hz).toBeCloseTo(659.255, 2)
    expect(map[2]?.[2]?.hz).toBeCloseTo(firstPositionMap('high2', 440)[3]?.[0]?.hz ?? 0, 6)
  })
})

describe('parseNoteParam (Âm nền ?not=)', () => {
  it('nhận midi nguyên trong tầm đàn G3…E7', () => {
    expect(parseNoteParam('76')).toBe(76)
    expect(parseNoteParam('55')).toBe(55)
    expect(parseNoteParam('100')).toBe(100)
  })
  it.each([[null], [undefined], [''], ['54'], ['101'], ['76.5'], ['-70'], ['abc'], ['7e1'], ['076x'], [' 76']])('bỏ qua giá trị sai %j', (v) => {
    expect(parseNoteParam(v as string | null | undefined)).toBeNull()
  })
})
