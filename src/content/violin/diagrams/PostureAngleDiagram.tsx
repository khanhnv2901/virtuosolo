import { t } from '../../../i18n'
import { DiagramFrame, INNER_STROKE, Label, Leader, Note, OUTER_STROKE } from './common'

const W = 400
const H = 560

/** Tâm xoay của cây đàn trong hình nhìn từ trên (dưới hàm trái, trên xương đòn trái). */
const PX = 170
const PY = 252
/** Phóng to cây đàn ở hình (a): thân đàn dài ≈ 1,4 lần bề ngang đầu như tỉ lệ thật. */
const VS = 1.36

export function PostureAngleDiagram() {
  const d = t.diagrams.postureAngle
  const r = 96
  const k = r * Math.SQRT1_2
  return (
    <DiagramFrame width={W} height={H} maxWidth={440} title={d.title} desc={d.desc}>
      {/* ===== (a) Nhìn từ trên ===== */}
      <Note x={14} y={16} size={15.2} weight={700} fill="var(--c-ink)">
        {d.partA}
      </Note>

      {/* đường thẳng phía trước */}
      <line x1={PX} y1={PY} x2={PX} y2={50} stroke="var(--c-ink-soft)" strokeOpacity={0.75} strokeWidth={1.2} strokeDasharray="6 5" />
      <Note x={PX + 8} y={52} size={15.2}>
        {d.front}
      </Note>

      {/* hai vai nhìn từ trên (đường nét liền mạch, thả lỏng) */}
      <path
        d="M 122 262 C 122 238 164 232 216 232 C 268 232 310 238 310 262 C 310 284 268 292 216 292 C 164 292 122 284 122 262 Z"
        fill="var(--c-surface-2)"
        stroke="var(--c-ink-soft)"
        strokeWidth={OUTER_STROKE}
        strokeLinejoin="round"
      />
      <path d="M 140 260 Q 216 250 292 260" fill="none" stroke="var(--c-ink-soft)" strokeOpacity={0.5} strokeWidth={INNER_STROKE} />

      {/* đầu nhìn từ trên, hơi quay trái về phía cây đàn (mũi chỉ chếch lên-trái) */}
      <g transform="rotate(-22 220 238)">
        <path
          d="M 190 238 C 190 214 204 200 214 199 C 216 194 224 194 226 199 C 236 200 250 214 250 238 C 250 260 238 274 220 274 C 202 274 190 260 190 238 Z"
          fill="var(--c-accent-soft)"
          stroke="var(--c-ink)"
          strokeWidth={OUTER_STROKE}
          strokeLinejoin="round"
        />
        {/* hai tai gợi hướng đầu (1 px) */}
        <path d="M 190 232 C 185 234 185 244 190 246 M 250 232 C 255 234 255 244 250 246" fill="none" stroke="var(--c-ink-soft)" strokeWidth={INNER_STROKE} strokeLinecap="round" />
      </g>

      {/* cây đàn nhìn từ trên: thân vecni, mặt phím gỗ mun, cuộn xoắn */}
      <g transform={`translate(${PX} ${PY}) rotate(-45) scale(${VS})`}>
        {/* cần đàn & cuộn xoắn */}
        <rect x={-4.5} y={-132} width={9} height={66} rx={3} fill="var(--c-mat-ebony)" stroke="var(--c-mat-edge)" strokeWidth={OUTER_STROKE / VS} />
        <circle cx={0} cy={-140} r={8} fill="var(--c-mat-varnish)" stroke="var(--c-mat-edge)" strokeWidth={OUTER_STROKE / VS} />
        <path d="M -3 -140 A 3 3 0 1 1 3 -140" fill="none" stroke="var(--c-mat-edge)" strokeWidth={INNER_STROKE / VS} />
        {/* thân đàn */}
        <path
          d="M 0 2 C -14 2 -20 -6 -20 -16 C -20 -26 -12 -28 -12 -38 C -12 -46 -17 -50 -16 -58 C -15 -68 -8 -74 0 -74 C 8 -74 15 -68 16 -58 C 17 -50 12 -46 12 -38 C 12 -28 20 -26 20 -16 C 20 -6 14 2 0 2 Z"
          fill="var(--c-mat-varnish)"
          stroke="var(--c-mat-edge)"
          strokeWidth={OUTER_STROKE / VS}
          strokeLinejoin="round"
        />
        {/* mặt phím kéo lên thân + ngựa đàn (1 px) */}
        <rect x={-4.5} y={-76} width={9} height={30} rx={1.5} fill="var(--c-mat-ebony)" stroke="var(--c-mat-edge)" strokeWidth={INNER_STROKE / VS} />
        <line x1={-7} y1={-36} x2={7} y2={-36} stroke="var(--c-mat-hair)" strokeWidth={1.6 / VS} strokeLinecap="round" />
      </g>

      {/* cung góc ≈ 45° */}
      <path
        d={`M ${PX} ${PY - r} A ${r} ${r} 0 0 0 ${(PX - k).toFixed(1)} ${(PY - k).toFixed(1)}`}
        fill="none"
        stroke="var(--c-accent)"
        strokeWidth={2}
        strokeLinecap="round"
      />
      <text
        x={PX - 62}
        y={PY - 104}
        textAnchor="middle"
        fontSize={16}
        fontWeight={700}
        fill="var(--c-ink)"
        stroke="var(--c-surface)"
        strokeWidth={3}
        paintOrder="stroke"
      >
        ≈ 45°
      </text>

      <Leader from={[330, 160]} to={[246, 234]} />
      <Label x={334} y={156} anchor="start" text={d.head} />
      <Leader from={[326, 286]} to={[300, 274]} />
      <Label x={330} y={286} text={d.shoulder} />
      <Leader from={[60, 72]} to={[PX - 128, PY - 128]} />
      <Label x={64} y={66} anchor="start" text={d.scroll} />

      <Note x={200} y={312} anchor="middle">
        {d.angleNote}
      </Note>

      {/* ===== (b) Nhìn nghiêng ===== */}
      <Note x={14} y={344} size={15.2} weight={700} fill="var(--c-ink)">
        {d.partB}
      </Note>

      {/* thân và vai thả lỏng (không nhún vai) */}
      <path
        d="M 42 520 L 42 472 C 42 450 66 442 96 442 L 146 442 C 168 444 176 458 176 476 L 176 520 Z"
        fill="var(--c-surface-2)"
        stroke="var(--c-ink-soft)"
        strokeWidth={OUTER_STROKE}
        strokeLinejoin="round"
      />
      {/* cổ và đầu cúi nhẹ (~8°) về phía đàn, hàm tựa lên đàn (liền mạch) */}
      <g transform="rotate(8 108 446)">
      <path
        d="M 94 446 L 94 426 C 78 418 72 402 74 384 C 78 362 96 352 116 356 C 134 360 144 374 146 392 L 158 406 L 144 412 C 142 424 134 430 122 432 L 122 446 Z"
        fill="var(--c-accent-soft)"
        stroke="var(--c-ink)"
        strokeWidth={OUTER_STROKE}
        strokeLinejoin="round"
      />
      {/* đường xương hàm & tai (1 px) */}
      <path d="M 104 394 C 100 398 100 406 105 408 M 114 426 Q 130 426 140 418" fill="none" stroke="var(--c-ink-soft)" strokeWidth={INNER_STROKE} strokeLinecap="round" />
      </g>

      {/* đàn nằm ngang trên xương đòn trái, cuộn xoắn ngang tầm mũi/cằm */}
      <g transform="translate(118 462) rotate(82) scale(1.32)">
        <path
          d="M 0 2 C -14 2 -20 -6 -20 -16 C -20 -26 -12 -28 -12 -38 C -12 -46 -17 -50 -16 -58 C -15 -68 -8 -74 0 -74 C 8 -74 15 -68 16 -58 C 17 -50 12 -46 12 -38 C 12 -28 20 -26 20 -16 C 20 -6 14 2 0 2 Z"
          fill="var(--c-mat-varnish)"
          stroke="var(--c-mat-edge)"
          strokeWidth={OUTER_STROKE / 1.32}
          strokeLinejoin="round"
        />
      </g>
      {/* cần đàn + mặt phím + cuộn xoắn */}
      <path
        d="M 212 438 L 280 416 L 282 424 L 214 446 Z"
        fill="var(--c-mat-ebony)"
        stroke="var(--c-mat-edge)"
        strokeWidth={OUTER_STROKE}
        strokeLinejoin="round"
      />
      <circle cx={290} cy={416} r={9.5} fill="var(--c-mat-varnish)" stroke="var(--c-mat-edge)" strokeWidth={OUTER_STROKE} />
      <path d="M 288 416 A 3.5 3.5 0 1 1 294 416" fill="none" stroke="var(--c-mat-edge)" strokeWidth={INNER_STROKE} />

      {/* đường ngang tầm mũi / cằm */}
      <line x1={162} y1={414} x2={380} y2={414} stroke="var(--c-accent)" strokeWidth={1.3} strokeDasharray="5 5" />
      <Label x={290} y={384} anchor="middle" text={d.scroll} />
      <Note x={392} y={506} anchor="end">
        {d.levelNote1}
      </Note>
      <Note x={392} y={526} anchor="end">
        {d.levelNote2}
      </Note>
      <Note x={80} y={536} anchor="middle">
        {d.shoulderLower}
      </Note>
    </DiagramFrame>
  )
}
