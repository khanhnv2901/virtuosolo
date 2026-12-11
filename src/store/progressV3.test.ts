import { beforeEach, describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS, detectLang, emptyProgress, LATENCY_MAX, LATENCY_MIN, migrateProgress, normalizeSettings, useProgress, validateImport } from './progress'

const v1 = {
  version: 1,
  lessons: { '0.1': { checks: ['a'], completedAt: '2026-01-01T00:00:00Z' } },
  sessions: [{ date: '2026-01-01', minutes: 10 }],
  settings: { theme: 'dark', a4: 442, tolGood: 8, tolNear: 20, lang: 'vi' },
}
const run = { accuracy: 0.8, bpm: 60, date: '2026-01-02' }
const v2 = {
  ...v1,
  version: 2,
  settings: { ...v1.settings, sessionMinutes: 20, exerciseFeedback: 'look' },
  exercises: { 'a-string-a-b': { runs: 1, best: run, last: run, tendency: { '71:A:1': -12 }, history: [run] } },
  log: [{ date: '2026-01-02', minutes: 15, items: [{ kind: 'lesson', ref: '0.1' }], feel: 2 }],
}

describe('ProgressV3: migrate V1/V2 → V3 (SPEC §10.6)', () => {
  it('V1 → V3: không mất dữ liệu, người dùng cũ giữ lang vi, có giá trị mặc định mới', () => {
    const out = migrateProgress(v1)
    expect(out?.version).toBe(3)
    expect(out?.lessons['0.1']?.completedAt).toBe('2026-01-01T00:00:00Z')
    expect(out?.sessions).toEqual([{ date: '2026-01-01', minutes: 10 }])
    expect(out?.settings).toMatchObject({ theme: 'dark', a4: 442, tolGood: 8, tolNear: 20, lang: 'vi', latencyOffsetMs: 0, startStage: null })
  })
  it('V2 → V3: giữ bài tập, nhật ký và cài đặt V2; lang vi', () => {
    const out = migrateProgress(v2)
    expect(out?.version).toBe(3)
    expect(out?.settings).toMatchObject({ sessionMinutes: 20, exerciseFeedback: 'look', lang: 'vi', latencyOffsetMs: 0 })
    expect(out?.exercises['a-string-a-b']?.tendency).toEqual({ '71:A:1': -12 })
    expect(out?.log).toHaveLength(1)
  })
  it('V3: đọc lang, bù trễ và chặng đã chọn; chuẩn hoá giới hạn', () => {
    const out = migrateProgress({ ...v2, version: 3, settings: { ...v2.settings, lang: 'en', latencyOffsetMs: 80, startStage: 4 } })
    expect(out?.settings).toMatchObject({ lang: 'en', latencyOffsetMs: 80, startStage: 4 })
    expect(migrateProgress({ ...v2, version: 3, settings: { ...v2.settings, latencyOffsetMs: 9999, startStage: 9, lang: 'fr' } })?.settings).toMatchObject({
      latencyOffsetMs: LATENCY_MAX,
      startStage: null,
      lang: 'vi',
    })
    expect(migrateProgress({ ...v2, version: 3, settings: { ...v2.settings, latencyOffsetMs: -9999 } })?.settings.latencyOffsetMs).toBe(LATENCY_MIN)
  })
  it('V3: startStage 6 và 7 (Chặng 6, 7) được giữ nguyên; ngoài dải 0–7 → null', () => {
    expect(migrateProgress({ ...v2, version: 3, settings: { ...v2.settings, startStage: 6 } })?.settings.startStage).toBe(6)
    expect(migrateProgress({ ...v2, version: 3, settings: { ...v2.settings, startStage: 7 } })?.settings.startStage).toBe(7)
    expect(migrateProgress({ ...v2, version: 3, settings: { ...v2.settings, startStage: 8 } })?.settings.startStage).toBeNull()
    expect(migrateProgress({ ...v2, version: 3, settings: { ...v2.settings, startStage: -1 } })?.settings.startStage).toBeNull()
  })
  it('V3: startDelaySec chỉ nhận 0/3/5/10; thiếu hoặc sai → 0', () => {
    for (const n of [0, 3, 5, 10]) expect(migrateProgress({ ...v2, version: 3, settings: { ...v2.settings, startDelaySec: n } })?.settings.startDelaySec).toBe(n)
    for (const bad of [4, -3, 99, '5', null, 3.5]) expect(migrateProgress({ ...v2, version: 3, settings: { ...v2.settings, startDelaySec: bad } })?.settings.startDelaySec).toBe(0)
    expect(migrateProgress({ ...v2, version: 3 })?.settings.startDelaySec).toBe(0)
    expect(migrateProgress({ ...v2, settings: { ...v2.settings, startDelaySec: 5 } })?.settings.startDelaySec).toBe(0)
  })
  it('V1/V2 không thể tự "đặt" lang en hay bù trễ (trường V3 bị bỏ qua)', () => {
    expect(migrateProgress({ ...v1, settings: { ...v1.settings, lang: 'en', latencyOffsetMs: 50 } })?.settings).toMatchObject({ lang: 'vi', latencyOffsetMs: 0 })
  })
  it('nhập chấp nhận V1, V2 và V3; từ chối V4', () => {
    expect(validateImport(v1)?.version).toBe(3)
    expect(validateImport(v2)?.version).toBe(3)
    expect(validateImport({ ...v2, version: 3, settings: { ...v2.settings, lang: 'en' } })?.settings.lang).toBe('en')
    expect(validateImport({ ...v2, version: 4 })).toBeNull()
    expect(validateImport({ ...v1, version: 2 })).toBeNull() // thiếu exercises + log
  })
  it('chuẩn hoá bù trễ làm tròn và giữ trong [-100, 300]', () => {
    expect(normalizeSettings({ ...DEFAULT_SETTINGS, latencyOffsetMs: 12.7 }).latencyOffsetMs).toBe(13)
    expect(normalizeSettings({ ...DEFAULT_SETTINGS, latencyOffsetMs: -500 }).latencyOffsetMs).toBe(-100)
    expect(normalizeSettings({ ...DEFAULT_SETTINGS, latencyOffsetMs: Number.NaN }).latencyOffsetMs).toBe(0)
  })
})

