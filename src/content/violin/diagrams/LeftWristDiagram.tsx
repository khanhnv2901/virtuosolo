import type { ReactNode } from 'react'
import { CheckIcon, CrossIcon, DiagramFrame, DoubleStroke, Note } from './common'

const W = 400
const H = 400

/** Cần đàn nhìn từ bên cạnh: thanh nằm ngang, ngón tay vắt phía trên, ngón cái phía dưới. */
function Neck() {
  return <rect x={20} y={96} width={150} height={15} rx={7} fill="var(--c-line)" stroke="var(--c-ink-soft)" strokeWidth={1.8} />
}

function Panel({ x, ok, title, lines, children }: { x: number; ok: boolean; title: string; lines: [string, string, string]; children: ReactNode }) {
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
      <text x={40} y={29} fontSize={14} fontWeight={700} fill="var(--c-ink)">
        {title}
      </text>
      {children}
      <text x={12} y={290} fontSize={13} fontWeight={600} fill="var(--c-ink)">
        {lines[0]}
      </text>
      <text x={12} y={309} fontSize={13} fill="var(--c-ink-soft)">
        {lines[1]}
      </text>
      <text x={12} y={327} fontSize={13} fill="var(--c-ink-soft)">
        {lines[2]}
      </text>
    </g>
  )
}

const HALO = { stroke: 'var(--c-surface)', strokeWidth: 3, paintOrder: 'stroke' } as const

export function LeftWristDiagram() {
  return (
    <DiagramFrame
      width={W}
      height={H}
      maxWidth={440}
      title="Cổ tay trái: thẳng và gập"
      desc="Hai hình bàn tay trái nhìn từ bên cạnh, cầm cần đàn nằm ngang ở phía trên. Hình bên trái có dấu tích, là cách đúng: cẳng tay và bàn tay nằm trên một đường thẳng chéo lên, cổ tay thẳng; cần đàn tựa nhẹ vào đầu ngón cái ở phía dưới và cạnh gốc ngón trỏ vắt qua phía trên, còn một khoảng trống nhỏ, có mũi tên đánh dấu, giữa cần đàn và kẽ ngón cái–trỏ. Hình bên phải có dấu nhân, là lỗi: cẳng tay nằm gần ngang rồi cổ tay gập mạnh lên, cần đàn lọt xuống kẽ ngón cái–trỏ nên không còn khoảng trống, ngón cái và ngón trỏ bóp cần đàn lại, có mũi tên chỉ lực bóp."
    >
      <Note x={200} y={18} anchor="middle" size={13.5} fill="var(--c-ink)" weight={600}>
        Tay trái nhìn từ bên cạnh
      </Note>

      {/* ĐÚNG: cổ tay thẳng */}
      <Panel x={7} ok title="Đúng" lines={['Cổ tay thẳng, tay nhẹ', 'Cần tựa nhẹ, còn khoảng', 'trống trên kẽ ngón cái–trỏ']}>
        <Neck />
        <line x1={4} y1={262} x2={150} y2={116} stroke="var(--c-ink-soft)" strokeOpacity={0.7} strokeWidth={1.2} strokeDasharray="4 4" />
        <DoubleStroke d="M 24 236 L 66 194" width={26} />
        <DoubleStroke d="M 66 194 L 112 148" width={34} />
        {/* ngón cái bên dưới cần, mềm */}
        <DoubleStroke d="M 98 152 C 112 142 124 130 128 114" width={12} />
        {/* các ngón vắt qua phía trên cần */}
        <DoubleStroke d="M 116 146 L 132 126 C 142 114 150 104 150 92 C 150 86 146 82 140 82" width={12} />
        <text x={86} y={222} fontSize={13} fontWeight={600} fill="var(--c-ink)" {...HALO}>
          cổ tay thẳng
        </text>
        <text x={26} y={90} fontSize={13} fill="var(--c-ink-soft)">
          cần đàn
        </text>
        <g stroke="var(--c-good)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M 94 115 L 94 139 M 90 119 L 94 114 L 98 119 M 90 135 L 94 140 L 98 135" />
        </g>
        <text x={12} y={132} fontSize={13} fontWeight={600} fill="var(--c-ink)" textAnchor="end" {...HALO} transform="translate(74 0)">
          khoảng trống
        </text>
      </Panel>

      {/* SAI: cổ tay gập, tì cần */}
      <Panel x={203} ok={false} title="Sai" lines={['Cổ tay gập, tì lên cần', 'Cần lọt xuống kẽ ngón', 'cái–trỏ, bị bóp chặt']}>
        <Neck />
        <DoubleStroke d="M 20 250 L 70 232" width={26} />
        <DoubleStroke d="M 74 232 L 108 150" width={34} />
        <path d="M 78 214 A 30 30 0 0 0 52 226" fill="none" stroke="var(--c-bad)" strokeWidth={2.2} strokeLinecap="round" />
        {/* kẽ tay ôm lấy cần đàn: không còn khoảng trống */}
        <path d="M 94 111 Q 118 142 146 111 Z" fill="var(--c-accent-soft)" stroke="var(--c-accent)" strokeWidth={2.4} strokeLinejoin="round" />
        <DoubleStroke d="M 98 140 C 104 132 110 126 116 118" width={13} />
        <DoubleStroke d="M 122 140 C 140 128 152 108 150 92 C 149 86 145 82 140 82" width={12} />
        {/* mũi tên bóp */}
        <g stroke="var(--c-bad)" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M 80 70 L 80 90 M 75 84 L 80 91 L 85 84" />
          <path d="M 80 148 L 80 114 M 75 120 L 80 113 L 85 120" />
        </g>
        <text x={104} y={226} fontSize={13} fontWeight={600} fill="var(--c-ink)" {...HALO}>
          cổ tay gập
        </text>
        <text x={26} y={90} fontSize={13} fill="var(--c-ink-soft)">
          cần đàn
        </text>
        <text x={12} y={166} fontSize={13} fontWeight={600} fill="var(--c-ink)" {...HALO}>
          lọt kẽ tay
        </text>
      </Panel>
    </DiagramFrame>
  )
}
