import { describe, expect, it } from 'vitest'
import { positionLabels } from '../../../music/exercise'
import { fingerFor } from '../../../music/violin'
import { parseNote } from '../../../music/notes'
import { getExercise } from '..'
import { stage6Exercises } from './stage6'

const IDS = ['pos3-a-string', 'pos3-d-string', 'shift-1-a', 'shift-2-a', 'scale-g-major-pos3', 'song-ode-g-pos3']
const PITCH = (spec: string): number[] => spec.split(' ').map(parseNote)

describe('bài tập Chặng 6 (SPEC §11.2)', () => {
  it('đúng sáu id cố định, đều thuộc Chặng 6, tempo 50–60 BPM, bpmMin 40', () => {
    expect(stage6Exercises.map((e) => e.id)).toEqual(IDS)
    for (const e of stage6Exercises) {
      expect(e.stage).toBe(6)
      expect(e.bpmMin).toBe(40)
      expect(e.bpm).toBeGreaterThanOrEqual(50)
      expect(e.bpm).toBeLessThanOrEqual(60)
    }
  })
  it('mọi nốt: dây/ngón khớp fingerFor theo đúng thế của nốt (bắt lỗi soạn ngón sai)', () => {
    let checked = 0
    for (const e of stage6Exercises) {
      for (const n of e.notes) {
        if (n.midi === null) continue
        expect(n.string, e.id).toBeDefined()
        expect(n.finger, e.id).toBeDefined()
        expect(fingerFor(n.midi, n.string!, n.position ?? 1), `${e.id}: ${n.midi} ${n.string}${n.finger} thế ${n.position ?? 1}`).toBe(n.finger)
        checked++
      }
    }
    expect(checked).toBeGreaterThan(80)
  })
  it('pos3-a-string: D5 E5 F♯5 G5 lên xuống, ngón 1–4 trên dây A, thế 3', () => {
    const ex = getExercise('pos3-a-string')!
    expect(ex.notes.map((n) => n.midi)).toEqual(PITCH('D5 E5 F#5 G5 F#5 E5 D5'))
    expect(ex.notes.map((n) => n.finger)).toEqual([1, 2, 3, 4, 3, 2, 1])
    expect(new Set(ex.notes.map((n) => n.string))).toEqual(new Set(['A']))
    expect(new Set(ex.notes.map((n) => n.position))).toEqual(new Set([3]))
  })
  it('pos3-d-string: G4 A4 B4 C5 lên xuống, ngón 1–4 trên dây D, thế 3', () => {
    const ex = getExercise('pos3-d-string')!
    expect(ex.notes.map((n) => n.midi)).toEqual(PITCH('G4 A4 B4 C5 B4 A4 G4'))
    expect(ex.notes.map((n) => n.finger)).toEqual([1, 2, 3, 4, 3, 2, 1])
    expect(new Set(ex.notes.map((n) => n.string))).toEqual(new Set(['D']))
    expect(new Set(ex.notes.map((n) => n.position))).toEqual(new Set([3]))
  })
  it('shift-1-a: B4 (thế 1) ↔ D5 (thế 3), cùng ngón 1 trên dây A; nốt tròn rồi nốt trắng', () => {
    const ex = getExercise('shift-1-a')!
    expect(new Set(ex.notes.map((n) => n.midi))).toEqual(new Set(PITCH('B4 D5')))
    for (const n of ex.notes) {
      expect([n.string, n.finger]).toEqual(['A', 1])
      expect(n.position ?? 1).toBe(n.midi === parseNote('D5') ? 3 : 1)
    }
    expect(ex.notes.map((n) => n.beats)).toEqual([4, 4, 4, 4, 2, 2, 2, 2, 4])
  })
  it('shift-2-a: C♯5 (thế 1) ↔ E5 (thế 3), cùng ngón 2 trên dây A (E5 không phải dây Mi buông)', () => {
    const ex = getExercise('shift-2-a')!
    expect(new Set(ex.notes.map((n) => n.midi))).toEqual(new Set(PITCH('C#5 E5')))
    for (const n of ex.notes) {
      expect([n.string, n.finger]).toEqual(['A', 2])
      expect(n.position ?? 1).toBe(n.midi === parseNote('E5') ? 3 : 1)
    }
    expect(ex.notes.map((n) => n.beats)).toEqual([4, 4, 4, 4, 2, 2, 2, 2, 4])
  })
  it('bài đổi thế: `shift` đánh dấu đúng các nốt đổi thế (và chỉ các nốt đó); nhãn III/I xen kẽ', () => {
    for (const id of ['shift-1-a', 'shift-2-a']) {
      const ex = getExercise(id)!
      let prev = 1
      ex.notes.forEach((n, i) => {
        const pos = n.position ?? 1
        expect(n.shift === true, `${id} nốt ${i}`).toBe(i > 0 && pos !== prev)
        prev = pos
      })
      const labels = positionLabels(ex).filter((l) => l !== null)
      expect(labels).toEqual(labels.map((_, i) => (i % 2 === 0 ? 'III' : 'I')))
      expect(labels.length).toBe(ex.notes.filter((n) => n.shift).length)
    }
  })
  it('scale-g-major-pos3: Sol trưởng một quãng tám, G4–C5 dây D, D5–G5 dây A, hoàn toàn ở thế 3, không dây buông, không đổi thế', () => {
    const ex = getExercise('scale-g-major-pos3')!
    expect(ex.notes.map((n) => n.midi)).toEqual(PITCH('G4 A4 B4 C5 D5 E5 F#5 G5 F#5 E5 D5 C5 B4 A4 G4'))
    expect(ex.notes.map((n) => n.finger)).toEqual([1, 2, 3, 4, 1, 2, 3, 4, 3, 2, 1, 4, 3, 2, 1])
    expect(ex.notes.map((n) => n.string)).toEqual(['D', 'D', 'D', 'D', 'A', 'A', 'A', 'A', 'A', 'A', 'A', 'D', 'D', 'D', 'D'])
    expect(ex.notes.every((n) => n.position === 3 && n.shift === undefined)).toBe(true)
    // Âm giai trưởng: khoảng cách giữa các nốt T T ½ T T T ½
    const up = ex.notes.slice(0, 8).map((n) => n.midi as number)
    expect(up.slice(1).map((m, i) => m - (up[i] as number))).toEqual([2, 2, 1, 2, 2, 2, 1])
  })
  it('song-ode-g-pos3: CÙNG cao độ và trường độ với song-ode-g; D4 là dây Rê buông; mọi nốt ở thế 3', () => {
    const a = getExercise('song-ode-g')!
    const b = getExercise('song-ode-g-pos3')!
    expect(b.notes.map((n) => [n.midi, n.beats])).toEqual(a.notes.map((n) => [n.midi, n.beats]))
    expect(b.kind).toBe('song')
    expect(b.key).toBe('G')
    expect(b.notes.every((n) => n.position === 3)).toBe(true)
    const expected: Record<number, [string, number]> = {
      [parseNote('G4')]: ['D', 1],
      [parseNote('A4')]: ['D', 2],
      [parseNote('B4')]: ['D', 3],
      [parseNote('C5')]: ['D', 4],
      [parseNote('D5')]: ['A', 1],
      [parseNote('D4')]: ['D', 0],
    }
    for (const n of b.notes) expect([n.string, n.finger], String(n.midi)).toEqual(expected[n.midi as number])
  })
  it('có nguồn gốc và không thêm giai điệu mới nào (chỉ một bài hát, dùng chung dữ liệu nốt)', () => {
    expect(getExercise('song-ode-g-pos3')?.origin?.length ?? 0).toBeGreaterThan(5)
    expect(stage6Exercises.filter((e) => e.kind === 'song')).toHaveLength(1)
  })
})
