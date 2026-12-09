import { NOTE_LETTERS, midiToNote } from '../../music/notes'
import { t } from '../../i18n'

const LETTER_INDEX: Record<string, number> = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 }

/** Số bậc khuông (0 = dòng kẻ dưới cùng E4, mỗi bậc = nửa khoảng cách dòng) và có dấu thăng không. */
export function staffStep(midi: number): { step: number; sharp: boolean } {
  const n = midiToNote(midi)
  const base = n.letter.charAt(0)
  const diatonic = n.octave * 7 + (LETTER_INDEX[base] as number)
  return { step: diatonic - (4 * 7 + 2), sharp: n.letter.length > 1 && NOTE_LETTERS.includes(n.letter) }
}

const SPACING = 14 // khoảng cách dòng
const BOTTOM = 126 // y của dòng E4

export function Staff({ midi }: { midi: number | null }) {
  const lines = [0, 2, 4, 6, 8]
  const y = (step: number) => BOTTOM - (step * SPACING) / 2
  const note = midi === null ? null : staffStep(midi)
  const noteX = 190
  const ledger: number[] = []
  if (note) {
    for (let s = -2; s >= note.step; s -= 2) ledger.push(s)
    for (let s = 10; s <= note.step; s += 2) ledger.push(s)
  }
  return (
    <svg viewBox="0 0 280 190" role="img" aria-label={t.fingerboard.staffLabel} className="w-full max-w-xs">
      {lines.map((s) => (
        <line key={s} x1="14" x2="266" y1={y(s)} y2={y(s)} stroke="var(--c-ink-soft)" strokeWidth="1.4" />
      ))}
      {/* khoá Sol cách điệu */}
      <path
        d={`M62 ${y(5.5)} C 52 ${y(8.5)}, 54 ${y(11)}, 62 ${y(11.6)} C 70 ${y(11)}, 66 ${y(7.5)}, 58 ${y(5)} C 46 ${y(2.5)}, 44 ${y(-0.5)}, 58 ${y(0.4)} C 72 ${y(1)}, 74 ${y(5)}, 62 ${y(5.2)} C 54 ${y(5.2)}, 54 ${y(2.2)}, 62 ${y(2.4)} M62 ${y(11.6)} L 61 ${y(-2.6)}`}
        fill="none"
        stroke="var(--c-ink)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {note && (
        <g>
          {ledger.map((s) => (
            <line key={s} x1={noteX - 18} x2={noteX + 18} y1={y(s)} y2={y(s)} stroke="var(--c-ink-soft)" strokeWidth="1.4" />
          ))}
          {note.sharp && (
            <text x={noteX - 34} y={y(note.step) + 7} fontSize="22" fontWeight="700" fill="var(--c-accent)">
              ♯
            </text>
          )}
          <ellipse cx={noteX} cy={y(note.step)} rx="9.5" ry="7" transform={`rotate(-18 ${noteX} ${y(note.step)})`} fill="var(--c-accent)" />
          <line
            x1={note.step >= 4 ? noteX - 8.5 : noteX + 8.5}
            x2={note.step >= 4 ? noteX - 8.5 : noteX + 8.5}
            y1={y(note.step)}
            y2={note.step >= 4 ? y(note.step) + 44 : y(note.step) - 44}
            stroke="var(--c-accent)"
            strokeWidth="2.2"
          />
        </g>
      )}
    </svg>
  )
}
