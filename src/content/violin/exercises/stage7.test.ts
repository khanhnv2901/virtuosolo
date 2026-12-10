import { describe, expect, it } from 'vitest'
import { toAbc, totalBeats } from '../../../music/exercise'
import { fingerFor } from '../../../music/violin'
import { parseNote } from '../../../music/notes'
import { getExercise } from '..'
import { stage7Exercises } from './stage7'

const IDS = ['vib-pulse-e5', 'vib-long-a-pos3', 'vib-long-d-pos3', 'vib-long-a-pos1', 'song-ode-g-pos3-vib']
const PITCH = (spec: string): number[] => spec.split(' ').map(parseNote)

describe('bài tập Chặng 7 (SPEC §12.5)', () => {
  it('đúng năm id cố định, thuộc Chặng 7, đều có cờ vibrato', () => {
    expect(stage7Exercises.map((e) => e.id)).toEqual(IDS)
    for (const e of stage7Exercises) {
      expect(e.stage).toBe(7)
      expect(e.vibrato).toBe(true)
    }
  })
  it('mọi nốt: dây/ngón khớp fingerFor theo đúng thế của nốt', () => {
    let checked = 0
    for (const e of stage7Exercises) {
      for (const n of e.notes) {
        if (n.midi === null) continue
        expect(n.string, e.id).toBeDefined()
        expect(n.finger, e.id).toBeDefined()
        expect(fingerFor(n.midi, n.string!, n.position ?? 1), `${e.id}: ${n.midi} ${n.string}${n.finger}`).toBe(n.finger)
        checked++
      }
    }
    expect(checked).toBeGreaterThan(40)
  })
  it('vib-pulse-e5: Mi5 ngón 2 dây La thế 3, nốt tròn lặp 8 ô nhịp, 4/4, 60 BPM (40–80)', () => {
    const e = getExercise('vib-pulse-e5')!
    expect(e.notes).toHaveLength(8)
    expect(e.notes.every((n) => n.midi === parseNote('E5') && n.string === 'A' && n.finger === 2 && n.position === 3 && n.beats === 4)).toBe(true)
    expect(e.meter).toEqual([4, 4])
    expect([e.bpm, e.bpmMin, e.bpmMax]).toEqual([60, 40, 80])
    expect(totalBeats(e)).toBe(32)
  })
  it('vib-long-a-pos3: Rê5 Mi5 Fa♯5 Sol5 rồi xuống, ngón 1–4, nốt tròn', () => {
    const e = getExercise('vib-long-a-pos3')!
    expect(e.notes.map((n) => n.midi)).toEqual(PITCH('D5 E5 F#5 G5 F#5 E5 D5'))
    expect(e.notes.map((n) => n.finger)).toEqual([1, 2, 3, 4, 3, 2, 1])
    expect(e.notes.every((n) => n.beats === 4 && n.string === 'A' && n.position === 3)).toBe(true)
  })
  it('vib-long-d-pos3: Sol4 La4 Si4 rồi xuống, ngón 1–3, thế 3', () => {
    const e = getExercise('vib-long-d-pos3')!
    expect(e.notes.map((n) => n.midi)).toEqual(PITCH('G4 A4 B4 A4 G4'))
    expect(e.notes.map((n) => n.finger)).toEqual([1, 2, 3, 2, 1])
    expect(e.notes.every((n) => n.beats === 4 && n.string === 'D' && n.position === 3)).toBe(true)
  })
  it('vib-long-a-pos1: Si4 Đô♯5 Rê5 rồi xuống, ngón 1–3, thế 1', () => {
    const e = getExercise('vib-long-a-pos1')!
    expect(e.notes.map((n) => n.midi)).toEqual(PITCH('B4 C#5 D5 C#5 B4'))
    expect(e.notes.map((n) => n.finger)).toEqual([1, 2, 3, 2, 1])
    expect(e.notes.every((n) => n.beats === 4 && n.string === 'A' && (n.position ?? 1) === 1)).toBe(true)
  })
  it('song-ode-g-pos3-vib dùng chung dữ liệu nốt với song-ode-g-pos3, chỉ thêm cờ vibrato', () => {
    const vib = getExercise('song-ode-g-pos3-vib')!
    const base = getExercise('song-ode-g-pos3')!
    expect(vib.notes).toEqual(base.notes)
    expect([vib.key, vib.meter, vib.bpm, vib.bpmMin, vib.bpmMax]).toEqual([base.key, base.meter, base.bpm, base.bpmMin, base.bpmMax])
    expect(base.vibrato).toBeUndefined()
    expect(vib.vibrato).toBe(true)
    expect(vib.origin).toBe(base.origin)
  })
  it('bài tập Chặng 7: bản nhạc sinh ra có "vib." trên nốt dài và không thêm giai điệu mới', () => {
    expect((toAbc(getExercise('vib-long-a-pos3')!).match(/vib\./g) ?? []).length).toBe(7)
    expect(stage7Exercises.filter((e) => e.kind === 'song')).toHaveLength(1)
  })
})
