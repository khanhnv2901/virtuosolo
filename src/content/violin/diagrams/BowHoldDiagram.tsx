import { t } from '../../../i18n'
import { CrossIcon, DiagramFrame, Label, Leader, Note } from './common'
import type { Point } from './common'
import { Engraving } from './engraving'

const W = 400
const H = 722

/**
 * Điểm mốc trên hai bản khắc của Honeyman (1883), toạ độ viewBox khi đặt như dưới đây.
 * (a) nhìn từ ngoài: gốc vĩ ở dưới, các ngón vắt qua thân vĩ; (b) nhìn từ phía ngón cái: gốc vĩ ở trên.
 */
export const BOW_HOLD_MARKS = {
  outside: { x: 0, y: 34, width: 184, pinkyTip: [172, 147] as Point, indexTip: [180, 106] as Point, frog: [157, 172] as Point },
  inside: { x: 216, y: 34, width: 184, thumbTip: [365, 110] as Point, frog: [376, 84] as Point },
} as const

function Ring({ at }: { at: Point }) {
  return <circle cx={at[0]} cy={at[1]} r={9} fill="none" stroke="var(--c-accent)" strokeWidth={2.4} strokeDasharray="4 3" />
}

export function BowHoldDiagram() {
  const d = t.diagrams.bowHold
  const o = BOW_HOLD_MARKS.outside
  const i = BOW_HOLD_MARKS.inside
  return (
    <DiagramFrame width={W} height={H} maxWidth={440} title={d.title} desc={d.desc}>
      <Note x={0} y={14} weight={700} fill="var(--c-ink)">
        {d.partA}
      </Note>
      <Note x={i.x} y={14} weight={700} fill="var(--c-ink)">
        {d.partB}
      </Note>

      {/* (a) nhìn từ ngoài */}
      <Engraving id="honeymanOutside" x={o.x} y={o.y} width={o.width} />
      <Ring at={o.pinkyTip} />
      <Leader from={[192, 100]} to={o.indexTip} />
      <Label x={194} y={96} text={d.index} />
      <Leader from={[104, 224]} to={[o.pinkyTip[0] - 6, o.pinkyTip[1] + 6]} />
      <Label x={100} y={232} anchor="end" text={d.pinky} />
      <Leader from={[150, 236]} to={o.frog} />
      <Label x={150} y={246} anchor="middle" text={d.frog} />

      {/* (b) nhìn từ phía ngón cái */}
      <Engraving id="honeymanInside" x={i.x} y={i.y} width={i.width} />
      <Ring at={i.thumbTip} />
      <Leader from={[330, 224]} to={[i.thumbTip[0] - 4, i.thumbTip[1] + 6]} />
      <Label x={330} y={232} anchor="middle" text={d.thumb} />
      <Leader from={[352, 52]} to={i.frog} />
      <Label x={350} y={48} anchor="end" text={d.frog} />

      <Note x={0} y={270}>
        {d.ringNote}
      </Note>

      {/* chú giải */}
      {d.legend.map((row, k) => {
        const y = 306 + k * 44
        return (
          <g key={row.name}>
            <circle cx={8} cy={y} r={4} fill="var(--c-accent)" />
            <text x={22} y={y + 4.8} fontSize={15.2} fontWeight={700} fill="var(--c-ink)">
              {row.name}
            </text>
            <text x={22} y={y + 22} fontSize={15.2} fill="var(--c-ink)">
              {row.text}
            </text>
          </g>
        )
      })}

      {/* lỗi thường gặp */}
      <text x={0} y={496} fontSize={15.2} fontWeight={700} fill="var(--c-bad)">
        {d.mistakesHeading}
      </text>
      {d.mistakes.map((m, k) => {
        const y = 508 + k * 64
        return (
          <g key={m.title}>
            <CrossIcon cx={10} cy={y + 12} r={8} />
            <text x={26} y={y + 17} fontSize={15.2} fontWeight={700} fill="var(--c-ink)">
              {m.title}
            </text>
            <text x={26} y={y + 36} fontSize={14} fill="var(--c-ink-soft)">
              {m.line1}
            </text>
            <text x={26} y={y + 53} fontSize={14} fill="var(--c-ink-soft)">
              {m.line2}
            </text>
          </g>
        )
      })}

      <Note x={W} y={H - 8} anchor="end" size={12}>
        {d.source}
      </Note>
    </DiagramFrame>
  )
}
