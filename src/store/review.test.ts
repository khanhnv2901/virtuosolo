import { describe, expect, it } from 'vitest'
import { applyExerciseRun, migrateProgress, validateImport, type ExerciseProgress } from './progress'
import { addDays, daysBetween, derivedReview, effectiveReview, isReviewDue, nextReview, REVIEW_INTERVAL_DAYS } from './review'

const run = (accuracy: number, tendency: Record<string, number> = {}) => ({ accuracy, bpm: 60, tendency })
const play = (prev: ExerciseProgress | undefined, acc: number, date: string, tendency: Record<string, number> = {}) => applyExerciseRun(prev, run(acc, tendency), date)

describe('lịch ôn giãn cách (SPEC §13.2)', () => {
  it('khoảng cách theo hộp 1…5 là 1, 2, 4, 8, 16 ngày', () => {
    expect(REVIEW_INTERVAL_DAYS).toEqual({ 1: 1, 2: 2, 3: 4, 4: 8, 5: 16 })
    expect(addDays('2026-02-27', 2)).toBe('2026-03-01')
    expect(daysBetween('2026-01-01', '2026-01-31')).toBe(30)
  })
  it('lượt đầu tiên: < 0,85 → hộp 1; ≥ 0,85 → hộp 2', () => {
    expect(play(undefined, 0.84, '2026-03-01').review).toEqual({ box: 1, due: '2026-03-02' })
    expect(play(undefined, 0.85, '2026-03-01').review).toEqual({ box: 2, due: '2026-03-03' })
  })
  it('≥ 0,85 lên một hộp (tối đa 5); < 0,6 về hộp 1; còn lại giữ hộp', () => {
    let p = play(undefined, 0.9, '2026-03-01') // hộp 2
    p = play(p, 0.9, '2026-03-03')
    expect(p.review?.box).toBe(3)
    p = play(p, 0.7, '2026-03-07')
    expect(p.review).toEqual({ box: 3, due: '2026-03-11' })
    p = play(p, 0.9, '2026-03-11')
    p = play(p, 0.9, '2026-03-20')
    p = play(p, 0.95, '2026-04-10')
    expect(p.review?.box).toBe(5)
    expect(p.review?.due).toBe('2026-04-26')
    p = play(p, 0.3, '2026-05-01')
    expect(p.review).toEqual({ box: 1, due: '2026-05-02' })
  })
  it('chỉ lượt đầu tiên trong ngày làm đổi hộp; các lượt sau vẫn ghi lịch sử', () => {
    let p = play(undefined, 0.5, '2026-03-01') // hộp 1
    for (let i = 0; i < 5; i++) p = play(p, 0.95, '2026-03-02')
    expect(p.review?.box).toBe(2) // chỉ lần đầu của 03-02 tính
    expect(p.runs).toBe(6)
    expect(p.history).toHaveLength(6)
    // lượt thứ hai trong ngày kém cũng không đẩy về hộp 1
    expect(play(p, 0.1, '2026-03-02').review).toEqual(p.review)
  })
  it('dữ liệu cũ (không có review): suy từ lượt gần nhất (≥ 0,85 → hộp 2, ngược lại hộp 1); chơi lại thì tiếp từ hộp đó', () => {
    const old = play(undefined, 0.9, '2026-03-01')
    delete old.review
    expect(derivedReview(old)).toEqual({ box: 2, due: '2026-03-03' })
    expect(effectiveReview(old)).toEqual({ box: 2, due: '2026-03-03' })
    expect(nextReview(old, 0.9, '2026-03-05')).toEqual({ box: 3, due: '2026-03-09' })
    const weak = play(undefined, 0.5, '2026-03-01')
    delete weak.review
    expect(derivedReview(weak)).toEqual({ box: 1, due: '2026-03-02' })
    expect(isReviewDue(weak, '2026-03-02')).toBe(true) // nhãn "Đến hạn ôn" cũng dùng lịch suy ra
    expect(effectiveReview(undefined)).toBeUndefined()
  })
  it('isReviewDue: due ≤ hôm nay', () => {
    const p = play(undefined, 0.5, '2026-03-01')
    expect(isReviewDue(p, '2026-03-01')).toBe(false)
    expect(isReviewDue(p, '2026-03-02')).toBe(true)
    expect(isReviewDue(undefined, '2026-03-02')).toBe(false)
  })
})