describe('ngôn ngữ mặc định', () => {
  it('vi nếu ngôn ngữ trình duyệt bắt đầu bằng vi, ngược lại en', () => {
    expect(detectLang(['vi'])).toBe('vi')
    expect(detectLang(['vi-VN', 'en'])).toBe('vi')
    expect(detectLang(['VI'])).toBe('vi')
    expect(detectLang(['en-US', 'vi'])).toBe('en')
    expect(detectLang(['fr-FR'])).toBe('en')
    expect(detectLang([])).toBe('en')
    expect(detectLang(undefined)).toBe('en')
  })
  it('tiến độ rỗng nhận ngôn ngữ truyền vào', () => {
    expect(emptyProgress('en').settings.lang).toBe('en')
    expect(emptyProgress().settings.lang).toBe('vi')
  })
})

describe('store V3', () => {
  beforeEach(() => useProgress.getState().resetAll())
  it('đổi ngôn ngữ, bù trễ và chặng được chuẩn hoá và xuất ra V3', () => {
    useProgress.getState().updateSettings({ lang: 'en', latencyOffsetMs: 400, startStage: 3 })
    const exp = useProgress.getState().exportData()
    expect(exp.version).toBe(3)
    expect(exp.settings).toMatchObject({ lang: 'en', latencyOffsetMs: 300, startStage: 3 })
  })
  it('xoá toàn bộ dữ liệu giữ ngôn ngữ đang dùng, bỏ chặng đã chọn', () => {
    useProgress.getState().updateSettings({ lang: 'en', startStage: 2 })
    useProgress.getState().resetAll()
    expect(useProgress.getState().settings).toMatchObject({ lang: 'en', startStage: null, latencyOffsetMs: 0 })
  })
  it('nhập dữ liệu V2 nâng lên V3 trong store', () => {
    expect(useProgress.getState().importData(v2)).toBe(true)
    expect(useProgress.getState().version).toBe(3)
    expect(useProgress.getState().settings.lang).toBe('vi')
  })
})
