import { t } from '../../../i18n'
import { CrossIcon, DiagramFrame, INNER_STROKE, Label, Leader, Note, OUTER_STROKE } from './common'

const W = 400
const H = 1128

/** Toạ độ giải phẫu chính của cách cầm vĩ (dùng chung cho hình vẽ và unit test). */
export const BOW_HOLD_GEOMETRY = {
  outside: {
    forearmEndX: 20,
    frogX: 82,
    tipX: 388,
    stickY: 176,
    hairY: 198,
    thumbTip: { x: 118, y: 185 },
    pinkyTip: { x: 120, y: 171 },
  },
  inside: {
    frogX: 318,
    tipX: 12,
    stickY: 362,
    hairY: 400,
    thumbTip: { x: 268, y: 372 },
    thumbJoint: { x: 240, y: 386 },
  },
} as const

/** Lông vĩ: dải sáng có viền mảnh, rõ ở cả hai giao diện. */
function Hair({ x1, x2, y }: { x1: number; x2: number; y: number }) {
  return (
    <g>
      <rect x={x1} y={y} width={x2 - x1} height={6} rx={3} fill="var(--c-mat-hair)" stroke="var(--c-mat-edge)" strokeWidth={OUTER_STROKE} />
      <line x1={x1 + 4} y1={y + 3} x2={x2 - 4} y2={y + 3} stroke="var(--c-mat-edge)" strokeOpacity={0.35} strokeWidth={INNER_STROKE} />
    </g>
  )
}

/** Thân vĩ: gỗ nâu phẳng có viền ngoài 1,75 px và nét gân mảnh 1 px. */
function StickBar({ x1, x2, y, h = 8 }: { x1: number; x2: number; y: number; h?: number }) {
  return (
    <g>
      <rect x={x1} y={y - h / 2} width={x2 - x1} height={h} rx={h / 2} fill="var(--c-mat-stick)" stroke="var(--c-mat-edge)" strokeWidth={OUTER_STROKE} />
      <line x1={x1 + 6} y1={y - 1} x2={x2 - 6} y2={y - 1} stroke="var(--c-mat-hair)" strokeOpacity={0.35} strokeWidth={INNER_STROKE} />
    </g>
  )
}

/** Gốc vĩ (khối gỗ đen + mắt khảm + vòng bạc); `mirror` lật trái–phải quanh trục x = 200. */
function Frog({ top, mirror = false }: { top: number; mirror?: boolean }) {
  const body = `M 38 ${top} L 130 ${top} Q 138 ${top + 22} 130 ${top + 46} L 54 ${top + 46} Q 34 ${top + 46} 36 ${top + 24} Z`
  return (
    <g transform={mirror ? 'translate(400 0) scale(-1 1)' : undefined}>
      {/* ốc vĩ (screw) ở đầu gốc */}
      <rect x={16} y={top - 4} width={20} height={8} rx={3} fill="var(--c-mat-ebony)" stroke="var(--c-mat-edge)" strokeWidth={OUTER_STROKE} />
      <path d={body} fill="var(--c-mat-ebony)" stroke="var(--c-mat-edge)" strokeWidth={OUTER_STROKE} strokeLinejoin="round" />
      {/* vòng kẹp lông (ferrule) */}
      <rect x={118} y={top + 32} width={14} height={14} rx={2} fill="var(--c-surface-2)" stroke="var(--c-mat-edge)" strokeWidth={INNER_STROKE} />
      {/* mắt khảm trên gốc vĩ */}
      <circle cx={72} cy={top + 23} r={5} fill="var(--c-mat-hair)" stroke="var(--c-mat-edge)" strokeWidth={INNER_STROKE} />
    </g>
  )
}

