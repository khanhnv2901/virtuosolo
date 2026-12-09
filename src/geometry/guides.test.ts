import { describe, expect, it } from 'vitest'
import {
  aimGuide,
  angleOfSegment,
  applyGuideKey,
  GUIDE_PRESET_IDS,
  guideEndpoints,
  mirrorGuide,
  moveGuide,
  normalizeAngle,
  parallelDeviation,
  placeGuide,
  presetGuides,
  rotateGuide,
  type Guide,
} from './guides'

const g: Guide = { id: 'g', cx: 0.5, cy: 0.5, angle: 0 }
const near = (a: number, b: number, d = 1e-9) => expect(Math.abs(a - b)).toBeLessThan(d)

describe('normalizeAngle', () => {
  it('đưa về (-90, 90]', () => {
    expect(normalizeAngle(0)).toBe(0)
    expect(normalizeAngle(90)).toBe(90)
    expect(normalizeAngle(-90)).toBe(90)
    expect(normalizeAngle(180)).toBe(0)
    expect(normalizeAngle(135)).toBe(-45)
    expect(normalizeAngle(-135)).toBe(45)
    expect(normalizeAngle(450)).toBe(90)
  })
})

describe('dịch chuyển', () => {
  it('dịch và giữ trong khung', () => {
    const m = moveGuide(g, 0.1, -0.2)
    near(m.cx, 0.6)
    near(m.cy, 0.3)
    expect(moveGuide(g, 5, 5)).toMatchObject({ cx: 1, cy: 1 })
    expect(moveGuide(g, -5, -5)).toMatchObject({ cx: 0, cy: 0 })
    expect(placeGuide(g, { x: -1, y: 2 })).toMatchObject({ cx: 0, cy: 1 })
  })
  it('không đổi đối tượng gốc', () => {
    moveGuide(g, 0.1, 0.1)
    expect(g).toEqual({ id: 'g', cx: 0.5, cy: 0.5, angle: 0 })
  })
})

describe('xoay', () => {
  it('cộng góc và chuẩn hoá', () => {
    expect(rotateGuide(g, 30).angle).toBe(30)
    expect(rotateGuide({ ...g, angle: 80 }, 20).angle).toBe(-80)
    expect(rotateGuide({ ...g, angle: -80 }, -20).angle).toBe(80)
  })
  it('hướng tới một điểm (có xét tỉ lệ khung)', () => {
    const size = { w: 200, h: 100 }
    // cách tâm 0.25 chiều rộng (50 px) và 0.5 chiều cao (50 px) → 45° trong điểm ảnh
    near(aimGuide(g, { x: 0.75, y: 1 }, size).angle, 45, 1e-6)
    near(aimGuide(g, { x: 0.5, y: 0 }, size).angle, 90)
    expect(aimGuide(g, { x: 0.5, y: 0.5 }, size)).toBe(g)
  })
  it('angleOfSegment', () => {
    near(angleOfSegment({ x: 0, y: 0 }, { x: 1, y: 0 }, { w: 10, h: 10 }), 0)
    near(angleOfSegment({ x: 0, y: 0 }, { x: 0, y: 1 }, { w: 10, h: 10 }), 90)
    near(angleOfSegment({ x: 0, y: 0 }, { x: 1, y: -1 }, { w: 10, h: 10 }), -45, 1e-9)
  })
})

describe('lật gương toạ độ', () => {
  it('x → 1 − x, góc đổi dấu, lật hai lần là trở lại', () => {
    const m = mirrorGuide({ id: 'a', cx: 0.2, cy: 0.7, angle: 30 })
    near(m.cx, 0.8)
    expect(m.cy).toBe(0.7)
    expect(m.angle).toBe(-30)
    const back = mirrorGuide(m)
    near(back.cx, 0.2)
    expect(back.angle).toBe(30)
  })
  it('đường dọc và ngang giữ nguyên góc', () => {
    expect(mirrorGuide({ ...g, angle: 90 }).angle).toBe(90)
    expect(mirrorGuide({ ...g, angle: 0 }).angle).toBe(0)
  })
})

