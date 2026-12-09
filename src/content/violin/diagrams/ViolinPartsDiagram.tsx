import { DiagramFrame, Label, Leader, Note } from './common'

const W = 400
const H = 556

/** Thân đàn (nửa phải lấy đối xứng). Toạ độ cục bộ, tâm x = 190. */
const BODY =
  'M 190 210 C 165 210 142 218 140 245 C 138 268 155 282 158 300 C 150 312 122 322 120 375 ' +
  'C 118 430 150 470 190 470 C 230 470 262 430 260 375 C 258 322 230 312 222 300 ' +
  'C 225 282 242 268 240 245 C 238 218 215 210 190 210 Z'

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
      maxWidth={420}
      title="Các bộ phận của cây violin"
      desc="Cây violin nhìn từ phía trước, đầu cuộn xoắn hướng lên. Từ trên xuống: cuộn xoắn, hộp trục có bốn trục lên dây, cần đàn phủ mặt phím, thân đàn có hai lỗ f hai bên ngựa đàn, đuôi đàn có chốt chỉnh tinh trên dây cuối đàn và đệm cằm bên trái. Bốn dây từ trái sang phải là Sol (G), Rê (D), La (A), Mi (E), từ trầm đến cao."
    >
      <g transform="translate(10 0)">
        {/* cần đàn (nằm dưới mặt phím) */}
        <rect x={177} y={100} width={26} height={125} fill="var(--c-accent-soft)" stroke="var(--c-accent)" strokeWidth={2} />
        {/* hộp trục + cuộn xoắn */}
        <rect x={175} y={46} width={30} height={66} rx={9} fill="var(--c-accent-soft)" stroke="var(--c-accent)" strokeWidth={2} />
        <rect x={186} y={58} width={8} height={46} rx={4} fill="var(--c-ink)" fillOpacity={0.3} />
        <circle cx={190} cy={32} r={17} fill="var(--c-accent-soft)" stroke="var(--c-accent)" strokeWidth={2.5} />
        <circle cx={190} cy={32} r={13.5} fill="none" stroke="var(--c-accent)" strokeOpacity={0.35} strokeWidth={1} />
        <path d={spiral(190, 32)} fill="none" stroke="var(--c-accent)" strokeWidth={2} strokeLinecap="round" />

        {/* thân đàn: viền kép */}
        <path d={BODY} fill="var(--c-accent-soft)" stroke="var(--c-accent)" strokeWidth={2.5} strokeLinejoin="round" />
        <path
          d={BODY}
          transform="translate(190 340) scale(0.92) translate(-190 -340)"
          fill="none"
          stroke="var(--c-accent)"
          strokeOpacity={0.5}
          strokeWidth={1.2}
          strokeLinejoin="round"
        />

        {/* đệm cằm (bên trái, nhô ra mép đàn) */}
        <g transform="rotate(-10 156 448)">
          <ellipse cx={156} cy={448} rx={26} ry={15} fill="var(--c-accent-soft)" stroke="var(--c-accent)" strokeWidth={2} />
          <ellipse cx={156} cy={448} rx={18} ry={8.5} fill="none" stroke="var(--c-accent)" strokeOpacity={0.45} strokeWidth={1.2} />
        </g>

        {/* dây cuối đàn */}
        <path
          d="M 180 420 L 200 420 Q 208 440 211 458 Q 190 467 169 458 Q 172 440 180 420 Z"
          fill="var(--c-ink)"
          fillOpacity={0.85}
          stroke="var(--c-ink)"
          strokeWidth={1.5}
          strokeLinejoin="round"
        />

        {/* mặt phím */}
        <path
          d="M 182 104 L 198 104 L 206 336 L 174 336 Z"
          fill="var(--c-ink)"
          fillOpacity={0.88}
          stroke="var(--c-ink)"
          strokeWidth={2}
          strokeLinejoin="round"
        />
        <rect x={181} y={101} width={18} height={4} rx={1.5} fill="var(--c-surface-2)" stroke="var(--c-ink)" strokeWidth={0.8} />

        {/* bốn dây */}
        {STRINGS.map((s, i) => {
          const xn = 190 + (i - 1.5) * 4.3
          const xb = 190 + (i - 1.5) * 11
          const xt = 190 + (i - 1.5) * 8.5
          return (
            <path
              key={s.id}
              d={`M ${xn} 108 L ${xb} ${stringY[i]} L ${xt} 444`}
              fill="none"
              stroke="var(--c-rosin)"
              strokeWidth={1.1}
            />
          )
        })}

        {/* ngựa đàn */}
        <path
          d="M 167 392 Q 168 383 174 380 Q 190 371 206 380 Q 212 383 213 392 Z"
          fill="var(--c-surface)"
          stroke="var(--c-accent)"
          strokeWidth={2}
          strokeLinejoin="round"
        />
        <path d="M 178 390 Q 190 382 202 390" fill="none" stroke="var(--c-accent)" strokeOpacity={0.45} strokeWidth={1.2} />

        {/* lỗ f */}
        {[false, true].map((mirror) => {
          const m = (x: number) => (mirror ? 380 - x : x)
          return (
            <g key={mirror ? 'r' : 'l'}>
              <path
                d={`M ${m(163)} 350 C ${m(157)} 361 ${m(164)} 372 ${m(160)} 385 C ${m(157)} 397 ${m(150)} 403 ${m(153)} 414`}
                fill="none"
                stroke="var(--c-ink)"
                strokeWidth={3}
                strokeLinecap="round"
              />
              <circle cx={m(164)} cy={348} r={3} fill="var(--c-ink)" />
              <circle cx={m(153)} cy={416} r={3} fill="var(--c-ink)" />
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
              <line x1={edge} y1={p.y} x2={tip} y2={p.y} stroke="var(--c-accent)" strokeWidth={4} strokeLinecap="round" />
              <rect
                x={headFrom}
                y={p.y - 6}
                width={17}
                height={12}
                rx={5.5}
                fill="var(--c-accent-soft)"
                stroke="var(--c-accent)"
                strokeWidth={2}
              />
            </g>
          )
        })}
      </g>

      {/* nhãn bên phải */}
      <Leader from={[234, 32]} to={[216, 32]} />
      <Label x={238} y={32} text="Cuộn xoắn" term="scroll" />
      <Leader from={[234, 150]} to={[211, 150]} />
      <Label x={238} y={150} text="Cần đàn" term="neck" />
      <Leader from={[234, 196]} to={[206, 198]} />
      <Label x={238} y={196} text="Mặt phím" />
      <Leader from={[282, 340]} via={[220, 340]} to={[220, 384]} />
      <Label x={286} y={340} text="Ngựa đàn" />
      <Leader from={[278, 447]} to={[214, 447]} />
      <Label x={282} y={447} text="Chốt chỉnh tinh" />

      {/* nhãn bên trái */}
      <Leader from={[146, 68]} to={[158, 68]} />
      <Label x={142} y={68} anchor="end" text="Trục lên dây" term="pegs" />
      <Leader from={[122, 372]} to={[171, 372]} />
      <Label x={118} y={372} anchor="end" text="Lỗ f" />
      <Leader from={[122, 449]} to={[138, 449]} />
      <Label x={118} y={449} anchor="end" text="Đệm cằm" />

      {/* bốn dây */}
      <Note x={200} y={492} anchor="middle">
        Bốn dây, từ thấp đến cao (nhìn từ phía trước đàn)
      </Note>
      {STRINGS.map((s, i) => {
        const x = 24 + i * 90
        return (
          <g key={s.id}>
            <rect x={x} y={506} width={82} height={30} rx={15} fill="var(--c-surface-2)" stroke="var(--c-accent)" strokeWidth={1.5} />
            <text x={x + 41} y={525} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--c-ink)">
              {s.id}
              <tspan dx={5} fontWeight={400} fill="var(--c-ink-soft)">
                {' '}· {s.name}
              </tspan>
            </text>
          </g>
        )
      })}
    </DiagramFrame>
  )
}
