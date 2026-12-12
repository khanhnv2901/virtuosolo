import { beforeEach, describe, expect, it } from 'vitest'
import { applyExerciseRun, applyLoopRun, emptyProgress, useProgress } from './progress'

const KEY = '69:A:0'

describe('vòng lặp một đoạn (SPEC §14.2)', () => {
  const played = applyExerciseRun(undefined, { accuracy: 0.9, bpm: 60, tendency: { [KEY]: -10 } }, '2026-03-01')

  it('chỉ đổi tendencyAvg; không đổi runs, best, last, history, tendency, review', () => {
    const after = applyLoopRun(played, { [KEY]: -20, '71:A:2': 14 })
    expect(after).toBeDefined()
    expect(after?.runs).toBe(played.runs)
    expect(after?.best).toBe(played.best)
    expect(after?.last).toBe(played.last)
    expect(after?.history).toBe(played.history)
    expect(after?.tendency).toBe(played.tendency)
    expect(after?.review).toBe(played.review)
    expect(after?.tendencyAvg?.[KEY]?.n).toBe(2)
    expect(after?.tendencyAvg?.[KEY]?.mean).toBeCloseTo(-13, 1)
    expect(after?.tendencyAvg?.['71:A:2']).toEqual({ mean: 14, n: 1 })
  })
  it('bài chưa từng chơi cả lượt: không tạo bản ghi', () => {
    expect(applyLoopRun(undefined, { [KEY]: 5 })).toBeUndefined()
  })

  describe('trong store', () => {
    beforeEach(() => useProgress.setState({ ...emptyProgress('vi'), unlockAll: false, loopPending: {} }))
    it('vòng lặp trước lượt đầy đủ đầu tiên vẫn góp vào tendencyAvg (SPEC §15.5)', () => {
      const s = useProgress.getState()
      s.recordLoopRun('fresh', { [KEY]: -20 })
      s.recordLoopRun('fresh', { [KEY]: -20 })
      expect(useProgress.getState().exercises.fresh).toBeUndefined()
      expect(useProgress.getState().exportData().exercises.fresh).toBeUndefined()
      useProgress.getState().recordExerciseRun('fresh', { accuracy: 0.9, bpm: 60, tendency: { [KEY]: -20 } }, new Date(2026, 2, 1))
      const ex = useProgress.getState().exercises.fresh
      expect(ex?.runs).toBe(1)
      expect(ex?.history).toHaveLength(1)
      expect(ex?.tendencyAvg?.[KEY]).toEqual({ mean: -20, n: 3 })
      expect(useProgress.getState().loopPending.fresh).toBeUndefined()
    })
    it('resetAll xoá độ lệch chờ từ vòng lặp', () => {
      useProgress.getState().recordLoopRun('fresh', { [KEY]: -20 })
      useProgress.getState().resetAll()
      expect(useProgress.getState().loopPending).toEqual({})
    })
    it('recordLoopRun không thêm lịch sử nhưng cộng tendencyAvg; bài chưa chơi không có bản ghi', () => {
      useProgress.getState().recordExerciseRun('ex', { accuracy: 0.9, bpm: 60, tendency: { [KEY]: -10 } }, new Date(2026, 2, 1))
      const before = useProgress.getState().exercises.ex
      useProgress.getState().recordLoopRun('ex', { [KEY]: -30 })
      useProgress.getState().recordLoopRun('ex', { [KEY]: -30 })
      useProgress.getState().recordLoopRun('other', { [KEY]: -30 })
      const after = useProgress.getState().exercises.ex
      expect(after?.history).toHaveLength(1)
      expect(after?.best).toEqual(before?.best)
      expect(after?.review).toEqual(before?.review)
      expect(after?.tendencyAvg?.[KEY]?.n).toBe(3)
      expect(useProgress.getState().exercises.other).toBeUndefined()
    })
  })
})
