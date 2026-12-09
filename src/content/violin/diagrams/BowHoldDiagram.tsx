import { CrossIcon, DiagramFrame, DoubleStroke, Label, Leader, Note } from './common'

const W = 400
const H = 1128

const LEGEND: ReadonlyArray<{ name: string; text: string }> = [
  { name: 'Ngón cái', text: 'cong, đầu ngón chạm chỗ nối gốc–thân vĩ' },
  { name: 'Ngón giữa, ngón áp út', text: 'ôm thân vĩ, đối diện ngón cái' },
  { name: 'Ngón trỏ', text: 'đặt ở đốt giữa, hơi nghiêng' },
  { name: 'Ngón út', text: 'cong, đứng trên thân vĩ' },
]

const MISTAKES: ReadonlyArray<{ title: string; lines: [string, string] }> = [
  { title: 'Ngón cái thẳng, cứng đơ', lines: ['Duỗi thẳng đâm vào thân', 'vĩ, khoá cứng bàn tay.'] },
  { title: 'Ngón út duỗi thẳng', lines: ['Dựng thẳng đứng, không', 'cong trên thân vĩ.'] },
  { title: 'Nắm chặt như cầm búa', lines: ['Cả bàn tay bóp thân vĩ:', 'tay căng, tiếng đàn gắt.'] },
]

/** Lông vĩ: dải sáng có viền, nhìn rõ ở cả hai giao diện. */
function Hair({ x1, x2, y }: { x1: number; x2: number; y: number }) {
  return <rect x={x1} y={y} width={x2 - x1} height={6} rx={3} fill="var(--c-mat-hair)" stroke="var(--c-mat-edge)" strokeWidth={1.4} />
}

/** Thân vĩ: gỗ nâu có viền. */
function StickLine({ x1, x2, y, w }: { x1: number; x2: number; y: number; w: number }) {
  return (
    <g strokeLinecap="round">
      <line x1={x1} y1={y} x2={x2} y2={y} stroke="var(--c-mat-edge)" strokeWidth={w + 3} />
      <line x1={x1} y1={y} x2={x2} y2={y} stroke="var(--c-mat-stick)" strokeWidth={w} />
    </g>
  )
}

/** Gốc vĩ (khối gỗ đen); `mirror` lật trái–phải quanh trục x = 200. */
function Frog({ top, mirror = false }: { top: number; mirror?: boolean }) {
  const d = `M 34 ${top} L 132 ${top} Q 140 ${top + 24} 132 ${top + 48} L 52 ${top + 48} Q 30 ${top + 48} 32 ${top + 26} Z`
  return (
    <g transform={mirror ? 'translate(400 0) scale(-1 1)' : undefined}>
      <path d={d} fill="var(--c-mat-ebony)" stroke="var(--c-mat-edge)" strokeWidth={2.2} strokeLinejoin="round" />
      <circle cx={66} cy={top + 24} r={5} fill="var(--c-mat-hair)" stroke="var(--c-mat-edge)" strokeWidth={1.2} />
    </g>
  )
}

/** Một ngón tay: nét kép, dạng "viên thuốc". */
function Finger({ d, w = 16, opacity = 1 }: { d: string; w?: number; opacity?: number }) {
  return (
    <g opacity={opacity}>
      <DoubleStroke d={d} width={w} />
    </g>
  )
}

