import { describe, expect, it } from 'vitest'
import {
  computeStreak,
  currentLessonId,
  emptyProgress,
  isLessonUnlocked,
  localDateKey,
  migrateProgress,
  applyExerciseRun,
  validateImport,
  hasProgress,
  totalMinutes,
  type Session,
} from './progress'

const day = (offset: number, base = new Date(2026, 5, 15)) => {
  const d = new Date(base)
  d.setDate(d.getDate() + offset)
  return localDateKey(d)
}
const today = new Date(2026, 5, 15, 20, 0)

describe('computeStreak', () => {
  it('0 khi chưa tập', () => expect(computeStreak([], today)).toBe(0))
  it('đếm ngày liên tiếp ≥ 5 phút', () => {
    const s: Session[] = [
      { date: day(0), minutes: 5 },
      { date: day(-1), minutes: 20 },
      { date: day(-2), minutes: 6 },
      { date: day(-4), minutes: 30 },
    ]
    expect(computeStreak(s, today)).toBe(3)
  })
  it('dưới 5 phút không tính', () => {
    expect(computeStreak([{ date: day(0), minutes: 4 }], today)).toBe(0)
  })
  it('hôm nay chưa đủ nhưng hôm qua đủ thì chuỗi vẫn giữ', () => {
    const s: Session[] = [
      { date: day(0), minutes: 1 },
      { date: day(-1), minutes: 10 },
      { date: day(-2), minutes: 10 },
    ]
    expect(computeStreak(s, today)).toBe(2)
  })
  it('đứt chuỗi nếu bỏ qua một ngày', () => {
    expect(computeStreak([{ date: day(-2), minutes: 30 }], today)).toBe(0)
  })
  it('cộng dồn nhiều phiên cùng ngày', () => {
    const s: Session[] = [
      { date: day(0), minutes: 2 },
      { date: day(0), minutes: 3 },
    ]
    expect(computeStreak(s, today)).toBe(1)
  })
  it('qua ranh giới tháng và năm', () => {
    const t = new Date(2026, 0, 2)
    const s: Session[] = [
      { date: '2026-01-02', minutes: 5 },
      { date: '2026-01-01', minutes: 5 },
      { date: '2025-12-31', minutes: 5 },
    ]
    expect(computeStreak(s, t)).toBe(3)
  })
  it('tổng phút', () => expect(totalMinutes([{ date: day(0), minutes: 5 }, { date: day(-1), minutes: 7 }])).toBe(12))
})

describe('mở khoá bài', () => {
  const order = ['0.1', '0.2', '0.3']
  it('bài đầu luôn mở, bài sau cần bài trước hoàn thành', () => {
    const p = emptyProgress()
    expect(isLessonUnlocked('0.1', p, false, order)).toBe(true)
    expect(isLessonUnlocked('0.2', p, false, order)).toBe(false)
    p.lessons['0.1'] = { checks: [], completedAt: '2026-01-01T00:00:00Z' }
    expect(isLessonUnlocked('0.2', p, false, order)).toBe(true)
    expect(isLessonUnlocked('0.3', p, false, order)).toBe(false)
  })
  it('mở khoá hết', () => {
    expect(isLessonUnlocked('0.3', emptyProgress(), true, order)).toBe(true)
  })
  it('id lạ không mở', () => expect(isLessonUnlocked('9.9', emptyProgress(), false, order)).toBe(false))
  it('bài hiện tại', () => {
    const p = emptyProgress()
    expect(currentLessonId(p, order)).toBe('0.1')
    p.lessons['0.1'] = { checks: [], completedAt: 'x' }
    expect(currentLessonId(p, order)).toBe('0.2')
    p.lessons['0.2'] = { checks: [], completedAt: 'x' }
    p.lessons['0.3'] = { checks: [], completedAt: 'x' }
    expect(currentLessonId(p, order)).toBeNull()
  })
})

