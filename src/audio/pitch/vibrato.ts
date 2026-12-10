/**
 * Phân tích rung ngón (SPEC §12.2). Module thuần: nhận dãy khung `{ t, cents }` KHÔNG làm trơn
 * (tracker riêng với `medianSize: 1`) và trả tần số, độ rộng, mức đỉnh, độ đều của dao động cao độ.
 */

export interface VibratoFrame {
  /** Giây, theo đồng hồ audio */
  t: number
  /** Cent lệch so với nốt (gần nhất hoặc mục tiêu); null = không có tiếng */
  cents: number | null
}

export interface VibratoStats {
  /** Số lần rung mỗi giây */
  rateHz: number
  /** Độ rộng đỉnh-đến-đáy (cent), trung vị qua các chu kỳ */
  widthCents: number
  /** Mức đỉnh (phân vị 85) so với nốt (cent) */
  topCents: number
  /** Trung vị so với nốt (cent) */
  centerCents: number
  /** Hệ số biến thiên của độ dài các nửa chu kỳ (nhỏ = đều) */
  regularity: number
  /** regularity ≤ REGULAR_MAX */
  regular: boolean
}

export const VIBRATO_WINDOW_SEC = 3
/** Cần ngần này giây có tiếng trong cửa sổ mới trả kết quả */
export const VIBRATO_MIN_VOICED_SEC = 1.5
/** Cửa sổ trung bình trượt để trừ xu hướng (giây) */
export const DETREND_SEC = 0.4
export const VIBRATO_MIN_HZ = 1.5
export const VIBRATO_MAX_HZ = 9
/** Dưới độ rộng này (cent) coi là chưa rung */
export const VIBRATO_MIN_WIDTH = 8
export const REGULAR_MAX = 0.25
/** Vùng chết quanh 0 khi đếm cắt qua 0, để nhiễu ±vài cent không tạo chu kỳ giả */
const CROSSING_DEADBAND = 3
/** Khoảng cách giữa hai khung lớn hơn mức này (giây) = có quãng không tiếng */
const MAX_GAP = 0.12
const MIN_HALF_CYCLES = 3

/** Mốc tham khảo (SPEC §12.2) */
export const RATE_BEGINNER: readonly [number, number] = [4, 6]
export const RATE_ADVANCED: readonly [number, number] = [5, 7]
export const WIDTH_GOOD: readonly [number, number] = [15, 40]
export const WIDTH_NARROW = 10
export const WIDTH_WIDE = 50
/** Sai lệch cho phép so với tần số mong muốn (chế độ theo nhịp, Hz) */
export const RATE_MATCH_TOLERANCE = 0.4

export type RateBand = 'slow' | 'ok' | 'fast'
export type WidthBand = 'barely' | 'narrow' | 'good' | 'wide'

export function rateBand(hz: number): RateBand {
  if (hz < RATE_BEGINNER[0]) return 'slow'
  if (hz > RATE_ADVANCED[1]) return 'fast'
  return 'ok'
}

export function widthBand(cents: number): WidthBand {
  if (cents < WIDTH_NARROW) return 'barely'
  if (cents < WIDTH_GOOD[0]) return 'narrow'
  if (cents <= WIDTH_GOOD[1]) return 'good'
  if (cents > WIDTH_WIDE) return 'wide'
  return 'good'
}

/** Tần số rung mong muốn (Hz) = BPM × số nhịp rung mỗi phách / 60 */
export function targetRateHz(bpm: number, pulses: number): number {
  return (bpm * pulses) / 60
}

export function rateMatches(measured: number, target: number): boolean {
  return Math.abs(measured - target) <= RATE_MATCH_TOLERANCE
}

/** Phân vị p (0–100) bằng nội suy tuyến tính. Mảng rỗng → NaN. */
export function percentile(values: readonly number[], p: number): number {
  if (values.length === 0) return Number.NaN
  const sorted = [...values].sort((a, b) => a - b)
  const pos = (Math.min(100, Math.max(0, p)) / 100) * (sorted.length - 1)
  const lo = Math.floor(pos)
  const hi = Math.ceil(pos)
  const a = sorted[lo] as number
  const b = sorted[hi] as number
  return a + (b - a) * (pos - lo)
}

function median(values: readonly number[]): number {
  return percentile(values, 50)
}

interface Voiced {
  t: number
  c: number
}

/** Tổng thời gian có tiếng: cộng khoảng giữa các khung liên tiếp, bỏ qua quãng đứt. */
function voicedSeconds(v: readonly Voiced[]): number {
  let total = 0
  for (let i = 1; i < v.length; i++) {
    const dt = (v[i] as Voiced).t - (v[i - 1] as Voiced).t
    if (dt <= MAX_GAP) total += dt
  }
  return total
}

