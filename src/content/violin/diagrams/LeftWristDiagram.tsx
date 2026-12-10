import type { ReactNode } from 'react'
import { t } from '../../../i18n'
import { CheckIcon, CrossIcon, DiagramFrame, INNER_STROKE, Note, OUTER_STROKE } from './common'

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

const HALO = { stroke: 'var(--c-surface)', strokeWidth: 3, paintOrder: 'stroke' } as const

export function LeftWristDiagram() {
  const d = t.diagrams.leftWrist
  return (
    <DiagramFrame width={W} height={H} maxWidth={440} title={d.title} desc={d.desc}>
      <Note x={200} y={18} anchor="middle" size={15.2} fill="var(--c-ink)" weight={600}>
        {d.heading}
      </Note>

      {/* ĐÚNG: cổ tay thẳng, có khoảng trống dưới cần đàn */}
      <Panel x={7} ok title={d.rightTitle} lines={d.rightLines}>
        <Neck />
        {/* trục thẳng từ cẳng tay qua cổ tay lên bàn tay */}
        <line x1={8} y1={260} x2={148} y2={120} stroke="var(--c-ink-soft)" strokeOpacity={0.75} strokeWidth={1.2} strokeDasharray="4 4" />

        {/* cẳng tay → cổ tay thẳng → lòng/mu bàn tay → ngón cái (dưới cần) & ngón bấm (vắt trên mặt phím) liền mạch */}
        <path
          d="M 14 238 L 96 154 C 106 144 114 140 120 132 L 125 113 C 127 109 135 110 134 117 L 130 138 C 138 134 146 122 152 108 C 156 96 154 88 148 87 C 142 86 140 92 146 95 C 150 97 160 88 156 80 C 166 84 168 102 160 122 C 152 142 138 158 120 172 L 36 260 Z"
          fill="var(--c-accent-soft)"
          stroke="var(--c-ink)"
          strokeWidth={OUTER_STROKE}
          strokeLinejoin="round"
        />
        {/* nét cổ tay thẳng và nếp ngón (1 px) */}
        <path d="M 74 176 Q 85 188 94 198" fill="none" stroke="var(--c-ink-soft)" strokeWidth={INNER_STROKE} strokeLinecap="round" />
        <path d="M 122 136 Q 130 142 136 138" fill="none" stroke="var(--c-ink-soft)" strokeWidth={INNER_STROKE} strokeLinecap="round" />

        <text x={70} y={246} fontSize={15.2} fontWeight={600} fill="var(--c-ink)" {...HALO}>
          {d.wristStraight}
        </text>
        <text x={26} y={84} fontSize={15.2} fill="var(--c-ink-soft)">
          {d.neck}
        </text>
        {/* khoảng trống giữa mặt dưới cần và kẽ ngón cái–trỏ */}
        <g stroke="var(--c-good)" strokeWidth={OUTER_STROKE} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M 106 115 L 106 138 M 102 119 L 106 114 L 110 119 M 102 134 L 106 139 L 110 134" />
        </g>
        <text x={4} y={134} fontSize={15.2} fontWeight={600} fill="var(--c-ink)" {...HALO}>
          {d.gap}
        </text>
      </Panel>

      {/* SAI: cổ tay gập (bánh xèo), kẽ tay tì sát vào cần đàn */}
      <Panel x={203} ok={false} title={d.wrongTitle} lines={d.wrongLines}>
        <Neck />

        {/* cẳng tay → cổ tay gập gấp khúc → lòng bàn tay đẩy sát lên mặt dưới cần đàn, không còn khoảng trống */}
        <path
          d="M 12 240 L 66 218 C 76 214 82 204 86 190 L 96 113 L 146 113 C 154 102 158 90 150 84 C 144 80 138 84 142 90 C 146 94 144 102 134 112 L 108 112 L 102 198 C 98 222 86 236 68 244 L 22 262 Z"
          fill="var(--c-accent-soft)"
          stroke="var(--c-ink)"
          strokeWidth={OUTER_STROKE}
          strokeLinejoin="round"
        />
        {/* nét gấp khúc ở cổ tay (1 px) */}
        <path d="M 74 218 Q 84 224 94 216" fill="none" stroke="var(--c-bad)" strokeWidth={INNER_STROKE} strokeLinecap="round" />
        {/* cung nhấn mạnh góc gập cổ tay */}
        <path d="M 80 202 A 26 26 0 0 0 56 218" fill="none" stroke="var(--c-bad)" strokeWidth={OUTER_STROKE} strokeLinecap="round" />

        {/* mũi tên bóp cần */}
        <g stroke="var(--c-bad)" strokeWidth={OUTER_STROKE} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M 102 66 L 102 88 M 97 82 L 102 89 L 107 82" />
          <path d="M 80 148 L 80 116 M 75 122 L 80 115 L 85 122" />
        </g>
        <text x={82} y={266} fontSize={15.2} fontWeight={600} fill="var(--c-ink)" {...HALO}>
          {d.wristBent}
        </text>
        <text x={16} y={84} fontSize={15.2} fill="var(--c-ink-soft)">
          {d.neck}
        </text>
        <text x={4} y={176} fontSize={15.2} fontWeight={600} fill="var(--c-ink)" {...HALO}>
          {d.sunk}
        </text>
        <text x={112} y={64} fontSize={15.2} fill="var(--c-ink-soft)">
          {d.squeeze}
        </text>
      </Panel>
    </DiagramFrame>
  )
}
