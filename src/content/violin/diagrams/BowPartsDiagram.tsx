import { t } from '../../../i18n'
import { DiagramFrame, Label, Leader, Note } from './common'
import type { Point } from './common'
import { Engraving, ENGRAVING_SIZE } from './engraving'

const W = 400
const H = 252

/** Hình cây vĩ (gốc 400 × 27,2) đặt tại (PX, PY), rộng PW. */
const PX = 10
const PY = 92
const PW = 380
const K = PW / ENGRAVING_SIZE.bowSide.w

/** Đổi toạ độ trên hình gốc sang toạ độ viewBox. */
const at = (x: number, y: number): Point => [PX + x * K, PY + y * K]

export function BowPartsDiagram() {
  const d = t.diagrams.bowParts
  const lineA = at(44, 6)
  const lineB = at(372, 7)
  return (
    <DiagramFrame width={W} height={H} maxWidth={440} title={d.title} desc={d.desc}>
      <Engraving id="bowSide" x={PX} y={PY} width={PW} />

      {/* đường thẳng tham chiếu (nét đứt) nối hai đầu thân vĩ */}
      <line
        x1={lineA[0]}
        y1={lineA[1]}
        x2={lineB[0]}
        y2={lineB[1]}
        stroke="var(--c-accent)"
        strokeWidth={1.4}
        strokeDasharray="5 5"
      />

      {/* nhãn phía trên */}
      <Leader from={[78, 62]} to={at(30, 17)} />
      <Label x={78} y={50} anchor="middle" text={d.frog} term={d.frogTerm} />
      <Leader from={[218, 74]} to={at(200, 12)} />
      <Label x={218} y={62} anchor="middle" text={d.stick} term={d.stickTerm} />
      <Leader from={[352, 62]} to={at(372, 7)} />
      <Label x={392} y={50} anchor="end" text={d.tip} term={d.tipTerm} />

      {/* nhãn phía dưới */}
      <Leader from={[28, 156]} to={at(6, 12)} />
      <Label x={8} y={168} text={d.screw} term={d.screwTerm} />
      <Leader from={[240, 156]} to={at(240, 24)} />
      <Label x={240} y={168} anchor="middle" text={d.hair} term={d.hairTerm} />

      <Note x={200} y={204} anchor="middle">
        {d.note1}
      </Note>
      <Note x={200} y={224} anchor="middle">
        {d.note2}
      </Note>
    </DiagramFrame>
  )
}
