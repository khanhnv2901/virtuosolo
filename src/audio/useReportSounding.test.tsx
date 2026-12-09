// @vitest-environment jsdom
import { renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useReportSounding } from './useReportSounding'

describe('useReportSounding', () => {
  it('báo hàm dừng khi đang phát, báo null khi im và khi rời màn hình', () => {
    const cb = vi.fn()
    const stop = vi.fn()
    const { rerender, unmount } = renderHook(({ active }) => useReportSounding(cb, active, stop), { initialProps: { active: false } })
    expect(cb).toHaveBeenLastCalledWith(null)
    rerender({ active: true })
    const fn = cb.mock.calls[cb.mock.calls.length - 1]?.[0] as () => void
    expect(typeof fn).toBe('function')
    fn()
    expect(stop).toHaveBeenCalledTimes(1)
    rerender({ active: false })
    expect(cb).toHaveBeenLastCalledWith(null)
    rerender({ active: true })
    unmount()
    expect(cb).toHaveBeenLastCalledWith(null)
  })
  it('không làm gì nếu không có callback', () => {
    expect(() => renderHook(() => useReportSounding(undefined, true, () => {}))).not.toThrow()
  })
})
