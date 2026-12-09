import { describe, expect, it } from 'vitest'
import {
  computeStreak,
  currentLessonId,
  emptyProgress,
  isLessonUnlocked,
  localDateKey,
  migrateProgress,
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
    expect(migrateProgress({ version: 2 })).toBeNull()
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
  it('dữ liệu chưa có version (v0) vẫn đưa về v1', () => {
    expect(migrateProgress({ lessons: {} })?.version).toBe(1)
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
    expect(validateImport({ ...valid, version: 2 })).toBeNull()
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
