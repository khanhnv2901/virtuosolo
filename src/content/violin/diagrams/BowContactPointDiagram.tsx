import { DiagramFrame, Label, Leader, Note } from './common'

const W = 400
const H = 456

const BODY =
  'M 200 56 C 154 56 120 80 124 112 C 128 136 154 146 154 168 C 154 190 120 196 116 236 ' +
  'C 112 286 154 316 200 316 C 246 316 288 286 284 236 C 280 196 246 190 246 168 ' +
  'C 246 146 272 136 276 112 C 280 80 246 56 200 56 Z'

const STRING_X = [177.5, 192.5, 207.5, 222.5]
const LETTERS = ['G', 'D', 'A', 'E']

function DoubleArrow({ x, y1, y2 }: { x: number; y1: number; y2: number }) {
  return (
    <g>
      <line x1={x} y1={y1 + 6} x2={x} y2={y2 - 6} stroke="var(--c-ink-soft)" strokeWidth={1.5} strokeLinecap="round" />
      <polygon points={`${x},${y1} ${x - 4.5},${y1 + 9} ${x + 4.5},${y1 + 9}`} fill="var(--c-ink-soft)" />
      <polygon points={`${x},${y2} ${x - 4.5},${y2 - 9} ${x + 4.5},${y2 - 9}`} fill="var(--c-ink-soft)" />
    </g>
  )
}

export function BowContactPointDiagram() {
  return (
    <DiagramFrame
      width={W}
      height={H}
      maxWidth={440}
      title="Điểm tiếp xúc giữa lông vĩ và dây đàn"
      desc="Nhìn từ trên xuống phần dây của cây violin: đầu mặt phím ở phía trên, ngựa đàn ở phía dưới, bốn dây Sol, Rê, La, Mi chạy giữa hai chỗ đó. Cây vĩ nằm ngang cắt ngang các dây, song song với ngựa đàn; hai mũi tên cùng độ dài ở hai đầu cho thấy khoảng cách đến ngựa đàn đều nhau. Vùng điểm tiếp xúc tô màu nằm ở khoảng giữa đầu mặt phím và ngựa đàn. Chơi gần ngựa đàn thì âm to và sáng hơn, cần nhiều lực hơn; chơi gần mặt phím thì âm nhỏ và dịu hơn, cần ít lực hơn."
    >
      {/* thân đàn nhìn từ trên */}
      <g transform="translate(200 0) scale(0.84 1) translate(-200 0)">
        <path d={BODY} fill="var(--c-surface-2)" stroke="var(--c-accent)" strokeWidth={2.5} strokeLinejoin="round" />
        <path
          d={BODY}
          transform="translate(200 186) scale(0.94) translate(-200 -186)"
          fill="none"
          stroke="var(--c-accent)"
          strokeOpacity={0.4}
          strokeWidth={1.2}
        />
      </g>

      {/* đường ngựa đàn kéo dài (tham chiếu) */}
      <line x1={20} y1={249} x2={380} y2={249} stroke="var(--c-ink-soft)" strokeOpacity={0.55} strokeWidth={1.2} strokeDasharray="5 5" />

      {/* vùng điểm tiếp xúc */}
      <rect
        x={130}
        y={118}
        width={140}
        height={100}
        rx={12}
        fill="var(--c-good)"
        fillOpacity={0.16}
        stroke="var(--c-good)"
        strokeWidth={1.6}
        strokeDasharray="6 4"
      />

      {/* mặt phím */}
      <path
        d="M 172 24 L 228 24 L 234 100 Q 200 108 166 100 Z"
        fill="var(--c-ink)"
        fillOpacity={0.88}
        stroke="var(--c-ink)"
        strokeWidth={2}
        strokeLinejoin="round"
      />

      {/* dây cuối đàn */}
      <path
        d="M 188 262 L 212 262 L 218 312 Q 200 320 182 312 Z"
        fill="var(--c-ink)"
        fillOpacity={0.85}
        stroke="var(--c-ink)"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />

      {/* bốn dây */}
      {STRING_X.map((x, i) => (
        <g key={LETTERS[i]}>
          <line x1={x} y1={24} x2={x} y2={246} stroke="var(--c-rosin)" strokeWidth={1.3} />
          <line x1={x} y1={252} x2={200 + (i - 1.5) * 6} y2={268} stroke="var(--c-rosin)" strokeWidth={1.1} />
          <text x={x} y={17} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--c-ink)">
            {LETTERS[i]}
          </text>
        </g>
      ))}

      {/* ngựa đàn */}
      <path
        d="M 168 256 L 173 244 Q 200 237 227 244 L 232 256 Z"
        fill="var(--c-surface)"
        stroke="var(--c-accent)"
        strokeWidth={2}
        strokeLinejoin="round"
      />

      {/* cây vĩ: lông rộng hơn thân */}
      <rect x={58} y={158} width={314} height={14} rx={7} fill="var(--c-rosin-soft)" stroke="var(--c-rosin)" strokeWidth={1.5} />
      <line x1={40} y1={165} x2={372} y2={165} stroke="var(--c-accent)" strokeWidth={5} strokeLinecap="round" />
      <rect x={16} y={153} width={46} height={24} rx={7} fill="var(--c-ink)" fillOpacity={0.9} stroke="var(--c-ink)" strokeWidth={1.5} />
      {STRING_X.map((x, i) => (
        <circle key={LETTERS[i]} cx={x} cy={165} r={3.6} fill="var(--c-good)" stroke="var(--c-surface)" strokeWidth={1.2} />
      ))}

      {/* hai mũi tên bằng nhau: vĩ song song với ngựa đàn */}
      <DoubleArrow x={80} y1={180} y2={246} />
      <DoubleArrow x={340} y1={180} y2={246} />

      {/* nhãn bên phải */}
      <Leader from={[298, 96]} to={[235, 97]} />
      <Label x={302} y={96} text="Đầu mặt phím" />
      <Leader from={[292, 134]} to={[270, 134]} />
      <Label x={296} y={134} text="Điểm tiếp xúc" />
      <Leader from={[300, 249]} to={[232, 249]} />
      <Label x={304} y={249} text="Ngựa đàn" />

      {/* chú giải */}
      <rect x={20} y={347} width={12} height={10} rx={3} fill="var(--c-good)" fillOpacity={0.3} stroke="var(--c-good)" strokeWidth={1.4} />
      <Note x={40} y={352} size={13.5} fill="var(--c-ink)">
        Vùng xanh: điểm tiếp xúc của lông vĩ
      </Note>
      <circle cx={26} cy={378} r={3.5} fill="var(--c-ink-soft)" />
      <Note x={40} y={378} size={13.5} fill="var(--c-ink)">
        Gần ngựa đàn: âm to, sáng, cần nhiều lực hơn
      </Note>
      <circle cx={26} cy={404} r={3.5} fill="var(--c-ink-soft)" />
      <Note x={40} y={404} size={13.5} fill="var(--c-ink)">
        Gần mặt phím: âm nhỏ, dịu, cần ít lực hơn
      </Note>
      <circle cx={26} cy={430} r={3.5} fill="var(--c-ink-soft)" />
      <Note x={40} y={430} size={13.5} fill="var(--c-ink)">
        Vĩ song song với ngựa đàn: hai mũi tên bằng nhau
      </Note>
    </DiagramFrame>
  )
}