describe('nhập dữ liệu: review và tendencyAvg (SPEC §13.1)', () => {
  const day = { accuracy: 0.8, bpm: 60, date: '2026-01-02' }
  const base = (extra: Record<string, unknown>) => ({
    version: 3,
    lessons: {},
    sessions: [],
    settings: {},
    log: [],
    exercises: { x: { runs: 1, best: day, last: day, tendency: {}, history: [day], ...extra } },
  })
  it('dữ liệu cũ không có hai trường vẫn nhập được', () => {
    const out = validateImport(base({}))
    expect(out?.exercises.x).toBeDefined()
    expect(out?.exercises.x?.review).toBeUndefined()
    expect(out?.exercises.x?.tendencyAvg).toBeUndefined()
  })
  it('giữ dữ liệu hợp lệ, kẹp mean ±100 và n 1–99, bỏ khoá lạ', () => {
    const out = migrateProgress(base({ review: { box: 3, due: '2026-02-01' }, tendencyAvg: { '76:A:4': { mean: -250, n: 500 }, '70:G:0': { mean: 3.14159, n: 0 }, bad: { mean: 1, n: 1 } } }))
    expect(out?.exercises.x?.review).toEqual({ box: 3, due: '2026-02-01' })
    expect(out?.exercises.x?.tendencyAvg).toEqual({ '76:A:4': { mean: -100, n: 99 }, '70:G:0': { mean: 3.1, n: 1 } })
  })
  it.each([
    [{ box: 0, due: '2026-02-01' }],
    [{ box: 6, due: '2026-02-01' }],
    [{ box: 2.5, due: '2026-02-01' }],
    [{ box: 2, due: '2026-02-31' }],
    [{ box: 2, due: 'tomorrow' }],
    ['x'],
    [null],
    [[]],
  ])('review hỏng %j → bỏ review, giữ phần còn lại', (review) => {
    const out = migrateProgress(base({ review }))
    expect(out?.exercises.x?.review).toBeUndefined()
    expect(out?.exercises.x?.runs).toBe(1)
  })
  it.each([[null], ['x'], [[1]], [{ a: 1 }], [{ '76:A:4': { mean: 'x', n: 2 } }], [{ '76:A:4': { mean: NaN, n: 2 } }]])('tendencyAvg hỏng %j → bỏ', (tendencyAvg) => {
    expect(migrateProgress(base({ tendencyAvg }))?.exercises.x?.tendencyAvg).toBeUndefined()
  })
  it('review.due quá xa trong tương lai bị kéo về tối đa hôm nay + 32 ngày; ngày hợp lý giữ nguyên', () => {
    const out = migrateProgress(base({ review: { box: 5, due: '2999-01-01' } }))
    const limit = addDays(new Date().toISOString().slice(0, 10), 33)
    expect(out?.exercises.x?.review?.due && out.exercises.x.review.due <= limit).toBe(true)
    expect(out?.exercises.x?.review?.due).not.toBe('2999-01-01')
    expect(migrateProgress(base({ review: { box: 5, due: '2026-02-01' } }))?.exercises.x?.review?.due).toBe('2026-02-01')
  })
  it('khoá độ lệch chỉ nhận cao độ trong tầm đàn 55–100 (cả tendency lẫn tendencyAvg)', () => {
    const out = migrateProgress(
      base({
        tendency: { '54': 1, '55': 2, '100': 3, '101': 4, '999:A:1': 5, '76:A:4': 6 },
        tendencyAvg: { '20:A:1': { mean: 1, n: 1 }, '76:A:4': { mean: 1, n: 1 }, '101': { mean: 1, n: 1 } },
      }),
    )
    expect(Object.keys(out?.exercises.x?.tendency ?? {}).sort()).toEqual(['100', '55', '76:A:4'])
    expect(Object.keys(out?.exercises.x?.tendencyAvg ?? {})).toEqual(['76:A:4'])
  })
  it('V2 không có hai trường vẫn nhập được; lượt chơi mới thêm cả hai', () => {
    const out = migrateProgress({ ...base({}), version: 2 })
    const next = applyExerciseRun(out?.exercises.x, run(0.9, { '76:A:4': -10 }), '2026-03-01')
    expect(next.review).toEqual({ box: 2, due: '2026-03-03' })
    expect(next.tendencyAvg).toEqual({ '76:A:4': { mean: -10, n: 1 } })
  })
})
