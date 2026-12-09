import { DiagramFrame, DoubleStroke, Note, NumberBadge } from './common'

const W = 400
const H = 528

const LEGEND: ReadonlyArray<{ n: number; text: string }> = [
  { n: 1, text: 'Ngón cái cong, đầu ngón chạm chỗ gốc–thân vĩ' },
  { n: 2, text: 'Ngón giữa, áp út ôm thân vĩ, đối diện ngón cái' },
  { n: 3, text: 'Ngón trỏ: đặt ở đốt giữa, hơi nghiêng' },
  { n: 4, text: 'Ngón út cong, đứng trên thân vĩ' },
]

const MISTAKES: ReadonlyArray<{ x: number; lines: [string, string] }> = [
  { x: 12, lines: ['Ngón cái thẳng,', 'cứng đơ'] },
  { x: 141, lines: ['Ngón út duỗi', 'thẳng, cứng'] },
  { x: 270, lines: ['Nắm chặt', 'như cầm búa'] },
]

const CARD_W = 118

/** Biểu tượng nhỏ cho từng lỗi; cx là tâm ngang của thẻ. */
function MistakeIcon({ index, cx }: { index: number; cx: number }) {
  const stick = (
    <line x1={cx - 38} y1={508} x2={cx + 38} y2={508} stroke="var(--c-ink-soft)" strokeWidth={5} strokeLinecap="round" />
  )
  const bad = { stroke: 'var(--c-bad)', strokeLinecap: 'round' as const, fill: 'none' }
  if (index === 0) {
    return (
      <g>
        {stick}
        <line x1={cx - 22} y1={536} x2={cx - 2} y2={512} strokeWidth={13} {...bad} strokeOpacity={0.75} />
      </g>
    )
  }
  if (index === 1) {
    return (
      <g>
        {stick}
        <line x1={cx - 4} y1={504} x2={cx - 4} y2={482} strokeWidth={11} {...bad} strokeOpacity={0.75} />
        <line x1={cx - 4} y1={504} x2={cx - 4} y2={482} strokeWidth={4} stroke="var(--c-surface)" strokeOpacity={0.5} strokeLinecap="round" />
      </g>
    )
  }
  return (
    <g>
      {stick}
      <rect x={cx - 15} y={494} width={30} height={28} rx={9} fill="var(--c-bad)" fillOpacity={0.3} stroke="var(--c-bad)" strokeWidth={2} />
      <line x1={cx - 15} y1={504} x2={cx + 15} y2={504} stroke="var(--c-bad)" strokeWidth={1.4} />
      <line x1={cx - 15} y1={512} x2={cx + 15} y2={512} stroke="var(--c-bad)" strokeWidth={1.4} />
    </g>
  )
}