describe('guideEndpoints', () => {
  const size = { w: 400, h: 200 }
  it('đường ngang đi hết chiều rộng', () => {
    const [a, b] = guideEndpoints(g, size)
    near(a.x, 0)
    near(a.y, 100)
    near(b.x, 400)
    near(b.y, 100)
  })
  it('đường dọc đi hết chiều cao', () => {
    const [a, b] = guideEndpoints({ ...g, angle: 90 }, size)
    near(a.x, 200)
    near(a.y, 0)
    near(b.x, 200)
    near(b.y, 200)
  })
  it('đường chéo 45° nằm trong khung, đối xứng qua tâm, đúng góc', () => {
    const [a, b] = guideEndpoints({ ...g, angle: 45 }, size)
    for (const p of [a, b]) {
      expect(p.x).toBeGreaterThanOrEqual(-1e-9)
      expect(p.x).toBeLessThanOrEqual(400 + 1e-9)
      expect(p.y).toBeGreaterThanOrEqual(-1e-9)
      expect(p.y).toBeLessThanOrEqual(200 + 1e-9)
    }
    near((a.x + b.x) / 2, 200, 1e-6)
    near((a.y + b.y) / 2, 100, 1e-6)
    near(Math.atan2(b.y - a.y, b.x - a.x), Math.PI / 4, 1e-9)
  })
  it('tâm ở góc khung vẫn cho đoạn hữu hạn', () => {
    const [a, b] = guideEndpoints({ ...g, cx: 0, cy: 0, angle: 30 }, size)
    near(a.x, 0)
    near(a.y, 0)
    expect(b.x).toBeGreaterThan(0)
  })
})

describe('song song', () => {
  it('độ lệch giữa hai đường (tính cả vòng 180°)', () => {
    near(parallelDeviation({ angle: 0 }, { angle: 0 }), 0)
    near(parallelDeviation({ angle: 10 }, { angle: -5 }), 15)
    near(parallelDeviation({ angle: 85 }, { angle: -85 }), 10)
    near(parallelDeviation({ angle: 90 }, { angle: 0 }), 90)
  })
})

describe('phím điều khiển', () => {
  it('mũi tên dịch, Shift + mũi tên xoay, Alt = bước mịn', () => {
    expect(applyGuideKey(g, { key: 'ArrowRight' })?.cx).toBeCloseTo(0.52)
    expect(applyGuideKey(g, { key: 'ArrowUp' })?.cy).toBeCloseTo(0.48)
    expect(applyGuideKey(g, { key: 'ArrowRight', alt: true })?.cx).toBeCloseTo(0.505)
    expect(applyGuideKey(g, { key: 'ArrowRight', shift: true })?.angle).toBe(2)
    expect(applyGuideKey(g, { key: 'ArrowLeft', shift: true })?.angle).toBe(-2)
    expect(applyGuideKey(g, { key: 'ArrowLeft', shift: true, alt: true })?.angle).toBe(-0.5)
  })
  it('phím khác → null', () => {
    expect(applyGuideKey(g, { key: 'a' })).toBeNull()
    expect(applyGuideKey(g, { key: 'Enter', shift: true })).toBeNull()
  })
})

describe('bộ đường gióng', () => {
  it('mỗi bộ có đường hợp lệ, id duy nhất, trong khung', () => {
    for (const id of GUIDE_PRESET_IDS) {
      const list = presetGuides(id)
      expect(list.length).toBeGreaterThan(0)
      expect(new Set(list.map((x) => x.id)).size).toBe(list.length)
      for (const x of list) {
        expect(x.cx).toBeGreaterThanOrEqual(0)
        expect(x.cx).toBeLessThanOrEqual(1)
        expect(x.angle).toBeGreaterThan(-90)
        expect(x.angle).toBeLessThanOrEqual(90)
      }
    }
  })
  it('chính diện: trục dọc + đường ngang vai; vĩ thẳng: một đường', () => {
    expect(presetGuides('front').map((x) => x.angle)).toEqual([90, 0])
    expect(presetGuides('bow')).toHaveLength(1)
    expect(presetGuides('free')).toHaveLength(2)
  })
})
