import { describe, expect, it } from 'vitest'
import { lessons, getExercise } from '../content/violin'
import { buildSession, dayOrdinal, type SessionInput } from './session'

const none: SessionInput = { lessons: {}, exercises: {} }
const done = (...ids: string[]): SessionInput['lessons'] => Object.fromEntries(ids.map((id) => [id, { checks: [], completedAt: '2026-01-01T00:00:00Z' }]))
const upTo = (lastId: string): SessionInput['lessons'] => {
  const ids: string[] = []
  for (const l of lessons) {
    ids.push(l.id)
    if (l.id === lastId) break
  }
  return done(...ids)
}
const run = (accuracy: number, date: string) => ({ accuracy, bpm: 60, date })
const ex = (accuracy: number, date: string): SessionInput['exercises'][string] => ({ runs: 1, best: run(accuracy, date), last: run(accuracy, date), tendency: {}, history: [run(accuracy, date)] })

const sum = (steps: { minutes: number }[]) => steps.reduce((a, s) => a + s.minutes, 0)

describe('buildSession — trước khi xong Chặng 2', () => {
  it('người mới: chỉ bài đầu tiên — chưa có bước lên dây vì chưa học bài 0.3 (lên dây an toàn)', () => {
    const plan = buildSession(none, '2026-05-04', 15)
    expect(plan.phase).toBe('foundation')
    expect(plan.steps.map((s) => [s.kind, s.ref])).toEqual([['lesson', '0.1']])
    expect(plan.steps[0]?.href).toBe('/hoc/0.1')
    expect(plan.steps[0]?.minutes).toBe(15)
  })
  it('đang học 0.3 hoặc sớm hơn: chỉ bài đang học + ôn bài trước, không có bước lên dây', () => {
    const plan = buildSession({ lessons: done('0.1', '0.2'), exercises: {} }, '2026-05-04', 15)
    expect(plan.steps.map((s) => [s.kind, s.ref])).toEqual([['lesson', '0.3'], ['review', '0.2']])
  })
  it('có bước lên dây từ khi đã xong 0.3', () => {
    const plan = buildSession({ lessons: done('0.1', '0.2', '0.3'), exercises: {} }, '2026-05-04', 15)
    expect(plan.steps[0]).toMatchObject({ kind: 'tool', ref: 'tuner' })
    expect(plan.steps[0]?.href).toBe('/cong-cu/len-day')
  })
  it('đang dở bài giữa chừng: lên dây → bài hiện tại → ôn checklist bài trước', () => {
    const plan = buildSession({ lessons: done('0.1', '0.2', '0.3', '1.1'), exercises: {} }, '2026-05-04', 20)
    expect(plan.steps.map((s) => [s.block, s.kind, s.ref])).toEqual([
      ['warmup', 'tool', 'tuner'],
      ['piece', 'lesson', '1.2'],
      ['review', 'review', '1.1'],
    ])
  })
  it('tổng phút khớp thời lượng yêu cầu', () => {
    for (const m of [10, 15, 20, 30]) {
      const plan = buildSession({ lessons: done('0.1', '0.2', '0.3'), exercises: {} }, '2026-05-04', m)
      expect(sum(plan.steps)).toBe(m)
    }
  })
})