export function BowHoldDiagram() {
  return (
    <DiagramFrame
      width={W}
      height={H}
      maxWidth={440}
      title="Cách cầm vĩ: vị trí các ngón tay"
      desc="Hình tay phải nhìn từ bên cạnh, đặt trên gốc vĩ, vẽ cách điệu bằng các hình viên thuốc. Số 1: ngón cái cong, đầu ngón chạm chỗ nối giữa gốc vĩ và thân vĩ, nằm bên dưới thân vĩ. Số 2: ngón giữa và ngón áp út ôm quanh thân vĩ ở phía đối diện ngón cái. Số 3: ngón trỏ đặt ở đốt giữa lên thân vĩ, hơi nghiêng. Số 4: ngón út cong, đứng trên thân vĩ. Phía dưới là ba lỗi thường gặp: ngón cái thẳng và cứng, ngón út duỗi thẳng, và nắm chặt như cầm búa."
    >
      <g transform="translate(0 -62)">
      {/* cổ tay */}
      <DoubleStroke d="M 214 130 L 292 98" width={42} />

      {/* ngón áp út và ngón giữa: ôm sang mặt bên kia, nằm sau thân vĩ */}
      <DoubleStroke d="M 128 165 C 126 200 126 240 124 262" width={22} />
      <DoubleStroke d="M 156 165 C 154 200 152 238 150 262" width={22} />

      {/* thân vĩ, gốc vĩ, lông vĩ */}
      <rect x={128} y={286} width={262} height={8} rx={4} fill="var(--c-rosin-soft)" stroke="var(--c-rosin)" strokeWidth={1.4} />
      <rect x={40} y={246} width={350} height={9} rx={4.5} fill="var(--c-ink-soft)" stroke="var(--c-ink)" strokeWidth={1} />
      <path
        d="M 40 256 L 128 256 Q 132 276 128 294 L 48 294 Q 38 294 40 282 Z"
        fill="var(--c-ink)"
        fillOpacity={0.88}
        stroke="var(--c-ink)"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <circle cx={84} cy={276} r={4.5} fill="var(--c-rosin-soft)" stroke="var(--c-rosin)" strokeWidth={1.2} />

      {/* ngón cái: cong, đầu ngón chạm chỗ nối gốc – thân vĩ */}
      <DoubleStroke d="M 212 170 C 236 208 220 276 162 272 L 142 266" width={22} />

      {/* ngón trỏ: hơi nghiêng, đốt giữa tì lên thân vĩ */}
      <DoubleStroke d="M 208 164 C 206 192 198 218 188 236" width={22} />

      {/* ngón út: cong, đứng trên thân vĩ */}
      <DoubleStroke d="M 102 160 C 86 188 96 214 104 232" width={22} />

      {/* mu bàn tay */}
      <rect x={84} y={112} width={150} height={64} rx={30} fill="var(--c-accent-soft)" stroke="var(--c-accent)" strokeWidth={2.5} />
      <rect x={90} y={118} width={138} height={52} rx={26} fill="none" stroke="var(--c-accent)" strokeOpacity={0.35} strokeWidth={1.2} />

      {/* chấm số trên từng ngón */}
      <NumberBadge cx={200} cy={274} n={1} />
      <NumberBadge cx={127} cy={208} n={2} />
      <NumberBadge cx={155} cy={208} n={2} />
      <NumberBadge cx={199} cy={204} n={3} />
      <NumberBadge cx={96} cy={206} n={4} />

      <Note x={84} y={312} anchor="middle">
        gốc vĩ
      </Note>
      <Note x={330} y={236} anchor="middle">
        thân vĩ
      </Note>
      <Note x={300} y={312} anchor="middle">
        lông vĩ
      </Note>

      {/* chú giải */}
      {LEGEND.map((row, i) => {
        const y = 352 + i * 27
        return (
          <g key={row.n}>
            <NumberBadge cx={26} cy={y} n={row.n} />
            <text x={44} y={y + 4.8} fontSize={13.5} fill="var(--c-ink)">
              {row.text}
            </text>
          </g>
        )
      })}

      {/* lỗi thường gặp */}
      <text x={14} y={466} fontSize={14} fontWeight={700} fill="var(--c-bad)">
        Lỗi thường gặp
      </text>
      {MISTAKES.map((m, i) => {
        const cx = m.x + CARD_W / 2
        return (
          <g key={m.x}>
            <rect
              x={m.x}
              y={478}
              width={CARD_W}
              height={100}
              rx={12}
              fill="var(--c-bad-soft)"
              fillOpacity={0.5}
              stroke="var(--c-bad)"
              strokeOpacity={0.7}
              strokeWidth={1}
            />
            <MistakeIcon index={i} cx={cx} />
            <g stroke="var(--c-bad)" strokeWidth={2.2} strokeLinecap="round">
              <line x1={m.x + CARD_W - 20} y1={488} x2={m.x + CARD_W - 11} y2={497} />
              <line x1={m.x + CARD_W - 11} y1={488} x2={m.x + CARD_W - 20} y2={497} />
            </g>
            <text x={cx} y={556} textAnchor="middle" fontSize={13} fontWeight={600} fill="var(--c-ink)">
              {m.lines[0]}
            </text>
            <text x={cx} y={572} textAnchor="middle" fontSize={13} fontWeight={600} fill="var(--c-ink)">
              {m.lines[1]}
            </text>
          </g>
        )
      })}
      </g>
    </DiagramFrame>
  )
}
