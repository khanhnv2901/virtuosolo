import { CrossIcon, DiagramFrame, DoubleStroke, Note, NumberBadge } from './common'

const W = 400
const H = 806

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

/** Lông vĩ: dải mảnh, tô sáng để nhìn rõ ở cả hai chế độ màu. */
function Hair({ x1, x2, y }: { x1: number; x2: number; y: number }) {
  return <rect x={x1} y={y} width={x2 - x1} height={6} rx={3} fill="var(--c-rosin-soft)" stroke="var(--c-rosin)" strokeWidth={1.2} />
}

/** Một ngón tay: nét kép, dạng "viên thuốc". */
function Finger({ d, w = 16, opacity = 1 }: { d: string; w?: number; opacity?: number }) {
  return (
    <g opacity={opacity}>
      <DoubleStroke d={d} width={w} />
    </g>
  )
}

/** Biểu tượng nhỏ cho từng lỗi; cx là tâm ngang của thẻ, base là đường thân vĩ. */
function MistakeIcon({ index, cx, base }: { index: number; cx: number; base: number }) {
  const stick = (
    <line x1={cx - 46} y1={base} x2={cx + 46} y2={base} stroke="var(--c-ink-soft)" strokeWidth={6} strokeLinecap="round" />
  )
  const bad = { stroke: 'var(--c-bad)', strokeLinecap: 'round' as const, fill: 'none' }
  if (index === 0) {
    // ngón cái duỗi thẳng, cứng như một thanh thẳng đâm vào thân vĩ
    return (
      <g>
        {stick}
        <line x1={cx - 30} y1={base + 28} x2={cx + 4} y2={base + 6} strokeWidth={14} {...bad} />
        <line x1={cx - 30} y1={base + 28} x2={cx + 4} y2={base + 6} strokeWidth={5} stroke="var(--c-surface)" strokeOpacity={0.55} strokeLinecap="round" />
      </g>
    )
  }
  if (index === 1) {
    // ngón út duỗi thẳng đứng trên thân vĩ, bàn tay phía trên
    return (
      <g>
        {stick}
        <rect x={cx - 32} y={base - 52} width={56} height={22} rx={11} fill="var(--c-bad-soft)" stroke="var(--c-bad)" strokeWidth={1.6} />
        <line x1={cx - 16} y1={base - 36} x2={cx - 16} y2={base - 4} strokeWidth={13} {...bad} />
        <line x1={cx - 16} y1={base - 36} x2={cx - 16} y2={base - 4} strokeWidth={4.5} stroke="var(--c-surface)" strokeOpacity={0.55} strokeLinecap="round" />
      </g>
    )
  }
  // nắm đấm quanh thân vĩ
  return (
    <g>
      {stick}
      <rect x={cx - 26} y={base - 22} width={52} height={32} rx={12} fill="var(--c-bad-soft)" stroke="var(--c-bad)" strokeWidth={2} />
      {[-15, -5, 5, 15].map((dx) => (
        <line key={dx} x1={cx + dx} y1={base - 10} x2={cx + dx} y2={base + 8} stroke="var(--c-bad)" strokeWidth={1.4} />
      ))}
      <path d={`M ${cx - 26} ${base - 8} C ${cx - 40} ${base - 8} ${cx - 40} ${base + 14} ${cx - 22} ${base + 12}`} fill="none" stroke="var(--c-bad)" strokeWidth={2} strokeLinecap="round" />
      <path d={`M ${cx - 8} ${base - 22} L ${cx - 8} ${base - 40} M ${cx + 8} ${base - 22} L ${cx + 8} ${base - 40}`} stroke="var(--c-bad)" strokeWidth={1.6} strokeLinecap="round" />
    </g>
  )
}

