import { describe, expect, it } from 'vitest'
import { ELBOW_GEOMETRY as E } from './ElbowLevelsDiagram'

describe('bốn mức khuỷu tay phải theo dây đàn', () => {
  it('khuỷu tay cao nhất ở dây Sol (y nhỏ nhất) và hạ dần tới dây Mi (y lớn nhất)', () => {
    expect(E.G.y).toBeLessThan(E.D.y)
    expect(E.D.y).toBeLessThan(E.A.y)
    expect(E.A.y).toBeLessThan(E.E.y)
  })
})
