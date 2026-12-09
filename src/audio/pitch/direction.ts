/**
 * MỘT quy ước hướng sửa cho cả tuner, chế độ "Nhìn" và báo cáo (luôn đi kèm chữ "thấp"/"cao"):
 * nốt THẤP → mũi tên LÊN (nâng lên); nốt CAO → mũi tên XUỐNG (hạ xuống).
 */
export type CorrectionArrow = 'up' | 'down'

/** cents < 0 (thấp) → 'up'; cents > 0 (cao) → 'down'. */
export function correctionArrow(cents: number): CorrectionArrow {
  return cents < 0 ? 'up' : 'down'
}

export const ARROW_GLYPH: Record<CorrectionArrow, string> = { up: '↑', down: '↓' }