/** Trừ xu hướng bằng trung bình trượt (giây) quanh mỗi khung, theo thời gian. */
function detrend(v: readonly Voiced[], span: number): number[] {
  const half = span / 2
  const out: number[] = []
  let lo = 0
  let hi = 0
  let sum = 0
  for (let i = 0; i < v.length; i++) {
    const t = (v[i] as Voiced).t
    while (hi < v.length && (v[hi] as Voiced).t <= t + half) sum += (v[hi++] as Voiced).c
    while (lo < hi && (v[lo] as Voiced).t < t - half) sum -= (v[lo++] as Voiced).c
    out.push((v[i] as Voiced).c - sum / (hi - lo))
  }
  return out
}

/**
 * Đo rung ngón trên cửa sổ 3 giây gần nhất của `frames`. Trả null khi chưa đủ tiếng hoặc chưa thấy dao động
 * (độ rộng < 8 cent, không đủ chu kỳ, hoặc tần số ngoài 1,5–9 Hz) — nghĩa là "chưa thấy rung", không phải lỗi.
 */
export function analyzeVibrato(frames: readonly VibratoFrame[]): VibratoStats | null {
  let latest = -Infinity
  for (const f of frames) if (f.t > latest) latest = f.t
  if (!Number.isFinite(latest)) return null
  const from = latest - VIBRATO_WINDOW_SEC
  const v: Voiced[] = []
  for (const f of frames) {
    if (f.cents !== null && Number.isFinite(f.cents) && f.t > from) v.push({ t: f.t, c: f.cents })
  }
  v.sort((a, b) => a.t - b.t)
  if (v.length < 8 || voicedSeconds(v) < VIBRATO_MIN_VOICED_SEC) return null

  const d = detrend(v, DETREND_SEC)

  // Cắt qua 0 có vùng chết: chỉ đổi dấu khi |d| vượt ngưỡng; ghi lại thời điểm nội suy.
  interface Segment {
    start: number
    end: number
    sign: 1 | -1
    min: number
    max: number
  }
  const segments: Segment[] = []
  let sign: 1 | -1 | 0 = 0
  let cur: Segment | null = null
  for (let i = 0; i < v.length; i++) {
    const di = d[i] as number
    const p = v[i] as Voiced
    const next: 1 | -1 | 0 = di > CROSSING_DEADBAND ? 1 : di < -CROSSING_DEADBAND ? -1 : 0
    if (next !== 0 && next !== sign) {
      // thời điểm cắt: nội suy giữa khung trước và khung này theo d
      let tc = p.t
      if (i > 0 && sign !== 0) {
        const prev = v[i - 1] as Voiced
        const dp = d[i - 1] as number
        tc = dp === di ? p.t : prev.t + ((0 - dp) / (di - dp)) * (p.t - prev.t)
        tc = Math.min(p.t, Math.max(prev.t, tc))
      }
      if (cur) cur.end = tc
      cur = { start: tc, end: tc, sign: next, min: p.c, max: p.c }
      segments.push(cur)
      sign = next
    }
    if (cur) {
      cur.min = Math.min(cur.min, p.c)
      cur.max = Math.max(cur.max, p.c)
      cur.end = Math.max(cur.end, p.t)
    }
  }
  // Bỏ đoạn đầu và đoạn cuối (dở dang).
  const full = segments.slice(1, -1)
  if (full.length < MIN_HALF_CYCLES) return null

  const halves = full.map((s) => s.end - s.start)
  const meanHalf = halves.reduce((a, b) => a + b, 0) / halves.length
  if (meanHalf <= 0) return null
  const rateHz = 1 / (2 * meanHalf)
  if (rateHz < VIBRATO_MIN_HZ || rateHz > VIBRATO_MAX_HZ) return null

  // Độ rộng: mỗi cặp đoạn liền kề (một trên, một dưới) cho một giá trị đỉnh-đến-đáy.
  const widths: number[] = []
  for (let i = 0; i + 1 < segments.length; i++) {
    const a = segments[i] as Segment
    const b = segments[i + 1] as Segment
    // chỉ tính khi cả hai đoạn không phải đoạn dở dang ở hai đầu
    if (i === 0 || i + 1 === segments.length - 1) continue
    const hiSeg = a.sign === 1 ? a : b
    const loSeg = a.sign === 1 ? b : a
    widths.push(hiSeg.max - loSeg.min)
  }
  if (widths.length === 0) return null
  const widthCents = median(widths)
  if (widthCents < VIBRATO_MIN_WIDTH) return null

  const std = Math.sqrt(halves.reduce((a, h) => a + (h - meanHalf) ** 2, 0) / halves.length)
  const regularity = std / meanHalf
  const cents = v.map((p) => p.c)
  return {
    rateHz,
    widthCents,
    topCents: percentile(cents, 85),
    centerCents: median(cents),
    regularity,
    regular: regularity <= REGULAR_MAX,
  }
}
