import { describe, expect, it } from 'vitest'
import { LOCK_DURATION_MS, STABILITY_WINDOW_MS, createStabilityState, pushStability } from './stability'

describe('pitch stability & in-tune lock', () => {
  it('chỉ khoá "đã chuẩn" sau khi nằm trong ±tolGood liên tục đủ thời gian', () => {
    let s = createStabilityState()
    s = pushStability(s, 1000, 3, 10)
    expect(s.locked).toBe(false)
    s = pushStability(s, 1000 + LOCK_DURATION_MS - 50, -4, 10)
    expect(s.locked).toBe(false)
    s = pushStability(s, 1000 + LOCK_DURATION_MS, 2, 10)
    expect(s.locked).toBe(true)
  })

  it('mất khoá ngay khi lệch ra ngoài ±tolGood hoặc im lặng', () => {
    let s = createStabilityState()
    s = pushStability(s, 0, 0, 10)
    s = pushStability(s, LOCK_DURATION_MS + 100, 1, 10)
    expect(s.locked).toBe(true)

    const outOfRange = pushStability(s, LOCK_DURATION_MS + 150, 14, 10)
    expect(outOfRange.locked).toBe(false)
    expect(outOfRange.inTuneSince).toBeNull()

    const silent = pushStability(s, LOCK_DURATION_MS + 150, null, 10)
    expect(silent.locked).toBe(false)
    expect(silent.inTuneSince).toBeNull()
  })

  it('cắt bớt các mẫu cũ hơn cửa sổ 3 giây', () => {
    let s = createStabilityState()
    s = pushStability(s, 0, 5, 10)
    s = pushStability(s, 1500, -3, 10)
    s = pushStability(s, STABILITY_WINDOW_MS + 100, 0, 10)
    expect(s.samples.map((x) => x.t)).toEqual([1500, STABILITY_WINDOW_MS + 100])
  })
})
