import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { emptyProgress, useProgress } from '../store/progress'
import { hasCompletedLesson, watchPersistentStorage } from './persistStorage'

describe('xin lưu bền (SPEC §15.3)', () => {
  const persist = vi.fn(async () => true)
  const persisted = vi.fn(async () => false)
  beforeEach(() => {
    persist.mockClear()
    vi.stubGlobal('navigator', { storage: { persist, persisted } })
    useProgress.setState({ ...emptyProgress('vi'), unlockAll: false, loopPending: {} })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('hasCompletedLesson', () => {
    expect(hasCompletedLesson({})).toBe(false)
    expect(hasCompletedLesson({ '0.1': {} })).toBe(false)
    expect(hasCompletedLesson({ '0.1': { completedAt: 'x' } })).toBe(true)
  })
  it('chưa hỏi lần đầu; chỉ hỏi đúng một lần sau bài hoàn thành đầu tiên', async () => {
    const stop = watchPersistentStorage()
    await Promise.resolve()
    expect(persist).not.toHaveBeenCalled()
    useProgress.getState().toggleCheck('0.1', 'a')
    await Promise.resolve()
    expect(persist).not.toHaveBeenCalled()
    useProgress.getState().completeLesson('0.1')
    useProgress.getState().completeLesson('0.2')
    await vi.waitFor(() => expect(persist).toHaveBeenCalledTimes(1))
    stop()
  })
  it('trình duyệt không hỗ trợ: bỏ qua, không lỗi', () => {
    vi.stubGlobal('navigator', {})
    expect(() => watchPersistentStorage()()).not.toThrow()
  })
  it('persist ném lỗi: không chặn gì', async () => {
    persist.mockRejectedValueOnce(new Error('no'))
    const stop = watchPersistentStorage()
    useProgress.getState().completeLesson('0.1')
    await vi.waitFor(() => expect(persist).toHaveBeenCalled())
    stop()
  })
})