describe('migrateProgress', () => {
  it('chấp nhận dữ liệu v1 hợp lệ', () => {
    const raw = {
      version: 1,
      lessons: { '0.1': { checks: ['a'], completedAt: '2026-01-01T00:00:00Z' } },
      sessions: [{ date: '2026-01-01', minutes: 10 }],
      settings: { theme: 'dark', a4: 442, tolGood: 8, tolNear: 20, lang: 'vi' },
    }
    const out = migrateProgress(raw)
    expect(out?.settings.theme).toBe('dark')
    expect(out?.settings.a4).toBe(442)
    expect(out?.lessons['0.1']?.completedAt).toBeDefined()
    expect(out?.sessions).toHaveLength(1)
  })
  it('dữ liệu rác → null hoặc giá trị mặc định', () => {
    expect(migrateProgress(null)).toBeNull()
    expect(migrateProgress('x')).toBeNull()
    expect(migrateProgress([])).toBeNull()
    const out = migrateProgress({ lessons: 5, sessions: 'x', settings: { theme: 'neon', a4: 'abc' } })
    expect(out?.settings.theme).toBe('system')
    expect(out?.settings.a4).toBe(440)
    expect(out?.sessions).toEqual([])
  })
  it('từ chối phiên bản mới hơn', () => {
    expect(migrateProgress({ version: 3 })).toBeNull()
  })
  it('kẹp A4 về 438–445 và bỏ phiên hỏng', () => {
    const out = migrateProgress({
      version: 1,
      sessions: [{ date: 'bad', minutes: 5 }, { date: '2026-01-01', minutes: -3 }, { date: '2026-01-01', minutes: 5 }],
      settings: { a4: 500 },
    })
    expect(out?.settings.a4).toBe(445)
    expect(out?.sessions).toHaveLength(1)
  })
  it('tolNear luôn ≥ tolGood + 5', () => {
    const out = migrateProgress({ version: 1, settings: { tolGood: 20, tolNear: 21 } })
    expect(out?.settings.tolNear).toBe(25)
  })
  it('dữ liệu chưa có version (v0) vẫn đưa về v2', () => {
    expect(migrateProgress({ lessons: {} })?.version).toBe(2)
  })
})

describe('updateSettings', () => {
  it('giữ vùng "gần" rộng hơn "chuẩn" ít nhất 5 cent', async () => {
    const { useProgress } = await import('./progress')
    useProgress.getState().updateSettings({ tolGood: 28, tolNear: 25 })
    const s = useProgress.getState().settings
    expect(s.tolNear).toBeGreaterThanOrEqual(s.tolGood + 5)
    useProgress.getState().updateSettings({ tolGood: 3, tolNear: 3 })
    expect(useProgress.getState().settings.tolNear).toBe(8)
  })
})

describe('validateImport (nhập dữ liệu)', () => {
  const valid = { version: 1, lessons: { '0.1': { checks: ['a'], completedAt: '2026-01-01T00:00:00Z' } }, sessions: [{ date: '2026-01-01', minutes: 10 }], settings: { theme: 'dark', a4: 442, tolGood: 8, tolNear: 20, lang: 'vi' } }
  it('chấp nhận dữ liệu v1 đầy đủ', () => {
    expect(validateImport(valid)?.settings.a4).toBe(442)
  })
  it('từ chối JSON không liên quan', () => {
    expect(validateImport({ name: 'my-other-app', items: [1, 2] })).toBeNull()
    expect(validateImport({})).toBeNull()
    expect(validateImport([])).toBeNull()
    expect(validateImport(null)).toBeNull()
    expect(validateImport('x')).toBeNull()
  })
  it('từ chối thiếu version, sai version hoặc thiếu trường', () => {
    expect(validateImport({ lessons: {}, sessions: [], settings: {} })).toBeNull()
    expect(validateImport({ ...valid, version: 3 })).toBeNull()
    expect(validateImport({ ...valid, version: 2 })).toBeNull() // v2 phải có exercises và log
    expect(validateImport({ ...valid, version: 0 })).toBeNull()
    expect(validateImport({ ...valid, lessons: undefined })).toBeNull()
    expect(validateImport({ ...valid, sessions: {} })).toBeNull()
  })
  it('hasProgress', () => {
    expect(hasProgress(emptyProgress())).toBe(false)
    expect(hasProgress({ lessons: {}, sessions: [{ date: '2026-01-01', minutes: 5 }] })).toBe(true)
  })
  it('importData từ chối và KHÔNG thay đổi store', async () => {
    const { useProgress } = await import('./progress')
    useProgress.getState().resetAll()
    useProgress.getState().addPractice(10)
    expect(useProgress.getState().importData({ name: 'other' })).toBe(false)
    expect(useProgress.getState().sessions.length).toBe(1)
    expect(useProgress.getState().importData(valid)).toBe(true)
    expect(useProgress.getState().sessions[0]?.minutes).toBe(10)
    useProgress.getState().resetAll()
  })
})

