import { describe, expect, it } from 'vitest'
import ABCJS from 'abcjs'
import { barCount, beatsPerBar, isKnownKey, toAbc, totalBeats, type ExerciseNote } from '../../../music/exercise'
import { parseNote } from '../../../music/notes'
import { VIOLIN_STRINGS, fingerFor } from '../../../music/violin'
import { METERS } from '../../../audio/metronome/scheduler'
import { notes } from './dsl'
import { exerciseData as exercises } from './index'
import { getExercise } from '..'

const LOW = parseNote('G3')
const HIGH = parseNote('B5')

describe('dsl notes()', () => {
  it('tự chọn dây và ngón', () => {
    const [a4, b4, c5, d5, g4, e5, g3, d4] = notes('A4 B4 C5 D5 G4 E5 G3 D4')
    expect([a4?.string, a4?.finger]).toEqual(['A', 0])
    expect([b4?.string, b4?.finger]).toEqual(['A', 1])
    expect([c5?.string, c5?.finger]).toEqual(['A', 2])
    expect([d5?.string, d5?.finger]).toEqual(['A', 3])
    expect([g4?.string, g4?.finger]).toEqual(['D', 3])
    expect([e5?.string, e5?.finger]).toEqual(['E', 0])
    expect([g3?.string, g3?.finger]).toEqual(['G', 0])
    expect([d4?.string, d4?.finger]).toEqual(['D', 0])
  })
  it('ép dây và ngón, luyến, lặng, phách lẻ', () => {
    const out = notes('(A4:.5 B4:1.5) R:2 E5:3@A4')
    expect(out[0]).toMatchObject({ beats: 0.5, slur: 'start' })
    expect(out[1]).toMatchObject({ beats: 1.5, slur: 'end' })
    expect(out[2]).toEqual({ midi: null, beats: 2 })
    expect(out[3]).toMatchObject({ string: 'A', finger: 4, beats: 3 })
  })
  it('vĩ luân phiên, nốt trong luyến không có dấu vĩ, lặng đặt lại', () => {
    const out = notes('A4 A4 (A4 B4) A4 R A4', { bows: true })
    expect(out.map((n) => n.bow)).toEqual(['down', 'up', 'down', undefined, 'up', undefined, 'down'])
  })
  it('báo lỗi nốt sai cú pháp / luyến chưa đóng', () => {
    expect(() => notes('H4')).toThrow()
    expect(() => notes('(A4 B4')).toThrow()
    expect(() => notes('A4) B4')).toThrow()
  })
})