export function BowHoldDiagram() {
  return (
    <DiagramFrame
      width={W}
      height={H}
      maxWidth={440}
      title="Cách cầm vĩ bằng tay phải: hai góc nhìn"
      desc="Hình a, nhìn từ ngoài: mu bàn tay phải đặt gần gốc vĩ, vĩ nằm ngang, gốc vĩ bên trái, đầu vĩ chỉa sang phải. Ngón trỏ, ngón giữa và ngón áp út vắt qua thân vĩ, ngón út cong, đứng trên đỉnh thân vĩ. Hình b, nhìn từ trong: ngón cái cong, đầu ngón cái chạm chỗ nối giữa gốc vĩ và thân vĩ, ở phía dưới, đối diện ngón giữa vắt từ phía trên. Chú giải đánh số từ 1 đến 4: ngón cái cong chạm chỗ gốc–thân vĩ; ngón giữa và ngón áp út ôm thân vĩ đối diện ngón cái; ngón trỏ đặt ở đốt giữa, hơi nghiêng; ngón út cong đứng trên thân vĩ. Phía dưới là ba lỗi thường gặp, mỗi lỗi có một hình nhỏ: ngón cái thẳng và cứng, ngón út duỗi thẳng, và nắm chặt như cầm búa."
    >
      {/* ===== (a) Nhìn từ ngoài ===== */}
      <Note x={14} y={16} size={14} weight={700} fill="var(--c-ink)">
        a) Nhìn từ ngoài: mu bàn tay phải
      </Note>

      {/* cổ tay / cẳng tay đi lên góc phải */}
      <DoubleStroke d="M 214 92 L 322 56" width={34} />

      {/* ngón cái (phía bên kia thân vĩ): cong, đầu ngón chạm chỗ nối gốc – thân vĩ */}
      <Finger d="M 186 232 C 152 242 118 222 110 184" w={12} opacity={0.85} />

      {/* gốc vĩ, thân vĩ, lông vĩ */}
      <Hair x1={104} x2={368} y={196} />
      <path d="M 368 194 L 392 200 L 368 206 Z" fill="var(--c-ebony)" stroke="var(--c-ink-soft)" strokeWidth={1.4} strokeLinejoin="round" />
      <path
        d="M 40 176 L 104 176 Q 108 194 104 214 L 48 214 Q 36 214 38 200 Z"
        fill="var(--c-ebony)"
        stroke="var(--c-ink-soft)"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <circle cx={62} cy={196} r={4.5} fill="var(--c-rosin-soft)" stroke="var(--c-rosin)" strokeWidth={1.2} />
      <line x1={32} y1={176} x2={392} y2={176} stroke="var(--c-ink-soft)" strokeWidth={8} strokeLinecap="round" />

      {/* mu bàn tay */}
      <rect x={112} y={70} width={132} height={56} rx={27} fill="var(--c-accent-soft)" stroke="var(--c-accent)" strokeWidth={2.5} transform="rotate(-8 178 98)" />

      {/* ngón trỏ, giữa, áp út: vắt qua thân vĩ */}
      <Finger d="M 220 118 C 224 138 226 156 228 174 C 228 184 222 190 214 188" w={14} />
      <Finger d="M 188 122 C 190 140 192 156 194 174 C 194 184 188 190 180 188" w={14} />
      <Finger d="M 158 122 C 158 140 160 156 162 174 C 162 184 156 190 148 188" w={14} />
      {/* ngón út: cong, đứng trên thân vĩ */}
      <Finger d="M 130 118 C 108 130 106 154 122 168" w={14} />

      <NumberBadge cx={150} cy={238} n={1} r={9} />
      <NumberBadge cx={160} cy={152} n={2} r={9} />
      <NumberBadge cx={190} cy={152} n={2} r={9} />
      <NumberBadge cx={222} cy={150} n={3} r={9} />
      <NumberBadge cx={111} cy={146} n={4} r={9} />

      <Note x={70} y={234} anchor="middle">
        gốc vĩ
      </Note>
      <Note x={320} y={164} anchor="middle">
        thân vĩ
      </Note>
      <Note x={320} y={216} anchor="middle">
        lông vĩ
      </Note>
      <Note x={386} y={236} anchor="end">
        đầu vĩ
      </Note>

      {/* ===== (b) Nhìn từ trong ===== */}
      <Note x={14} y={268} size={14} weight={700} fill="var(--c-ink)">
        b) Nhìn từ trong (phóng to quanh gốc vĩ)
      </Note>
      {/* bàn tay phía sau, mờ */}
      <rect x={110} y={290} width={170} height={44} rx={22} fill="var(--c-accent-soft)" fillOpacity={0.55} stroke="var(--c-accent)" strokeOpacity={0.5} strokeWidth={1.6} transform="rotate(6 235 312)" />

      <path
        d="M 34 362 L 132 362 Q 140 386 132 410 L 52 410 Q 30 410 32 388 Z"
        fill="var(--c-ebony)"
        stroke="var(--c-ink-soft)"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <circle cx={66} cy={386} r={5} fill="var(--c-rosin-soft)" stroke="var(--c-rosin)" strokeWidth={1.2} />
      <line x1={28} y1={362} x2={392} y2={362} stroke="var(--c-ink-soft)" strokeWidth={12} strokeLinecap="round" />

      {/* ngón trỏ và ngón út (phía trên thân vĩ) */}
      <Finger d="M 214 304 C 216 326 214 342 210 350" w={14} opacity={0.9} />
      <Finger d="M 78 316 C 74 332 78 344 88 352" w={14} />

      {/* ngón áp út + ngón giữa: vắt từ trên xuống, đầu ngón ôm thân vĩ */}
      <Finger d="M 128 304 C 128 324 128 340 126 350" w={14} opacity={0.9} />
      <Finger d="M 158 302 C 158 324 156 338 152 350" w={15} />

      {/* ngón cái: cong, đầu ngón chạm chỗ nối gốc – thân vĩ, ở phía dưới */}
      <Finger d="M 262 432 C 206 436 160 408 142 368" w={14} />

      {/* lông vĩ vẽ SAU ngón cái: lông che ngón cái, đầu ngón cái dừng phía trên lông */}
      <Hair x1={128} x2={372} y={398} />

      {/* chỗ nối gốc - thân vĩ */}
      <circle cx={141} cy={372} r={15} fill="none" stroke="var(--c-accent)" strokeWidth={1.8} strokeDasharray="4 3" />

      <NumberBadge cx={226} cy={430} n={1} r={9} />
      <NumberBadge cx={158} cy={322} n={2} r={9} />
      <NumberBadge cx={128} cy={322} n={2} r={9} />
      <NumberBadge cx={214} cy={322} n={3} r={9} />
      <NumberBadge cx={78} cy={328} n={4} r={9} />
      <Note x={92} y={428} anchor="middle">
        gốc vĩ
      </Note>
      <Note x={344} y={384} anchor="middle">
        lông vĩ
      </Note>
      <Note x={14} y={466}>
        Vòng nét đứt: đầu ngón cái cong chạm chỗ nối
      </Note>
      <Note x={14} y={484}>
        gốc vĩ – thân vĩ, đối diện ngón giữa.
      </Note>

      {/* chú giải */}
      {LEGEND.map((row, i) => {
        const y = 524 + i * 26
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
      <text x={14} y={652} fontSize={14} fontWeight={700} fill="var(--c-bad)">
        Lỗi thường gặp
      </text>
      {MISTAKES.map((m, i) => {
        const cx = m.x + CARD_W / 2
        return (
          <g key={m.x}>
            <rect
              x={m.x}
              y={662}
              width={CARD_W}
              height={132}
              rx={12}
              fill="var(--c-bad-soft)"
              fillOpacity={0.5}
              stroke="var(--c-bad)"
              strokeOpacity={0.7}
              strokeWidth={1}
            />
            <MistakeIcon index={i} cx={cx} base={716} />
            <CrossIcon cx={m.x + CARD_W - 16} cy={678} r={9} />
            <text x={cx} y={770} textAnchor="middle" fontSize={13} fontWeight={600} fill="var(--c-ink)">
              {m.lines[0]}
            </text>
            <text x={cx} y={786} textAnchor="middle" fontSize={13} fontWeight={600} fill="var(--c-ink)">
              {m.lines[1]}
            </text>
          </g>
        )
      })}
    </DiagramFrame>
  )
}