describe('ProgressV2: migrate V1 → V2', () => {
  const v1 = {
    version: 1,
    lessons: { '0.1': { checks: ['a'], completedAt: '2026-01-01T00:00:00Z' } },
    sessions: [{ date: '2026-01-01', minutes: 10 }],
    settings: { theme: 'dark', a4: 442, tolGood: 8, tolNear: 20, lang: 'vi' },
  }
  it('không mất dữ liệu, thêm giá trị mặc định cho trường mới', () => {
    const out = migrateProgress(v1)
    expect(out?.version).toBe(2)
    expect(out?.lessons['0.1']?.completedAt).toBe('2026-01-01T00:00:00Z')
    expect(out?.sessions).toEqual([{ date: '2026-01-01', minutes: 10 }])
    expect(out?.settings).toMatchObject({ theme: 'dark', a4: 442, tolGood: 8, tolNear: 20, sessionMinutes: 15, exerciseFeedback: 'self' })
    expect(out?.exercises).toEqual({})
    expect(out?.log).toEqual([])
  })
  it('nhập được cả V1 và V2', () => {
    expect(validateImport(v1)?.version).toBe(2)
    const v2 = { ...migrateProgress(v1) }
    expect(validateImport(JSON.parse(JSON.stringify(v2)))?.settings.theme).toBe('dark')
  })
  it('V2 thiếu exercises hoặc log thì từ chối', () => {
    expect(validateImport({ ...v1, version: 2, log: [] })).toBeNull()
    expect(validateImport({ ...v1, version: 2, exercises: {} })).toBeNull()
    expect(validateImport({ ...v1, version: 2, exercises: {}, log: [] })).not.toBeNull()
  })
  it('chuẩn hoá cài đặt mới và cắt trường lạ', () => {
    const out = migrateProgress({
      ...v1,
      version: 2,
      exercises: {},
      log: [],
      settings: { ...v1.settings, sessionMinutes: 17, exerciseFeedback: 'xyz', extra: 1 },
    })
    expect(out?.settings.sessionMinutes).toBe(15)
    expect(out?.settings.exerciseFeedback).toBe('self')
    expect(out?.settings).not.toHaveProperty('extra')
    expect(migrateProgress({ ...v1, version: 2, exercises: {}, log: [], settings: { sessionMinutes: 30, exerciseFeedback: 'look' } })?.settings).toMatchObject({ sessionMinutes: 30, exerciseFeedback: 'look' })
  })
  it('chuẩn hoá exercises: kẹp accuracy, bỏ mục hỏng, giữ tendency', () => {
    const run = { accuracy: 1.7, bpm: 60.4, date: '2026-02-01' }
    const out = migrateProgress({
      version: 2,
      exercises: {
        ok: { runs: 3, best: run, last: { accuracy: 0.5, bpm: 50, date: '2026-02-02' }, tendency: { '71': -18.26, x: 5 }, history: [run, 'bad'], junk: 1 },
        broken: { runs: 0, best: run, last: run },
        bad2: { runs: 1, best: { accuracy: 'a' } },
      },
      log: [],
    })
    expect(Object.keys(out?.exercises ?? {})).toEqual(['ok'])
    const ex = out?.exercises.ok
    expect(ex?.best.accuracy).toBe(1)
    expect(ex?.best.bpm).toBe(60)
    expect(ex?.tendency).toEqual({ 71: -18.3 })
    expect(ex?.history).toHaveLength(1)
    expect(ex).not.toHaveProperty('junk')
  })
  it('khoá khuynh hướng "midi:dây:ngón" được giữ; khoá lạ bị bỏ; bản cũ chỉ có midi vẫn nhập được', () => {
    const run = { accuracy: 0.5, bpm: 60, date: '2026-02-01' }
    const out = migrateProgress({ version: 2, log: [], exercises: { a: { runs: 1, best: run, last: run, tendency: { '76:A:4': -18.26, '71': 3, 'x:y': 1, '76:Z:9': 2 } } } })
    expect(out?.exercises.a?.tendency).toEqual({ '76:A:4': -18.3, '71': 3 })
  })
  it('bỏ id __proto__, ngày không có thật, giới hạn số mục và độ dài ref của nhật ký', () => {
    const run = { accuracy: 0.5, bpm: 60, date: '2026-02-01' }
    const exercises = JSON.parse('{"__proto__": {"runs":1,"best":{"accuracy":1,"bpm":60,"date":"2026-02-01"},"last":{"accuracy":1,"bpm":60,"date":"2026-02-01"},"tendency":{}}}')
    const items = Array.from({ length: 100 }, (_, i) => ({ kind: 'tool', ref: i === 0 ? 'r'.repeat(500) : `t${i}` }))
    const out = migrateProgress({ version: 2, exercises: { ...exercises, ok: { runs: 1, best: run, last: run } }, log: [{ date: '2026-99-99', minutes: 5, items: [] }, { date: '2026-02-31', minutes: 5, items: [] }, { date: '2026-02-28', minutes: 5, items }] })
    expect(Object.keys(out?.exercises ?? {})).toEqual(['ok'])
    expect(out?.log).toHaveLength(1)
    expect(out?.log[0]?.items).toHaveLength(39) // 40 đầu tiên, trừ mục có ref quá dài
  })
  it('chuẩn hoá log: tối đa 400 mục, ghi chú ≤ 280 ký tự, bỏ mục sai', () => {
    const entries = Array.from({ length: 450 }, (_, i) => ({ date: '2026-03-01', minutes: i, items: [{ kind: 'exercise', ref: 'x', accuracy: 0.5 }] }))
    const out = migrateProgress({ version: 2, exercises: {}, log: [...entries, { date: 'bad', minutes: 5, items: [] }, { date: '2026-03-02', minutes: 5, items: [{ kind: 'zzz', ref: 'q' }], feel: 9, note: 'x'.repeat(500) }] })
    expect(out?.log).toHaveLength(400)
    const last = out?.log[399]
    expect(last?.items).toEqual([])
    expect(last?.feel).toBeUndefined()
    expect(last?.note?.length).toBe(280)
  })
})

