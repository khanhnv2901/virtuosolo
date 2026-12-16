import { beforeEach, describe, expect, it, vi } from 'vitest'
import { isBusyPath, useUpdate } from './pwa'

describe('thông báo bản mới (SPEC §15.2)', () => {
  beforeEach(() => useUpdate.setState({ ready: false, dismissed: false, apply: null }))

  it('markReady chỉ bật cờ và giữ hàm áp dụng; không tự gọi nó (không tự tải lại)', () => {
    const apply = vi.fn()
    useUpdate.getState().markReady(apply)
    expect(useUpdate.getState().ready).toBe(true)
    expect(apply).not.toHaveBeenCalled()
  })
  it('đóng được; bản mới hơn hiện lại', () => {
    useUpdate.getState().markReady(() => undefined)
    useUpdate.getState().dismiss()
    expect(useUpdate.getState().dismissed).toBe(true)
    useUpdate.getState().markReady(() => undefined)
    expect(useUpdate.getState().dismissed).toBe(false)
  })
  it('nhận ra màn hình đang tập (trình chơi, Gương, máy đo rung ngón, tuner, bài học)', () => {
    for (const p of ['/luyen-tap/open-a-quarters', '/cong-cu/guong', '/cong-cu/rung-ngon', '/cong-cu/len-day', '/hoc/2.2']) expect(isBusyPath(p), p).toBe(true)
    for (const p of ['/', '/hoc', '/luyen-tap', '/tien-do', '/cai-dat', '/cong-cu']) expect(isBusyPath(p), p).toBe(false)
  })
})
