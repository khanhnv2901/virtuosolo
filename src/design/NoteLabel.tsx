/** Tên nốt lớn: chữ cái, dấu thăng nhỏ nâng lên, số quãng tám nhỏ ở chân — không chồng lên nhau. */
export function NoteLabel({ letter, octave }: { letter: string; octave?: number }) {
  const base = letter.charAt(0)
  const sharp = letter.length > 1
  return (
    <span>
      {base}
      {sharp && <span className="relative -top-[0.35em] ml-0.5 text-[0.45em] text-accent">♯</span>}
      {octave !== undefined && <span className="ml-1 text-[0.3em] text-ink-soft">{octave}</span>}
    </span>
  )
}
