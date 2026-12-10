import { describe, expect, it } from 'vitest'
import { getExercise } from '../content/violin'
import { lessonsVi as lessons } from '../content/violin/vi'
import { currentLessonId } from './progress'
import { buildSession, dayOrdinal, STAGE5_KEYS, type SessionInput } from './session'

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

describe('buildSession từ Chặng 5 (SPEC §10.4)', () => {
  // Đang ở bài 5.5 (chưa xong): vẫn là Chặng 5. Xong 5.5 thì đã sang Chặng 6 (xem session.stage6.test.ts).
  const all: SessionInput = { lessons: upTo('5.4'), exercises: {} }

  it('khối Kỹ thuật dùng hợp âm rải / âm giai của một giọng, mỗi ngày một giọng xoay vòng', () => {
    const keys = days(8).map((d) => {
      const plan = buildSession(all, d, 20)
      const tech = plan.steps.filter((s) => s.block === 'technique').map((s) => getExercise(s.ref))
      expect(tech.length).toBeGreaterThan(0)
      const set = new Set(tech.map((e) => e?.key))
      expect(set.size, d).toBe(1) // cả khối dùng cùng một giọng
      for (const e of tech) expect(['scale', 'arpeggio']).toContain(e?.kind)
      return [...set][0]
    })
    // 4 giọng, mỗi ngày một giọng, lặp lại sau 4 ngày
    expect(new Set(keys.slice(0, 4)).size).toBe(4)
    expect(keys.slice(0, 4)).toEqual(keys.slice(4, 8))
    for (const k of keys) expect(STAGE5_KEYS as readonly (string | undefined)[]).toContain(k)
    // ngày liền nhau thì giọng khác nhau
    for (let i = 1; i < keys.length; i++) expect(keys[i]).not.toBe(keys[i - 1])
  })
  it('tất định: cùng tiến độ + cùng ngày → cùng buổi tập', () => {
    expect(buildSession(all, '2026-06-03', 20)).toEqual(buildSession(all, '2026-06-03', 20))
  })
  it('thứ tự xoay vòng theo số thứ tự ngày', () => {
    const a = buildSession(all, '2026-06-01', 20).steps.filter((s) => s.block === 'technique').map((s) => s.ref)
    const b = buildSession(all, '2026-06-05', 20).steps.filter((s) => s.block === 'technique').map((s) => s.ref)
    expect(dayOrdinal('2026-06-05') - dayOrdinal('2026-06-01')).toBe(4)
    expect(a[0]).toBe(b[0]) // cùng giọng, cùng hợp âm rải
  })
  it('đang ở bài 5.1: chỉ dùng bài tập đã được giới thiệu (hợp âm rải La, âm giai La)', () => {
    for (const d of days(6)) {
      const plan = buildSession({ lessons: upTo('4.5'), exercises: {} }, d, 20)
      const tech = plan.steps.filter((s) => s.block === 'technique')
      for (const s of tech) expect(['arp-d-major', 'arp-g-major-2oct', 'arp-c-major', 'scale-c-major-1oct']).not.toContain(s.ref)
    }
  })
  it('thời lượng khối khớp số phút và id bước duy nhất', () => {
    const plan = buildSession(all, '2026-06-02', 30)
    expect(plan.steps.reduce((a, s) => a + s.minutes, 0)).toBeGreaterThanOrEqual(28)
    expect(new Set(plan.steps.map((s) => s.id)).size).toBe(plan.steps.length)
  })
})

describe('buildSession với chặng người học chọn (SPEC §10.7)', () => {
  it('chưa hoàn thành bài nào + chọn Chặng 4 → buổi tập chặng 4 (không phải bài 0.1)', () => {
    const plan = buildSession({ lessons: {}, exercises: {}, startStage: 4 }, '2026-06-02', 20)
    expect(plan.phase).toBe('practice')
    expect(plan.steps.some((s) => s.ref === '0.1')).toBe(false)
    expect(plan.steps.some((s) => s.kind === 'lesson' && s.ref === '4.1')).toBe(true)
  })
  it('chọn Chặng 1 → buổi tập nền tảng với bài 1.1', () => {
    const plan = buildSession({ lessons: {}, exercises: {}, startStage: 1 }, '2026-06-02', 15)
    expect(plan.phase).toBe('foundation')
    expect(plan.steps.some((s) => s.ref === '1.1')).toBe(true)
  })
  it('đã hoàn thành vài bài thì vẫn tính từ chặng đã chọn (không quay về bài 0.1)', () => {
    const plan = buildSession({ lessons: done('4.1'), exercises: {}, startStage: 4 }, '2026-06-02', 15)
    expect(plan.steps.some((s) => s.ref === '0.1')).toBe(false)
    expect(plan.steps.some((s) => s.ref === '4.2') || plan.phase === 'practice').toBe(true)
    const later = buildSession({ lessons: done('0.1', '5.1'), exercises: {}, startStage: 5 }, '2026-06-02', 15)
    expect(later.steps.some((s) => s.ref === '0.2')).toBe(false)
  })
  it('currentLessonId: bài chưa hoàn thành đầu tiên tại hoặc sau chặng đã chọn', () => {
    expect(currentLessonId({ lessons: done('4.1', '4.2') }, undefined, 4)).toBe('4.3')
    expect(currentLessonId({ lessons: done('4.1') }, undefined, null)).toBe('0.1')
    expect(currentLessonId({ lessons: done('5.1', '5.2', '5.3', '5.4', '5.5') }, undefined, 5)).toBe('6.1')
    expect(currentLessonId({ lessons: done('5.1', '5.2', '5.3', '5.4', '5.5', '6.1', '6.2', '6.3', '6.4') }, undefined, 5)).toBe('7.1')
    expect(currentLessonId({ lessons: done('7.1', '7.2', '7.3', '7.4', '7.5') }, undefined, 7)).toBeNull()
  })
  it('không chọn (null) thì như người mới', () => {
    const plan = buildSession({ lessons: {}, exercises: {}, startStage: null }, '2026-06-02', 15)
    expect(plan.steps.map((s) => s.ref)).toEqual(['0.1'])
  })
})
