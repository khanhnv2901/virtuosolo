import { describe, expect, it } from 'vitest'
import { BOW_HOLD_GEOMETRY as B } from './BowHoldDiagram'

describe('cầm vĩ: bất biến giải phẫu ở hai góc nhìn', () => {
  it('nhìn từ ngoài: cẳng tay đi về phía gốc vĩ; ngón cái trên lông vĩ; ngón út đứng trên thân vĩ', () => {
    expect(B.outside.forearmEndX).toBeLessThan(B.outside.frogX)
    expect(B.outside.frogX).toBeLessThan(B.outside.tipX)
    expect(B.outside.thumbTip.y).toBeGreaterThan(B.outside.stickY)
    expect(B.outside.thumbTip.y).toBeLessThan(B.outside.hairY)
    expect(B.outside.pinkyTip.y).toBeLessThanOrEqual(B.outside.stickY)
  })

  it('nhìn từ trong: lật trái–phải so với nhìn từ ngoài; ngón cái cong và nằm trên lông vĩ', () => {
    expect(B.inside.tipX).toBeLessThan(B.inside.frogX)
    expect(B.inside.thumbJoint.y).toBeGreaterThan(B.inside.thumbTip.y)
    expect(B.inside.thumbTip.y).toBeGreaterThan(B.inside.stickY)
    expect(B.inside.thumbTip.y).toBeLessThan(B.inside.hairY)
  })
})
