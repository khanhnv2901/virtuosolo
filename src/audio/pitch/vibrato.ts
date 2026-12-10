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
export const DETREND_SEC = 0.8
export const VIBRATO_MIN_HZ = 1.2
export const VIBRATO_MAX_HZ = 9
/** Dưới độ rộng này (cent) coi là chưa rung (đủ lớn để rung nhiễu ±vài cent từng khung không bị nhận nhầm) */
export const VIBRATO_MIN_WIDTH = 10
export const REGULAR_MAX = 0.25
/** Vùng chết quanh 0 khi đếm cắt qua 0, để nhiễu ±vài cent không tạo chu kỳ giả */
const CROSSING_DEADBAND = 3.5
/** Cửa sổ trung vị THEO THỜI GIAN (giây) lọc nhiễu từng khung trước khi đếm chu kỳ */
export const MEDIAN_WINDOW_SEC = 0.045
/** Nửa chu kỳ ngắn hơn mức này (giây) bị bỏ: nhanh hơn ~9 Hz thì không phải rung */
const MIN_HALF_CYCLE = 0.055
/** Ngưỡng tách đoạn: SPLIT_GAP_RATIO × khoảng cách khung trung vị (tối thiểu MIN_SPLIT_GAP giây) */
const SPLIT_GAP_RATIO = 2.5
const MIN_SPLIT_GAP = 0.03
const MIN_HALF_CYCLES = 3
const MIN_RUN_FRAMES = 8

/** Mốc tham khảo (SPEC §12.2) */
export const RATE_BEGINNER: readonly [number, number] = [4, 6]
export const RATE_ADVANCED: readonly [number, number] = [5, 7]
export const WIDTH_GOOD: readonly [number, number] = [15, 40]
export const WIDTH_NARROW = 10
export const WIDTH_WIDE = 50
/** Sai lệch cho phép so với tần số mong muốn (chế độ theo nhịp, Hz) */
export const RATE_MATCH_TOLERANCE = 0.4

export type RateBand = 'slow' | 'ok' | 'fast'
export type WidthBand = 'barely' | 'narrow' | 'good' | 'broad' | 'wide'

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
  return 'broad'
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

/**
 * Chia thành các đoạn có tiếng liên tục: tách tại MỌI khung im lặng và tại chỗ khoảng cách giữa hai khung lớn hơn
 * SPLIT_GAP_RATIO lần khoảng cách khung thường gặp (ở 60 khung/giây, quãng im 0,1 giây chỉ làm khoảng cách tăng gấp ~7 lần
 * nhưng vẫn < 0,12 giây, nên không thể dùng một ngưỡng tuyệt đối).
 */
function splitRuns(all: readonly { t: number; c: number | null }[]): Voiced[][] {
  const dts: number[] = []
  for (let i = 1; i < all.length; i++) dts.push((all[i] as { t: number }).t - (all[i - 1] as { t: number }).t)
  const maxDt = dts.length ? Math.max(MIN_SPLIT_GAP, SPLIT_GAP_RATIO * median(dts)) : MIN_SPLIT_GAP
  const runs: Voiced[][] = []
  let cur: Voiced[] = []
  let prevT = -Infinity
  for (const p of all) {
    if (p.c === null) {
      if (cur.length) runs.push(cur)
      cur = []
    } else {
      if (cur.length && p.t - prevT > maxDt) {
        runs.push(cur)
        cur = []
      }
      cur.push({ t: p.t, c: p.c })
    }
    prevT = p.t
  }
  if (cur.length) runs.push(cur)
  return runs
}

/** Trung vị theo thời gian: mỗi khung lấy trung vị của các khung trong ±window/2 giây. */
function timeMedian(v: readonly Voiced[], window: number): number[] {
  const half = window / 2
  const out: number[] = []
  let lo = 0
  for (let i = 0; i < v.length; i++) {
    const t = (v[i] as Voiced).t
    while (lo < i && (v[lo] as Voiced).t < t - half) lo++
    const vals: number[] = []
    for (let j = lo; j < v.length && (v[j] as Voiced).t <= t + half; j++) vals.push((v[j] as Voiced).c)
    out.push(median(vals))
  }
  return out
}

