import { beforeEach, describe, expect, it } from 'vitest'
import { sanitizeLoopPending, buildExportFile, importFile, computeStreak, emptyProgress, totalMinutes, useProgress, validateImport } from './progress'
import { ALL_EXPORTS, exportV01, exportV02, exportV03, exportV07, exportV08, exportV09, exportFileV09, exportFileLocked, exportFileUnlocked } from './fixtures/exports'

describe('nhập tệp xuất của mọi phiên bản cũ (SPEC §15.3)', () => {
  beforeEach(() => useProgress.setState({ ...emptyProgress('vi'), unlockAll: false, loopPending: {} }))

  describe.each(ALL_EXPORTS)('%s', (_name, fixture) => {
    it('nhập không lỗi và giữ nguyên bài đã hoàn thành, buổi tập, bài tập, nhật ký', () => {
      expect(useProgress.getState().importData(fixture)).toBe(true)
      const s = useProgress.getState()
      const doneIds = (l: Record<string, { checks: string[]; completedAt?: string }>) =>
        Object.keys(l)
          .filter((id) => l[id]?.completedAt)
          .sort()
      expect(doneIds(s.lessons)).toEqual(doneIds(fixture.lessons))
      expect(s.sessions).toEqual(fixture.sessions)
      expect(totalMinutes(s.sessions)).toBe(fixture.sessions.reduce((n, x) => n + x.minutes, 0))
      expect(computeStreak(s.sessions, new Date(2026, 0, 4))).toBeGreaterThanOrEqual(1)
      if ('exercises' in fixture) {
        expect(Object.keys(s.exercises).sort()).toEqual(Object.keys(fixture.exercises).sort())
        expect(s.exercises['a-string-a-b']?.history).toEqual(fixture.exercises['a-string-a-b'].history)
        expect(s.log).toHaveLength(fixture.log.length)
      }
    })

    it('xuất rồi nhập lại cho kết quả giống hệt', () => {
      const first = validateImport(fixture)
      expect(first).not.toBeNull()
      useProgress.getState().importData(fixture)
      const exported = useProgress.getState().exportData()
      expect(exported).toEqual(first)
      // Qua JSON như tệp thật, nhập vào kho sạch.
      useProgress.getState().resetAll()
      expect(useProgress.getState().importData(JSON.parse(JSON.stringify(exported)))).toBe(true)
      expect(useProgress.getState().exportData()).toEqual(exported)
    })
  })

  it('v0.1 giữ cài đặt cũ và có mặc định cho trường mới', () => {
    const p = validateImport(exportV01)
    expect(p?.version).toBe(3)
    expect(p?.settings).toMatchObject({ theme: 'dark', a4: 442, tolGood: 8, tolNear: 20, lang: 'vi', latencyOffsetMs: 0, startStage: null, startDelaySec: 0 })
    expect(p?.exercises).toEqual({})
    expect(p?.log).toEqual([])
  })
  it('v0.2: người dùng cũ giữ tiếng Việt, giữ cách tự đánh giá', () => {
    expect(validateImport(exportV02)?.settings).toMatchObject({ lang: 'vi', sessionMinutes: 20, exerciseFeedback: 'look' })
  })
  it('v0.3–v0.5: giữ ngôn ngữ, bù trễ, chặng bắt đầu', () => {
    expect(validateImport(exportV03)?.settings).toMatchObject({ lang: 'en', latencyOffsetMs: 80, startStage: 2 })
  })
  it('v0.7: giữ lịch ôn và độ lệch gộp', () => {
    const ex = validateImport(exportV07)?.exercises['a-string-a-b']
    expect(ex?.review).toEqual({ box: 2, due: '2026-02-06' })
    expect(ex?.tendencyAvg?.['71:A:1']).toEqual({ mean: -11.4, n: 4 })
  })
  it('v0.8: giữ thời gian chờ', () => {
    expect(validateImport(exportV08)?.settings.startDelaySec).toBe(5)
  })

  it('v0.9: giữ bài 7.2 đã xong, buổi tập mới nhất và thời gian chờ; tệp xuất thật nhập được', () => {
    const p = validateImport(exportV09)
    expect(p?.lessons['7.2']?.completedAt).toBe('2026-12-10T09:00:00.000Z')
    expect(p?.settings).toMatchObject({ startDelaySec: 3, theme: 'light' })
    expect(importFile(exportFileV09)).toEqual({ ok: true, unlockAll: true })
    expect(useProgress.getState().sessions).toEqual(exportV09.sessions)
  })

  describe('tệp xuất thật có unlockAll ở cấp cao nhất', () => {
    it('unlockAll = true được khôi phục, và xuất lại giữ nguyên cờ', () => {
      expect(importFile(exportFileUnlocked)).toEqual({ ok: true, unlockAll: true })
      expect(useProgress.getState().unlockAll).toBe(true)
      const file = JSON.parse(JSON.stringify(buildExportFile())) as typeof exportFileUnlocked
      expect(file.unlockAll).toBe(true)
      useProgress.getState().resetAll()
      expect(importFile(file)).toEqual({ ok: true, unlockAll: true })
      expect(useProgress.getState().unlockAll).toBe(true)
      expect(useProgress.getState().exportData()).toEqual(validateImport(exportV08))
    })
    it('unlockAll = false: không mở khoá, vẫn nhập đủ dữ liệu', () => {
      expect(importFile(exportFileLocked)).toEqual({ ok: true, unlockAll: false })
      expect(useProgress.getState().unlockAll).toBe(false)
      expect(buildExportFile().unlockAll).toBe(false)
      expect(useProgress.getState().sessions).toEqual(exportV08.sessions)
    })
    it('tệp lỗi: ok=false, không đổi cờ', () => {
      expect(importFile({ unlockAll: true, nonsense: 1 })).toEqual({ ok: false, unlockAll: false })
      expect(useProgress.getState().unlockAll).toBe(false)
    })
  })
})

describe('loopPending đọc lại từ localStorage', () => {
  it('bỏ mục hỏng, giữ mục hợp lệ', () => {
    expect(sanitizeLoopPending(undefined)).toEqual({})
    expect(sanitizeLoopPending('x')).toEqual({})
    const out = sanitizeLoopPending({ ok: { 'a:b': { mean: 5, n: 2 } }, bad: 7, worse: { k: { mean: 'x', n: 1 } } })
    expect(Object.keys(out)).not.toContain('bad')
    expect(Object.keys(out)).not.toContain('worse')
  })
})
