import { describe, expect, it } from 'vitest'
import { getExercises, getLessons, lessonIndex } from '../content/violin'
import { lessonsVi as lessons } from '../content/violin/vi'
import type { ExerciseProgress } from './progress'
import { buildSession, melodyFamily, pickReview, reviewCandidate, type SessionInput } from './session'

const done = (...ids: string[]): SessionInput['lessons'] => Object.fromEntries(ids.map((id) => [id, { checks: [], completedAt: '2026-01-01T00:00:00Z' }]))
const upTo = (lastId: string): SessionInput['lessons'] => {
  const ids: string[] = []
  for (const l of lessons) {
    ids.push(l.id)
    if (l.id === lastId) break
  }
  return done(...ids)
}
const introducedBy = (id: string): number => {
  for (const l of getLessons()) if (l.blocks.some((b) => b.type === 'exercise' && b.exerciseId === id)) return lessonIndex(l.id)
  return -1
}
const ofStage = (stage: number) => getExercises().filter((e) => e.stage === stage && !e.vibrato && introducedBy(e.id) >= 0)
const progressOf = (due: string, box: 1 | 2 | 3 | 4 | 5 = 2): ExerciseProgress => {
  const r = { accuracy: 0.8, bpm: 60, date: '2026-05-01' }
  return { runs: 1, best: r, last: r, tendency: {}, history: [r], review: { box, due } }
}
const days = (n: number): string[] => Array.from({ length: n }, (_, i) => new Date(Date.UTC(2026, 5, 1 + i)).toISOString().slice(0, 10))
const reviewSteps = (plan: ReturnType<typeof buildSession>) => plan.steps.filter((s) => s.block === 'review')

