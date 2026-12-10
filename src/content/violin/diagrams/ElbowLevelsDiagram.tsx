import { stringName, t } from '../../../i18n'
import { DiagramFrame, INNER_STROKE, Note, OUTER_STROKE } from './common'

const W = 400
const H = 548

interface StringInfo {
  id: 'G' | 'D' | 'A' | 'E'
  /** Góc tiếp tuyến của cung ngựa đàn tại dây (độ, âm = dây bên trái tâm cung). */
  angle: number
}

/** Bốn dây từ trái sang phải theo góc nhìn của người chơi. */
const STRINGS: readonly StringInfo[] = [
  { id: 'G', angle: -33 },
  { id: 'D', angle: -11 },
  { id: 'A', angle: 11 },
  { id: 'E', angle: 33 },
]

const rad = (deg: number): number => (deg * Math.PI) / 180

/** Tâm và bán kính của cung ngựa đàn (toạ độ trong từng ô). */
const CX = 62
const CY = 120
const R = 70
/** Chiều dài từ dây tới khuỷu dọc theo mặt phẳng cẳng tay. */
const ARM = 74
/** Mức tham chiếu cố định (nét đứt) để so độ cao khuỷu giữa bốn ô. */
const REF_Y = 62

function stringPoint(angle: number): [number, number] {
  return [CX + R * Math.sin(rad(angle)), CY - R * Math.cos(rad(angle))]
}

function elbowPoint(angle: number): [number, number] {
  const [px, py] = stringPoint(angle)
  return [px + ARM * Math.cos(rad(angle)), py + ARM * Math.sin(rad(angle))]
}

/** Toạ độ khuỷu tay phải theo từng dây (dùng chung cho hình vẽ và unit test: y(G) < y(D) < y(A) < y(E)). */
export const ELBOW_GEOMETRY = {
  G: { x: elbowPoint(-33)[0], y: elbowPoint(-33)[1] },
  D: { x: elbowPoint(-11)[0], y: elbowPoint(-11)[1] },
  A: { x: elbowPoint(11)[0], y: elbowPoint(11)[1] },
  E: { x: elbowPoint(33)[0], y: elbowPoint(33)[1] },
} as const

function Panel({ info, index, x, y }: { info: StringInfo; index: number; x: number; y: number }) {
  const d = t.diagrams.elbowLevels
  const [px, py] = stringPoint(info.angle)
  const dx = Math.cos(rad(info.angle))
  const dy = Math.sin(rad(info.angle))
  const nx = -dy
  const ny = dx
  const elbow = elbowPoint(info.angle)
  const arcA = stringPoint(-48)
  const arcB = stringPoint(48)
  const bowHalf = 22

  // Hình bóng cẳng tay + bàn tay liền mạch dọc mặt phẳng vĩ (viền ngoài 1,75 px, nét trong 1 px)
  const wristX = px + 14 * dx
  const wristY = py + 14 * dy
  const w1 = 5.5
  const w2 = 7.5
  const armPath = [
    `M ${(wristX + nx * w1).toFixed(1)} ${(wristY + ny * w1).toFixed(1)}`,
    `L ${(elbow[0] + nx * w2).toFixed(1)} ${(elbow[1] + ny * w2).toFixed(1)}`,
    `A ${w2} ${w2} 0 0 1 ${(elbow[0] - nx * w2).toFixed(1)} ${(elbow[1] - ny * w2).toFixed(1)}`,
    `L ${(wristX - nx * w1).toFixed(1)} ${(wristY - ny * w1).toFixed(1)}`,
    `A ${w1} ${w1} 0 0 1 ${(wristX + nx * w1).toFixed(1)} ${(wristY + ny * w1).toFixed(1)} Z`,
  ].join(' ')

  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={0} y={0} width={190} height={178} rx={14} fill="var(--c-surface-2)" fillOpacity={0.55} stroke="var(--c-line)" strokeWidth={1} />

      {/* thân người (gợi ý vai/ngực): thanh nét đứt ở mép phải ô */}
      <rect x={168} y={22} width={14} height={104} rx={7} fill="none" stroke="var(--c-ink-soft)" strokeWidth={1.4} strokeDasharray="3 4" />

      {/* mức tham chiếu cố định để so cao độ khuỷu tay */}
      <line x1={10} y1={REF_Y} x2={166} y2={REF_Y} stroke="var(--c-ink-soft)" strokeOpacity={0.6} strokeWidth={1.1} strokeDasharray="5 5" />

      {/* cung ngựa đàn (mặt cắt ngựa gỗ) */}
      <path
        d={`M ${arcA[0].toFixed(1)} ${arcA[1].toFixed(1)} A ${R} ${R} 0 0 1 ${arcB[0].toFixed(1)} ${arcB[1].toFixed(1)} L ${(arcB[0] - 8).toFixed(1)} ${(arcB[1] + 24).toFixed(1)} L ${(arcA[0] + 8).toFixed(1)} ${(arcA[1] + 24).toFixed(1)} Z`}
        fill="var(--c-surface)"
        stroke="var(--c-mat-edge)"
        strokeOpacity={0.6}
        strokeWidth={OUTER_STROKE}
        strokeLinejoin="round"
      />
      <path
        d={`M ${arcA[0].toFixed(1)} ${arcA[1].toFixed(1)} A ${R} ${R} 0 0 1 ${arcB[0].toFixed(1)} ${arcB[1].toFixed(1)}`}
        fill="none"
        stroke="var(--c-accent)"
        strokeWidth={2.4}
        strokeLinecap="round"
      />

      {/* cẳng tay phải liền mạch nối từ cổ tay tới khuỷu */}
      <path d={armPath} fill="var(--c-accent-soft)" stroke="var(--c-ink)" strokeWidth={OUTER_STROKE} strokeLinejoin="round" />
      <line
        x1={(wristX + 10 * dx).toFixed(1)}
        y1={(wristY + 10 * dy).toFixed(1)}
        x2={(elbow[0] - 12 * dx).toFixed(1)}
        y2={(elbow[1] - 12 * dy).toFixed(1)}
        stroke="var(--c-ink-soft)"
        strokeOpacity={0.55}
        strokeWidth={INNER_STROKE}
        strokeLinecap="round"
      />

      {/* vĩ nằm tiếp tuyến trên dây đang chơi */}
      <g>
        <line
          x1={px - bowHalf * dx}
          y1={py - bowHalf * dy - 7}
          x2={px + bowHalf * dx}
          y2={py + bowHalf * dy - 7}
          stroke="var(--c-mat-edge)"
          strokeWidth={7.2}
          strokeLinecap="round"
        />
        <line
          x1={px - bowHalf * dx}
          y1={py - bowHalf * dy - 7}
          x2={px + bowHalf * dx}
          y2={py + bowHalf * dy - 7}
          stroke="var(--c-mat-stick)"
          strokeWidth={4}
          strokeLinecap="round"
        />
      </g>

      {/* bốn dây trên cung */}
      {STRINGS.map((s, i) => {
        const [sx, sy] = stringPoint(s.angle)
        const on = i === index
        return (
          <g key={s.id}>
            <circle
              cx={sx}
              cy={sy}
              r={on ? 5.5 : 3.6}
              fill={on ? 'var(--c-accent)' : 'var(--c-surface)'}
              stroke={on ? 'var(--c-surface)' : 'var(--c-ink-soft)'}
              strokeWidth={on ? 1.5 : 1.2}
            />
            <text x={sx} y={sy + 22} textAnchor="middle" fontSize={15.2} fontWeight={on ? 700 : 400} fill={on ? 'var(--c-ink)' : 'var(--c-ink-soft)'}>
              {s.id}
            </text>
          </g>
        )
      })}

      {/* điểm khuỷu tay */}
      <circle cx={elbow[0]} cy={elbow[1]} r={8.5} fill="var(--c-accent)" stroke="var(--c-surface)" strokeWidth={OUTER_STROKE} />

      <text x={12} y={142} fontSize={15.2} fontWeight={700} fill="var(--c-ink)">
        {d.stringTitle(stringName(info.id), info.id)}
      </text>
      <text x={12} y={163} fontSize={15.2} fill="var(--c-ink-soft)">
        {d.levels[index]}
      </text>
    </g>
  )
}

