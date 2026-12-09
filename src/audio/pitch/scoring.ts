/**
 * Chấm cao độ từng nốt (SPEC §9.2). Module thuần: nhận các khung `{ t, hz | null }` (t theo đồng hồ audio,
 * đã trừ độ trễ) và cửa sổ thời gian của nốt (từ `timeline`), trả kết quả từng nốt và tổng kết lượt.
 */
import { hzToMidi, midiToHz } from '../../music/notes'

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
}

export type NoteGrade = 'good' | 'near' | 'off' | 'wrong' | 'missed'

export interface NoteResult {
  index: number
  midi: number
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

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b)
  const mid = sorted.length >> 1
  return sorted.length % 2 ? (sorted[mid] as number) : ((sorted[mid - 1] as number) + (sorted[mid] as number)) / 2
}

/** Chấm một nốt (không phải dấu lặng). `frames` có thể chứa cả khung ngoài cửa sổ. */
export function scoreNote(window: NoteWindow & { midi: number }, frames: readonly PitchFrame[], opts: ScoreOptions): NoteResult {
  const duration = window.end - window.start
  const from = window.start + Math.min(duration * HEAD_TRIM_RATIO, HEAD_TRIM_MAX)
  const to = window.end - duration * TAIL_TRIM_RATIO
  const inRegion = frames.filter((f) => f.t >= from && f.t < to)
  const voicedFrames = inRegion.filter((f): f is PitchFrame & { hz: number } => f.hz !== null)
  const base = { index: window.index, midi: window.midi, voiced: voicedFrames.length }

  if (inRegion.length === 0 || voicedFrames.length / inRegion.length < MIN_VOICED_RATIO) return { ...base, grade: 'missed' }
  if (to - from < SHORT_REGION && voicedFrames.length < MIN_SHORT_FRAMES) return { ...base, grade: 'missed' }

  const target = midiToHz(window.midi, opts.a4)
  const centsList = voicedFrames.map((f) => 1200 * Math.log2(f.hz / target))
  const cents = median(centsList)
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
  /** Độ lệch trung bình theo mọi cao độ có ít nhất một mẫu (lưu vào tiến độ) */
  meanByMidi: Record<number, number>
}

export function summarize(results: readonly NoteResult[], opts: Pick<ScoreOptions, 'tolGood'>): RunSummary {
  const counts: Record<NoteGrade, number> = { good: 0, near: 0, off: 0, wrong: 0, missed: 0 }
  const samples = new Map<number, number[]>()
  for (const r of results) {
    counts[r.grade]++
    if ((r.grade === 'good' || r.grade === 'near' || r.grade === 'off') && r.cents !== undefined) {
      const list = samples.get(r.midi) ?? []
      list.push(r.cents)
      samples.set(r.midi, list)
    }
  }
  const scored = results.length
  const meanByMidi: Record<number, number> = {}
  const tendencies: Tendency[] = []
  for (const [midi, list] of samples) {
    const mean = list.reduce((a, b) => a + b, 0) / list.length
    meanByMidi[midi] = Math.round(mean * 10) / 10
    if (list.length >= 2 && Math.abs(mean) > opts.tolGood) tendencies.push({ midi, meanCents: mean, count: list.length })
  }
  tendencies.sort((a, b) => Math.abs(b.meanCents) - Math.abs(a.meanCents))
  return { accuracy: scored === 0 ? 0 : (counts.good + counts.near) / scored, scored, counts, tendencies, meanByMidi }
}
