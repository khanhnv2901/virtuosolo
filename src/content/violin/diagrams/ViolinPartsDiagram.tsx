import { stringName, t } from '../../../i18n'
import { DiagramFrame, Leader, Note, TwoLineLabel } from './common'
import type { Point } from './common'
import { Engraving, ENGRAVING_SIZE } from './engraving'

const W = 420
const H = 532

/** Hình đàn (đơn vị gốc 200 × 498,6) đặt tại (PX, PY), rộng PW. */
const PX = 112
const PY = 12
const PW = 170
const K = PW / ENGRAVING_SIZE.violinFront.w

/** Đổi toạ độ trên hình đàn gốc sang toạ độ viewBox. */
const at = (x: number, y: number): Point => [PX + x * K, PY + y * K]

const STRINGS = [{ id: 'G' }, { id: 'D' }, { id: 'A' }, { id: 'E' }] as const

export function ViolinPartsDiagram() {
  const d = t.diagrams.violinParts
  return (
    <DiagramFrame width={W} height={H} maxWidth={440} title={d.title} desc={d.desc}>
      <Engraving id="violinFront" x={PX} y={PY} width={PW} />

      {/* nhãn bên phải */}
      <Leader from={[284, 30]} to={at(104, 14)} />
      <TwoLineLabel x={290} y={23} text={d.scroll} term={d.scrollTerm} />
      <Leader from={[284, 128]} to={at(104, 126)} />
      <TwoLineLabel x={290} y={121} text={d.neck} term={d.neckTerm} />
      <Leader from={[284, 232]} to={at(108, 262)} />
      <TwoLineLabel x={290} y={225} text={d.fingerboard} term={d.fingerboardTerm} />
      <Leader from={[330, 316]} to={at(112, 352)} />
      <TwoLineLabel x={336} y={309} text={d.bridge} term={d.bridgeTerm} />
      <Leader from={[284, 372]} to={at(106, 409)} />
      <TwoLineLabel x={290} y={365} text={d.fineTuners} term={d.fineTunersTerm} />

      {/* nhãn bên trái */}
      <Leader from={[104, 58]} to={at(62, 49)} />
      <TwoLineLabel x={98} y={51} anchor="end" text={d.pegs} term={d.pegsTerm} />
      <Leader from={[104, 306]} to={at(64, 336)} />
      <TwoLineLabel x={98} y={292} anchor="end" text={d.fHoles} term={d.fHolesTerm} />
      <Leader from={[104, 414]} to={at(40, 458)} />
      <TwoLineLabel x={98} y={400} anchor="end" text={d.chinrest} term={d.chinrestTerm} />

      {/* bốn dây */}
      <Note x={210} y={470} anchor="middle">
        {d.stringsNote}
      </Note>
      {STRINGS.map((s, i) => {
        const x = 30 + i * 92
        return (
          <g key={s.id}>
            <rect x={x} y={484} width={84} height={30} rx={15} fill="var(--c-surface-2)" stroke="var(--c-accent)" strokeWidth={1.5} />
            <text x={x + 42} y={503} textAnchor="middle" fontSize={15.2} fontWeight={700} fill="var(--c-ink)">
              {s.id}
              {stringName(s.id) !== s.id ? (
                <tspan dx={5} fontWeight={400} fill="var(--c-ink-soft)">
                  {' '}· {stringName(s.id)}
                </tspan>
              ) : null}
            </text>
          </g>
        )
      })}
    </DiagramFrame>
  )
}