/** Trừ xu hướng bằng trung bình trượt (giây) quanh mỗi khung, theo thời gian. */
function detrend(v: readonly Voiced[], values: readonly number[], span: number): number[] {
  const half = span / 2
  const out: number[] = []
  let lo = 0
  let hi = 0
  let sum = 0
  for (let i = 0; i < v.length; i++) {
    const t = (v[i] as Voiced).t
    while (hi < v.length && (v[hi] as Voiced).t <= t + half) sum += values[hi++] as number
    while (lo < hi && (v[lo] as Voiced).t < t - half) sum -= values[lo++] as number
    out.push((values[i] as number) - sum / (hi - lo))
  }
  return out
}

interface Segment {
  start: number
  end: number
  sign: 1 | -1
  min: number
  max: number
}

/** Các nửa chu kỳ ĐẦY ĐỦ trong một đoạn liên tục (bỏ đoạn đầu và cuối dở dang). */
function halfCycles(run: readonly Voiced[]): Segment[] {
  const f = timeMedian(run, MEDIAN_WINDOW_SEC)
  const d = detrend(run, f, DETREND_SEC)
  const segments: Segment[] = []
  let sign: 1 | -1 | 0 = 0
  let cur: Segment | null = null
  for (let i = 0; i < run.length; i++) {
    const di = d[i] as number
    const p = run[i] as Voiced
    const fi = p.c // độ rộng lấy từ cent thô (trung vị làm dẹt đỉnh khi lấy mẫu 60 khung/giây); phát hiện chu kỳ dùng chuỗi đã lọc
    const next: 1 | -1 | 0 = di > CROSSING_DEADBAND ? 1 : di < -CROSSING_DEADBAND ? -1 : 0
    if (next !== 0 && next !== sign) {
      let tc = p.t
      if (i > 0 && sign !== 0) {
        const prev = run[i - 1] as Voiced
        const dp = d[i - 1] as number
        tc = dp === di ? p.t : prev.t + ((0 - dp) / (di - dp)) * (p.t - prev.t)
        tc = Math.min(p.t, Math.max(prev.t, tc))
      }
      if (cur) cur.end = tc
      cur = { start: tc, end: tc, sign: next, min: fi, max: fi }
      segments.push(cur)
      sign = next
    }
    if (cur) {
      cur.min = Math.min(cur.min, fi)
      cur.max = Math.max(cur.max, fi)
      cur.end = Math.max(cur.end, p.t)
    }
  }
  return segments.slice(1, -1)
}

/**
 * Đo rung ngón trên cửa sổ 3 giây gần nhất của `frames`. Trả null khi chưa đủ tiếng hoặc chưa thấy dao động
 * (độ rộng < 10 cent, không đủ chu kỳ, hoặc tần số ngoài 1,2–9 Hz) — nghĩa là "chưa thấy rung", không phải lỗi.
 * Nhiễu từng khung được lọc bằng trung vị theo thời gian (~50 ms) và vùng chết khi đếm cắt qua 0; mỗi đoạn có tiếng
 * liên tục được xử lý riêng, nên một quãng im lặng ngắn không làm sai độ đều.
 */
export interface VibratoCandidate extends VibratoStats {
  /** Hệ số biến thiên của độ rộng từng chu kỳ (nhiễu cho các chu kỳ có biên độ rất khác nhau) */
  widthCv: number
  /** Số nửa chu kỳ liên tiếp dài nhất (không bị đứt bởi nửa chu kỳ quá ngắn hay đoạn im lặng) */
  chain: number
}

