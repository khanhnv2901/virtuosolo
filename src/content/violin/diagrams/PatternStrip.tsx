import { pitchClassName, t } from '../../../i18n'
import { DiagramFrame, Note } from './common'

export interface StripFinger {
  /** 0 = dây buông */
  finger: 0 | 1 | 2 | 3
  /** Số nửa cung từ dây buông */
  semis: number
  letter: string
}

export interface StripGap {
  from: number
  to: number
  half: boolean
}

interface Props {
  title: string
  desc: string
  heading: string
  fingers: StripFinger[]
  gaps: StripGap[]
  /** Nốt đối chiếu vẽ nét đứt (không dùng màu để phân biệt) */
  ghost?: { semis: number; letter: string; caption: string }
  /** Các dòng chú thích cuối hình. */
  footer: readonly string[]
}

const X0 = 70
const PER = 46
const STRING_Y = 120
const xs = (semis: number): number => X0 + semis * PER

/** Dải cần đàn nhìn từ trên xuống, dây La, vẽ các ngón và khoảng cách giữa chúng. */
export function PatternStrip({ title, desc, heading, fingers, gaps, ghost, footer }: Props) {
  const d = t.diagrams.patternStrip
  const FOOT_LINES = [...footer, d.legendOpen, d.legendLines]
  const FOOT_Y = 250
  return (
    <DiagramFrame width={400} height={FOOT_Y + FOOT_LINES.length * 20 + 6} maxWidth={440} title={title} desc={desc}>
      <Note x={200} y={16} anchor="middle" size={15.2} weight={600} fill="var(--c-ink)">
        {heading}
      </Note>
      {/* mặt phím */}
      <rect x={X0 - 10} y={STRING_Y - 26} width={290} height={52} rx={6} fill="var(--c-surface-2)" stroke="var(--c-line)" strokeWidth={1.5} />
      <rect x={X0 - 14} y={STRING_Y - 26} width={8} height={52} rx={2} fill="var(--c-ink)" />
      <Note x={X0 - 14} y={STRING_Y + 100} anchor="start" size={15.2}>
        {d.nutLabel}
      </Note>
      <line x1={X0 - 6} x2={X0 + 276} y1={STRING_Y} y2={STRING_Y} stroke="var(--c-ink-soft)" strokeWidth={3} strokeLinecap="round" />
      <Note x={X0 + 276} y={STRING_Y + 100} anchor="end" size={15.2}>
        {d.bridgeDirection}
      </Note>

      {/* khoảng cách */}
      {gaps.map((g) => {
        const a = xs(g.from)
        const b = xs(g.to)
        const y = 62
        return (
          <g key={`${g.from}-${g.to}`}>
            <path d={`M ${a} ${y + 8} L ${a} ${y} L ${b} ${y} L ${b} ${y + 8}`} fill="none" stroke="var(--c-ink-soft)" strokeWidth={1.6} strokeDasharray={g.half ? '0' : '5 3'} />
            <text x={(a + b) / 2} y={y - 6} textAnchor="middle" fontSize={15.2} fontWeight={g.half ? 700 : 400} fill="var(--c-ink)">
              {g.half ? '½' : d.whole}
            </text>
          </g>
        )
      })}

      {ghost && (
        <g>
          <circle cx={xs(ghost.semis)} cy={STRING_Y} r={15} fill="none" stroke="var(--c-ink-soft)" strokeWidth={2} strokeDasharray="4 3" />
          <text x={xs(ghost.semis)} y={STRING_Y + 5} textAnchor="middle" fontSize={15.2} fill="var(--c-ink-soft)">
            ✕
          </text>
          <text x={xs(ghost.semis)} y={STRING_Y + 36} textAnchor="middle" fontSize={15.2} fill="var(--c-ink-soft)">
            {pitchClassName(ghost.letter)}
          </text>
          {pitchClassName(ghost.letter) !== ghost.letter && (
            <text x={xs(ghost.semis)} y={STRING_Y + 51} textAnchor="middle" fontSize={15.2} fill="var(--c-ink-soft)">
              ({ghost.letter})
            </text>
          )}
          <text x={xs(ghost.semis)} y={STRING_Y + 68} textAnchor="middle" fontSize={15.2} fill="var(--c-ink-soft)">
            {ghost.caption}
          </text>
        </g>
      )}

      {fingers.map((f) => (
        <g key={f.finger}>
          {f.finger === 0 ? (
            <circle cx={xs(f.semis)} cy={STRING_Y} r={12} fill="var(--c-surface)" stroke="var(--c-ink)" strokeWidth={2.5} />
          ) : (
            <>
              <circle cx={xs(f.semis)} cy={STRING_Y} r={15} fill="var(--c-accent)" stroke="var(--c-surface)" strokeWidth={1.5} />
              <text x={xs(f.semis)} y={STRING_Y + 5} textAnchor="middle" fontSize={15.2} fontWeight={700} fill="var(--c-accent-ink)">
                {f.finger}
              </text>
            </>
          )}
          <text x={xs(f.semis)} y={STRING_Y + 36} textAnchor="middle" fontSize={15.2} fontWeight={600} fill="var(--c-ink)">
            {pitchClassName(f.letter)}
          </text>
          {pitchClassName(f.letter) !== f.letter && (
            <text x={xs(f.semis)} y={STRING_Y + 51} textAnchor="middle" fontSize={15.2} fill="var(--c-ink-soft)">
              ({f.letter})
            </text>
          )}
        </g>
      ))}

      {FOOT_LINES.map((line, i) => (
        <Note key={line} x={200} y={FOOT_Y + i * 20} anchor="middle" size={15.2}>
          {line}
        </Note>
      ))}
    </DiagramFrame>
  )
}