/** Hình minh hoạ lỗi (ô 150 × 100, thân vĩ nằm ngang ở y = 62). */
function MistakeIcon({ index }: { index: number }) {
  const bad = { stroke: 'var(--c-bad)', strokeLinecap: 'round' as const, fill: 'none' }
  const base = 62
  return (
    <g>
      <StickLine x1={10} x2={140} y={base} w={7} />
      <text x={140} y={base + 24} textAnchor="end" fontSize={15.2} fill="var(--c-ink-soft)">
        thân vĩ
      </text>
      {index === 0 && (
        <g>
          <line x1={34} y1={base + 34} x2={90} y2={base + 5} strokeWidth={15} {...bad} />
          <line x1={34} y1={base + 34} x2={90} y2={base + 5} strokeWidth={5} stroke="var(--c-surface)" strokeOpacity={0.6} strokeLinecap="round" />
          <text x={20} y={base - 14} fontSize={15.2} fontWeight={700} fill="var(--c-ink)">
            ngón cái
          </text>
        </g>
      )}
      {index === 1 && (
        <g>
          <rect x={30} y={base - 50} width={70} height={24} rx={12} fill="var(--c-bad-soft)" stroke="var(--c-bad)" strokeWidth={1.8} />
          <line x1={50} y1={base - 34} x2={50} y2={base - 6} strokeWidth={14} {...bad} />
          <line x1={50} y1={base - 34} x2={50} y2={base - 6} strokeWidth={5} stroke="var(--c-surface)" strokeOpacity={0.6} strokeLinecap="round" />
          <text x={72} y={base - 10} fontSize={15.2} fontWeight={700} fill="var(--c-ink)">
            ngón út
          </text>
        </g>
      )}
      {index === 2 && (
        <g>
          <rect x={44} y={base - 26} width={62} height={38} rx={14} fill="var(--c-bad-soft)" stroke="var(--c-bad)" strokeWidth={2.2} />
          {[-18, -6, 6, 18].map((dx) => (
            <line key={dx} x1={75 + dx} y1={base - 12} x2={75 + dx} y2={base + 8} stroke="var(--c-bad)" strokeWidth={1.6} />
          ))}
          <text x={75} y={base - 34} textAnchor="middle" fontSize={15.2} fontWeight={700} fill="var(--c-ink)">
            nắm đấm
          </text>
        </g>
      )}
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
      desc="Hình a, nhìn từ ngoài: mu bàn tay phải đặt gần gốc vĩ, vĩ nằm ngang, gốc vĩ bên trái, đầu vĩ chỉa sang phải. Ngón trỏ, ngón giữa và ngón áp út vắt qua thân vĩ, ngón út cong, đứng trên đỉnh thân vĩ; ngón cái ở phía bên kia thân vĩ, cong, đầu ngón chạm chỗ nối gốc vĩ và thân vĩ, nằm trên lông vĩ. Hình b, nhìn từ trong và lật trái phải so với hình a: gốc vĩ ở bên phải, ngón cái cong từ lòng bàn tay xuống, đầu ngón chạm chỗ nối giữa gốc vĩ và thân vĩ, ở phía trên lông vĩ, đối diện các ngón vắt từ phía trên. Phần chú giải ghi tên từng ngón. Phía dưới là ba lỗi thường gặp, mỗi lỗi có một hình lớn kèm lời giải thích: ngón cái thẳng và cứng, ngón út duỗi thẳng, và nắm chặt như cầm búa."
    >
      {/* ===== (a) Nhìn từ ngoài ===== */}
      <Note x={14} y={16} size={15.2} weight={700} fill="var(--c-ink)">
        a) Nhìn từ ngoài: mu bàn tay phải
      </Note>

      {/* cổ tay / cẳng tay rời bàn tay về phía gốc vĩ (khuỷu ở bên trái, xa đầu vĩ) */}
      <DoubleStroke d="M 128 88 L 24 56" width={34} />

      {/* ngón cái: ở phía bên kia thân vĩ nên mờ; cong, đầu ngón dừng ở chỗ nối gốc–thân vĩ, trên lông vĩ */}
      <Finger d="M 176 130 C 164 160 138 184 114 186" w={12} opacity={0.75} />

      {/* lông vĩ, đầu vĩ, gốc vĩ, thân vĩ */}
      <Hair x1={104} x2={368} y={196} />
      <path d="M 368 194 L 392 200 L 368 206 Z" fill="var(--c-mat-stick)" stroke="var(--c-mat-edge)" strokeWidth={1.6} strokeLinejoin="round" />
      <Frog top={176} />
      <StickLine x1={32} x2={392} y={176} w={7} />

      {/* mu bàn tay */}
      <rect x={112} y={70} width={132} height={56} rx={27} fill="var(--c-accent-soft)" stroke="var(--c-accent)" strokeWidth={2.5} transform="rotate(-8 178 98)" />

      {/* ngón trỏ, giữa, áp út: vắt qua thân vĩ */}
      <Finger d="M 220 118 C 224 138 226 156 228 174 C 228 184 222 190 214 188" w={14} />
      <Finger d="M 188 122 C 190 140 192 156 194 174 C 194 184 188 190 180 188" w={14} />
      <Finger d="M 158 122 C 158 140 160 156 162 174 C 162 184 156 190 148 188" w={14} />
      {/* ngón út: cong, đứng trên thân vĩ */}
      <Finger d="M 130 118 C 108 130 106 154 122 168" w={14} />

      {/* tên ngón (không dùng số, tránh nhầm với số ngón tay trái) */}
      <Leader from={[84, 46]} to={[112, 150]} />
      <Label x={70} y={36} text="út" />
      <Leader from={[140, 60]} to={[156, 140]} />
      <Label x={118} y={50} text="áp út" />
      <Leader from={[192, 40]} to={[190, 150]} />
      <Label x={176} y={30} text="giữa" />
      <Leader from={[262, 140]} to={[225, 150]} />
      <Label x={266} y={140} text="trỏ" />
      <Leader from={[150, 240]} to={[118, 189]} />
      <Label x={150} y={248} anchor="middle" text="cái (sau thân vĩ)" />

      <Note x={50} y={246} anchor="middle">
        gốc vĩ
      </Note>
      <Note x={330} y={158} anchor="middle">
        thân vĩ
      </Note>
      <Note x={320} y={218} anchor="middle">
        lông vĩ
      </Note>
      <Note x={380} y={238} anchor="end">
        đầu vĩ
      </Note>

      {/* ===== (b) Nhìn từ trong: lật trái–phải so với (a) ===== */}
      <Note x={14} y={284} size={15.2} weight={700} fill="var(--c-ink)">
        b) Nhìn từ trong (lật trái–phải so với a)
      </Note>
      <g transform="translate(0 66)">
        {/* bàn tay phía sau */}
        <rect x={150} y={290} width={170} height={44} rx={22} fill="var(--c-accent-soft)" stroke="var(--c-accent)" strokeWidth={2} transform="rotate(-6 235 312)" />

        {/* gốc vĩ bên phải, thân vĩ */}
        <Frog top={362} mirror />
        <path d="M 32 360 L 8 366 L 32 372 Z" fill="var(--c-mat-stick)" stroke="var(--c-mat-edge)" strokeWidth={1.6} strokeLinejoin="round" />
        <StickLine x1={8} x2={372} y={362} w={9} />

        {/* ngón út, áp út, giữa, trỏ: từ bàn tay xuống, ôm thân vĩ từ phía trên */}
        <Finger d="M 296 322 C 300 338 300 348 294 354" w={14} />
        <Finger d="M 268 324 C 270 338 270 348 266 354" w={14} />
        <Finger d="M 240 326 C 240 340 240 348 238 354" w={14} />
        <Finger d="M 212 322 C 210 338 210 348 212 354" w={14} />

        {/* lông vĩ nằm dưới ngón cái */}
        <Hair x1={28} x2={272} y={400} />

        {/* ngón cái: gập rõ ở khớp, đầu ngón chạm thân vĩ ngay chỗ nối với gốc vĩ (đối diện ngón giữa và áp út), trên lông vĩ */}
        <Finger d="M 224 332 L 242 388 L 268 372" w={14} />
        <circle cx={268} cy={372} r={15} fill="none" stroke="var(--c-accent)" strokeWidth={1.8} strokeDasharray="4 3" />

        {/* tên ngón, so le hai hàng cho khỏi chồng */}
        <Leader from={[320, 270]} to={[298, 326]} />
        <Label x={322} y={256} anchor="middle" text="út" />
        <Leader from={[274, 292]} to={[268, 328]} />
        <Label x={278} y={280} anchor="middle" text="áp út" />
        <Leader from={[222, 270]} to={[240, 330]} />
        <Label x={220} y={256} anchor="middle" text="giữa" />
        <Leader from={[176, 292]} to={[210, 326]} />
        <Label x={166} y={280} anchor="middle" text="trỏ" />
        <Leader from={[244, 442]} to={[246, 392]} />
        <Label x={232} y={454} text="cái" />

        <Note x={346} y={436} anchor="middle">
          gốc vĩ
        </Note>
        <Note x={70} y={346} anchor="middle">
          thân vĩ
        </Note>
        <Note x={150} y={428} anchor="middle">
          lông vĩ
        </Note>
        <Note x={14} y={382} anchor="start">
          đầu vĩ
        </Note>
        <Note x={14} y={494}>
          Vòng nét đứt: đầu ngón cái chạm chỗ nối
        </Note>
        <Note x={14} y={514}>
          gốc vĩ – thân vĩ, nằm trên lông vĩ.
        </Note>
      </g>

      {/* chú giải */}
      {LEGEND.map((row, i) => {
        const y = 604 + i * 44
        return (
          <g key={row.name}>
            <circle cx={22} cy={y} r={4} fill="var(--c-accent)" />
            <text x={36} y={y + 4.8} fontSize={15.2} fontWeight={700} fill="var(--c-ink)">
              {row.name}
            </text>
            <text x={36} y={y + 22} fontSize={15.2} fill="var(--c-ink)">
              {row.text}
            </text>
          </g>
        )
      })}

      {/* lỗi thường gặp: mỗi lỗi một hàng, hình lớn bên trái, lời giải thích bên phải */}
      <text x={14} y={796} fontSize={15.2} fontWeight={700} fill="var(--c-bad)">
        Lỗi thường gặp
      </text>
      {MISTAKES.map((m, i) => {
        const y = 812 + i * 104
        return (
          <g key={m.title}>
            <rect x={10} y={y} width={380} height={96} rx={12} fill="var(--c-bad-soft)" fillOpacity={0.5} stroke="var(--c-bad)" strokeOpacity={0.7} strokeWidth={1} />
            <g transform={`translate(12 ${y - 2}) scale(0.95)`}>
              <MistakeIcon index={i} />
            </g>
            <CrossIcon cx={176} cy={y + 20} r={9} />
            <text x={192} y={y + 25} fontSize={15.2} fontWeight={700} fill="var(--c-ink)">
              Sai
            </text>
            <text x={166} y={y + 48} fontSize={15.2} fontWeight={600} fill="var(--c-ink)">
              {m.title}
            </text>
            <text x={166} y={y + 68} fontSize={15.2} fill="var(--c-ink)">
              {m.lines[0]}
            </text>
            <text x={166} y={y + 86} fontSize={15.2} fill="var(--c-ink)">
              {m.lines[1]}
            </text>
          </g>
        )
      })}
    </DiagramFrame>
  )
}
