import type { ReactNode } from 'react'
import { t } from '../../../i18n'
import { CheckIcon, CrossIcon, DiagramFrame, Leader, Note, OUTER_STROKE } from './common'
import type { Point } from './common'
import { Engraving, ENGRAVING_SIZE, engravingHeight } from './engraving'
import type { EngravingId } from './engraving'

const W = 400
const PANEL_W = 386
const PANEL_X = 7

/**
 * Hai hình vẽ có chung một tỉ lệ (cần đàn dày như nhau ở cả hai, ≈ 10,5 đơn vị gốc) và đặt giữa ô,
 * nên so sánh trực tiếp được. Toạ độ dưới đây là toạ độ trong ô.
 */
const K = 1.45
const PIC_W = ENGRAVING_SIZE.wristStraight.w * K
const PIC_X = (PANEL_W - PIC_W) / 2
const PIC_Y = 40

const STRAIGHT_H = 258
const BENT_H = 316
const STRAIGHT_Y = 34
const BENT_Y = STRAIGHT_Y + STRAIGHT_H + 10
const H = BENT_Y + BENT_H + 8

const at = (x: number, y: number): Point => [PIC_X + x * K, PIC_Y + y * K]

function Panel({
  y,
  height,
  ok,
  title,
  lines,
  picture,
  children,
}: {
  y: number
  height: number
  ok: boolean
  title: string
  lines: readonly string[]
  picture: EngravingId
  children: ReactNode
}) {
  const captionTop = PIC_Y + engravingHeight(picture, PIC_W) + 22
  return (
    <g transform={`translate(${PANEL_X} ${y})`}>
      <rect
        x={0}
        y={0}
        width={PANEL_W}
        height={height}
        rx={14}
        fill={ok ? 'var(--c-good-soft)' : 'var(--c-bad-soft)'}
        fillOpacity={0.35}
        stroke={ok ? 'var(--c-good)' : 'var(--c-bad)'}
        strokeOpacity={0.7}
        strokeWidth={1.2}
      />
      {ok ? <CheckIcon cx={22} cy={24} /> : <CrossIcon cx={22} cy={24} />}
      <text x={40} y={29} fontSize={15.2} fontWeight={700} fill="var(--c-ink)">
        {title}
      </text>
      <Engraving id={picture} x={PIC_X} y={PIC_Y} width={PIC_W} />
      {children}
      {lines.map((line, i) => (
        <text key={line} x={14} y={captionTop + i * 19} fontSize={15.2} fontWeight={i === 0 ? 600 : 400} fill={i === 0 ? 'var(--c-ink)' : 'var(--c-ink-soft)'}>
          {line}
        </text>
      ))}
    </g>
  )
}

const HALO = { stroke: 'var(--c-surface)', strokeWidth: 3, paintOrder: 'stroke' } as const

function Tag({ x, y, anchor = 'start', soft = false, children }: { x: number; y: number; anchor?: 'start' | 'middle' | 'end'; soft?: boolean; children: ReactNode }) {
  return (
    <text x={x} y={y + 4.8} textAnchor={anchor} fontSize={15.2} fontWeight={soft ? 400 : 600} fill={soft ? 'var(--c-ink-soft)' : 'var(--c-ink)'} {...HALO}>
      {children}
    </text>
  )
}

export function LeftWristDiagram() {
  const d = t.diagrams.leftWrist
  const gapTop = at(116, 26)
  const gapBottom = at(116, 43)
  return (
    <DiagramFrame width={W} height={H} maxWidth={440} title={d.title} desc={d.desc}>
      <Note x={200} y={16} anchor="middle" size={15.2} fill="var(--c-ink)" weight={600}>
        {d.heading}
      </Note>

      {/* ĐÚNG: cẳng tay – cổ tay – bàn tay trên một đường thẳng; cần đàn tựa nhẹ, còn khoảng trống ở kẽ ngón cái–trỏ */}
      <Panel y={STRAIGHT_Y} height={STRAIGHT_H} ok title={d.rightTitle} lines={d.rightLines} picture="wristStraight">
        <g stroke="var(--c-good)" strokeWidth={OUTER_STROKE} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d={`M ${gapTop[0]} ${gapTop[1] + 2} L ${gapBottom[0]} ${gapBottom[1] - 2} M ${gapTop[0] - 4} ${gapTop[1] + 7} L ${gapTop[0]} ${gapTop[1] + 2} L ${gapTop[0] + 4} ${gapTop[1] + 7} M ${gapBottom[0] - 4} ${gapBottom[1] - 7} L ${gapBottom[0]} ${gapBottom[1] - 2} L ${gapBottom[0] + 4} ${gapBottom[1] - 7}`} />
        </g>
        <Tag x={62} y={52} soft>
          {d.neck}
        </Tag>
        <Leader from={[104, 58]} to={at(80, 24)} />
        <Tag x={150} y={138} anchor="end">
          {d.gap}
        </Tag>
        <Leader from={[156, 136]} to={[gapTop[0] - 2, (gapTop[1] + gapBottom[1]) / 2]} />
        <Tag x={156} y={170} anchor="end">
          {d.wristStraight}
        </Tag>
        <Leader from={[162, 170]} to={at(112, 82)} />
      </Panel>

      {/* SAI: cổ tay gập, cần đàn lọt sâu vào kẽ tay và bị bóp */}
      <Panel y={BENT_Y} height={BENT_H} ok={false} title={d.wrongTitle} lines={d.wrongLines} picture="wristBent">
        <g stroke="var(--c-bad)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d={`M ${at(120, 1)[0]} ${at(120, 1)[1]} L ${at(120, 14)[0]} ${at(120, 14)[1] - 2} M ${at(120, 14)[0] - 5} ${at(120, 14)[1] - 8} L ${at(120, 14)[0]} ${at(120, 14)[1] - 2} L ${at(120, 14)[0] + 5} ${at(120, 14)[1] - 8}`} />
          <path d={`M ${at(120, 56)[0]} ${at(120, 56)[1]} L ${at(120, 38)[0]} ${at(120, 38)[1] + 2} M ${at(120, 38)[0] - 5} ${at(120, 38)[1] + 8} L ${at(120, 38)[0]} ${at(120, 38)[1] + 2} L ${at(120, 38)[0] + 5} ${at(120, 38)[1] + 8}`} />
        </g>
        <Tag x={62} y={52} soft>
          {d.neck}
        </Tag>
        <Leader from={[112, 58]} to={at(70, 28)} />
        <Tag x={252} y={50}>
          {d.squeeze}
        </Tag>
        <Tag x={62} y={142}>
          {d.sunk}
        </Tag>
        <Leader from={[148, 140]} to={at(75, 45)} />
        <Tag x={62} y={212}>
          {d.wristBent}
        </Tag>
        <Leader from={[150, 212]} to={at(110, 92)} />
      </Panel>
    </DiagramFrame>
  )
}
