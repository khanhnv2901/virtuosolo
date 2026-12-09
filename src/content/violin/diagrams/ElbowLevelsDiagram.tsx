import { DiagramFrame, DoubleStroke, Note } from './common'

const W = 400
const H = 592

interface StringInfo {
  id: string
  name: string
  level: string
  /** Góc cánh tay trên so với phương thẳng đứng (độ), càng lớn khuỷu càng cao. */
  upperDeg: number
  /** Góc cẳng tay hướng lên (độ), âm là hướng xuống. */
  foreDeg: number
}

const STRINGS: readonly StringInfo[] = [
  { id: 'G', name: 'Sol', level: 'Khuỷu cao nhất', upperDeg: 90, foreDeg: -8 },
  { id: 'D', name: 'Rê', level: 'Khuỷu hơi cao', upperDeg: 62, foreDeg: 10 },
  { id: 'A', name: 'La', level: 'Khuỷu hơi thấp', upperDeg: 38, foreDeg: 28 },
  { id: 'E', name: 'Mi', level: 'Khuỷu thấp nhất', upperDeg: 14, foreDeg: 45 },
]

const rad = (deg: number): number => (deg * Math.PI) / 180

/** Điểm trên đường cong bậc hai P0 -> C -> P2. */
function quad(p0: readonly [number, number], c: readonly [number, number], p2: readonly [number, number], t: number): [number, number] {
  const u = 1 - t
  return [u * u * p0[0] + 2 * u * t * c[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p2[1]]
}

/** Cung ngựa đàn thu nhỏ trong mỗi ô, đánh dấu dây đang chơi. */
function MiniArc({ active }: { active: number }) {
  const p0 = [112, 34] as const
  const c = [141, 6] as const
  const p2 = [170, 34] as const
  return (
    <g>
      <path d={`M ${p0.join(' ')} Q ${c.join(' ')} ${p2.join(' ')}`} fill="none" stroke="var(--c-accent)" strokeOpacity={0.5} strokeWidth={2} strokeLinecap="round" />
      {[0.08, 0.36, 0.64, 0.92].map((t, i) => {
        const [x, y] = quad(p0, c, p2, t)
        const on = i === active
        return (
          <circle
            key={t}
            cx={x}
            cy={y}
            r={on ? 5.5 : 3.5}
            fill={on ? 'var(--c-accent)' : 'var(--c-surface)'}
            stroke={on ? 'var(--c-surface)' : 'var(--c-ink-soft)'}
            strokeWidth={on ? 1.5 : 1.2}
          />
        )
      })}
    </g>
  )
}

function ArmPanel({ info, index, x, y }: { info: StringInfo; index: number; x: number; y: number }) {
  const shoulder = [32, 88] as const
  const upper = 52
  const fore = 76
  const elbow: [number, number] = [shoulder[0] + upper * Math.sin(rad(info.upperDeg)), shoulder[1] + upper * Math.cos(rad(info.upperDeg))]
  const hand: [number, number] = [elbow[0] + fore * Math.cos(rad(info.foreDeg)), elbow[1] - fore * Math.sin(rad(info.foreDeg))]
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={0} y={0} width={184} height={164} rx={14} fill="var(--c-surface-2)" fillOpacity={0.6} stroke="var(--c-line)" strokeWidth={1} />
      <text x={12} y={25} fontSize={14} fontWeight={700} fill="var(--c-ink)">
        Dây {info.name} ({info.id})
      </text>
      <text x={12} y={46} fontSize={13} fill="var(--c-ink-soft)">
        {info.level}
      </text>
      <MiniArc active={index} />

      {/* thân người + đường ngang vai để so độ cao khuỷu */}
      <rect x={14} y={66} width={36} height={86} rx={16} fill="var(--c-surface)" stroke="var(--c-line)" strokeWidth={1.2} />
      <line x1={14} y1={shoulder[1]} x2={176} y2={shoulder[1]} stroke="var(--c-ink-soft)" strokeOpacity={0.6} strokeWidth={1.2} strokeDasharray="5 5" />

      <DoubleStroke d={`M ${shoulder[0]} ${shoulder[1]} L ${elbow[0].toFixed(1)} ${elbow[1].toFixed(1)}`} width={11} />
      <DoubleStroke d={`M ${elbow[0].toFixed(1)} ${elbow[1].toFixed(1)} L ${hand[0].toFixed(1)} ${hand[1].toFixed(1)}`} width={9} />
      <circle cx={shoulder[0]} cy={shoulder[1]} r={9} fill="var(--c-accent-soft)" stroke="var(--c-accent)" strokeWidth={2} />
      <circle cx={hand[0]} cy={hand[1]} r={9} fill="var(--c-rosin-soft)" stroke="var(--c-rosin)" strokeWidth={2} />
      <circle cx={elbow[0]} cy={elbow[1]} r={7} fill="var(--c-accent)" stroke="var(--c-surface)" strokeWidth={1.5} />
    </g>
  )
}

