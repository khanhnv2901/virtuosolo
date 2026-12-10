/**
 * Chấm cao độ từng nốt (SPEC §9.2). Module thuần: nhận các khung `{ t, hz | null }` (t theo đồng hồ audio,
 * đã trừ độ trễ) và cửa sổ thời gian của nốt (từ `timeline`), trả kết quả từng nốt và tổng kết lượt.
 */
import { hzToMidi, midiToHz } from '../../music/notes'
import { percentile } from './vibrato'

export interface PitchFrame {
  /** Giây, theo đồng hồ audio (cùng gốc với cửa sổ nốt) */
  t: number
  hz: number | null
}

export interface NoteWindow {
  index: number
  /** null = dấu lặng (không chấm) */
  midi: number | null
  start: number
  end: number
  /** Nhóm khuynh hướng: "midi:dây:ngón" (vd "76:A:4"); không có thì nhóm theo cao độ MIDI */
  tag?: string
}

export type NoteGrade = 'good' | 'near' | 'off' | 'wrong' | 'missed'

export interface NoteResult {
  index: number
  midi: number
  /** Khoá nhóm khuynh hướng (xem NoteWindow.tag) */
  key: string
  grade: NoteGrade
  /** Độ lệch trung vị (cent, dương = cao). Có với good/near/off/wrong. */
  cents?: number
  /** Cao độ MIDI nghe được (chỉ với wrong) */
  heardMidi?: number
  /** Số khung có cao độ trong phần được chấm */
  voiced: number
}

export interface ScoreOptions {
  a4: number
  tolGood: number
  tolNear: number
  /**
   * Bài có rung ngón (SPEC §12.4): nếu các khung trong cửa sổ nốt dao động (phân vị 90 − phân vị 10 ≥ VIBRATO_SPREAD_CENTS),
   * cao độ nốt = phân vị 85 (đỉnh rung — rung đi xuống từ cao độ đúng); không thấy dao động thì dùng trung vị như thường.
   */
  vibrato?: boolean
}

export const HEAD_TRIM_RATIO = 0.25
export const HEAD_TRIM_MAX = 0.15
export const TAIL_TRIM_RATIO = 0.1
/** Dưới tỉ lệ này số khung có cao độ → "chưa nghe thấy" */
export const MIN_VOICED_RATIO = 0.3
/** Phần được chấm ngắn hơn mức này (giây) cần ít nhất MIN_SHORT_FRAMES khung, nếu không thì không đoán. */
export const SHORT_REGION = 0.25
export const MIN_SHORT_FRAMES = 5
export const WRONG_CENTS = 50
/** Bài có rung ngón: biên độ (P90 − P10, cent) từ mức này trở lên coi là đang rung. */
export const VIBRATO_SPREAD_CENTS = 12
export const VIBRATO_TOP_PERCENTILE = 85

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b)
  const mid = sorted.length >> 1
  return sorted.length % 2 ? (sorted[mid] as number) : ((sorted[mid - 1] as number) + (sorted[mid] as number)) / 2
}