describe('buildSession — từ Chặng 3', () => {
  const afterStage2: SessionInput = { lessons: upTo('2.5'), exercises: {} }
  it('khởi động → kỹ thuật → bài, chia ~20/35/45 %', () => {
    const plan = buildSession(afterStage2, '2026-05-04', 20)
    expect(plan.phase).toBe('practice')
    const byBlock = (b: string) => sum(plan.steps.filter((s) => s.block === b))
    expect(byBlock('warmup')).toBe(4)
    expect(byBlock('technique')).toBe(7)
    expect(byBlock('piece')).toBe(9)
    expect(plan.steps[0]).toMatchObject({ block: 'warmup', kind: 'tool', ref: 'tuner' })
    expect(plan.steps[1]).toMatchObject({ block: 'warmup', kind: 'exercise' })
    expect(getExercise(plan.steps[1]?.ref ?? '')?.kind).toBe('open')
    const tech = plan.steps.filter((s) => s.block === 'technique')
    expect(tech.length).toBeGreaterThan(0)
    for (const s of tech) expect(['pattern', 'scale']).toContain(getExercise(s.ref)?.kind)
    expect(sum(plan.steps)).toBe(20)
  })
  it('thời lượng 10/15/20/30 đều cộng đúng', () => {
    for (const m of [10, 15, 20, 30]) expect(sum(buildSession(afterStage2, '2026-05-04', m).steps)).toBe(m)
  })
  it('tất định theo ngày', () => {
    const a = buildSession(afterStage2, '2026-05-04', 20)
    const b = buildSession(afterStage2, '2026-05-04', 20)
    expect(b).toEqual(a)
    expect(buildSession(afterStage2, new Date(2026, 4, 4, 23, 59), 20)).toEqual(a)
  })
  it('kỹ thuật chỉ gồm bài đã được mở (bài học giới thiệu nó đã tới)', () => {
    // vừa xong 2.5 → bài hiện tại là 3.1: chỉ 'a-string-a-b' đã mở
    const plan = buildSession(afterStage2, '2026-05-04', 30)
    const refs = plan.steps.filter((s) => s.block === 'technique').map((s) => s.ref)
    expect(refs).toEqual(['a-string-a-b'])
  })
  it('ưu tiên bài chưa tập, rồi bài có độ chính xác thấp nhất', () => {
    const progress: SessionInput = {
      lessons: upTo('3.5'),
      exercises: {
        'a-string-a-b': ex(0.9, '2026-05-01'),
        'a-string-0123': ex(0.4, '2026-05-02'),
        'e-string-0123': ex(0.95, '2026-05-02'),
        'd-string-0123': ex(0.8, '2026-05-02'),
        'g-string-0123': ex(0.85, '2026-05-02'),
        'scale-a-major-1oct': ex(0.7, '2026-05-02'),
        // scale-d-major-1oct chưa tập
      },
    }
    const refs = buildSession(progress, '2026-05-06', 30).steps.filter((s) => s.block === 'technique').map((s) => s.ref)
    expect(refs[0]).toBe('scale-d-major-1oct')
    expect(refs[1]).toBe('a-string-0123')
  })
  it('hoà nhau thì xoay theo ngày (hai ngày khác nhau cho bài khác nhau)', () => {
    const progress: SessionInput = { lessons: upTo('3.5'), exercises: {} }
    const picks = new Set<string>()
    for (let d = 1; d <= 6; d++) {
      const plan = buildSession(progress, `2026-05-0${d}`, 10)
      picks.add(plan.steps.find((s) => s.block === 'technique')?.ref ?? '')
    }
    expect(picks.size).toBeGreaterThan(1)
  })
  it('phần "Bài": bài học đang dở, hoặc một giai điệu vào một số ngày', () => {
    const progress: SessionInput = { lessons: upTo('3.5'), exercises: {} }
    const kinds = new Set<string>()
    for (let d = 1; d <= 9; d++) {
      const plan = buildSession(progress, `2026-05-0${d}`, 20)
      const piece = plan.steps.filter((s) => s.block === 'piece')
      expect(piece).toHaveLength(1)
      kinds.add(piece[0]?.kind ?? '')
      if (piece[0]?.kind === 'lesson') expect(piece[0].ref).toBe('3.6')
      if (piece[0]?.kind === 'exercise') expect(getExercise(piece[0].ref)?.kind).toBe('song')
    }
    expect([...kinds].sort()).toEqual(['exercise', 'lesson'])
  })
  it('đã học hết: chặng 4, phần "Bài" luôn là giai điệu', () => {
    const all: SessionInput = { lessons: upTo('4.5'), exercises: {} }
    const plan = buildSession(all, '2026-05-04', 15)
    const piece = plan.steps.find((s) => s.block === 'piece')
    expect(piece?.kind).toBe('exercise')
    expect(getExercise(piece?.ref ?? '')?.kind).toBe('song')
    const tech = plan.steps.filter((s) => s.block === 'technique')
    expect(tech.length).toBeGreaterThan(0)
    for (const s of tech) expect(getExercise(s.ref)?.stage).toBe(4)
  })
  it('id bước duy nhất và href hợp lệ', () => {
    const plan = buildSession({ lessons: upTo('3.5'), exercises: {} }, '2026-05-04', 30)
    expect(new Set(plan.steps.map((s) => s.id)).size).toBe(plan.steps.length)
    for (const s of plan.steps) expect(s.href).toMatch(/^\/(hoc|luyen-tap|cong-cu)\//)
  })
})

describe('dayOrdinal', () => {
  it('liên tiếp theo ngày', () => {
    expect(dayOrdinal('2026-05-05') - dayOrdinal('2026-05-04')).toBe(1)
    expect(dayOrdinal('2026-03-01') - dayOrdinal('2026-02-28')).toBe(1)
  })
})
