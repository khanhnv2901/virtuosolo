import { midiToNote } from '../../music/notes'
import { t } from '../../i18n'

const LETTER_INDEX: Record<string, number> = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 }

/** Số bậc khuông (0 = dòng kẻ dưới cùng E4, mỗi bậc = nửa khoảng cách dòng) và có dấu thăng không. */
export function staffStep(midi: number, preferFlat = false): { step: number; accidental: string } {
  const n = midiToNote(midi, preferFlat)
  const base = n.letter.charAt(0)
  const diatonic = n.octave * 7 + (LETTER_INDEX[base] as number)
  return { step: diatonic - (4 * 7 + 2), accidental: n.letter.length > 1 ? n.letter.charAt(1) : '' }
}

const SPACING = 14 // khoảng cách dòng
const BOTTOM = 126 // y của dòng E4

/**
 * Khoá Sol: thân đứng + vòng trên + xoắn ốc quấn quanh dòng Sol (dòng thứ hai từ dưới lên).
 * `g` là toạ độ y của dòng Sol, `u` là khoảng cách giữa hai dòng kẻ.
 */
function clefPath(cx: number, g: number, u: number): string {
  const P = (dx: number, dy: number) => `${(cx + dx * u).toFixed(1)} ${(g + dy * u).toFixed(1)}`
  return [
    // móc đuôi dưới rồi đi thẳng lên theo thân
    `M ${P(-0.8, 3.3)}`,
    `C ${P(-0.8, 4.3)} ${P(0.9, 4.4)} ${P(0.6, 3.0)}`,
    `L ${P(0.35, -3.8)}`,
    // vòng trên rồi xuống, cắt ngang thân
    `C ${P(0.3, -5.2)} ${P(1.8, -5.0)} ${P(1.9, -3.5)}`,
    `C ${P(2.0, -1.8)} ${P(-1.9, -1.2)} ${P(-1.7, 0.6)}`,
    // bụng dưới ôm quanh dòng Sol (dòng thứ hai từ dưới lên)
    `C ${P(-1.5, 2.3)} ${P(1.8, 2.2)} ${P(1.9, 0.3)}`,
    `C ${P(1.9, -1.0)} ${P(0.2, -1.4)} ${P(-0.5, -0.5)}`,
    // xoắn nhỏ kết thúc bên trong, quanh dòng Sol
    `C ${P(-1.0, 0.1)} ${P(-0.4, 0.9)} ${P(0.2, 0.7)}`,
  ].join(' ')
}

export function Staff({ midi, preferFlat = false }: { midi: number | null; preferFlat?: boolean }) {
  const lines = [0, 2, 4, 6, 8]
  const y = (step: number) => BOTTOM - (step * SPACING) / 2
  const note = midi === null ? null : staffStep(midi, preferFlat)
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
      <path d={clefPath(58, y(2), SPACING)} fill="none" stroke="var(--c-ink)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      {note && (
        <g>
          {ledger.map((s) => (
            <line key={s} x1={noteX - 18} x2={noteX + 18} y1={y(s)} y2={y(s)} stroke="var(--c-ink-soft)" strokeWidth="1.4" />
          ))}
          {note.accidental && (
            <text x={noteX - 34} y={y(note.step) + 7} fontSize="22" fontWeight="700" fill="var(--c-accent)">
              {note.accidental}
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
