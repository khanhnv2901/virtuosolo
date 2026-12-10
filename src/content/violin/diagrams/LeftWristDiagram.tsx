import type { ReactNode } from 'react'
import { t } from '../../../i18n'
import { CheckIcon, CrossIcon, DiagramFrame, INNER_STROKE, Leader, Note, OUTER_STROKE, SkinShape, smoothPath } from './common'
import type { Point } from './common'

const W = 400
const H = 400

/** Cần đàn nhìn từ bên cạnh: thanh gỗ phong + mặt phím gỗ mun phía trên. */
function Neck() {
  return (
    <g>
      <rect x={20} y={100} width={150} height={12} rx={5} fill="var(--c-mat-stick)" stroke="var(--c-mat-edge)" strokeWidth={OUTER_STROKE} />
      <rect x={20} y={95} width={150} height={6} rx={2} fill="var(--c-mat-ebony)" stroke="var(--c-mat-edge)" strokeWidth={INNER_STROKE} />
    </g>
  )
}

function Panel({ x, ok, title, lines, children }: { x: number; ok: boolean; title: string; lines: readonly string[]; children: ReactNode }) {
  return (
    <g transform={`translate(${x} 40)`}>
      <rect
        x={0}
        y={0}
        width={190}
        height={344}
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
      {children}
      {lines.map((line, i) => (
        <text key={line} x={12} y={[290, 309, 327][i] ?? 327} fontSize={15.2} fontWeight={i === 0 ? 600 : 400} fill={i === 0 ? 'var(--c-ink)' : 'var(--c-ink-soft)'}>
          {line}
        </text>
      ))}
    </g>
  )
}

/**
 * Trục cẳng tay–bàn tay, ngón cái và ngón bấm (toạ độ trong ô 190 × 344; cần đàn: mặt phím y 95–101, gỗ cần y 100–112).
 * Đúng: cẳng tay và bàn tay thẳng hàng, ngón cái chạm cạnh cần, kẽ tay cách mặt dưới cần một khoảng.
 * Sai: cổ tay gập, bàn tay dựng đứng và áp sát mặt dưới cần.
 */
export const WRIST_GEOMETRY = {
  right: {
    arm: [[34, 252], [80, 206], [118, 168], [134, 150]] as readonly Point[],
    thumb: [[126, 156], [122, 136], [118, 116]] as readonly Point[],
    fingers: [[146, 146], [160, 112], [162, 84], [150, 70], [132, 74], [124, 90]] as readonly Point[],
    gapTop: 112,
    gapBottom: 136,
  },
  wrong: {
    arm: [[28, 252], [60, 234], [92, 218], [104, 172], [108, 130]] as readonly Point[],
    thumb: [[100, 136], [96, 124], [94, 112]] as readonly Point[],
    fingers: [[118, 118], [134, 100], [140, 84], [130, 74], [116, 80], [112, 92]] as readonly Point[],
    gapTop: 112,
    gapBottom: 114,
  },
} as const

const HALO ={ stroke: 'var(--c-surface)', strokeWidth: 3, paintOrder: 'stroke' } as const

export function LeftWristDiagram() {
  const d = t.diagrams.leftWrist
  return (
    <DiagramFrame width={W} height={H} maxWidth={440} title={d.title} desc={d.desc}>
      <Note x={200} y={18} anchor="middle" size={15.2} fill="var(--c-ink)" weight={600}>
        {d.heading}
      </Note>

      {/* ĐÚNG: cẳng tay – cổ tay – bàn tay trên một đường thẳng; cần đàn tựa nhẹ, còn khoảng trống ở kẽ ngón cái–trỏ */}
      <Panel x={7} ok title={d.rightTitle} lines={d.rightLines}>
        {/* các ngón vòng ra sau cần đàn rồi bấm xuống mặt phím (phần sau cần vẽ trước, cần đàn che lên) */}
        <SkinShape strokes={[{ d: smoothPath(WRIST_GEOMETRY.right.fingers), w: 12 }]} />
        <Neck />
        <SkinShape strokes={[{ d: smoothPath(WRIST_GEOMETRY.right.arm), w: 30 }, { d: smoothPath(WRIST_GEOMETRY.right.thumb), w: 12 }]} />
        {/* trục thẳng từ cẳng tay qua cổ tay lên bàn tay */}
        <line x1={22} y1={264} x2={140} y2={146} stroke="var(--c-good)" strokeWidth={1.6} strokeDasharray="5 4" />
        <path d="M 78 186 Q 88 194 98 186" fill="none" stroke="var(--c-ink-soft)" strokeWidth={INNER_STROKE} strokeLinecap="round" />

        {/* khoảng trống giữa mặt dưới cần và kẽ ngón cái–trỏ */}
        <g stroke="var(--c-good)" strokeWidth={OUTER_STROKE} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M 140 116 L 140 134 M 136 120 L 140 115 L 144 120 M 136 130 L 140 135 L 144 130" />
        </g>
        <Leader from={[96, 136]} to={[138, 126]} />
        <text x={8} y={142} fontSize={15.2} fontWeight={600} fill="var(--c-ink)" {...HALO}>
          {d.gap}
        </text>
        <text x={66} y={256} fontSize={15.2} fontWeight={600} fill="var(--c-ink)" {...HALO}>
          {d.wristStraight}
        </text>
        <text x={18} y={84} fontSize={15.2} fill="var(--c-ink-soft)">
          {d.neck}
        </text>
      </Panel>

      {/* SAI: cổ tay gập, lòng bàn tay đẩy lên, cần đàn lọt sâu vào kẽ tay và bị bóp */}
      <Panel x={203} ok={false} title={d.wrongTitle} lines={d.wrongLines}>
        <SkinShape strokes={[{ d: smoothPath(WRIST_GEOMETRY.wrong.fingers), w: 12 }]} />
        <Neck />
        <SkinShape strokes={[{ d: smoothPath(WRIST_GEOMETRY.wrong.arm), w: 30 }, { d: smoothPath(WRIST_GEOMETRY.wrong.thumb), w: 12 }]} />
        {/* cung nhấn mạnh góc gập cổ tay */}
        <path d="M 66 224 A 30 30 0 0 1 104 206" fill="none" stroke="var(--c-bad)" strokeWidth={2.2} strokeLinecap="round" />

        {/* mũi tên bóp cần (trên xuống, dưới lên) */}
        <g stroke="var(--c-bad)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M 160 58 L 160 88 M 155 82 L 160 89 L 165 82" />
          <path d="M 160 148 L 160 118 M 155 124 L 160 117 L 165 124" />
        </g>
        <Leader from={[48, 164]} to={[112, 118]} />
        <text x={6} y={176} fontSize={15.2} fontWeight={600} fill="var(--c-ink)" {...HALO}>
          {d.sunk}
        </text>
        <text x={74} y={266} fontSize={15.2} fontWeight={600} fill="var(--c-ink)" {...HALO}>
          {d.wristBent}
        </text>
        <text x={14} y={84} fontSize={15.2} fill="var(--c-ink-soft)">
          {d.neck}
        </text>
        <text x={184} y={50} textAnchor="end" fontSize={15.2} fill="var(--c-ink-soft)">
          {d.squeeze}
        </text>
      </Panel>
    </DiagramFrame>
  )
}