/** Hình minh hoạ lỗi (ô 150 × 100, thân vĩ nằm ngang ở y = 62) theo cùng phong cách line-art 1,75 px / 1 px. */
function MistakeIcon({ index }: { index: number }) {
  const d = t.diagrams.bowHold
  const base = 62
  return (
    <g>
      <StickBar x1={10} x2={140} y={base} h={7} />
      <text x={140} y={base + 24} textAnchor="end" fontSize={15.2} fill="var(--c-ink-soft)">
        {d.iconStick}
      </text>
      {index === 0 && (
        <g>
          {/* ngón cái duỗi thẳng đơ, khoá khớp đẩy dưới thân vĩ */}
          <path
            d={`M 26 ${base + 32} L 84 ${base + 2} C 90 ${base - 1} 96 ${base + 4} 92 ${base + 10} L 36 ${base + 40} Z`}
            fill="var(--c-bad-soft)"
            stroke="var(--c-bad)"
            strokeWidth={OUTER_STROKE}
            strokeLinejoin="round"
          />
          <line x1={48} y1={base + 22} x2={74} y2={base + 9} stroke="var(--c-bad)" strokeWidth={INNER_STROKE} strokeDasharray="3 3" />
          <text x={18} y={base - 14} fontSize={15.2} fontWeight={700} fill="var(--c-ink)">
            {d.iconThumb}
          </text>
        </g>
      )}
      {index === 1 && (
        <g>
          {/* bàn tay + ngón út duỗi thẳng đứng đơ trên thân vĩ */}
          <path
            d={`M 28 ${base - 48} L 96 ${base - 48} C 102 ${base - 48} 102 ${base - 26} 94 ${base - 26} L 58 ${base - 26} L 58 ${base - 5} C 58 ${base - 1} 44 ${base - 1} 44 ${base - 5} L 44 ${base - 26} L 28 ${base - 26} Z`}
            fill="var(--c-bad-soft)"
            stroke="var(--c-bad)"
            strokeWidth={OUTER_STROKE}
            strokeLinejoin="round"
          />
          <line x1={51} y1={base - 26} x2={51} y2={base - 8} stroke="var(--c-bad)" strokeWidth={INNER_STROKE} strokeDasharray="3 3" />
          <text x={72} y={base - 10} fontSize={15.2} fontWeight={700} fill="var(--c-ink)">
            {d.iconPinky}
          </text>
        </g>
      )}
      {index === 2 && (
        <g>
          {/* nắm tay bóp chặt như nắm búa */}
          <path
            d={`M 42 ${base - 24} C 42 ${base - 32} 108 ${base - 32} 108 ${base - 24} L 108 ${base + 8} C 108 ${base + 16} 42 ${base + 16} 42 ${base + 8} Z`}
            fill="var(--c-bad-soft)"
            stroke="var(--c-bad)"
            strokeWidth={OUTER_STROKE}
            strokeLinejoin="round"
          />
          {[-18, -6, 6, 18].map((dx) => (
            <line key={dx} x1={75 + dx} y1={base - 16} x2={75 + dx} y2={base + 10} stroke="var(--c-bad)" strokeWidth={INNER_STROKE} />
          ))}
          <text x={75} y={base - 34} textAnchor="middle" fontSize={15.2} fontWeight={700} fill="var(--c-ink)">
            {d.iconFist}
          </text>
        </g>
      )}
    </g>
  )
}

