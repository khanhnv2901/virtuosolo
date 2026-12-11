import type { FingerNumber, Position } from './exercise'
import { midiToHz, midiToNote, parseNote, type NoteInfo } from './notes'

export interface ViolinString {
  /** 'G' | 'D' | 'A' | 'E' */
  id: 'G' | 'D' | 'A' | 'E'
  /** Chỉ số 0 (G, trầm nhất) → 3 (E, cao nhất) */
  index: 0 | 1 | 2 | 3
  /** Tên dây theo thứ tự La Mã, cao → trầm: E = I, A = II, D = III, G = IV */
  roman: 'I' | 'II' | 'III' | 'IV'
  midi: number
  /** "G3" */
  noteName: string
}

/** Dây buông từ trầm đến cao: G3 D4 A4 E5. */
export const VIOLIN_STRINGS: readonly ViolinString[] = [
  { id: 'G', index: 0, roman: 'IV', midi: parseNote('G3'), noteName: 'G3' },
  { id: 'D', index: 1, roman: 'III', midi: parseNote('D4'), noteName: 'D4' },
  { id: 'A', index: 2, roman: 'II', midi: parseNote('A4'), noteName: 'A4' },
  { id: 'E', index: 3, roman: 'I', midi: parseNote('E5'), noteName: 'E5' },
]

export function stringHz(s: ViolinString, a4: number): number {
  return midiToHz(s.midi, a4)
}

/** Thứ tự lên dây an toàn: từ A, rồi D, G, E (luôn lên từ dưới lên). */
export const TUNING_ORDER: readonly ViolinString['id'][] = ['A', 'D', 'G', 'E']

/** Mẫu ngón thế tay 1: số nửa cung (semitone) từ dây buông tới ngón 0–4. */
export type FingerPatternId = 'high2' | 'low2'

export interface FingerPattern {
  id: FingerPatternId
  /** offsets[finger] = nửa cung so với dây buông; finger 0 = dây buông */
  offsets: readonly [0, number, number, number, number]
}

export const FINGER_PATTERNS: Record<FingerPatternId, FingerPattern> = {
  // "2 cao": ngón 2 sát ngón 3 (nửa cung giữa 2 và 3). Vd dây A: A B C♯ D E
  high2: {
    id: 'high2',
    offsets: [0, 2, 4, 5, 7],
  },
  // "2 thấp": ngón 1 sát ngón 2 (nửa cung giữa 1 và 2). Vd dây A: A B C D E
  low2: {
    id: 'low2',
    offsets: [0, 2, 3, 5, 7],
  },
}

export interface FingerPosition {
  string: ViolinString
  /** 0 = dây buông, 1–4 = ngón */
  finger: 0 | 1 | 2 | 3 | 4
  midi: number
  note: NoteInfo
  hz: number
  semitones: number
}

export function fingerPosition(
  s: ViolinString,
  finger: 0 | 1 | 2 | 3 | 4,
  pattern: FingerPatternId,
  a4: number,
): FingerPosition {
  const semitones = FINGER_PATTERNS[pattern].offsets[finger]
  const midi = s.midi + semitones
  // Ngón hạ thấp (mẫu "2 thấp", ngón 2) viết bằng dấu giáng: vd. dây Sol → Si♭3, không phải La♯3.
  const lowered = pattern === 'low2' && finger === 2
  return { string: s, finger, midi, note: midiToNote(midi, lowered), hz: midiToHz(midi, a4), semitones }
}

/** Toàn bộ bản đồ: 4 dây × 5 vị trí (buông + 4 ngón). */
export function firstPositionMap(pattern: FingerPatternId, a4: number): FingerPosition[][] {
  return VIOLIN_STRINGS.map((s) =>
    ([0, 1, 2, 3, 4] as const).map((f) => fingerPosition(s, f, pattern, a4)),
  )
}

/**
 * Vị trí dọc dây (0 = đầu cần, 1 = ngựa đàn) của nốt cao hơn dây buông `semitones` nửa cung.
 * Chiều dài dây còn lại = 2^(-n/12) → khoảng cách từ nut = 1 - 2^(-n/12).
 */
