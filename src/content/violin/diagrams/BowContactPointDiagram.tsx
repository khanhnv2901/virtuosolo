import { t } from '../../../i18n'
import { DiagramFrame, Label, Leader, Note } from './common'
import type { Point } from './common'
import { Engraving } from './engraving'

const W = 400
const H = 476

/** Hình vẽ (gốc 380 × 278,6) đặt tại (PX, PY) với tỉ lệ 1:1. */
const PX = 10
const PY = 66

/** Đổi toạ độ trên hình gốc sang toạ độ viewBox. */
const at = (x: number, y: number): Point => [PX + x, PY + y]

/** Bốn dây trên hình gốc (hoành độ tại đường cây vĩ), từ Sol đến Mi, và mép trên ngựa đàn. */
const STRING_X = [165.5, 181, 198.7, 217]
const LETTERS = ['G', 'D', 'A', 'E']
const BOW_Y = 166
const BRIDGE_Y = 208

function DoubleArrow({ x, y1, y2 }: { x: number; y1: number; y2: number }) {
  return (
    <g>
      <line x1={x} y1={y1 + 6} x2={x} y2={y2 - 6} stroke="var(--c-accent)" strokeWidth={1.6} strokeLinecap="round" />
      <polygon points={`${x},${y1} ${x - 4.5},${y1 + 9} ${x + 4.5},${y1 + 9}`} fill="var(--c-accent)" />
      <polygon points={`${x},${y2} ${x - 4.5},${y2 - 9} ${x + 4.5},${y2 - 9}`} fill="var(--c-accent)" />
    </g>
  )
}

export function BowContactPointDiagram() {
  const d = t.diagrams.bowContact
  const bridgeLeft = at(0, BRIDGE_Y)
  const bridgeRight = at(380, BRIDGE_Y)
  const band = at(96, BOW_Y - 12)
  return (
    <DiagramFrame width={W} height={H} maxWidth={440} title={d.title} desc={d.desc}>
      {/* vùng điểm tiếp xúc: dải nằm giữa cuối mặt phím và ngựa đàn */}
      <rect
        x={band[0]}
        y={band[1]}
        width={198}
        height={25}
        rx={10}
        fill="var(--c-good)"
        fillOpacity={0.18}
        stroke="var(--c-good)"
        strokeWidth={1.6}
        strokeDasharray="6 4"
      />

      <Engraving id="bowContactTop" x={PX} y={PY} width={380} />

      {/* tên bốn dây */}
      {STRING_X.map((x, i) => (
        <text key={LETTERS[i]} x={at(x, 0)[0]} y={PY - 8} textAnchor="middle" fontSize={15.2} fontWeight={700} fill="var(--c-ink)">
          {LETTERS[i]}
        </text>
      ))}

      {/* chấm tiếp xúc trên từng dây */}
      {STRING_X.map((x, i) => {
        const p = at(x, BOW_Y + 1)
        return <circle key={LETTERS[i]} cx={p[0]} cy={p[1]} r={3.6} fill="var(--c-good)" stroke="var(--c-surface)" strokeWidth={1.2} />
      })}

      {/* đường ngựa đàn kéo dài (tham chiếu) */}
      <line x1={bridgeLeft[0]} y1={bridgeLeft[1]} x2={bridgeRight[0]} y2={bridgeRight[1]} stroke="var(--c-ink-soft)" strokeOpacity={0.7} strokeWidth={1.2} strokeDasharray="5 5" />

      {/* hai mũi tên bằng nhau: vĩ song song với ngựa đàn */}
      <DoubleArrow x={at(36, 0)[0]} y1={at(0, BOW_Y + 11)[1]} y2={bridgeLeft[1]} />
      <DoubleArrow x={at(336, 0)[0]} y1={at(0, BOW_Y + 11)[1]} y2={bridgeLeft[1]} />

      {/* đầu vĩ (trái) và gốc vĩ (phải) */}
      <Note x={at(24, 0)[0]} y={at(0, 140)[1]} anchor="middle">
        {d.tip}
      </Note>
      <Note x={at(342, 0)[0]} y={at(0, 140)[1]} anchor="middle">
        {d.frog}
      </Note>

      {/* cuối mặt phím */}
      <Leader from={at(250, 36)} to={at(223, 118)} />
      <Label x={at(246, 0)[0]} y={22} text={d.fingerboardEnd1} />
      <Label x={at(246, 0)[0]} y={40} text={d.fingerboardEnd2} />

      {/* điểm tiếp xúc */}
      <Leader from={at(322, 96)} to={at(292, BOW_Y - 4)} />
      <Label x={at(306, 0)[0]} y={at(0, 56)[1]} text={d.contact1} />
      <Label x={at(306, 0)[0]} y={at(0, 74)[1]} text={d.contact2} />

      {/* ngựa đàn và lỗ f */}
      <Leader from={at(120, 264)} to={at(153, 218)} />
      <Label x={at(70, 0)[0]} y={at(0, 272)[1]} text={d.bridge} />
      <Leader from={at(326, 246)} to={at(282, 242)} />
      <Label x={at(332, 0)[0]} y={at(0, 246)[1]} text={d.fHole} />

      {/* chú giải */}
      <rect x={20} y={372} width={12} height={10} rx={3} fill="var(--c-good)" fillOpacity={0.3} stroke="var(--c-good)" strokeWidth={1.4} />
      <Note x={40} y={377} size={15.2} fill="var(--c-ink)">
        {d.legendZone}
      </Note>
      <circle cx={26} cy={403} r={3.5} fill="var(--c-ink-soft)" />
      <Note x={40} y={403} size={15.2} fill="var(--c-ink)">
        {d.legendNearBridge}
      </Note>
      <circle cx={26} cy={429} r={3.5} fill="var(--c-ink-soft)" />
      <Note x={40} y={429} size={15.2} fill="var(--c-ink)">
        {d.legendNearBoard}
      </Note>
      <circle cx={26} cy={455} r={3.5} fill="var(--c-accent)" />
      <Note x={40} y={455} size={15.2} fill="var(--c-ink)">
        {d.legendArrows}
      </Note>
    </DiagramFrame>
  )
}
