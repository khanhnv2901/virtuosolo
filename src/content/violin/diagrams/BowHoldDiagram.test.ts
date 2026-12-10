import { describe, expect, it } from 'vitest'
import { BOW_HOLD_GEOMETRY as B } from './BowHoldDiagram'
import { smoothPath } from './common'
import type { Point } from './common'

const last = (pts: readonly Point[]): Point => pts[pts.length - 1] ?? [NaN, NaN]
const first = (pts: readonly Point[]): Point => pts[0] ?? [NaN, NaN]

/** Khoảng lệch lớn nhất của các điểm giữa so với đoạn thẳng nối đầu–cuối (đo độ cong). */
function bend(pts: readonly Point[]): number {
  const [x1, y1] = first(pts)
  const [x2, y2] = last(pts)
  const len = Math.hypot(x2 - x1, y2 - y1)
  return Math.max(...pts.slice(1, -1).map(([x, y]) => Math.abs((x2 - x1) * (y1 - y) - (x1 - x) * (y2 - y1)) / len))
}

describe('cầm vĩ: hình vẽ dựng từ BOW_HOLD_GEOMETRY khớp với lời bài 2.1', () => {
  it('đầu ngón cái chạm chỗ nối gốc vĩ – thân vĩ, nằm giữa thân vĩ và lông vĩ (không chạm lông)', () => {
    const [x, y] = last(B.thumb)
    expect(Math.abs(x - B.frogFrontX)).toBeLessThanOrEqual(6)
    expect(y).toBeGreaterThan(B.stickY)
    expect(y).toBeLessThan(B.hairY - 12)
  })

  it('ngón giữa đối diện ngón cái (lệch ngang nhỏ hơn bề ngang một ngón)', () => {
    expect(Math.abs(last(B.fingers.middle)[0] - last(B.thumb)[0])).toBeLessThan(B.fingerWidth)
  })

  it('thứ tự ngón từ gốc vĩ ra đầu vĩ: út → áp út → giữa → trỏ; các ngón đổ nghiêng về phía gốc vĩ (thân vĩ cắt chéo ngón trỏ)', () => {
    const xs = [B.fingers.pinky, B.fingers.ring, B.fingers.middle, B.fingers.index].map((f) => first(f)[0])
    expect(xs).toEqual([...xs].sort((a, b) => a - b))
    for (const f of [B.fingers.ring, B.fingers.middle, B.fingers.index]) {
      expect(last(f)[0]).toBeLessThan(first(f)[0] - 6)
    }
  })

  it('ngón út cong và đứng trên đỉnh thân vĩ; ngón cái cong (không duỗi thẳng)', () => {
    expect(last(B.fingers.pinky)[1]).toBeLessThan(B.stickY - 4)
    expect(bend(B.fingers.pinky)).toBeGreaterThan(8)
    expect(bend(B.thumb)).toBeGreaterThan(4)
  })

  it('smoothPath đi qua đúng điểm đầu và điểm cuối của trục ngón', () => {
    const d = smoothPath(B.fingers.middle)
    const [x0, y0] = first(B.fingers.middle)
    const [x1, y1] = last(B.fingers.middle)
    expect(d.startsWith(`M ${x0} ${y0}`)).toBe(true)
    expect(d.endsWith(`${x1} ${y1}`)).toBe(true)
  })
})
