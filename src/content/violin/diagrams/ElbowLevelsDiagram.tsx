import { DiagramFrame, Note } from './common'

const W = 400
const H = 548

interface StringInfo {
  id: string
  name: string
  level: string
  /** Góc tiếp tuyến của cung ngựa đàn tại dây (độ, âm = dây bên trái tâm cung). */
  angle: number
}

/** Bốn dây từ trái sang phải theo góc nhìn của người chơi. */
const STRINGS: readonly StringInfo[] = [
  { id: 'G', name: 'Sol', level: 'Khuỷu cao nhất', angle: -33 },
  { id: 'D', name: 'Rê', level: 'Khuỷu hơi cao', angle: -11 },
  { id: 'A', name: 'La', level: 'Khuỷu hơi thấp', angle: 11 },
  { id: 'E', name: 'Mi', level: 'Khuỷu thấp nhất', angle: 33 },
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

function Panel({ info, index, x, y }: { info: StringInfo; index: number; x: number; y: number }) {
  const [px, py] = stringPoint(info.angle)
  const dx = Math.cos(rad(info.angle))
  const dy = Math.sin(rad(info.angle))
  const elbow: [number, number] = [px + ARM * dx, py + ARM * dy]
  const arcA = stringPoint(-48)
  const arcB = stringPoint(48)
  const bowHalf = 22
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={0} y={0} width={190} height={178} rx={14} fill="var(--c-surface-2)" fillOpacity={0.55} stroke="var(--c-line)" strokeWidth={1} />

      {/* thân người (gợi ý vai/ngực): thanh nét đứt ở mép phải ô */}
      <rect x={168} y={22} width={14} height={104} rx={7} fill="none" stroke="var(--c-ink-soft)" strokeWidth={1.6} strokeDasharray="3 4" />

      {/* mức tham chiếu */}
      <line x1={10} y1={REF_Y} x2={166} y2={REF_Y} stroke="var(--c-ink-soft)" strokeOpacity={0.6} strokeWidth={1.2} strokeDasharray="5 5" />

      {/* cung ngựa đàn */}
      <path
        d={`M ${arcA[0].toFixed(1)} ${arcA[1].toFixed(1)} A ${R} ${R} 0 0 1 ${arcB[0].toFixed(1)} ${arcB[1].toFixed(1)}`}
        fill="none"
        stroke="var(--c-accent)"
        strokeOpacity={0.55}
        strokeWidth={5}
        strokeLinecap="round"
      />

      {/* mặt phẳng cẳng tay: dải nối từ vĩ tới khuỷu */}
      <line
        x1={px + 6 * dx}
        y1={py + 6 * dy}
        x2={elbow[0]}
        y2={elbow[1]}
        stroke="var(--c-accent)"
        strokeWidth={14}
        strokeLinecap="round"
      />
      <line
        x1={px + 6 * dx}
        y1={py + 6 * dy}
        x2={elbow[0]}
        y2={elbow[1]}
        stroke="var(--c-accent-soft)"
        strokeWidth={9}
        strokeLinecap="round"
      />

      {/* vĩ nằm tiếp tuyến trên dây đang chơi (nhìn đầu vĩ) */}
      <line
        x1={px - bowHalf * dx}
        y1={py - bowHalf * dy - 7}
        x2={px + bowHalf * dx}
        y2={py + bowHalf * dy - 7}
        stroke="var(--c-mat-edge)"
        strokeWidth={7.5}
        strokeLinecap="round"
      />
      <line
        x1={px - bowHalf * dx}
        y1={py - bowHalf * dy - 7}
        x2={px + bowHalf * dx}
        y2={py + bowHalf * dy - 7}
        stroke="var(--c-mat-stick)"
        strokeWidth={4.4}
        strokeLinecap="round"
      />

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

      {/* khuỷu tay */}
      <circle cx={elbow[0]} cy={elbow[1]} r={9} fill="var(--c-accent)" stroke="var(--c-surface)" strokeWidth={2} />

      <text x={12} y={142} fontSize={15.2} fontWeight={700} fill="var(--c-ink)">
        Dây {info.name} ({info.id})
      </text>
      <text x={12} y={163} fontSize={15.2} fill="var(--c-ink-soft)">
        {info.level}
      </text>
    </g>
  )
}

