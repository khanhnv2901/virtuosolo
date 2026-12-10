import { describe, expect, it } from 'vitest'
import { getExercise } from '../content/violin'
import { lessonsVi as lessons } from '../content/violin/vi'
import { buildSession, dayOrdinal, type SessionInput } from './session'

const done = (...ids: string[]): SessionInput['lessons'] => Object.fromEntries(ids.map((id) => [id, { checks: [], completedAt: '2026-01-01T00:00:00Z' }]))
const upTo = (lastId: string): SessionInput['lessons'] => {
  const ids: string[] = []
  for (const l of lessons) {
    ids.push(l.id)
    if (l.id === lastId) break
  }
  return done(...ids)
}
const days = (n: number): string[] => Array.from({ length: n }, (_, i) => new Date(Date.UTC(2026, 5, 1 + i)).toISOString().slice(0, 10))
const refs = (plan: ReturnType<typeof buildSession>, block: string): string[] => plan.steps.filter((s) => s.block === block).map((s) => s.ref)

describe('buildSession từ Chặng 6 (SPEC §11.4)', () => {
  // Đã xong 6.3, đang ở 6.4: mọi bài đổi thế + âm giai thế 3 đã được giới thiệu và bài hát đã mở.
  const atSong: SessionInput = { lessons: upTo('6.3'), exercises: {} }
  const finished: SessionInput = { lessons: upTo('6.4'), exercises: {} }

  it('khối Kỹ thuật = một bài đổi thế (luân phiên shift-1-a / shift-2-a theo ngày) + scale-g-major-pos3', () => {
    const shifts = days(6).map((d) => {
      const tech = refs(buildSession(atSong, d, 30), 'technique')
      expect(tech).toHaveLength(2)
      expect(tech[1]).toBe('scale-g-major-pos3')
      expect(['shift-1-a', 'shift-2-a']).toContain(tech[0])
      return tech[0]
    })
    expect(new Set(shifts)).toEqual(new Set(['shift-1-a', 'shift-2-a']))
    for (let i = 1; i < shifts.length; i++) expect(shifts[i]).not.toBe(shifts[i - 1])
  })
  it('đã xong cả Chặng 6 (không còn bài đang dở) vẫn dựng buổi tập chặng 6', () => {
    const plan = buildSession(finished, '2026-06-03', 30)
    expect(plan.phase).toBe('practice')
    expect(refs(plan, 'technique')).toContain('scale-g-major-pos3')
    expect(refs(plan, 'technique').some((r) => r.startsWith('shift-'))).toBe(true)
  })
  it('khối Bài = song-ode-g-pos3 khi đã mở bài 6.4 (đang ở 6.4 hoặc đã xong)', () => {
    for (const d of days(4)) {
      expect(refs(buildSession({ lessons: upTo('6.3'), exercises: {} }, d, 20), 'piece')).toEqual(['song-ode-g-pos3'])
      expect(refs(buildSession(finished, d, 20), 'piece')).toEqual(['song-ode-g-pos3'])
    }
  })
  it('chưa mở 6.4 thì khối Bài là bài học đang dở; chỉ dùng bài tập đã được giới thiệu', () => {
    for (const d of days(6)) {
      const plan = buildSession({ lessons: upTo('6.1'), exercises: {} }, d, 20) // đang ở 6.2
      // như các chặng trước: khối Bài là bài học đang dở, hoặc (cách ngày) một bài hát đã học — không phải bài hát của 6.4
      const piece = plan.steps.find((s) => s.block === 'piece')
      expect(piece && (piece.ref === '6.2' || getExercise(piece.ref)?.kind === 'song')).toBe(true)
      expect(plan.steps.some((s) => s.ref === 'song-ode-g-pos3')).toBe(false)
      expect(plan.steps.some((s) => s.ref === 'scale-g-major-pos3')).toBe(false)
    }
  })
  it('đang ở 6.1 (chưa có bài đổi thế): khối Kỹ thuật dùng bài thế 3 của 6.1', () => {
    const plan = buildSession({ lessons: upTo('5.5'), exercises: {} }, '2026-06-02', 20)
    const tech = refs(plan, 'technique')
    expect(tech.length).toBeGreaterThan(0)
    for (const r of tech) expect(['pos3-a-string', 'pos3-d-string']).toContain(r)
  })
  it('chọn Chặng 6 ở câu hỏi chặng → buổi tập bắt đầu từ bài 6.1 và có bài thế 3', () => {
    const plan = buildSession({ lessons: {}, exercises: {}, startStage: 6 }, '2026-06-02', 20)
    expect(plan.phase).toBe('practice')
    expect(plan.steps.some((s) => s.ref === '0.1')).toBe(false)
    expect(plan.steps.some((s) => s.kind === 'lesson' && s.ref === '6.1') || plan.steps.some((s) => s.ref.startsWith('pos3-'))).toBe(true)
  })
  it('tất định và id bước duy nhất; các chặng trước không bị ảnh hưởng (Chặng 5 vẫn xoay giọng)', () => {
    expect(buildSession(atSong, '2026-06-03', 20)).toEqual(buildSession(atSong, '2026-06-03', 20))
    const plan = buildSession(atSong, '2026-06-03', 30)
    expect(new Set(plan.steps.map((s) => s.id)).size).toBe(plan.steps.length)
    const s5 = buildSession({ lessons: upTo('5.4'), exercises: {} }, '2026-06-01', 20)
    for (const r of refs(s5, 'technique')) expect(['scale', 'arpeggio']).toContain(getExercise(r)?.kind)
    expect(dayOrdinal('2026-06-02') - dayOrdinal('2026-06-01')).toBe(1)
  })
})
