import { midiToHz, midiToNote, parseNote, type NoteInfo } from './notes'

export interface ViolinString {
  /** 'G' | 'D' | 'A' | 'E' */
  id: 'G' | 'D' | 'A' | 'E'
  /** Chỉ số 0 (G, trầm nhất) → 3 (E, cao nhất) */
  index: 0 | 1 | 2 | 3
  /** Tên dây theo thứ tự La Mã, cao → trầm: E = I, A = II, D = III, G = IV */
  roman: 'I' | 'II' | 'III' | 'IV'
  solfege: 'Sol' | 'Rê' | 'La' | 'Mi'
  midi: number
  /** "G3" */
  noteName: string
}

/** Dây buông từ trầm đến cao: G3 D4 A4 E5. */
export const VIOLIN_STRINGS: readonly ViolinString[] = [
  { id: 'G', index: 0, roman: 'IV', solfege: 'Sol', midi: parseNote('G3'), noteName: 'G3' },
  { id: 'D', index: 1, roman: 'III', solfege: 'Rê', midi: parseNote('D4'), noteName: 'D4' },
  { id: 'A', index: 2, roman: 'II', solfege: 'La', midi: parseNote('A4'), noteName: 'A4' },
  { id: 'E', index: 3, roman: 'I', solfege: 'Mi', midi: parseNote('E5'), noteName: 'E5' },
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
  title: string
  description: string
  /** offsets[finger] = nửa cung so với dây buông; finger 0 = dây buông */
  offsets: readonly [0, number, number, number, number]
}

export const FINGER_PATTERNS: Record<FingerPatternId, FingerPattern> = {
  // "2 cao": ngón 2 sát ngón 3 (nửa cung giữa 2 và 3). Vd dây A: A B C♯ D E
  high2: {
    id: 'high2',
    title: 'Mẫu "2 cao" (ngón 2 sát ngón 3)',
    description: 'Ngón 1 và 2 cách nhau một cung, ngón 2 và 3 sát nhau (nửa cung). Ví dụ trên dây La: La – Si – Đô♯ – Rê – Mi.',
    offsets: [0, 2, 4, 5, 7],
  },
  // "2 thấp": ngón 1 sát ngón 2 (nửa cung giữa 1 và 2). Vd dây A: A B C D E
  low2: {
    id: 'low2',
    title: 'Mẫu "2 thấp" (ngón 1 sát ngón 2)',
    description: 'Ngón 1 và 2 sát nhau (nửa cung), ngón 2 và 3 cách một cung. Ví dụ trên dây La: La – Si – Đô – Rê – Mi.',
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