export function ElbowLevelsDiagram() {
  const d = t.diagrams.elbowLevels
  return (
    <DiagramFrame width={W} height={H} maxWidth={440} title={d.title} desc={d.desc}>
      <Note x={200} y={16} anchor="middle" size={15.2} fill="var(--c-ink)" weight={600}>
        {d.heading1}
      </Note>
      <Note x={200} y={36} anchor="middle">
        {d.heading2}
      </Note>

      {STRINGS.map((s, i) => (
        <Panel key={s.id} info={s} index={i} x={7 + (i % 2) * 196} y={56 + Math.floor(i / 2) * 192} />
      ))}

      <Note x={200} y={436} anchor="middle" size={15.2} fill="var(--c-ink)">
        {d.summary1}
      </Note>
      <Note x={200} y={456} anchor="middle" size={15.2} fill="var(--c-ink)">
        {d.summary2}
      </Note>
      {/* chú giải: nét + chữ, không chỉ dựa vào màu */}
      <g>
        <rect x={20} y={480} width={32} height={12} rx={6} fill="var(--c-accent-soft)" stroke="var(--c-ink)" strokeWidth={OUTER_STROKE} />
        <circle cx={52} cy={486} r={7} fill="var(--c-accent)" stroke="var(--c-surface)" strokeWidth={1.5} />
        <Note x={66} y={486} size={15.2} fill="var(--c-ink)">
          {d.legendArm}
        </Note>
        <line x1={20} y1={510} x2={52} y2={510} stroke="var(--c-mat-edge)" strokeWidth={7.2} strokeLinecap="round" />
        <line x1={20} y1={510} x2={52} y2={510} stroke="var(--c-mat-stick)" strokeWidth={4} strokeLinecap="round" />
        <Note x={66} y={510} size={15.2} fill="var(--c-ink)">
          {d.legendBow}
        </Note>
        <rect x={22} y={522} width={28} height={10} rx={5} fill="none" stroke="var(--c-ink-soft)" strokeWidth={1.4} strokeDasharray="3 4" />
        <Note x={66} y={532} size={15.2} fill="var(--c-ink)">
          {d.legendBody}
        </Note>
      </g>
    </DiagramFrame>
  )
}
