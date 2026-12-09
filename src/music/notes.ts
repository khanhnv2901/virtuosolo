/** Nốt nhạc 12-TET. Module thuần — không React, không DOM. */

export const DEFAULT_A4 = 440
export const A4_MIDI = 69

export const NOTE_LETTERS = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'] as const
/** Cách viết thay thế bằng dấu giáng (dùng cho ngón hạ thấp, vd. Si♭ thay vì La♯). */
export const FLAT_LETTERS = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'] as const
export type NoteLetter = (typeof NOTE_LETTERS)[number] | (typeof FLAT_LETTERS)[number]

const SOLFEGE: Record<NoteLetter, string> = {
  C: 'Đô',
  'C♯': 'Đô♯',
  D: 'Rê',
  'D♯': 'Rê♯',
  E: 'Mi',
  F: 'Fa',
  'F♯': 'Fa♯',
  G: 'Sol',
  'G♯': 'Sol♯',
  A: 'La',
  'A♯': 'La♯',
  B: 'Si',
  'D♭': 'Rê♭',
  'E♭': 'Mi♭',
  'G♭': 'Sol♭',
  'A♭': 'La♭',
  'B♭': 'Si♭',
}

export interface NoteInfo {
  midi: number
  letter: NoteLetter
  octave: number
  /** "A4", "C♯5" */
  name: string
  /** "La4" */
  solfege: string
}

/** `preferFlat`: viết nốt có dấu hoá bằng dấu giáng (♭) thay vì thăng (♯). */
export function midiToNote(midi: number, preferFlat = false): NoteInfo {
  const m = Math.round(midi)
  const index = ((m % 12) + 12) % 12
  const letter = (preferFlat ? FLAT_LETTERS : NOTE_LETTERS)[index] as NoteLetter
  const octave = Math.floor(m / 12) - 1
  return { midi: m, letter, octave, name: `${letter}${octave}`, solfege: `${SOLFEGE[letter]}${octave}` }
}

export function midiToHz(midi: number, a4 = DEFAULT_A4): number {
  return a4 * Math.pow(2, (midi - A4_MIDI) / 12)
}

/** Số MIDI dạng thực (có phần lẻ). */
export function hzToMidi(hz: number, a4 = DEFAULT_A4): number {
  return A4_MIDI + 12 * Math.log2(hz / a4)
}

/** Số cent từ `reference` đến `hz` (dương = cao hơn). */
export function centsBetween(hz: number, reference: number): number {
  return 1200 * Math.log2(hz / reference)
}

export interface PitchInfo extends NoteInfo {
  /** Tần số chuẩn của nốt gần nhất */
  targetHz: number
  /** Độ lệch so với nốt gần nhất, trong [-50, 50] */
  cents: number
}

/** Nốt gần nhất với một tần số + độ lệch cent. */
export function hzToPitch(hz: number, a4 = DEFAULT_A4): PitchInfo {
  const exact = hzToMidi(hz, a4)
  const note = midiToNote(exact)
  const targetHz = midiToHz(note.midi, a4)
  return { ...note, targetHz, cents: centsBetween(hz, targetHz) }
}

/** "A4", "C#5", "Bb3" → số MIDI. Trả NaN nếu sai cú pháp. */
export function parseNote(text: string): number {
  const m = /^([A-Ga-g])([#♯b♭]?)(-?\d+)$/.exec(text.trim())
  if (!m) return NaN
  const base: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
  const semis = base[(m[1] as string).toUpperCase()] as number
  const acc = m[2] === '#' || m[2] === '♯' ? 1 : m[2] === 'b' || m[2] === '♭' ? -1 : 0
  return (Number(m[3]) + 1) * 12 + semis + acc
}
