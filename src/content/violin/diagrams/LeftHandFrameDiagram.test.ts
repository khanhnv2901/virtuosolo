import { describe, expect, it } from 'vitest'
import { FRAME_GEOMETRY as G } from './LeftHandFrameDiagram'

describe('khung tay trái: thứ tự ngón trên cần đàn', () => {
  it('ngón 1 gần đầu cần hơn ngón 2 (x lớn hơn, vì đầu cần ở bên phải)', () => {
    expect(G.tips[1].x).toBeGreaterThan(G.tips[2].x)
  })
  it('mọi đầu ngón nằm trên mặt phím (trong khoảng cần đàn)', () => {
    for (const tip of Object.values(G.tips)) {
      expect(tip.x).toBeGreaterThanOrEqual(G.neck.x0)
      expect(tip.x).toBeLessThanOrEqual(G.neck.x1)
    }
  })
  it('ngón cái nằm dưới cần, gần đối diện ngón 1', () => {
    expect(G.thumb.y).toBeGreaterThan(G.neck.bottom)
    expect(Math.abs(G.thumb.x - G.tips[1].x)).toBeLessThanOrEqual(15)
    expect(G.thumb.x).toBeGreaterThanOrEqual(G.neck.x0)
    expect(G.thumb.x).toBeLessThanOrEqual(G.neck.x1)
  })
})
