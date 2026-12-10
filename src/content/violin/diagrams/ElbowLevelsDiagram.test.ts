import { describe, expect, it } from 'vitest'
import { ELBOW_GEOMETRY as E } from './ElbowLevelsDiagram'

describe('độ cao khuỷu tay phải: dây Sol và dây Mi', () => {
  it('khuỷu tay ở dây Sol cao hơn hẳn khuỷu tay ở dây Mi (y nhỏ hơn)', () => {
    expect(E.G.y).toBeLessThan(E.E.y)
    expect(E.E.y - E.G.y).toBeGreaterThan(50)
  })

  it('khuỷu dây Sol ngang tầm vai, khuỷu dây Mi thấp hơn mức vai', () => {
    expect(Math.abs(E.G.y - E.shoulderY)).toBeLessThan(12)
    expect(E.E.y - E.shoulderY).toBeGreaterThan(50)
  })
})
