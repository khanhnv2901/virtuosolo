import { DiagramFrame, Leader, Note, TwoLineLabel } from './common'

const W = 420
const H = 560

/**
 * Thân đàn có hai khuỷu C (eo) với bốn góc nhọn: nửa trái viết tay, nửa phải lấy đối xứng.
 * Toạ độ cục bộ, tâm x = 190.
 */
const BODY =
  'M 190 205 C 160 205 137 214 137 246 C 137 262 143 272 146 282 C 160 288 160 332 143 338 ' +
  'C 125 345 121 380 123 410 C 126 450 155 475 190 475 ' +
  'C 225 475 254 450 257 410 C 259 380 255 345 237 338 C 220 332 220 288 234 282 ' +
  'C 237 272 243 262 243 246 C 243 214 220 205 190 205 Z'

function spiral(cx: number, cy: number): string {
  const pts: string[] = []
  for (let i = 0; i <= 44; i += 1) {
    const a = (i / 44) * Math.PI * 3.3 + 0.4
    const r = 2 + (i / 44) * 10.5
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`)
  }
  return `M ${pts.join(' L ')}`
}

const STRINGS = [
  { id: 'G', name: 'Sol' },
  { id: 'D', name: 'Rê' },
  { id: 'A', name: 'La' },
  { id: 'E', name: 'Mi' },
]

export function ViolinPartsDiagram() {
  const stringY = [380, 377.5, 377.5, 380]
  return (
    <DiagramFrame
      width={W}
      height={H}
      maxWidth={440}
      title="Các bộ phận của cây violin"
      desc="Cây violin nhìn từ phía trước, đầu cuộn xoắn hướng lên. Từ trên xuống: cuộn xoắn (scroll), hộp trục có bốn trục lên dây (pegs), cần đàn (neck) là phần gỗ nối hộp trục với thân đàn, mặt phím (fingerboard) là thanh gỗ đen phủ lên cần đàn và kéo dài xuống thân đàn. Thân đàn có hai khuỷ C thắt lại ở eo, hai lỗ f (f-holes) hai bên ngựa đàn (bridge), đuôi đàn có bốn chốt chỉnh tinh (fine tuners) trên dây cuối đàn, và đệm cằm (chinrest) bên trái. Bốn dây từ trái sang phải là Sol (G), Rê (D), La (A), Mi (E), từ trầm đến cao."
    >
      <g transform="translate(20 0)">
        {/* cần đàn: gỗ lộ ra hai bên mặt phím */}
        <rect x={174} y={108} width={32} height={112} fill="var(--c-mat-varnish)" stroke="var(--c-mat-edge)" strokeWidth={2} />
        {/* hộp trục + cuộn xoắn */}
        <rect x={175} y={46} width={30} height={66} rx={9} fill="var(--c-mat-varnish)" stroke="var(--c-mat-edge)" strokeWidth={2} />
        <rect x={186} y={58} width={8} height={46} rx={4} fill="var(--c-mat-edge)" fillOpacity={0.35} />
        <circle cx={190} cy={32} r={17} fill="var(--c-mat-varnish)" stroke="var(--c-mat-edge)" strokeWidth={2.5} />
        <circle cx={190} cy={32} r={13.5} fill="none" stroke="var(--c-mat-edge)" strokeOpacity={0.35} strokeWidth={1} />
        <path d={spiral(190, 32)} fill="none" stroke="var(--c-mat-edge)" strokeWidth={2} strokeLinecap="round" />

        {/* thân đàn: viền kép */}
        <path d={BODY} fill="var(--c-mat-varnish)" stroke="var(--c-mat-edge)" strokeWidth={2.5} strokeLinejoin="round" />
        <path
          d={BODY}
          transform="translate(190 340) scale(0.93) translate(-190 -340)"
          fill="none"
          stroke="var(--c-mat-edge)"
          strokeOpacity={0.5}
          strokeWidth={1.2}
          strokeLinejoin="round"
        />

        {/* đệm cằm (bên trái, nhô ra mép đàn) */}
        <g transform="rotate(-10 150 450)">
          <ellipse cx={150} cy={450} rx={26} ry={15} fill="var(--c-mat-ebony)" stroke="var(--c-mat-edge)" strokeWidth={2} />
          <ellipse cx={150} cy={450} rx={18} ry={8.5} fill="none" stroke="var(--c-mat-edge)" strokeOpacity={0.45} strokeWidth={1.2} />
        </g>

        {/* dây cuối đàn */}
        <path
          d="M 180 420 L 200 420 Q 208 440 211 458 Q 190 467 169 458 Q 172 440 180 420 Z"
          fill="var(--c-mat-ebony)"
          stroke="var(--c-mat-edge)"
          strokeWidth={1.8}
          strokeLinejoin="round"
        />

        {/* mặt phím: bắt đầu từ lược đàn, phủ lên cần và thân đàn */}
        <path
          d="M 182 118 L 198 118 L 206 336 L 174 336 Z"
          fill="var(--c-mat-ebony)"
          stroke="var(--c-mat-edge)"
          strokeWidth={2}
          strokeLinejoin="round"
        />
        <rect x={181} y={114} width={18} height={5} rx={1.5} fill="var(--c-mat-hair)" stroke="var(--c-mat-ebony)" strokeWidth={1} />

        {/* bốn dây */}
        {STRINGS.map((s, i) => {
          const xn = 190 + (i - 1.5) * 4.3
          const xb = 190 + (i - 1.5) * 11
          const xt = 190 + (i - 1.5) * 8.5
          return (
            <path
              key={s.id}
              d={`M ${xn} 118 L ${xb} ${stringY[i]} L ${xt} 444`}
              fill="none"
              stroke="var(--c-rosin)"
              strokeWidth={1.1}
            />
          )
        })}

        {/* ngựa đàn */}
        <path
          d="M 167 392 Q 168 383 174 380 Q 190 371 206 380 Q 212 383 213 392 Z"
          fill="var(--c-mat-hair)"
          stroke="var(--c-mat-edge)"
          strokeWidth={2}
          strokeLinejoin="round"
        />
        <path d="M 178 390 Q 190 382 202 390" fill="none" stroke="var(--c-mat-edge)" strokeOpacity={0.45} strokeWidth={1.2} />

        {/* lỗ f */}
        {[false, true].map((mirror) => {
          const m = (x: number) => (mirror ? 380 - x : x)
          return (
            <g key={mirror ? 'r' : 'l'}>
              <path
                d={`M ${m(163)} 350 C ${m(157)} 361 ${m(164)} 372 ${m(160)} 385 C ${m(157)} 397 ${m(150)} 403 ${m(153)} 414`}
                fill="none"
                stroke="var(--c-mat-ebony)"
                strokeWidth={3}
                strokeLinecap="round"
              />
              <circle cx={m(164)} cy={348} r={3} fill="var(--c-mat-ebony)" />
              <circle cx={m(153)} cy={416} r={3} fill="var(--c-mat-ebony)" />
            </g>
          )
        })}

        {/* chốt chỉnh tinh */}
        {STRINGS.map((s, i) => (
          <circle
            key={s.id}
            cx={190 + (i - 1.5) * 8.5}
            cy={446}
            r={3.4}
            fill="var(--c-rosin)"
            stroke="var(--c-surface)"
            strokeWidth={0.8}
          />
        ))}

        {/* trục lên dây: hai bên hộp trục */}
        {[
          { y: 68, side: -1 },
          { y: 92, side: -1 },
          { y: 80, side: 1 },
          { y: 104, side: 1 },
        ].map((p) => {
          const edge = 190 + p.side * 15
          const tip = 190 + p.side * 31
          const headFrom = Math.min(tip, tip + p.side * 17)
          return (
            <g key={`${p.side}-${p.y}`}>
              <line x1={edge} y1={p.y} x2={tip} y2={p.y} stroke="var(--c-mat-edge)" strokeWidth={4} strokeLinecap="round" />
              <rect
                x={headFrom}
                y={p.y - 6}
                width={17}
                height={12}
                rx={5.5}
                fill="var(--c-mat-varnish)"
                stroke="var(--c-mat-edge)"
                strokeWidth={2}
              />
            </g>
          )
        })}
      </g>

      {/* nhãn bên phải (toạ độ đã cộng 20 của khung bên trên) */}
      <Leader from={[260, 32]} to={[229, 32]} />
      <TwoLineLabel x={266} y={25} text="Cuộn xoắn" term="scroll" />
      <Leader from={[260, 150]} to={[223, 150]} />
      <TwoLineLabel x={266} y={143} text="Cần đàn" term="neck" />
      <Leader from={[260, 252]} via={[238, 252]} to={[221, 252]} />
      <TwoLineLabel x={266} y={245} text="Mặt phím" term="fingerboard" />
      <Leader from={[320, 340]} via={[240, 340]} to={[232, 386]} />
      <TwoLineLabel x={326} y={333} text="Ngựa đàn" term="bridge" />
      <Leader from={[280, 447]} to={[229, 447]} />
      <TwoLineLabel x={286} y={440} text="Chốt chỉnh tinh" term="fine tuners" />

      {/* nhãn bên trái */}
      <Leader from={[150, 68]} to={[165, 68]} />
      <TwoLineLabel x={144} y={67} anchor="end" text="Trục lên dây" term="pegs" />
      <Leader from={[130, 372]} to={[181, 372]} />
      <TwoLineLabel x={124} y={358} anchor="end" text="Lỗ f" term="f-holes" />
      <Leader from={[128, 456]} to={[148, 452]} />
      <TwoLineLabel x={122} y={448} anchor="end" text="Đệm cằm" term="chinrest" />

      {/* bốn dây */}
      <Note x={210} y={494} anchor="middle">
        Bốn dây, từ thấp đến cao (nhìn từ phía trước đàn)
      </Note>
      {STRINGS.map((s, i) => {
        const x = 30 + i * 92
        return (
          <g key={s.id}>
            <rect x={x} y={508} width={84} height={30} rx={15} fill="var(--c-surface-2)" stroke="var(--c-accent)" strokeWidth={1.5} />
            <text x={x + 42} y={527} textAnchor="middle" fontSize={15.2} fontWeight={700} fill="var(--c-ink)">
              {s.id}
              <tspan dx={5} fontWeight={400} fill="var(--c-ink-soft)">
                {' '}· {s.name}
              </tspan>
            </text>
          </g>
        )
      })}
    </DiagramFrame>
  )
}
