/** Tên nốt lớn: chữ cái, dấu thăng nhỏ nâng lên, số quãng tám nhỏ ở chân — không chồng lên nhau. */
export function NoteLabel({ letter, octave }: { letter: string; octave?: number }) {
  const base = letter.charAt(0)
  const accidental = letter.length > 1 ? letter.charAt(1) : ''
  return (
    <span>
      {base}
      {accidental && <span className="relative -top-[0.35em] ml-0.5 text-[0.45em] text-accent">{accidental}</span>}
      {octave !== undefined && <span className="ml-1 text-[0.3em] text-ink-soft">{octave}</span>}
    </span>
  )
}
