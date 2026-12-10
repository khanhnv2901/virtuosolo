import { t } from '../../../i18n'
import { DiagramFrame, INNER_STROKE, Label, Note, OUTER_STROKE } from './common'

/**
 * Sơ đồ giản lược "chuyển động rung ngón" (SPEC §12.6), vẽ bằng code, không vẽ bàn tay.
 * Trên: đầu ngón nhìn nghiêng trên dây ở hai vị trí (đứng thẳng / bụng ngón lăn về phía cuộn xoắn) + mũi tên hai chiều.
 * Dưới: đồ thị cao độ theo thời gian: đường cao độ đúng, đường rung đi xuống rồi trở về, chu kỳ và độ rộng.
 */
export const VIBRATO_GEOMETRY = {
  width: 420,
  height: 370,
  stringY: 150,
  fingerTop: 50,
  fingerLength: 102,
  fingerWidth: 26,
  /** Độ nghiêng (độ) của ngón khi lăn: quay quanh điểm chạm dây, đỉnh ngón ngả về phía cuộn xoắn (bên trái). */
  tiltDeg: 12,
  /** Điểm chạm trên dây chỉ nhích nhẹ (đơn vị viewBox) sang phía cuộn xoắn: bụng ngón lăn, đầu ngón không trượt. */
  contactShift: 4,
  panelCenters: [105, 315] as const,
  pitchY: 262,
  amplitude: 19,
  waveStartX: 80,
  period: 80,
  cycles: 3,
} as const

const G = VIBRATO_GEOMETRY

function Finger({ cx, ghost = false, tilt = 0 }: { cx: number; ghost?: boolean; tilt?: number }) {
  return (
    <g transform={tilt ? `rotate(${tilt} ${cx} ${G.fingerTop + G.fingerLength})` : undefined}>
      <rect
        x={cx - G.fingerWidth / 2}
        y={G.fingerTop}
        width={G.fingerWidth}
        height={G.fingerLength}
        rx={G.fingerWidth / 2}
        fill={ghost ? 'none' : 'var(--c-accent-soft)'}
        stroke="var(--c-ink)"
        strokeWidth={ghost ? INNER_STROKE * 1.2 : OUTER_STROKE}
        strokeDasharray={ghost ? '4 3' : undefined}
      />
    </g>
  )
}

/** Đầu mũi tên hai chiều nằm ngang. */
function DoubleArrow({ x1, x2, y }: { x1: number; x2: number; y: number }) {
  const h = 5
  const dir = x2 >= x1 ? 1 : -1
  return (
    <g fill="none" stroke="var(--c-accent)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d={`M ${x1} ${y} H ${x2}`} />
      <path d={`M ${x1 + dir * h} ${y - h} L ${x1} ${y} L ${x1 + dir * h} ${y + h}`} />
      <path d={`M ${x2 - dir * h} ${y - h} L ${x2} ${y} L ${x2 - dir * h} ${y + h}`} />
    </g>
  )
}