export function fretFraction(semitones: number): number {
  return 1 - Math.pow(2, -semitones / 12)
}

/** Dây gần nhất (theo cent) với một tần số, nếu trong `maxCents`. */
export function nearestString(hz: number, a4: number, maxCents = 350): { string: ViolinString; cents: number } | null {
  let best: { string: ViolinString; cents: number } | null = null
  for (const s of VIOLIN_STRINGS) {
    const cents = 1200 * Math.log2(hz / stringHz(s, a4))
    if (!best || Math.abs(cents) < Math.abs(best.cents)) best = { string: s, cents }
  }
  return best && Math.abs(best.cents) <= maxCents ? best : null
}

// ---------- Thế tay 3 ----------

/**
 * Thế 3, khung "3 sát 4": nửa cung so với dây buông tới ngón 0–4. Ngón 1 ở chỗ ngón 3 của thế 1 (dây A: Rê), rồi
 * ngón 1–2 một cung, 2–3 một cung, 3–4 nửa cung. Dây G: C D E F · D: G A B C · A: D E F♯ G · E: A B C♯ D.
 */
export const THIRD_POSITION_OFFSETS: readonly [0, number, number, number, number] = [0, 5, 7, 9, 10]

export function thirdPositionPosition(s: ViolinString, finger: 0 | 1 | 2 | 3 | 4, a4: number): FingerPosition {
  const semitones = THIRD_POSITION_OFFSETS[finger]
  const midi = s.midi + semitones
  return { string: s, finger, midi, note: midiToNote(midi, false), hz: midiToHz(midi, a4), semitones }
}

/** Bản đồ thế 3: 4 dây × 5 vị trí (buông + 4 ngón). */
export function thirdPositionMap(a4: number): FingerPosition[][] {
  return VIOLIN_STRINGS.map((s) => ([0, 1, 2, 3, 4] as const).map((f) => thirdPositionPosition(s, f, a4)))
}

/**
 * Ngón (0–4) bấm nốt `midi` trên dây `string` ở thế `position`, hoặc `null` nếu nốt không nằm trong tầm tay ở thế đó.
 * Dây buông (ngón 0) luôn dùng được. Thế 1 chỉ gồm các vị trí của hai mẫu "2 cao" và "2 thấp" (ngón 1 ở 2 nửa cung, ngón 2 ở 3 hoặc 4, ngón 3 ở 5, ngón 4 ở 7; không có ngón 1 thấp hay ngón 3 cao);
 * thế 3 theo khung "3 sát 4". Hàm thuần — cũng là chỗ test đối chiếu việc soạn ngón.
 */
export function fingerFor(midi: number, string: ViolinString['id'], position: Position): FingerNumber | null {
  const s = VIOLIN_STRINGS.find((x) => x.id === string)
  if (!s) return null
  const offset = midi - s.midi
  if (position === 3) {
    const i = THIRD_POSITION_OFFSETS.indexOf(offset)
    return i === -1 ? null : (i as FingerNumber)
  }
  const byOffset: Record<number, FingerNumber> = { 0: 0, 2: 1, 3: 2, 4: 2, 5: 3, 7: 4 }
  return byOffset[offset] ?? null
}

/** Tầm nốt của đàn (G3…E7) — dùng để kiểm tra tham số `?not=<midi>` của Âm nền (SPEC §13.4). */
export const VIOLIN_MIDI_MIN = 55
export const VIOLIN_MIDI_MAX = 100

/** Đọc tham số `not`: số nguyên midi trong tầm đàn, sai thì null (bỏ qua). */
export function parseNoteParam(value: string | null | undefined): number | null {
  if (value === null || value === undefined || !/^\d{2,3}$/.test(value)) return null
  const midi = Number(value)
  return midi >= VIOLIN_MIDI_MIN && midi <= VIOLIN_MIDI_MAX ? midi : null
}