describe('buildSession: bước ôn (SPEC §13.3)', () => {
  const stage3Ex = ofStage(3)[0]!
  const stage4Ex = ofStage(4)[0]!
  const at5: SessionInput = { lessons: upTo('5.1'), exercises: { [stage3Ex.id]: progressOf('2026-06-01', 3) } }

  it('có bài Chặng 3 đến hạn khi đang học Chặng 5 → đúng một bước ôn, kiểu bài tập, kèm hộp', () => {
    const plan = buildSession(at5, '2026-06-02', 20)
    const r = reviewSteps(plan)
    expect(r).toHaveLength(1)
    expect(r[0]).toMatchObject({ kind: 'exercise', ref: stage3Ex.id, reviewBox: 3, href: `/luyen-tap/${stage3Ex.id}` })
    // đặt sau Kỹ thuật, trước Bài
    const order = plan.steps.map((s) => s.block)
    expect(order.lastIndexOf('technique')).toBeLessThan(order.indexOf('review'))
    expect(order.indexOf('review')).toBeLessThan(order.indexOf('piece'))
  })
  it('đang học Chặng 3 → không có bước ôn dù có bài đến hạn', () => {
    const early: SessionInput = { lessons: upTo('3.1'), exercises: { [stage3Ex.id]: progressOf('2026-01-01') } }
    for (const d of days(4)) expect(reviewSteps(buildSession(early, d, 20))).toHaveLength(0)
  })
  it('không bài nào đến hạn (hoặc chưa đến hạn) → không có bước ôn, buổi tập như cũ', () => {
    const none: SessionInput = { lessons: upTo('5.1'), exercises: { [stage3Ex.id]: progressOf('2026-06-09') } }
    const base: SessionInput = { lessons: upTo('5.1'), exercises: {} }
    expect(reviewSteps(buildSession(none, '2026-06-02', 20))).toHaveLength(0)
    expect(buildSession(none, '2026-06-02', 20)).toEqual(buildSession(base, '2026-06-02', 20))
  })
  it('đến hạn đúng hôm nay thì ôn', () => {
    expect(reviewSteps(buildSession({ lessons: upTo('5.1'), exercises: { [stage3Ex.id]: progressOf('2026-06-02') } }, '2026-06-02', 20))).toHaveLength(1)
  })
  it('dữ liệu cũ (chưa có review) được suy từ lượt gần nhất: 0,8 ngày 05-01 → hộp 1, đến hạn từ 05-02', () => {
    const legacy = { ...progressOf('2026-01-01') }
    delete legacy.review
    const input: SessionInput = { lessons: upTo('5.1'), exercises: { [stage3Ex.id]: legacy } }
    expect(reviewSteps(buildSession(input, '2026-06-02', 20))[0]).toMatchObject({ ref: stage3Ex.id, reviewBox: 1 })
    expect(reviewSteps(buildSession(input, '2026-05-01', 20))).toHaveLength(0) // chưa đến hạn
    // lượt tốt (0,9) → hộp 2, due +2 ngày
    const good = { ...legacy, last: { accuracy: 0.9, bpm: 60, date: '2026-05-01' } }
    const g: SessionInput = { lessons: upTo('5.1'), exercises: { [stage3Ex.id]: good } }
    expect(reviewSteps(buildSession(g, '2026-05-02', 20))).toHaveLength(0)
    expect(reviewSteps(buildSession(g, '2026-05-03', 20))[0]).toMatchObject({ reviewBox: 2 })
  })
  it('bước ôn không trùng bài của khối Bài (kể cả giai điệu cùng họ) ở mọi ngày', () => {
    const all = (last: string): SessionInput => ({
      lessons: upTo(last),
      exercises: Object.fromEntries(getExercises().map((e) => [e.id, progressOf('2026-01-01', 1)])),
    })
    let withBoth = 0
    for (const last of ['4.1', '4.4', '5.1', '5.4', '6.2', '6.4', '7.3', '7.4', '7.5']) {
      for (let d = 1; d <= 30; d++) {
        const plan = buildSession(all(last), `2026-06-${String(d).padStart(2, '0')}`, 20)
        const review = reviewSteps(plan)[0]
        const piece = plan.steps.find((s) => s.block === 'piece' && s.kind === 'exercise')
        if (review && piece) {
          withBoth++
          expect(melodyFamily(review.ref), `${last} d${d}`).not.toContain(piece.ref)
        }
        const refs = plan.steps.filter((s) => s.kind === 'exercise').map((s) => s.ref)
        expect(refs.length).toBe(new Set(refs).size)
      }
    }
    expect(withBoth).toBeGreaterThan(0)
    expect(melodyFamily('song-ode-g-pos3')).toEqual(['song-ode-g', 'song-ode-g-pos3', 'song-ode-g-pos3-vib'])
    expect(melodyFamily('song-twinkle-a')).toEqual(['song-twinkle-a'])
  })
  it('bài 7.1/7.2: bước ôn không làm buổi tập dài thêm (tổng phút bằng buổi không có ôn)', () => {
    const ex = ofStage(3)[0]!
    for (const done of [upTo('6.4'), upTo('7.1')]) {
      for (const m of [10, 15, 20, 30]) {
        const withR = buildSession({ lessons: done, exercises: { [ex.id]: progressOf('2026-01-01') } }, '2026-06-02', m)
        const without = buildSession({ lessons: done, exercises: {} }, '2026-06-02', m)
        const sum = (p: typeof withR) => p.steps.reduce((a, s) => a + s.minutes, 0)
        expect(sum(withR), `${m}`).toBe(sum(without))
        for (const s of withR.steps) expect(s.minutes).toBeGreaterThanOrEqual(1)
      }
    }
  })
  it('không lấy bài của bài đang học hoặc bài sau', () => {
    // đang học 4.x: bài Chặng 4 được giới thiệu ở bài đang học hoặc sau → không ôn
    const idx = introducedBy(stage4Ex.id)
    const cur = lessons[idx]!.id
    const before = lessons[idx - 1]!.id
    const at: SessionInput = { lessons: upTo(before), exercises: { [stage4Ex.id]: progressOf('2026-01-01') } }
    expect(reviewSteps(buildSession(at, '2026-06-02', 20))).toHaveLength(0)
    expect(cur).toBeTruthy()
  })
  it('tổng phút không đổi so với buổi không có bước ôn; id bước duy nhất', () => {
    for (const m of [10, 15, 20, 30]) {
      const withReview = buildSession(at5, '2026-06-02', m)
      const without = buildSession({ lessons: upTo('5.1'), exercises: {} }, '2026-06-02', m)
      const sum = (p: typeof withReview) => p.steps.reduce((a, s) => a + s.minutes, 0)
      expect(sum(withReview), `${m} phút`).toBe(sum(without))
      expect(new Set(withReview.steps.map((s) => s.id)).size).toBe(withReview.steps.length)
      expect(reviewSteps(withReview)[0]!.minutes).toBeGreaterThanOrEqual(2)
    }
  })
  it('tất định theo ngày: cùng dữ liệu + ngày → cùng buổi', () => {
    expect(buildSession(at5, '2026-06-03', 20)).toEqual(buildSession(at5, '2026-06-03', 20))
  })
  it('ưu tiên quá hạn lâu nhất, rồi hộp thấp', () => {
    const [a, b, c] = ofStage(3)
    const input: SessionInput = {
      lessons: upTo('5.1'),
      exercises: { [a!.id]: progressOf('2026-05-20', 4), [b!.id]: progressOf('2026-05-10', 5), [c!.id]: progressOf('2026-05-10', 2) },
    }
    expect(pickReview(input, '2026-06-02')?.exercise.id).toBe(c!.id)
  })
  it('từ Chặng 7 không bao giờ ôn bài rung ngón; khối rung ngón vẫn ≤ 5 phút', () => {
    const vib = getExercises().filter((e) => e.vibrato)
    expect(vib.length).toBeGreaterThan(0)
    const exercises: SessionInput['exercises'] = Object.fromEntries(vib.map((e) => [e.id, progressOf('2026-01-01', 1)]))
    exercises[stage3Ex.id] = progressOf('2026-05-30', 4)
    for (const last of ['7.2', '7.3', '7.4', '7.5']) {
      for (const d of days(4)) {
        const plan = buildSession({ lessons: upTo(last), exercises }, d, 30)
        for (const s of reviewSteps(plan)) expect(vib.map((e) => e.id)).not.toContain(s.ref)
        const vibMin = plan.steps.filter((s) => s.block === 'technique' && vib.some((e) => e.id === s.ref)).reduce((a, s) => a + s.minutes, 0)
        expect(vibMin).toBeLessThanOrEqual(5)
      }
    }
    // chỉ có bài rung ngón đến hạn → không có bước ôn
    const onlyVib = Object.fromEntries(vib.map((e) => [e.id, progressOf('2026-01-01', 1)]))
    expect(reviewSteps(buildSession({ lessons: upTo('7.4'), exercises: onlyVib }, '2026-06-02', 20))).toHaveLength(0)
  })
})

