export type Verdict = 'in-tune' | 'near-low' | 'near-high' | 'low' | 'high'

/** Phân loại độ lệch theo ngưỡng người dùng (mặc định ±10 chuẩn, ±25 gần). */
export function verdictFor(cents: number, tolGood: number, tolNear: number): Verdict {
  const a = Math.abs(cents)
  if (a <= tolGood) return 'in-tune'
  if (a <= tolNear) return cents < 0 ? 'near-low' : 'near-high'
  return cents < 0 ? 'low' : 'high'
}

export function verdictTone(v: Verdict): 'good' | 'near' | 'bad' {
  return v === 'in-tune' ? 'good' : v === 'near-low' || v === 'near-high' ? 'near' : 'bad'
}