/** Số đo trước khi lọc nhiễu (dùng để chọn ngưỡng trong test); `analyzeVibrato` = số đo + cổng lọc. */
export function measureVibrato(frames: readonly VibratoFrame[]): VibratoCandidate | null {
  let latest = -Infinity
  for (const f of frames) if (f.t > latest) latest = f.t
  if (!Number.isFinite(latest)) return null
  const from = latest - VIBRATO_WINDOW_SEC
  const all: { t: number; c: number | null }[] = []
  for (const f of frames) {
    if (f.t > from) all.push({ t: f.t, c: f.cents !== null && Number.isFinite(f.cents) ? f.cents : null })
  }
  all.sort((x, y) => x.t - y.t)
  const runs = splitRuns(all)
  const voicedFrames = runs.reduce((n, r) => n + r.length, 0)
  const voicedSec = runs.reduce((n, r) => n + ((r[r.length - 1] as Voiced).t - (r[0] as Voiced).t), 0)
  if (voicedFrames < MIN_RUN_FRAMES || voicedSec < VIBRATO_MIN_VOICED_SEC) return null
  const v = runs.flat()

  const halves: number[] = []
  const widths: number[] = []
  let chain = 0
  let longest = 0
  for (const run of runs) {
    if (run.length < MIN_RUN_FRAMES) continue
    const segs = halfCycles(run)
    // nửa chu kỳ quá ngắn là nhiễu: bỏ nó (và không dùng làm cặp tính độ rộng)
    const ok = segs.map((s) => s.end - s.start >= MIN_HALF_CYCLE)
    chain = 0
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i] as Segment
      if (!ok[i]) {
        chain = 0
        continue
      }
      chain++
      longest = Math.max(longest, chain)
      halves.push(s.end - s.start)
      const n = segs[i + 1]
      if (n && ok[i + 1]) widths.push((s.sign === 1 ? s.max : n.max) - (s.sign === 1 ? n.min : s.min))
    }
  }
  if (halves.length < MIN_HALF_CYCLES || widths.length === 0) return null
  const meanHalf = halves.reduce((a, b) => a + b, 0) / halves.length
  const rateHz = 1 / (2 * meanHalf)
  if (rateHz < VIBRATO_MIN_HZ || rateHz > VIBRATO_MAX_HZ) return null
  const widthCents = median(widths)
  if (widthCents < VIBRATO_MIN_WIDTH) return null

  const std = Math.sqrt(halves.reduce((a, h) => a + (h - meanHalf) ** 2, 0) / halves.length)
  const regularity = std / meanHalf
  const cents = v.map((p) => p.c)
  const meanW = widths.reduce((a, b) => a + b, 0) / widths.length
  const widthCv = Math.sqrt(widths.reduce((a, w) => a + (w - meanW) ** 2, 0) / widths.length) / meanW
  return {
    widthCv,
    chain: longest,
    rateHz,
    widthCents,
    topCents: percentile(cents, 85),
    centerCents: median(cents),
    regularity,
    regular: regularity <= REGULAR_MAX,
  }
}

/**
 * Cổng lọc nhiễu (chọn từ số đo trên tín hiệu tổng hợp có nhiễu từng khung, xem vibrato.test.ts): nhiễu làm các nửa chu kỳ
 * dài ngắn thất thường và chủ yếu cho tần số thấp (≈ 1,2–3 Hz), nên
 * - mọi tần số: cần ≥ minChain nửa chu kỳ liên tiếp và độ đều (hệ số biến thiên) ≤ maxRegularity;
 * - dưới slowRateHz: chặt hơn (≤ slowMaxRegularity và ≥ slowMinChain nửa chu kỳ liên tiếp).
 * Rung của người mới còn lúc nhanh lúc chậm (CV ≈ 0,3) vẫn qua cổng và được đánh dấu "chưa đều" (> REGULAR_MAX).
 */
export const GATE = { minChain: 3, maxRegularity: 0.55, slowRateHz: 3.5, slowMaxRegularity: 0.3, slowMinChain: 5 }

function passesGate(c: VibratoCandidate): boolean {
  if (c.chain < GATE.minChain || c.regularity > GATE.maxRegularity) return false
  if (c.rateHz < GATE.slowRateHz && (c.regularity > GATE.slowMaxRegularity || c.chain < GATE.slowMinChain)) return false
  return true
}

/** Đo rung ngón: số đo (`measureVibrato`) + cổng lọc nhiễu. */
export function analyzeVibrato(frames: readonly VibratoFrame[]): VibratoStats | null {
  const c = measureVibrato(frames)
  if (!c || !passesGate(c)) return null
  const { widthCv: _w, chain: _c, ...stats } = c
  void _w
  void _c
  return stats
}