export function BowHoldDiagram() {
  const d = t.diagrams.bowHold
  return (
    <DiagramFrame width={W} height={H} maxWidth={440} title={d.title} desc={d.desc}>
      {/* ===== (a) Nhìn từ ngoài ===== */}
      <Note x={14} y={16} size={15.2} weight={700} fill="var(--c-ink)">
        {d.partA}
      </Note>

      {/* ngón cái nằm phía sau thân vĩ (mờ): cong, đầu ngón chạm chỗ nối gốc–thân vĩ, trên lông vĩ */}
      <g opacity={0.68}>
        <path
          d="M 164 128 C 160 156 144 180 120 190 C 112 192 108 184 114 178 C 134 170 144 150 148 128 Z"
          fill="var(--c-accent-soft)"
          stroke="var(--c-ink)"
          strokeWidth={OUTER_STROKE}
          strokeLinejoin="round"
        />
        <path d="M 134 166 Q 140 172 145 170" fill="none" stroke="var(--c-ink-soft)" strokeWidth={INNER_STROKE} strokeLinecap="round" />
      </g>

      {/* lông vĩ, đầu vĩ, gốc vĩ, thân vĩ */}
      <Hair x1={104} x2={368} y={196} />
      <path d="M 368 193 L 392 199 L 368 205 Z" fill="var(--c-mat-stick)" stroke="var(--c-mat-edge)" strokeWidth={OUTER_STROKE} strokeLinejoin="round" />
      <Frog top={176} />
      <StickBar x1={36} x2={392} y={176} h={8} />

      {/* cẳng tay đi về phía gốc vĩ (trái) → cổ tay → mu bàn tay liền mạch */}
      <path
        d="M 18 46 L 122 72 C 154 64 204 68 232 90 C 242 98 242 114 232 122 L 126 126 C 110 126 100 116 96 106 L 18 82 Z"
        fill="var(--c-accent-soft)"
        stroke="var(--c-ink)"
        strokeWidth={OUTER_STROKE}
        strokeLinejoin="round"
      />
      {/* nét cổ tay và khớp mu bàn tay (1 px) */}
      <path d="M 104 76 Q 98 94 102 108" fill="none" stroke="var(--c-ink-soft)" strokeWidth={INNER_STROKE} strokeLinecap="round" />
      <path d="M 128 112 Q 178 106 226 112" fill="none" stroke="var(--c-ink-soft)" strokeWidth={INNER_STROKE} strokeLinecap="round" />

      {/* ngón trỏ (tựa đốt giữa lên thân vĩ, hơi nghiêng về phía đầu vĩ) */}
      <path
        d="M 212 112 C 218 134 222 154 224 176 C 224 186 238 186 238 176 C 236 152 232 132 226 110 Z"
        fill="var(--c-accent-soft)"
        stroke="var(--c-ink)"
        strokeWidth={OUTER_STROKE}
        strokeLinejoin="round"
      />
      <line x1={220} y1={144} x2={232} y2={143} stroke="var(--c-ink-soft)" strokeWidth={INNER_STROKE} strokeLinecap="round" />
      <line x1={223} y1={164} x2={235} y2={163} stroke="var(--c-ink-soft)" strokeWidth={INNER_STROKE} strokeLinecap="round" />

      {/* ngón giữa (ôm qua thân vĩ đối diện ngón cái) */}
      <path
        d="M 180 116 C 184 140 186 160 186 184 C 186 194 200 194 200 184 C 200 160 198 138 194 114 Z"
        fill="var(--c-accent-soft)"
        stroke="var(--c-ink)"
        strokeWidth={OUTER_STROKE}
        strokeLinejoin="round"
      />
      <line x1={186} y1={148} x2={198} y2={148} stroke="var(--c-ink-soft)" strokeWidth={INNER_STROKE} strokeLinecap="round" />
      <line x1={187} y1={168} x2={199} y2={168} stroke="var(--c-ink-soft)" strokeWidth={INNER_STROKE} strokeLinecap="round" />

      {/* ngón áp út (ôm qua gốc vĩ) */}
      <path
        d="M 150 118 C 152 140 154 160 154 184 C 154 194 168 194 168 184 C 168 160 166 138 164 116 Z"
        fill="var(--c-accent-soft)"
        stroke="var(--c-ink)"
        strokeWidth={OUTER_STROKE}
        strokeLinejoin="round"
      />
      <line x1={155} y1={150} x2={166} y2={150} stroke="var(--c-ink-soft)" strokeWidth={INNER_STROKE} strokeLinecap="round" />
      <line x1={156} y1={170} x2={167} y2={170} stroke="var(--c-ink-soft)" strokeWidth={INNER_STROKE} strokeLinecap="round" />

      {/* ngón út: CONG, đứng bằng đầu ngón trên đỉnh thân vĩ */}
      <path
        d="M 122 118 C 104 128 100 152 114 170 C 120 176 130 170 125 162 C 115 150 118 136 132 126 Z"
        fill="var(--c-accent-soft)"
        stroke="var(--c-ink)"
        strokeWidth={OUTER_STROKE}
        strokeLinejoin="round"
      />
      <path d="M 109 144 Q 116 146 119 142" fill="none" stroke="var(--c-ink-soft)" strokeWidth={INNER_STROKE} strokeLinecap="round" />

      {/* tên ngón (không dùng số, tránh nhầm với số ngón tay trái) */}
      <Leader from={[84, 46]} to={[112, 146]} />
      <Label x={70} y={36} text={d.pinky} />
      <Leader from={[140, 56]} to={[158, 138]} />
      <Label x={118} y={46} text={d.ring} />
      <Leader from={[192, 48]} to={[191, 144]} />
      <Label x={192} y={40} anchor="middle" text={d.middle} />
      <Leader from={[264, 140]} to={[234, 148]} />
      <Label x={268} y={140} text={d.index} />
      <Leader from={[150, 240]} to={[118, 189]} />
      <Label x={150} y={248} anchor="middle" text={d.thumbBehind} />

      <Note x={50} y={246} anchor="middle">
        {d.frog}
      </Note>
      <Note x={330} y={158} anchor="middle">
        {d.stick}
      </Note>
      <Note x={320} y={218} anchor="middle">
        {d.hair}
      </Note>
      <Note x={380} y={238} anchor="end">
        {d.tip}
      </Note>

      {/* ===== (b) Nhìn từ trong: lật trái–phải so với (a) ===== */}
      <Note x={14} y={284} size={15.2} weight={700} fill="var(--c-ink)">
        {d.partB}
      </Note>
      <g transform="translate(0 66)">
        {/* bàn tay & cổ tay phía sau (đi về phía gốc vĩ ở bên phải) */}
        <path
          d="M 176 312 C 194 292 254 288 302 294 L 382 276 L 382 312 L 306 330 C 276 338 206 338 182 328 C 172 324 170 318 176 312 Z"
          fill="var(--c-accent-soft)"
          stroke="var(--c-ink)"
          strokeWidth={OUTER_STROKE}
          strokeLinejoin="round"
        />
        <path d="M 314 296 Q 320 312 314 328" fill="none" stroke="var(--c-ink-soft)" strokeWidth={INNER_STROKE} strokeLinecap="round" />

        {/* gốc vĩ bên phải, đầu vĩ bên trái (lật ngược so với hình a), thân vĩ */}
        <Frog top={362} mirror />
        <path d="M 32 359 L 8 365 L 32 371 Z" fill="var(--c-mat-stick)" stroke="var(--c-mat-edge)" strokeWidth={OUTER_STROKE} strokeLinejoin="round" />
        <StickBar x1={8} x2={364} y={362} h={9} />

        {/* bốn ngón từ bàn tay vắt xuống ôm thân vĩ phía trên */}
        {[
          { x: 292, tipY: 356 }, // út (gần gốc vĩ)
          { x: 266, tipY: 356 }, // áp út
          { x: 238, tipY: 356 }, // giữa
          { x: 210, tipY: 356 }, // trỏ (về phía đầu vĩ)
        ].map((f) => (
          <g key={f.x}>
            <path
              d={`M ${f.x - 7} 322 C ${f.x - 8} 336 ${f.x - 7} 348 ${f.x - 5} ${f.tipY} C ${f.x - 3} ${f.tipY + 4} ${f.x + 5} ${f.tipY + 4} ${f.x + 7} ${f.tipY} C ${f.x + 8} 348 ${f.x + 8} 336 ${f.x + 6} 322 Z`}
              fill="var(--c-accent-soft)"
              stroke="var(--c-ink)"
              strokeWidth={OUTER_STROKE}
              strokeLinejoin="round"
            />
            <line x1={f.x - 4} y1={342} x2={f.x + 4} y2={342} stroke="var(--c-ink-soft)" strokeWidth={INNER_STROKE} strokeLinecap="round" />
          </g>
        ))}

        {/* lông vĩ nằm dưới ngón cái */}
        <Hair x1={28} x2={272} y={400} />

        {/* ngón cái (tiền cảnh): CONG rõ ở khớp, đầu ngón chạm thân vĩ ngay chỗ nối với gốc vĩ, phía trên lông vĩ */}
        <path
          d="M 216 328 L 232 384 C 235 392 244 394 252 389 L 273 376 C 278 372 273 364 266 367 L 247 378 L 232 326 Z"
          fill="var(--c-accent-soft)"
          stroke="var(--c-ink)"
          strokeWidth={OUTER_STROKE}
          strokeLinejoin="round"
        />
        {/* nếp khớp cong của ngón cái */}
        <path d="M 236 377 Q 243 383 249 380" fill="none" stroke="var(--c-ink-soft)" strokeWidth={INNER_STROKE} strokeLinecap="round" />
        <circle cx={268} cy={372} r={15} fill="none" stroke="var(--c-accent)" strokeWidth={OUTER_STROKE} strokeDasharray="4 3" />

        {/* tên ngón, so le hai hàng cho khỏi chồng */}
        <Leader from={[320, 270]} to={[294, 326]} />
        <Label x={322} y={256} anchor="middle" text={d.pinky} />
        <Leader from={[274, 292]} to={[266, 328]} />
        <Label x={278} y={280} anchor="middle" text={d.ring} />
        <Leader from={[222, 270]} to={[238, 330]} />
        <Label x={220} y={256} anchor="middle" text={d.middle} />
        <Leader from={[176, 292]} to={[210, 326]} />
        <Label x={166} y={280} anchor="middle" text={d.index} />
        <Leader from={[244, 442]} to={[245, 391]} />
        <Label x={232} y={454} text={d.thumb} />

        <Note x={346} y={436} anchor="middle">
          {d.frog}
        </Note>
        <Note x={70} y={346} anchor="middle">
          {d.stick}
        </Note>
        <Note x={150} y={428} anchor="middle">
          {d.hair}
        </Note>
        <Note x={14} y={382} anchor="start">
          {d.tip}
        </Note>
        <Note x={14} y={494}>
          {d.dashedNote1}
        </Note>
        <Note x={14} y={514}>
          {d.dashedNote2}
        </Note>
      </g>

      {/* chú giải */}
      {d.legend.map((row, i) => {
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
        {d.mistakesHeading}
      </text>
      {d.mistakes.map((m, i) => {
        const y = 812 + i * 104
        return (
          <g key={m.title}>
            <rect x={10} y={y} width={380} height={96} rx={12} fill="var(--c-bad-soft)" fillOpacity={0.5} stroke="var(--c-bad)" strokeOpacity={0.7} strokeWidth={1} />
            <g transform={`translate(12 ${y - 2}) scale(0.95)`}>
              <MistakeIcon index={i} />
            </g>
            <CrossIcon cx={176} cy={y + 20} r={9} />
            <text x={192} y={y + 25} fontSize={15.2} fontWeight={700} fill="var(--c-ink)">
              {d.wrong}
            </text>
            <text x={166} y={y + 48} fontSize={15.2} fontWeight={600} fill="var(--c-ink)">
              {m.title}
            </text>
            <text x={166} y={y + 68} fontSize={15.2} fill="var(--c-ink)">
              {m.line1}
            </text>
            <text x={166} y={y + 86} fontSize={15.2} fill="var(--c-ink)">
              {m.line2}
            </text>
          </g>
        )
      })}
    </DiagramFrame>
  )
}
