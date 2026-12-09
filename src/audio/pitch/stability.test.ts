import { describe, expect, it } from 'vitest'
import { LOCK_DURATION_MS, STABILITY_WINDOW_MS, createStabilityState, pushStability } from './stability'

describe('pitch stability & in-tune lock', () => {
  it('chỉ khoá "đã chuẩn" sau khi nằm trong ±tolGood liên tục đủ thời gian', () => {
    let s = createStabilityState()
    s = pushStability(s, 1000, 3, 10, 'A')
    expect(s.locked).toBe(false)
    s = pushStability(s, 1000 + LOCK_DURATION_MS - 50, -4, 10, 'A')
    expect(s.locked).toBe(false)
    s = pushStability(s, 1000 + LOCK_DURATION_MS, 2, 10, 'A')
    expect(s.locked).toBe(true)
  })

  it('mất khoá ngay khi lệch ra ngoài ±tolGood hoặc im lặng', () => {
    let s = createStabilityState()
    s = pushStability(s, 0, 0, 10, 'A')
    s = pushStability(s, LOCK_DURATION_MS + 100, 1, 10, 'A')
    expect(s.locked).toBe(true)

    const outOfRange = pushStability(s, LOCK_DURATION_MS + 150, 14, 10, 'A')
    expect(outOfRange.locked).toBe(false)
    expect(outOfRange.inTuneSince).toBeNull()

    const silent = pushStability(s, LOCK_DURATION_MS + 150, null, 10, 'A')
    expect(silent.locked).toBe(false)
    expect(silent.inTuneSince).toBeNull()
  })

  it('cắt bớt các mẫu cũ hơn cửa sổ 3 giây', () => {
    let s = createStabilityState()
    s = pushStability(s, 0, 5, 10, 'A')
    s = pushStability(s, 1500, -3, 10, 'A')
    s = pushStability(s, STABILITY_WINDOW_MS + 100, 0, 10, 'A')
    expect(s.samples.map((x) => x.t)).toEqual([1500, STABILITY_WINDOW_MS + 100])
  })

  it.each([
    ['60 Hz', 1000 / 60],
    ['120 Hz', 1000 / 120],
  ])('đẩy mẫu liên tục ở %s trong 4 giây → cửa sổ lịch sử luôn ≈ 3 giây', (_label, stepMs) => {
    let s = createStabilityState()
    for (let t = 0; t <= 4000; t += stepMs) {
      s = pushStability(s, t, 2, 10, 'A')
    }
    const first = s.samples[0]?.t ?? 0
    const last = s.samples[s.samples.length - 1]?.t ?? 0
    expect(last - first).toBeGreaterThanOrEqual(2900)
    expect(last - first).toBeLessThanOrEqual(STABILITY_WINDOW_MS)
  })

  it('đổi sang dây khác (không có khung im lặng) → đặt lại khoá chuẩn và dải ổn định', () => {
    let s = createStabilityState()
    s = pushStability(s, 0, 0, 10, 'A')
    s = pushStability(s, LOCK_DURATION_MS + 100, 1, 10, 'A')
    expect(s.locked).toBe(true)
    expect(s.samples.length).toBeGreaterThanOrEqual(2)

    s = pushStability(s, LOCK_DURATION_MS + 150, 0, 10, 'D')
    expect(s.locked).toBe(false)
    expect(s.inTuneSince).toBe(LOCK_DURATION_MS + 150)
    expect(s.targetKey).toBe('D')
    expect(s.samples).toHaveLength(1)
  })
})
