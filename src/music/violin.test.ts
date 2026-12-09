import { describe, expect, it } from 'vitest'
import { FINGER_PATTERNS, VIOLIN_STRINGS, fingerPosition, firstPositionMap, fretFraction, nearestString } from './violin'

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
    expect(p.note.solfege).toBe('Si♭3')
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
