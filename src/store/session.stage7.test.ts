import { describe, expect, it } from 'vitest'
import { getExercise } from '../content/violin'
import { lessonsVi as lessons } from '../content/violin/vi'
import { buildSession, dayOrdinal, VIBRATO_BLOCK_MAX_MINUTES, type SessionInput } from './session'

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
const isVibrato = (ref: string) => getExercise(ref)?.vibrato === true
const vibratoMinutes = (plan: ReturnType<typeof buildSession>) => plan.steps.filter((s) => s.block === 'technique' && isVibrato(s.ref)).reduce((a, s) => a + s.minutes, 0)

describe('buildSession từ Chặng 7 (SPEC §12.7)', () => {
  // Đang ở 7.3 (chưa qua 7.3): bài nhịp rung đã được giới thiệu.
  const at73: SessionInput = { lessons: upTo('7.2'), exercises: {} }
  // Đã qua 7.3, đang ở 7.4: bài rung dài đã được giới thiệu.
  const at74: SessionInput = { lessons: upTo('7.3'), exercises: {} }
  const at75: SessionInput = { lessons: upTo('7.4'), exercises: {} }
  const finished: SessionInput = { lessons: upTo('7.5'), exercises: {} }

  it('chưa qua 7.3: khối rung ngón là vib-pulse-e5', () => {
    for (const d of days(4)) expect(refs(buildSession(at73, d, 20), 'technique').filter(isVibrato)).toEqual(['vib-pulse-e5'])
  })
  it('đã qua 7.3: luân phiên vib-long-a-pos3 / vib-long-a-pos1 theo ngày', () => {
    const picks = days(6).map((d) => {
      const vib = refs(buildSession(at74, d, 20), 'technique').filter(isVibrato)
      expect(vib).toHaveLength(1)
      return vib[0]
    })
    expect(new Set(picks)).toEqual(new Set(['vib-long-a-pos3', 'vib-long-a-pos1']))
    for (let i = 1; i < picks.length; i++) expect(picks[i]).not.toBe(picks[i - 1])
  })
  it('thời lượng khối rung ngón ≤ 5 phút, kể cả buổi tập dài; phần Kỹ thuật còn lại là âm giai thế 3', () => {
    for (const input of [at73, at74, at75, finished]) {
      for (const m of [10, 15, 20, 30, 45, 60]) {
        const plan = buildSession(input, '2026-06-03', m)
        expect(vibratoMinutes(plan), `${m} phút`).toBeLessThanOrEqual(VIBRATO_BLOCK_MAX_MINUTES)
        expect(vibratoMinutes(plan), `${m} phút`).toBeGreaterThan(0)
      }
    }
    const long = buildSession(at74, '2026-06-03', 60)
    expect(refs(long, 'technique')).toContain('scale-g-major-pos3')
  })
  it('khối Bài = song-ode-g-pos3-vib khi đã mở bài 7.5 (đang ở 7.5 hoặc đã xong); trước đó là bản thế 3 không rung', () => {
    for (const d of days(4)) {
      expect(refs(buildSession(at75, d, 20), 'piece')).toEqual(['song-ode-g-pos3-vib'])
      expect(refs(buildSession(finished, d, 20), 'piece')).toEqual(['song-ode-g-pos3-vib'])
      expect(refs(buildSession(at74, d, 20), 'piece')).toEqual(['song-ode-g-pos3'])
    }
  })
  it('đang ở 7.1 hoặc 7.2 (bài động tác): khối Bài là chính bài học, ≤ 5 phút, và chưa có bài tập rung ngón', () => {
    for (const input of [{ lessons: upTo('6.4'), exercises: {} }, { lessons: upTo('7.1'), exercises: {} }]) {
      const plan = buildSession(input, '2026-06-03', 30)
      const piece = plan.steps.filter((s) => s.block === 'piece')
      expect(piece).toHaveLength(1)
      expect(piece[0]?.kind).toBe('lesson')
      expect(['7.1', '7.2']).toContain(piece[0]?.ref)
      expect(piece[0]?.minutes).toBeLessThanOrEqual(VIBRATO_BLOCK_MAX_MINUTES)
      expect(plan.steps.some((s) => isVibrato(s.ref))).toBe(false)
    }
  })
  it('chọn Chặng 7 ở câu hỏi chặng → buổi tập bắt đầu từ bài 7.1', () => {
    const plan = buildSession({ lessons: {}, exercises: {}, startStage: 7 }, '2026-06-02', 20)
    expect(plan.phase).toBe('practice')
    expect(plan.steps.some((s) => s.ref === '0.1')).toBe(false)
    expect(plan.steps.some((s) => s.kind === 'lesson' && s.ref === '7.1')).toBe(true)
  })
  it('tất định, id bước duy nhất, tổng phút khớp; chặng 6 không đổi', () => {
    expect(buildSession(at74, '2026-06-03', 20)).toEqual(buildSession(at74, '2026-06-03', 20))
    const plan = buildSession(at74, '2026-06-03', 30)
    expect(new Set(plan.steps.map((s) => s.id)).size).toBe(plan.steps.length)
    expect(plan.steps.reduce((a, s) => a + s.minutes, 0)).toBeGreaterThanOrEqual(26)
    const s6 = buildSession({ lessons: upTo('6.3'), exercises: {} }, '2026-06-01', 20)
    expect(refs(s6, 'technique').some(isVibrato)).toBe(false)
    expect(dayOrdinal('2026-06-02') - dayOrdinal('2026-06-01')).toBe(1)
  })
})
