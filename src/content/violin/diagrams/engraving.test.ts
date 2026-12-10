import { describe, expect, it } from 'vitest'
import { ENGRAVING_SIZE, loadEngraving } from './engraving'
import type { EngravingId } from './engraving'

const IDS = Object.keys(ENGRAVING_SIZE) as EngravingId[]

describe('bản khắc thuộc phạm vi công cộng', () => {
  it.each(IDS)('%s: kích thước khai báo khớp dữ liệu, đường vẽ hợp lệ và gọn', async (id) => {
    const e = await loadEngraving(id)
    expect({ w: e.w, h: e.h }).toEqual(ENGRAVING_SIZE[id])
    expect(e.d.startsWith('M')).toBe(true)
    // chỉ gồm lệnh tuyệt đối M/C/L/Z và số — không có ký tự lạ lọt vào thuộc tính d
    expect(/^[MCLZ0-9.\s-]+$/.test(e.d)).toBe(true)
    // mọi toạ độ nằm trong khung của bản khắc
    const nums = (e.d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number)
    for (let i = 0; i < nums.length; i += 2) {
      expect(nums[i]).toBeGreaterThanOrEqual(-0.5)
      expect(nums[i]).toBeLessThanOrEqual(e.w + 0.5)
      expect(nums[i + 1]).toBeGreaterThanOrEqual(-0.5)
      expect(nums[i + 1]).toBeLessThanOrEqual(e.h + 0.5)
    }
    // giữ dung lượng hợp lý (mỗi bản khắc ≤ 90 kB chưa nén)
    expect(e.d.length).toBeLessThan(90_000)
  })
})