describe('applyExerciseRun', () => {
  const tendency = { 71: -12 }
  it('lượt đầu: runs 1, best = last', () => {
    const r = applyExerciseRun(undefined, { accuracy: 0.6, bpm: 60, tendency }, '2026-04-01')
    expect(r).toMatchObject({ runs: 1, best: { accuracy: 0.6, bpm: 60, date: '2026-04-01' }, last: { accuracy: 0.6 }, tendency })
  })
  it('kỷ lục chỉ cập nhật khi tốt hơn; last luôn cập nhật; tendency theo lượt gần nhất', () => {
    let r = applyExerciseRun(undefined, { accuracy: 0.8, bpm: 60, tendency }, '2026-04-01')
    r = applyExerciseRun(r, { accuracy: 0.5, bpm: 70, tendency: { 69: 3 } }, '2026-04-02')
    expect(r.runs).toBe(2)
    expect(r.best.accuracy).toBe(0.8)
    expect(r.last.accuracy).toBe(0.5)
    expect(r.tendency).toEqual({ 69: 3 })
    r = applyExerciseRun(r, { accuracy: 0.8, bpm: 72, tendency }, '2026-04-03')
    expect(r.best).toMatchObject({ accuracy: 0.8, bpm: 72, date: '2026-04-03' })
  })
  it('history giữ tối đa 30 lượt', () => {
    let r = applyExerciseRun(undefined, { accuracy: 0.1, bpm: 60, tendency: {} }, '2026-04-01')
    for (let i = 0; i < 40; i++) r = applyExerciseRun(r, { accuracy: 0.5, bpm: 60, tendency: {} }, '2026-04-02')
    expect(r.history).toHaveLength(30)
    expect(r.runs).toBe(41)
  })
})

describe('store V2', () => {
  it('recordExerciseRun, addLogEntry và exportData', async () => {
    const { useProgress } = await import('./progress')
    const st = useProgress.getState()
    st.resetAll()
    st.recordExerciseRun('song-twinkle-a', { accuracy: 0.75, bpm: 60, tendency: { 69: 4 } }, new Date(2026, 5, 15))
    st.addLogEntry({ date: '2026-06-15', minutes: 12, items: [{ kind: 'exercise', ref: 'song-twinkle-a', accuracy: 0.75 }], feel: 2, note: '  tốt  ' })
    const exp = useProgress.getState().exportData()
    expect(exp.version).toBe(2)
    expect(exp.exercises['song-twinkle-a']?.last.date).toBe('2026-06-15')
    expect(exp.log[0]).toMatchObject({ minutes: 12, feel: 2, note: 'tốt' })
    expect(hasProgress(exp)).toBe(true)
    expect(useProgress.getState().importData(JSON.parse(JSON.stringify(exp)))).toBe(true)
    useProgress.getState().resetAll()
    expect(useProgress.getState().log).toEqual([])
  })
  it('updateSettings chuẩn hoá sessionMinutes và exerciseFeedback', async () => {
    const { useProgress } = await import('./progress')
    useProgress.getState().updateSettings({ sessionMinutes: 20, exerciseFeedback: 'look' })
    expect(useProgress.getState().settings).toMatchObject({ sessionMinutes: 20, exerciseFeedback: 'look' })
    useProgress.getState().updateSettings({ sessionMinutes: 7 as never })
    expect(useProgress.getState().settings.sessionMinutes).toBe(15)
    useProgress.getState().resetAll()
  })
})
