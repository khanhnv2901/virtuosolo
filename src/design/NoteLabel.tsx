/**
 * Tên nốt lớn: chữ cái, bên phải là một cột nhỏ — dấu thăng ở trên, số quãng tám ở dưới — cao bằng chữ nên
 * hai ký hiệu bám sát chữ cái, không trôi rời ra.
 */
export function NoteLabel({ letter, octave }: { letter: string; octave?: number }) {
  const base = letter.charAt(0)
  const accidental = letter.length > 1 ? letter.charAt(1) : ''
  return (
    <span className="inline-flex items-center">
      <span>{base}</span>
      {(accidental || octave !== undefined) && (
        <span className="ml-[0.06em] inline-flex h-[2.1em] flex-col justify-between text-[max(0.3em,0.8125rem)] leading-none">
          <span className="text-accent">{accidental || ' '}</span>
          {octave !== undefined && <span className="text-ink-soft">{octave}</span>}
        </span>
      )}
    </span>
  )
}