export function VibratoMotionDiagram() {
  const d = t.diagrams.vibratoMotion
  const [ax, bx] = G.panelCenters
  const tiltRad = (G.tiltDeg * Math.PI) / 180
  // đỉnh ngón sau khi quay quanh điểm chạm dây (góc âm = ngả về trái, phía cuộn xoắn)
  const topDx = G.fingerLength * Math.sin(tiltRad)
  const stringX1 = (cx: number) => cx - 95
  const stringX2 = (cx: number) => cx + 95

  // đường rung: chạm cao độ đúng ở đầu mỗi chu kỳ rồi đi xuống và trở về
  const points: string[] = []
  const x0 = G.waveStartX
  const total = G.period * G.cycles
  for (let i = 0; i <= total; i += 2) {
    const y = G.pitchY + G.amplitude - G.amplitude * Math.cos((2 * Math.PI * i) / G.period)
    points.push(`${i === 0 ? 'M' : 'L'} ${x0 + i} ${y.toFixed(1)}`)
  }
  const bottomY = G.pitchY + 2 * G.amplitude
  const cycleX1 = x0 + G.period
  const cycleX2 = x0 + 2 * G.period
  const widthX = x0 + total + 16

  return (
    <DiagramFrame width={G.width} height={G.height} maxWidth={520} title={d.title} desc={d.desc}>
      <Note x={G.width / 2} y={16} anchor="middle" weight={600} fill="var(--c-ink)">
        {d.heading1}
      </Note>

      {/* trái: đứng thẳng */}
      <line x1={stringX1(ax)} y1={G.stringY} x2={stringX2(ax)} y2={G.stringY} stroke="var(--c-ink-soft)" strokeWidth={2.2} strokeLinecap="round" />
      <Finger cx={ax} />
      <line x1={ax - 9} y1={G.stringY} x2={ax + 9} y2={G.stringY} stroke="var(--c-accent)" strokeWidth={4} strokeLinecap="round" />
      <Note x={stringX1(ax)} y={G.stringY + 22} size={13.5}>
        {d.scrollEnd}
      </Note>
      <Note x={stringX2(ax)} y={G.stringY + 22} size={13.5} anchor="end">
        {d.bridgeEnd}
      </Note>
      <Label x={ax} y={G.stringY + 46} anchor="middle" text={d.upright} />

      {/* phải: bụng ngón lăn về phía cuộn xoắn */}
      <line x1={stringX1(bx)} y1={G.stringY} x2={stringX2(bx)} y2={G.stringY} stroke="var(--c-ink-soft)" strokeWidth={2.2} strokeLinecap="round" />
      <Finger cx={bx} ghost />
      <Finger cx={bx} tilt={-G.tiltDeg} />
      <line x1={bx - G.contactShift - 9} y1={G.stringY} x2={bx - G.contactShift + 9} y2={G.stringY} stroke="var(--c-accent)" strokeWidth={4} strokeLinecap="round" />
      <DoubleArrow x1={bx - topDx} x2={bx} y={G.fingerTop - 12} />
      <Label x={bx} y={G.stringY + 46} anchor="middle" text={d.rolled} />

      {/* đồ thị cao độ theo thời gian */}
      <Note x={G.width / 2} y={226} anchor="middle" weight={600} fill="var(--c-ink)">
        {d.heading2}
      </Note>
      <line x1={x0 - 16} y1={G.pitchY} x2={x0 + total + 6} y2={G.pitchY} stroke="var(--c-ink)" strokeWidth={2.6} strokeLinecap="round" />
      <Note x={x0 - 16} y={G.pitchY - 13} size={14}>
        {d.truePitch}
      </Note>
      <line x1={x0 - 16} y1={bottomY} x2={x0 + total + 6} y2={bottomY} stroke="var(--c-ink-faint)" strokeWidth={INNER_STROKE} strokeDasharray="4 4" />
      <path d={points.join(' ')} fill="none" stroke="var(--c-accent)" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />

      {/* độ rộng */}
      <g fill="none" stroke="var(--c-ink-soft)" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
        <path d={`M ${widthX} ${G.pitchY + 3} V ${bottomY - 3}`} />
        <path d={`M ${widthX - 4} ${G.pitchY + 9} L ${widthX} ${G.pitchY + 3} L ${widthX + 4} ${G.pitchY + 9}`} />
        <path d={`M ${widthX - 4} ${bottomY - 9} L ${widthX} ${bottomY - 3} L ${widthX + 4} ${bottomY - 9}`} />
      </g>
      <Note x={widthX + 10} y={G.pitchY + G.amplitude} size={14}>
        {d.width}
      </Note>

      {/* một chu kỳ */}
      <g fill="none" stroke="var(--c-ink-soft)" strokeWidth={1.6} strokeLinecap="round">
        <path d={`M ${cycleX1} ${bottomY + 12} V ${bottomY + 20} H ${cycleX2} V ${bottomY + 12}`} />
      </g>
      <Note x={(cycleX1 + cycleX2) / 2} y={bottomY + 36} anchor="middle" size={14}>
        {d.oneCycle}
      </Note>
      <Note x={G.width - 10} y={G.height - 12} anchor="end" size={14}>
        {d.time}
      </Note>
    </DiagramFrame>
  )
}
