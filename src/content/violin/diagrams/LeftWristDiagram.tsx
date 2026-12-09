import type { ReactNode } from 'react'
import { CheckIcon, CrossIcon, DiagramFrame, DoubleStroke, Note } from './common'

const W = 400
const H = 400

/** Cần đàn nhìn từ bên cạnh: thanh nằm ngang, ngón tay vắt phía trên, ngón cái phía dưới. */
function Neck() {
  return <rect x={20} y={96} width={150} height={15} rx={7} fill="var(--c-mat-stick)" stroke="var(--c-mat-edge)" strokeWidth={2} />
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
      <text x={40} y={29} fontSize={15.2} fontWeight={700} fill="var(--c-ink)">
        {title}
      </text>
      {children}
      <text x={12} y={290} fontSize={15.2} fontWeight={600} fill="var(--c-ink)">
        {lines[0]}
      </text>
      <text x={12} y={309} fontSize={15.2} fill="var(--c-ink-soft)">
        {lines[1]}
      </text>
      <text x={12} y={327} fontSize={15.2} fill="var(--c-ink-soft)">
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
      <Note x={200} y={18} anchor="middle" size={15.2} fill="var(--c-ink)" weight={600}>
        Tay trái nhìn từ bên cạnh
      </Note>

      {/* ĐÚNG: cổ tay thẳng */}
      <Panel x={7} ok title="Đúng" lines={['Cổ tay thẳng, tay nhẹ', 'Cần tựa nhẹ, còn chỗ', 'trống trên kẽ ngón']}>
        <Neck />
        <line x1={4} y1={262} x2={150} y2={116} stroke="var(--c-ink-soft)" strokeOpacity={0.7} strokeWidth={1.2} strokeDasharray="4 4" />
        {/* cẳng tay và bàn tay nối liền trên một đường thẳng */}
        <DoubleStroke d="M 24 252 L 70 204 L 118 152" width={30} />
        {/* ngón cái phía dưới cần: đầu ngón chạm cần đàn */}
        <DoubleStroke d="M 118 160 C 122 144 126 128 130 114" width={12} />
        {/* các ngón vắt qua phía trên cần, bắt đầu từ bàn tay */}
        <DoubleStroke d="M 134 152 L 146 134 C 156 120 160 104 160 92 C 160 86 156 82 150 82" width={12} />
        <text x={70} y={246} fontSize={15.2} fontWeight={600} fill="var(--c-ink)" {...HALO}>
          cổ tay thẳng
        </text>
        <text x={26} y={84} fontSize={15.2} fill="var(--c-ink-soft)">
          cần đàn
        </text>
        {/* khoảng trống giữa cần và kẽ ngón cái–trỏ */}
        <g stroke="var(--c-good)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M 110 116 L 110 138 M 106 120 L 110 115 L 114 120 M 106 134 L 110 139 L 114 134" />
        </g>
        <text x={2} y={134} fontSize={15.2} fontWeight={600} fill="var(--c-ink)" {...HALO}>
          khoảng trống
        </text>
      </Panel>

      {/* SAI: cổ tay gập, tì cần */}
      <Panel x={203} ok={false} title="Sai" lines={['Cổ tay gập, tì lên cần', 'Cần lọt xuống kẽ', 'ngón, bị bóp chặt']}>
        <Neck />
        <DoubleStroke d="M 20 252 L 72 234 L 108 152" width={28} />
        <path d="M 80 216 A 30 30 0 0 0 54 228" fill="none" stroke="var(--c-bad)" strokeWidth={2.2} strokeLinecap="round" />
        {/* kẽ tay ôm lấy cần đàn: không còn khoảng trống */}
        <path d="M 94 112 Q 118 144 146 112 Z" fill="var(--c-accent-soft)" stroke="var(--c-accent)" strokeWidth={2.4} strokeLinejoin="round" />
        <DoubleStroke d="M 100 142 C 104 134 108 126 112 114" width={13} />
        <DoubleStroke d="M 120 142 C 138 130 152 108 150 92 C 149 86 145 82 140 82" width={12} />
        {/* mũi tên bóp */}
        <g stroke="var(--c-bad)" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M 70 66 L 70 88 M 65 82 L 70 89 L 75 82" />
          <path d="M 70 150 L 70 116 M 65 122 L 70 115 L 75 122" />
        </g>
        <text x={84} y={266} fontSize={15.2} fontWeight={600} fill="var(--c-ink)" {...HALO}>
          cổ tay gập
        </text>
        <text x={26} y={84} fontSize={15.2} fill="var(--c-ink-soft)">
          cần đàn
        </text>
        <text x={2} y={176} fontSize={15.2} fontWeight={600} fill="var(--c-ink)" {...HALO}>
          lọt kẽ tay
        </text>
        <text x={88} y={64} fontSize={15.2} fill="var(--c-ink-soft)">
          lực bóp
        </text>
      </Panel>
    </DiagramFrame>
  )
}