export function ElbowLevelsDiagram() {
  const p0 = [60, 150] as const
  const c = [200, 30] as const
  const p2 = [340, 150] as const
  const xs = [100, 167, 233, 300]
  return (
    <DiagramFrame
      width={W}
      height={H}
      maxWidth={440}
      title="Độ cao khuỷu tay phải theo từng dây"
      desc="Phía trên là cung ngựa đàn nhìn từ phía trước với bốn dây: Sol (G) bên trái, rồi Rê (D), La (A), Mi (E) bên phải. Phía dưới là bốn ô, mỗi ô vẽ cánh tay phải của người chơi khi kéo một dây. Khuỷu tay cao nhất khi chơi dây Sol, hơi cao ở dây Rê, hơi thấp ở dây La và thấp nhất ở dây Mi; cánh tay hạ dần khi đi từ dây Sol sang dây Mi."
    >
      <Note x={200} y={26} anchor="middle">
        Cung ngựa đàn nhìn từ phía trước: Sol bên trái, Mi bên phải
      </Note>

      {/* cung ngựa đàn */}
      <path d={`M ${p0.join(' ')} Q ${c.join(' ')} ${p2.join(' ')}`} fill="none" stroke="var(--c-accent)" strokeWidth={13} strokeLinecap="round" />
      <path d={`M ${p0.join(' ')} Q ${c.join(' ')} ${p2.join(' ')}`} fill="none" stroke="var(--c-accent-soft)" strokeWidth={8.5} strokeLinecap="round" />
      {STRINGS.map((s, i) => {
        const t = ((xs[i] ?? p0[0]) - p0[0]) / (p2[0] - p0[0])
        const [x, y] = quad(p0, c, p2, t)
        return (
          <g key={s.id}>
            <line x1={x} y1={y} x2={x} y2={y + 30} stroke="var(--c-rosin)" strokeWidth={1.4} />
            <circle cx={x} cy={y} r={13} fill="var(--c-accent)" stroke="var(--c-surface)" strokeWidth={2} />
            <text x={x} y={y + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--c-accent-ink)">
              {s.id}
            </text>
            <text x={x} y={y + 48} textAnchor="middle" fontSize={13.5} fontWeight={600} fill="var(--c-ink)">
              {s.name}
            </text>
          </g>
        )
      })}

      {STRINGS.map((s, i) => (
        <ArmPanel key={s.id} info={s} index={i} x={10 + (i % 2) * 196} y={196 + Math.floor(i / 2) * 176} />
      ))}

      <Note x={200} y={558} anchor="middle" size={13.5} fill="var(--c-ink)">
        Từ dây Sol sang dây Mi, khuỷu tay phải hạ dần.
      </Note>
      <Note x={200} y={576} anchor="middle">
        Nét đứt: ngang vai.
      </Note>
    </DiagramFrame>
  )
}