describe('bài tập', () => {
  it('id duy nhất và có tra cứu', () => {
    const ids = exercises.map((e) => e.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(getExercise('song-twinkle-a')?.kind).toBe('song')
    expect(getExercise('khong-co')).toBeUndefined()
  })
  it('có đủ các bài của chặng 2–4', () => {
    for (const stage of [2, 3, 4]) expect(exercises.some((e) => e.stage === stage)).toBe(true)
    for (const kind of ['open', 'pattern', 'scale', 'song']) expect(exercises.some((e) => e.kind === kind)).toBe(true)
  })

  for (const ex of exercises) {
    describe(ex.id, () => {
      it('tổng phách khớp số ô nhịp', () => {
        const per = beatsPerBar(ex)
        expect(totalBeats(ex) % per).toBeCloseTo(0, 9)
        expect(barCount(ex)).toBeGreaterThan(0)
      })
      it('nhịp có trong bộ metronome, giọng hợp lệ, tempo hợp lệ và chậm', () => {
        expect(METERS.some((m) => m.id === `${ex.meter[0]}/${ex.meter[1]}`)).toBe(true)
        expect(isKnownKey(ex.key)).toBe(true)
        expect(ex.bpmMin).toBeLessThanOrEqual(ex.bpm)
        expect(ex.bpm).toBeLessThanOrEqual(ex.bpmMax)
        expect(ex.bpm).toBeLessThanOrEqual(72)
        expect(ex.bpmMin).toBeGreaterThanOrEqual(30)
      })
      it('mọi nốt nằm trong tầm đàn (G3–B5); dây/ngón/thế khớp cao độ theo fingerFor', () => {
        for (const n of ex.notes) {
          expect(n.beats).toBeGreaterThan(0)
          if (n.midi === null) {
            expect(n.string).toBeUndefined()
            continue
          }
          expect(n.midi).toBeGreaterThanOrEqual(LOW)
          expect(n.midi).toBeLessThanOrEqual(HIGH)
          expect(n.string).toBeDefined()
          expect(n.finger).toBeDefined()
          const s = VIOLIN_STRINGS.find((x) => x.id === n.string)
          expect(s).toBeDefined()
          const pos = n.position ?? 1
          expect(fingerFor(n.midi, n.string as 'G' | 'D' | 'A' | 'E', pos), `nốt ${n.midi} không khớp dây ${n.string} ngón ${n.finger} thế ${pos}`).toBe(n.finger)
        }
      })
      it('dấu luyến mở/đóng cân đối, không trùm dấu lặng', () => {
        let open = false
        for (const n of ex.notes) {
          if (n.slur === 'start') {
            expect(open).toBe(false)
            open = true
          }
          if (open) expect(n.midi).not.toBeNull()
          if (n.slur === 'end') {
            expect(open).toBe(true)
            open = false
          }
        }
        expect(open).toBe(false)
      })
      it('abcjs đọc được chuỗi ABC sinh ra, đủ số nốt và lặng, không cảnh báo', () => {
        const tune = ABCJS.parseOnly(toAbc({ ...ex, title: ex.id }))[0]
        expect(tune).toBeDefined()
        expect(tune?.warnings ?? []).toEqual([])
        const lines = (tune?.lines ?? []) as { staff?: { voices: { el_type: string }[][] }[] }[]
        const count = lines.flatMap((l) => l.staff?.[0]?.voices[0] ?? []).filter((e) => e.el_type === 'note').length
        expect(count).toBe(ex.notes.length)
      })
      if (ex.kind === 'song') {
        it('bài hát có nguồn gốc', () => {
          expect(getExercise(ex.id)?.origin?.length ?? 0).toBeGreaterThan(5)
        })
      }
    })
  }
})

/** Kiểm tra ĐỘC LẬP việc chép giai điệu: so khoảng cách giữa các nốt và độ dài với bản gốc viết ở giọng Đô trưởng. */
function reference(spec: string): { steps: number[]; beats: number[] } {
  const parsed = spec.split(/\s+/).filter(Boolean).map((tok) => {
    const [name, len] = tok.split(':') as [string, string | undefined]
    return { midi: parseNote(name), beats: len === undefined ? 1 : Number(len) }
  })
  return summary(parsed)
}
function summary(list: { midi: number | null; beats: number }[] | ExerciseNote[]): { steps: number[]; beats: number[] } {
  const steps: number[] = []
  for (let i = 1; i < list.length; i++) steps.push((list[i]?.midi as number) - (list[i - 1]?.midi as number))
  return { steps, beats: list.map((n) => n.beats) }
}

describe('chép giai điệu đúng nốt (so với bản gốc ở Đô trưởng)', () => {
  const REF: Record<string, string> = {
    'song-twinkle-a':
      'C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2 G4 G4 F4 F4 E4 E4 D4:2 G4 G4 F4 F4 E4 E4 D4:2 C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2',
    'song-hot-cross-buns-a': 'E4 D4 C4:2 E4 D4 C4:2 C4:.5 C4:.5 C4:.5 C4:.5 D4:.5 D4:.5 D4:.5 D4:.5 E4 D4 C4:2',
    'song-au-clair-a': 'C4 C4 C4 D4 E4:2 D4:2 C4 E4 D4 D4 C4:4',
    'song-frere-jacques-d':
      'C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4:2 E4 F4 G4:2 G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 C4 G3 C4:2 C4 G3 C4:2',
    'song-mary-d': 'E4 D4 C4 D4 E4 E4 E4:2 D4 D4 D4:2 E4 G4 G4:2 E4 D4 C4 D4 E4 E4 E4 E4 D4 D4 E4 D4 C4:4',
    'song-ode-g-pos3':
      'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:.5 D4:2 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:.5 C4:2 D4 D4 E4 C4 D4 E4:.5 F4:.5 E4 C4 D4 E4:.5 F4:.5 E4 D4 C4 D4 G3:2 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:.5 C4:2',
    'song-ode-g':
      'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:.5 D4:2 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:.5 C4:2 D4 D4 E4 C4 D4 E4:.5 F4:.5 E4 C4 D4 E4:.5 F4:.5 E4 D4 C4 D4 G3:2 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:.5 C4:2',
  }
  // Bản có rung ngón (Chặng 7) cùng nốt với bản thế 3.
  REF['song-ode-g-pos3-vib'] = REF['song-ode-g-pos3'] as string
  for (const [id, ref] of Object.entries(REF)) {
    it(id, () => {
      const ex = getExercise(id)
      expect(ex).toBeDefined()
      expect(summary(ex?.notes ?? [])).toEqual(reference(ref))
    })
  }
  it('mọi bài hát đều có bản đối chiếu', () => {
    for (const ex of exercises.filter((e) => e.kind === 'song')) expect(REF[ex.id], ex.id).toBeDefined()
  })
  it('chủ âm đúng giọng (nốt cuối của các bài hát là chủ âm)', () => {
    for (const ex of exercises.filter((e) => e.kind === 'song')) {
      const last = ex.notes[ex.notes.length - 1]?.midi as number
      expect(['A', 'D', 'G'].includes(ex.key)).toBe(true)
      const pc = ((last % 12) + 12) % 12
      expect(pc).toBe({ A: 9, D: 2, G: 7 }[ex.key])
    }
  })
})