export function ElbowLevelsDiagram() {
  return (
    <DiagramFrame
      width={W}
      height={H}
      maxWidth={440}
      title="Độ cao khuỷu tay phải theo từng dây"
      desc="Hình vẽ từ góc nhìn của chính người chơi, nhìn xuống phía ngựa đàn. Có bốn ô, mỗi ô là một dây: Sol (G) ở bên trái, rồi Rê (D), La (A), Mi (E) bên phải. Trong mỗi ô, cung cong là ngựa đàn, cây vĩ nằm tiếp tuyến trên dây đang chơi, và dải dày nối từ vĩ tới chấm đậm là cẳng tay và khuỷu tay phải; thanh nét đứt ở mép phải mỗi ô gợi ý thân người; mặt phẳng cẳng tay nghiêng theo vĩ. Khi chơi dây Sol, khuỷu tay cao nhất, nằm trên nét đứt tham chiếu. Dây Rê khuỷu hơi cao, dây La hơi thấp, dây Mi khuỷu thấp nhất, nằm dưới nét đứt. Cánh tay hạ dần khi đi từ dây Sol sang dây Mi."
    >
      <Note x={200} y={16} anchor="middle" size={15.2} fill="var(--c-ink)" weight={600}>
        Nhìn từ chỗ người chơi đứng, xuống phía ngựa đàn
      </Note>
      <Note x={200} y={36} anchor="middle">
        Dây Sol ở bên trái của bạn, dây Mi ở bên phải
      </Note>

      {STRINGS.map((s, i) => (
        <Panel key={s.id} info={s} index={i} x={7 + (i % 2) * 196} y={56 + Math.floor(i / 2) * 192} />
      ))}

      <Note x={200} y={436} anchor="middle" size={15.2} fill="var(--c-ink)">
        Vĩ tiếp tuyến với từng dây;
      </Note>
      <Note x={200} y={456} anchor="middle" size={15.2} fill="var(--c-ink)">
        khuỷu hạ dần từ Sol sang Mi.
      </Note>
      {/* chú giải: nét + chữ, không chỉ dựa vào màu */}
      <g>
        <line x1={20} y1={486} x2={52} y2={486} stroke="var(--c-accent)" strokeWidth={14} strokeLinecap="round" />
        <line x1={20} y1={486} x2={52} y2={486} stroke="var(--c-accent-soft)" strokeWidth={9} strokeLinecap="round" />
        <circle cx={52} cy={486} r={7} fill="var(--c-accent)" stroke="var(--c-surface)" strokeWidth={1.5} />
        <Note x={66} y={486} size={15.2} fill="var(--c-ink)">
          Dải dày, chấm đậm: cẳng tay, khuỷu phải
        </Note>
        <line x1={20} y1={510} x2={52} y2={510} stroke="var(--c-mat-edge)" strokeWidth={7.5} strokeLinecap="round" />
        <line x1={20} y1={510} x2={52} y2={510} stroke="var(--c-mat-stick)" strokeWidth={4.4} strokeLinecap="round" />
        <Note x={66} y={510} size={15.2} fill="var(--c-ink)">
          Thanh mảnh nâu: vĩ trên dây đang chơi
        </Note>
        <rect x={22} y={522} width={28} height={10} rx={5} fill="none" stroke="var(--c-ink-soft)" strokeWidth={1.6} strokeDasharray="3 4" />
        <Note x={66} y={532} size={15.2} fill="var(--c-ink)">
          Nét đứt: thân người, mức tham chiếu
        </Note>
      </g>
    </DiagramFrame>
  )
}
