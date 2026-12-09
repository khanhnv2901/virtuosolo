/** Dựng báo cáo sau lượt chơi từ kết quả chấm (thuần: không React, không DOM). Văn bản lấy từ `t.practice`. */
import { ARROW_GLYPH, correctionArrow } from '../../audio/pitch/direction'
import type { NoteGrade, NoteResult, RunSummary } from '../../audio/pitch/scoring'
import { barIndexOfNotes, tonicMidi, type Exercise } from '../../music/exercise'
import { midiToNote } from '../../music/notes'
import { VIOLIN_STRINGS } from '../../music/violin'
import { t, noteName as fmtNote, stringName as fmtString } from '../../i18n'

export type MarkTone = 'good' | 'near' | 'bad' | 'neutral'

export interface NoteMark {
  /** ✓ ↑ ↓ ✕ – */
  symbol: string
  /** Số cent kèm dấu (chuỗi rỗng nếu không có) */
  cents: string
  tone: MarkTone
  grade: NoteGrade
  /** Mô tả đầy đủ cho trình đọc màn hình và danh sách chi tiết */
  label: string
}

export function noteName(midi: number): string {
  return fmtNote(midiToNote(midi))
}

export function markFor(result: NoteResult): NoteMark {
  const name = noteName(result.midi)
  const rounded = result.cents === undefined ? 0 : Math.round(result.cents)
  const grade = result.grade
  const gradeText = t.practice.noteResult[grade]
  switch (grade) {
    case 'good':
      return { symbol: '✓', cents: '', tone: 'good', grade, label: t.practice.detailLine(name, gradeText, '') }
    case 'near':
    case 'off': {
      const high = rounded > 0
      const detail = high ? t.practice.detailHigh(Math.abs(rounded)) : t.practice.detailLow(Math.abs(rounded))
      return {
        // Cùng quy ước với tuner và "Nhìn": thấp → ↑ (nâng lên), cao → ↓ (hạ xuống).
        symbol: ARROW_GLYPH[correctionArrow(rounded)],
        cents: `${high ? '+' : '−'}${Math.abs(rounded)}`,
        tone: grade === 'near' ? 'near' : 'bad',
        grade,
        label: t.practice.detailLine(name, gradeText, detail),
      }
    }
    case 'wrong': {
      const heard = result.heardMidi !== undefined ? noteName(result.heardMidi) : ''
      return { symbol: '✕', cents: heard.replace(/\d+$/, ''), tone: 'bad', grade, label: t.practice.detailLine(name, gradeText, heard ? t.practice.detailHeard(heard) : '') }
    }
    default:
      return { symbol: '–', cents: '', tone: 'neutral', grade, label: t.practice.detailLine(name, gradeText, '') }
  }
}

export interface Report {
  accuracyPct: number
  sentence: string
  counts: string
  trends: string[]
  advice: string
  marks: Record<number, NoteMark>
  /** Theo thứ tự nốt */
  details: { index: number; label: string; mark: NoteMark }[]
}

function tonicSolfege(exercise: Exercise): string {
  return fmtNote(midiToNote(tonicMidi(exercise.key))).replace(/\d+$/, '')
}

/** Một lời khuyên hành động duy nhất. */
export function adviceFor(exercise: Exercise, bpm: number, results: readonly NoteResult[], summary: RunSummary): string {
  const a = t.practice.advice
  const bars = barIndexOfNotes(exercise)
  const slower = Math.max(exercise.bpmMin, bpm - 10)
  const drone = tonicSolfege(exercise)
  if (summary.scored > 0 && summary.counts.missed / summary.scored >= 0.5) return a.mostlyMissed
  const firstWrong = results.find((r) => r.grade === 'wrong')
  if (firstWrong) return a.wrongBar((bars[firstWrong.index] ?? 0) + 1, drone, slower)
  const top = summary.tendencies[0]
  if (top) return a.trend(noteName(top.midi), top.meanCents > 0, drone)
  if (summary.accuracy >= 0.9) return bpm >= exercise.bpmMax ? a.topTempo : a.faster(Math.min(exercise.bpmMax, bpm + 5))
  const weak = new Map<number, number>()
  for (const r of results) if (r.grade !== 'good') weak.set(bars[r.index] ?? 0, (weak.get(bars[r.index] ?? 0) ?? 0) + 1)
  let worstBar = -1
  let worst = 0
  for (const [bar, n] of weak) {
    if (n > worst || (n === worst && bar < worstBar)) {
      worst = n
      worstBar = bar
    }
  }
  return worstBar >= 0 ? a.weakBar(worstBar + 1, slower) : a.generic
}

export function buildReport(exercise: Exercise, bpm: number, results: readonly NoteResult[], summary: RunSummary): Report {
  const marks: Record<number, NoteMark> = {}
  const details: Report['details'] = []
  for (const r of results) {
    const mark = markFor(r)
    marks[r.index] = mark
    details.push({ index: r.index, label: mark.label, mark })
  }
  const trends = summary.tendencies.slice(0, 3).map((tr) => {
    // Khoá "midi:dây:ngón" cho biết đúng ngón nào; khoá chỉ có cao độ thì lấy lần xuất hiện đầu tiên.
    const [, str, fin] = tr.key.split(':')
    const n = str === undefined ? exercise.notes.find((x) => x.midi === tr.midi) : undefined
    const stringId = str ?? n?.string
    const finger = fin !== undefined ? Number(fin) : n?.finger
    const solfege = VIOLIN_STRINGS.find((s) => s.id === stringId) ? fmtString(stringId as 'G' | 'D' | 'A' | 'E') : undefined
    return t.practice.trendLine(noteName(tr.midi), t.practice.trendWhere(finger, solfege), tr.meanCents > 0, Math.round(Math.abs(tr.meanCents)), tr.count)
  })
  return {
    accuracyPct: Math.round(summary.accuracy * 100),
    sentence: t.practice.summaryLine(summary.accuracy),
    counts: t.practice.summary(summary.counts.good, summary.counts.near, summary.scored),
    trends,
    advice: adviceFor(exercise, bpm, results, summary),
    marks,
    details,
  }
}
