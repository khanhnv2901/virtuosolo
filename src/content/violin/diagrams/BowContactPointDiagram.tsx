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
      desc="Nhìn từ trên xuống phần dây của cây violin: cuối mặt phím (đầu mặt phím gần ngựa đàn nhất) ở phía trên, ngựa đàn ở phía dưới, bốn dây Sol, Rê, La, Mi chạy giữa hai chỗ đó. Cây vĩ nằm ngang cắt ngang các dây, song song với ngựa đàn; hai mũi tên cùng độ dài ở hai đầu vĩ cho thấy khoảng cách đến ngựa đàn đều nhau. Vùng điểm tiếp xúc tô màu là một dải hẹp nằm ở giữa, cách đều cuối mặt phím và ngựa đàn. Hai lỗ f hai bên ngựa đàn là mốc tham chiếu. Cây vĩ dài, vươn ra xa hai bên thân đàn, có gốc vĩ ở bên phải (phía dây Mi, nơi tay phải cầm) và đầu vĩ nhọn ở bên trái (phía dây Sol). Chơi gần ngựa đàn thì âm to và sáng hơn, cần nhiều lực hơn; chơi gần mặt phím thì âm nhỏ và dịu hơn, cần ít lực hơn."
    >
      {/* thân đàn nhìn từ trên */}
      <g transform="translate(200 0) scale(0.84 1) translate(-200 0)">
        <path d={BODY} fill="var(--c-mat-varnish)" stroke="var(--c-mat-edge)" strokeWidth={2.5} strokeLinejoin="round" />
        <path
          d={BODY}
          transform="translate(200 186) scale(0.94) translate(-200 -186)"
          fill="none"
          stroke="var(--c-mat-edge)"
          strokeOpacity={0.5}
          strokeWidth={1.2}
        />
      </g>

      {/* đường ngựa đàn kéo dài (tham chiếu) */}
      <line x1={20} y1={249} x2={376} y2={249} stroke="var(--c-ink-soft)" strokeOpacity={0.55} strokeWidth={1.2} strokeDasharray="5 5" />

      {/* vùng điểm tiếp xúc */}
      <rect
        x={120}
        y={156}
        width={160}
        height={36}
        rx={10}
        fill="var(--c-good)"
        fillOpacity={0.16}
        stroke="var(--c-good)"
        strokeWidth={1.6}
        strokeDasharray="6 4"
      />

      {/* mặt phím */}
      <path
        d="M 172 24 L 228 24 L 234 100 Q 200 108 166 100 Z"
        fill="var(--c-mat-ebony)"
        fillOpacity={1}
        stroke="var(--c-mat-edge)"
        strokeWidth={2}
        strokeLinejoin="round"
      />

      {/* dây cuối đàn */}
      <path
        d="M 188 262 L 212 262 L 218 312 Q 200 320 182 312 Z"
        fill="var(--c-mat-ebony)"
        fillOpacity={1}
        stroke="var(--c-mat-edge)"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />

      {/* bốn dây */}
      {STRING_X.map((x, i) => (
        <g key={LETTERS[i]}>
          <line x1={x} y1={24} x2={x} y2={246} stroke="var(--c-rosin)" strokeWidth={1.3} />
          <line x1={x} y1={252} x2={200 + (i - 1.5) * 6} y2={268} stroke="var(--c-rosin)" strokeWidth={1.1} />
          <text x={x} y={17} textAnchor="middle" fontSize={15.2} fontWeight={700} fill="var(--c-ink)">
            {LETTERS[i]}
          </text>
        </g>
      ))}

      {/* ngựa đàn */}
      <path
        d="M 168 256 L 173 244 Q 200 237 227 244 L 232 256 Z"
        fill="var(--c-mat-hair)"
        stroke="var(--c-mat-edge)"
        strokeWidth={2}
        strokeLinejoin="round"
      />

      {/* lỗ f: mốc tham chiếu hai bên ngựa đàn */}
      {[false, true].map((mirror) => {
        const m = (x: number) => (mirror ? 400 - x : x)
        return (
          <g key={mirror ? 'r' : 'l'}>
            <path d={`M ${m(150)} 222 C ${m(144)} 232 ${m(152)} 242 ${m(147)} 254`} fill="none" stroke="var(--c-mat-edge)" strokeWidth={5} strokeLinecap="round" />
            <path d={`M ${m(150)} 222 C ${m(144)} 232 ${m(152)} 242 ${m(147)} 254`} fill="none" stroke="var(--c-mat-ebony)" strokeWidth={2.4} strokeLinecap="round" />
          </g>
        )
      })}

      {/* cây vĩ (góc nhìn người chơi: gốc vĩ và tay phải ở phía dây Mi bên phải, đầu vĩ chỉ sang phía dây Sol) */}
      <rect x={44} y={167} width={296} height={14} rx={7} fill="var(--c-mat-hair)" stroke="var(--c-mat-edge)" strokeWidth={1.8} />
      <line x1={32} y1={174} x2={368} y2={174} stroke="var(--c-mat-edge)" strokeWidth={8} strokeLinecap="round" />
      <line x1={32} y1={174} x2={368} y2={174} stroke="var(--c-mat-stick)" strokeWidth={4.5} strokeLinecap="round" />
      <path
        d="M 52 164 L 12 172 Q 8 174 12 177 L 52 184 Z"
        fill="var(--c-mat-ebony)"
        stroke="var(--c-mat-edge)"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <rect x={338} y={162} width={54} height={24} rx={7} fill="var(--c-mat-ebony)" stroke="var(--c-mat-edge)" strokeWidth={1.5} />
      {STRING_X.map((x, i) => (
        <circle key={LETTERS[i]} cx={x} cy={174} r={3.6} fill="var(--c-good)" stroke="var(--c-surface)" strokeWidth={1.2} />
      ))}
      <Note x={365} y={202} anchor="middle">
        gốc vĩ
      </Note>
      <Note x={30} y={202} anchor="middle">
        đầu vĩ
      </Note>

      {/* hai mũi tên bằng nhau: vĩ song song với ngựa đàn */}
      <DoubleArrow x={96} y1={186} y2={247} />
      <DoubleArrow x={330} y1={186} y2={247} />

      <Leader from={[104, 214]} to={[148, 236]} />
      <Label x={100} y={214} anchor="end" text="Lỗ f" />

      {/* nhãn bên phải */}
      <Leader from={[298, 86]} to={[235, 97]} />
      <Label x={302} y={72} text="Cuối" />
      <Label x={302} y={90} text="mặt phím" />
      <Leader from={[300, 136]} to={[276, 160]} />
      <Label x={304} y={130} text="Điểm tiếp" />
      <Label x={304} y={148} text="xúc" />
      <Leader from={[300, 249]} to={[232, 249]} />
      <Label x={304} y={249} text="Ngựa đàn" />

      {/* chú giải */}
      <rect x={20} y={347} width={12} height={10} rx={3} fill="var(--c-good)" fillOpacity={0.3} stroke="var(--c-good)" strokeWidth={1.4} />
      <Note x={40} y={352} size={15.2} fill="var(--c-ink)">
        Vùng xanh: điểm tiếp xúc
      </Note>
      <circle cx={26} cy={378} r={3.5} fill="var(--c-ink-soft)" />
      <Note x={40} y={378} size={15.2} fill="var(--c-ink)">
        Gần ngựa đàn: âm to, sáng, nhiều lực
      </Note>
      <circle cx={26} cy={404} r={3.5} fill="var(--c-ink-soft)" />
      <Note x={40} y={404} size={15.2} fill="var(--c-ink)">
        Gần mặt phím: âm nhỏ, dịu, ít lực
      </Note>
      <circle cx={26} cy={430} r={3.5} fill="var(--c-ink-soft)" />
      <Note x={40} y={430} size={15.2} fill="var(--c-ink)">
        Hai mũi tên bằng nhau: vĩ song song
      </Note>
    </DiagramFrame>
  )
}
