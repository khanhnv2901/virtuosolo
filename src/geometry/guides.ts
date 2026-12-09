/**
 * Hình học đường gióng của gương camera (SPEC §10.1). Module thuần — không React, không DOM.
 *
 * Toạ độ chuẩn hoá trong khung hình: x, y ∈ [0, 1], gốc ở góc trên-trái, y hướng xuống.
 * Góc tính bằng độ trong KHÔNG GIAN ĐIỂM ẢNH (có xét tỉ lệ khung), 0° = nằm ngang, 90° = thẳng đứng,
 * dương = quay thuận chiều kim đồng hồ trên màn hình. Góc luôn được chuẩn hoá về (-90, 90].
 */

export interface Point {
  x: number
  y: number
}

export interface Size {
  w: number
  h: number
}

export interface Guide {
  id: string
  /** Tâm đường, chuẩn hoá [0, 1] */
  cx: number
  cy: number
  /** Độ, (-90, 90] */
  angle: number
}

export type GuidePresetId = 'front' | 'side' | 'bow' | 'free'
export const GUIDE_PRESET_IDS: readonly GuidePresetId[] = ['front', 'side', 'bow', 'free']

/** Bước dịch chuyển bằng phím (phần của khung) và bước xoay (độ). */
export const MOVE_STEP = 0.02
export const MOVE_STEP_FINE = 0.005
export const ROTATE_STEP = 2
export const ROTATE_STEP_FINE = 0.5

export function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v))
}

/** Chuẩn hoá góc về (-90, 90]: đường thẳng không có hướng, nên 180° ≡ 0°. */
export function normalizeAngle(deg: number): number {
  let a = ((deg % 180) + 180) % 180 // [0, 180)
  if (a > 90) a -= 180
  if (a === -90) a = 90
  return a
}

/** Dịch đường một đoạn (phần của khung); tâm luôn nằm trong khung. */
export function moveGuide(g: Guide, dx: number, dy: number): Guide {
  return { ...g, cx: clamp(g.cx + dx, 0, 1), cy: clamp(g.cy + dy, 0, 1) }
}

/** Đặt tâm đường tại một điểm (kéo thả), giữ trong khung. */
export function placeGuide(g: Guide, p: Point): Guide {
  return { ...g, cx: clamp(p.x, 0, 1), cy: clamp(p.y, 0, 1) }
}

export function rotateGuide(g: Guide, deltaDeg: number): Guide {
  return { ...g, angle: normalizeAngle(g.angle + deltaDeg) }
}

export function setGuideAngle(g: Guide, deg: number): Guide {
  return { ...g, angle: normalizeAngle(deg) }
}

/** Lật gương theo trục dọc giữa khung: x → 1 − x, góc đổi dấu. */
export function mirrorGuide(g: Guide): Guide {
  return { ...g, cx: 1 - g.cx, angle: normalizeAngle(-g.angle) }
}

/** Góc (độ, (-90, 90]) của đoạn từ `from` đến `to` trong không gian điểm ảnh của khung `size`. */
export function angleOfSegment(from: Point, to: Point, size: Size): number {
  const dx = (to.x - from.x) * size.w
  const dy = (to.y - from.y) * size.h
  if (dx === 0 && dy === 0) return 0
  return normalizeAngle((Math.atan2(dy, dx) * 180) / Math.PI)
}

/** Xoay đường sao cho nó hướng tới điểm `p` (kéo tay cầm xoay). */
export function aimGuide(g: Guide, p: Point, size: Size): Guide {
  if (p.x === g.cx && p.y === g.cy) return g
  return { ...g, angle: angleOfSegment({ x: g.cx, y: g.cy }, p, size) }
}

/** Hai đầu của đường sau khi cắt theo khung (điểm ảnh). */
export function guideEndpoints(g: Guide, size: Size): [Point, Point] {
  const cx = g.cx * size.w
  const cy = g.cy * size.h
  const rad = (g.angle * Math.PI) / 180
  const dx = Math.cos(rad)
  const dy = Math.sin(rad)
  // Tìm t ≥ 0 nhỏ nhất theo mỗi hướng để chạm biên khung.
  const reach = (sign: 1 | -1): Point => {
    let t = Infinity
    const sx = sign * dx
    const sy = sign * dy
    if (Math.abs(sx) > 1e-12) t = Math.min(t, Math.max(0, ((sx > 0 ? size.w : 0) - cx) / sx))
    if (Math.abs(sy) > 1e-12) t = Math.min(t, Math.max(0, ((sy > 0 ? size.h : 0) - cy) / sy))
    if (!Number.isFinite(t)) t = 0
    return { x: cx + sx * t, y: cy + sy * t }
  }
  return [reach(-1), reach(1)]
}

/** Độ lệch song song giữa hai đường, trong [0, 90]. */
export function parallelDeviation(a: Pick<Guide, 'angle'>, b: Pick<Guide, 'angle'>): number {
  return Math.abs(normalizeAngle(a.angle - b.angle))
}

/** Phím điều khiển: mũi tên dịch, Shift + mũi tên xoay (←/↓ ngược chiều, →/↑ thuận chiều), Alt = bước mịn. */
export interface GuideKey {
  key: string
  shift?: boolean
  alt?: boolean
}

/** Trả về đường mới, hoặc null nếu phím không phải phím điều khiển. */
export function applyGuideKey(g: Guide, k: GuideKey): Guide | null {
  const move = k.alt ? MOVE_STEP_FINE : MOVE_STEP
  const rot = k.alt ? ROTATE_STEP_FINE : ROTATE_STEP
  if (k.shift) {
    switch (k.key) {
      case 'ArrowLeft':
      case 'ArrowDown':
        return rotateGuide(g, -rot)
      case 'ArrowRight':
      case 'ArrowUp':
        return rotateGuide(g, rot)
      default:
        return null
    }
  }
  switch (k.key) {
    case 'ArrowLeft':
      return moveGuide(g, -move, 0)
    case 'ArrowRight':
      return moveGuide(g, move, 0)
    case 'ArrowUp':
      return moveGuide(g, 0, -move)
    case 'ArrowDown':
      return moveGuide(g, 0, move)
    default:
      return null
  }
}

/** Đường gióng của một bộ có sẵn; `labelKey` tra trong từ điển. */
export interface GuideSpec extends Guide {
  labelKey: 'axis' | 'shoulders' | 'level' | 'spine' | 'bridge' | 'free1' | 'free2'
}

export function presetGuides(preset: GuidePresetId): GuideSpec[] {
  switch (preset) {
    case 'front':
      return [
        { id: 'axis', labelKey: 'axis', cx: 0.5, cy: 0.5, angle: 90 },
        { id: 'shoulders', labelKey: 'shoulders', cx: 0.5, cy: 0.38, angle: 0 },
      ]
    case 'side':
      return [
        { id: 'level', labelKey: 'level', cx: 0.5, cy: 0.3, angle: 0 },
        { id: 'spine', labelKey: 'spine', cx: 0.45, cy: 0.5, angle: 90 },
      ]
    case 'bow':
      return [{ id: 'bridge', labelKey: 'bridge', cx: 0.5, cy: 0.5, angle: 0 }]
    case 'free':
      return [
        { id: 'free1', labelKey: 'free1', cx: 0.35, cy: 0.5, angle: 90 },
        { id: 'free2', labelKey: 'free2', cx: 0.5, cy: 0.5, angle: 0 },
      ]
  }
}