/** Chấm một nốt (không phải dấu lặng). `frames` có thể chứa cả khung ngoài cửa sổ. */
export function scoreNote(win: NoteWindow & { midi: number }, frames: readonly PitchFrame[], opts: ScoreOptions): NoteResult {
  const duration = win.end - win.start
  const from = win.start + Math.min(duration * HEAD_TRIM_RATIO, HEAD_TRIM_MAX)
  const to = win.end - duration * TAIL_TRIM_RATIO
  const inRegion = frames.filter((f) => f.t >= from && f.t < to)
  const voicedFrames = inRegion.filter((f): f is PitchFrame & { hz: number } => f.hz !== null)
  const base = { index: win.index, midi: win.midi, key: win.tag ?? String(win.midi), voiced: voicedFrames.length }

  if (inRegion.length === 0 || voicedFrames.length / inRegion.length < MIN_VOICED_RATIO) return { ...base, grade: 'missed' }
  if (to - from < SHORT_REGION && voicedFrames.length < MIN_SHORT_FRAMES) return { ...base, grade: 'missed' }

  const target = midiToHz(win.midi, opts.a4)
  let centsList = voicedFrames.map((f) => 1200 * Math.log2(f.hz / target))
  let cents = median(centsList)
  if (opts.vibrato) {
    // Gập các khung nhảy quãng tám (±1200 cent) về quanh trung vị: nếu không, phân vị 85 bị vài khung lỗi kéo đi.
    const mid = cents
    centsList = centsList.map((c) => c - 1200 * Math.round((c - mid) / 1200))
    if (percentile(centsList, 90) - percentile(centsList, 10) >= VIBRATO_SPREAD_CENTS) cents = percentile(centsList, VIBRATO_TOP_PERCENTILE)
  }
  if (Math.abs(cents) > WRONG_CENTS) {
    const heardHz = median(voicedFrames.map((f) => f.hz))
    return { ...base, grade: 'wrong', cents, heardMidi: Math.round(hzToMidi(heardHz, opts.a4)) }
  }
  const abs = Math.abs(cents)
  const grade: NoteGrade = abs <= opts.tolGood ? 'good' : abs <= opts.tolNear ? 'near' : 'off'
  return { ...base, grade, cents }
}

/** Chấm toàn bộ cửa sổ nốt (bỏ qua dấu lặng). */
export function scoreRun(windows: readonly NoteWindow[], frames: readonly PitchFrame[], opts: ScoreOptions): NoteResult[] {
  const out: NoteResult[] = []
  for (const w of windows) {
    if (w.midi === null) continue
    out.push(scoreNote({ ...w, midi: w.midi }, frames, opts))
  }
  return out
}

export interface Tendency {
  /** Khoá nhóm: "midi:dây:ngón" hoặc "midi" */
  key: string
  midi: number
  /** Độ lệch trung bình có dấu (cent) */
  meanCents: number
  count: number
}

export interface RunSummary {
  /** (chuẩn + gần) / số nốt được chấm, trong [0, 1]; 0 nếu không có nốt */
  accuracy: number
  scored: number
  counts: Record<NoteGrade, number>
  /** Khuynh hướng nổi bật: cao độ xuất hiện ≥ 2 lần và |trung bình| > tolGood; xếp theo độ lệch giảm dần */
  tendencies: Tendency[]
  /** Độ lệch trung bình theo từng khoá (cao độ + dây + ngón) có ít nhất một mẫu — lưu vào tiến độ */
  meanByKey: Record<string, number>
}

export function summarize(results: readonly NoteResult[], opts: Pick<ScoreOptions, 'tolGood'>): RunSummary {
  const counts: Record<NoteGrade, number> = { good: 0, near: 0, off: 0, wrong: 0, missed: 0 }
  const samples = new Map<string, { midi: number; list: number[] }>()
  for (const r of results) {
    counts[r.grade]++
    if ((r.grade === 'good' || r.grade === 'near' || r.grade === 'off') && r.cents !== undefined) {
      const entry = samples.get(r.key) ?? { midi: r.midi, list: [] }
      entry.list.push(r.cents)
      samples.set(r.key, entry)
    }
  }
  const scored = results.length
  const meanByKey: Record<string, number> = {}
  const tendencies: Tendency[] = []
  for (const [key, { midi, list }] of samples) {
    const mean = list.reduce((a, b) => a + b, 0) / list.length
    meanByKey[key] = Math.round(mean * 10) / 10
    // Dây buông (ngón 0) là chuyện lên dây, không phải khuynh hướng của ngón tay: không nêu thành khuynh hướng.
    const openString = key.endsWith(':0')
    if (!openString && list.length >= 2 && Math.abs(mean) > opts.tolGood) tendencies.push({ key, midi, meanCents: mean, count: list.length })
  }
  tendencies.sort((a, b) => Math.abs(b.meanCents) - Math.abs(a.meanCents))
  return { accuracy: scored === 0 ? 0 : (counts.good + counts.near) / scored, scored, counts, tendencies, meanByKey }
}