describe('reviewCandidate: bộ lọc chung của bước ôn và nhãn "Đến hạn ôn" (SPEC §14.5.6)', () => {
  const stage3Ex = ofStage(3)[0]!
  const vib = getExercises().find((e) => e.vibrato)!
  const date = '2026-06-02'

  it('bài của bài học trước bài đang học, đã chơi và đến hạn → đủ điều kiện (cùng bài với pickReview)', () => {
    const input: SessionInput = { lessons: upTo('5.1'), exercises: { [stage3Ex.id]: progressOf('2026-06-01', 3) } }
    expect(reviewCandidate(input, stage3Ex, date)).toMatchObject({ box: 3, due: '2026-06-01' })
    expect(pickReview(input, date)?.exercise.id).toBe(stage3Ex.id)
  })
  it('chưa chơi, hoặc chưa đến hạn → không', () => {
    expect(reviewCandidate({ lessons: upTo('5.1'), exercises: {} }, stage3Ex, date)).toBeNull()
    expect(reviewCandidate({ lessons: upTo('5.1'), exercises: { [stage3Ex.id]: progressOf('2026-06-09') } }, stage3Ex, date)).toBeNull()
  })
  it('bài của bài học đang dở không được ôn, kể cả khi đã chơi lâu ngày', () => {
    const idx = introducedBy(stage3Ex.id)
    // người học đang đứng ở chính bài giới thiệu bài tập này (bài trước đó đã xong)
    const before = getLessons().slice(0, idx).map((l) => l.id)
    const input: SessionInput = { lessons: done(...before), exercises: { [stage3Ex.id]: progressOf('2026-01-01') } }
    expect(reviewCandidate(input, stage3Ex, date)).toBeNull()
    expect(pickReview(input, date)).toBeNull()
  })
  it('bài rung ngón không bao giờ được ôn', () => {
    const input: SessionInput = { lessons: upTo('7.5'), exercises: { [vib.id]: progressOf('2026-01-01') } }
    expect(reviewCandidate(input, vib, date)).toBeNull()
  })
  it('đang học dưới Chặng 4 → không bài nào đủ điều kiện (cùng điều kiện với việc buổi tập không có bước ôn)', () => {
    const input: SessionInput = { lessons: upTo('3.5'), exercises: { [stage3Ex.id]: progressOf('2026-01-01') } }
    expect(reviewCandidate(input, stage3Ex, date)).toBeNull()
    expect(reviewCandidate({ ...input, lessons: upTo('4.1') }, stage3Ex, date)).not.toBeNull()
  })
  it('nhất quán: mọi bài mà pickReview chọn đều là reviewCandidate', () => {
    const exercises: Record<string, ExerciseProgress> = {}
    for (const e of getExercises()) exercises[e.id] = progressOf('2026-01-01')
    const input: SessionInput = { lessons: upTo('5.1'), exercises }
    const picked = pickReview(input, date)
    expect(picked).not.toBeNull()
    expect(reviewCandidate(input, picked!.exercise, date)).not.toBeNull()
    // và các bài không đủ điều kiện (bài của bài đang học trở đi) không được chọn
    expect(getExercises().filter((e) => reviewCandidate(input, e, date) === null).some((e) => e.id === picked!.exercise.id)).toBe(false)
  })
})
