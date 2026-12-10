import { t } from '../../../i18n'
import { CrossIcon, DiagramFrame, INNER_STROKE, Label, Leader, Note, OUTER_STROKE, SkinShape, smoothPath } from './common'
import type { Point, SkinStroke as Stroke } from './common'

const W = 400
const H = 1156

/**
 * Hình học cầm vĩ, trong hệ toạ độ của góc nhìn (a) "nhìn từ ngoài": gốc vĩ bên trái, thân vĩ nằm ngang ở y = 0.
 * Góc nhìn (b) "nhìn từ trong" là bản lật trái–phải của CÙNG bộ toạ độ này (x → MIRROR_X − x), nên hai hình luôn khớp nhau.
 * Mỗi ngón là một đường trục (các điểm điều khiển của đường cong), được vẽ bằng nét dày bo tròn để cả bàn tay liền một khối.
 */
export const BOW_HOLD_GEOMETRY = {
  stickY: 0,
  hairY: 40,
  /** Mép trước của gốc vĩ (chỗ nối gốc vĩ – thân vĩ). */
  frogFrontX: 132,
  frogBackX: 40,
  tipX: 392,
  fingerWidth: 15,
  /** Đường trục từng ngón: điểm đầu là khớp gốc ngón ở mu bàn tay, điểm cuối là đầu ngón. */
  fingers: {
    pinky: [[78, -46], [58, -34], [56, -16], [68, -9]] as readonly Point[],
    ring: [[114, -48], [114, -26], [110, -6], [106, 8], [102, 20]] as readonly Point[],
    middle: [[148, -48], [148, -26], [146, -6], [141, 8], [136, 22]] as readonly Point[],
    index: [[180, -46], [182, -26], [178, -8], [172, 6], [166, 22]] as readonly Point[],
  },
  /** Ngón cái: gốc dưới lòng bàn tay → khớp cong lồi ra phía đầu vĩ → đầu ngón chạm chỗ nối gốc–thân vĩ, trên lông vĩ. */
  thumb: [[156, -40], [150, -14], [146, 6], [134, 11]] as readonly Point[],
} as const

/** Trục x để lật hình (a) thành hình (b). */
const MIRROR_X = 400

/** Mu bàn tay + cổ tay + cẳng tay (hình (a)); cẳng tay đi lên phía gốc vĩ. */
const HAND_BACK =
  'M -6 -128 C 14 -114 34 -102 56 -95 C 98 -106 156 -102 186 -76 C 198 -64 194 -48 180 -44 L 74 -38 C 58 -38 46 -48 38 -60 C 26 -70 10 -80 -8 -88 Z'

/** Cây vĩ trong hệ toạ độ (a): thân vĩ y = 0, gốc vĩ bên trái. */
function Bow({ x2 = 392 }: { x2?: number }) {
  const g = BOW_HOLD_GEOMETRY
  return (
    <g>
      {/* lông vĩ */}
      <rect x={g.frogFrontX} y={g.hairY - 3} width={x2 - 20 - g.frogFrontX} height={6} rx={3} fill="var(--c-mat-hair)" stroke="var(--c-mat-edge)" strokeWidth={OUTER_STROKE} />
      {/* đầu vĩ */}
      <path d={`M ${x2 - 22} -4 L ${x2} -1 L ${x2 - 8} ${g.hairY + 3} L ${x2 - 22} ${g.hairY + 3} Z`} fill="var(--c-mat-stick)" stroke="var(--c-mat-edge)" strokeWidth={OUTER_STROKE} strokeLinejoin="round" />
      {/* gốc vĩ (khối gỗ mun), ốc vĩ, vòng kẹp lông, mắt khảm */}
      <path
        d={`M ${g.frogBackX} 4 L ${g.frogFrontX} 4 Q ${g.frogFrontX + 6} 24 ${g.frogFrontX} ${g.hairY + 4} L ${g.frogBackX + 18} ${g.hairY + 4} Q ${g.frogBackX - 2} ${g.hairY + 4} ${g.frogBackX} 22 Z`}
        fill="var(--c-mat-ebony)"
        stroke="var(--c-mat-edge)"
        strokeWidth={OUTER_STROKE}
        strokeLinejoin="round"
      />
      <rect x={g.frogFrontX - 14} y={g.hairY - 8} width={14} height={12} rx={2} fill="var(--c-surface-2)" stroke="var(--c-mat-edge)" strokeWidth={INNER_STROKE} />
      <circle cx={g.frogBackX + 34} cy={22} r={5} fill="var(--c-mat-hair)" stroke="var(--c-mat-edge)" strokeWidth={INNER_STROKE} />
      <rect x={g.frogBackX - 22} y={-4} width={24} height={8} rx={3} fill="var(--c-mat-ebony)" stroke="var(--c-mat-edge)" strokeWidth={OUTER_STROKE} />
      {/* thân vĩ */}
      <rect x={g.frogBackX - 4} y={-4.5} width={x2 - 20 - g.frogBackX} height={9} rx={4.5} fill="var(--c-mat-stick)" stroke="var(--c-mat-edge)" strokeWidth={OUTER_STROKE} />
    </g>
  )
}

/** Vòng đánh dấu điểm tiếp xúc quan trọng. */
function ContactRing({ at, color = 'var(--c-accent)' }: { at: Point; color?: string }) {
  return <circle cx={at[0]} cy={at[1]} r={13} fill="none" stroke={color} strokeWidth={2.5} strokeDasharray="5 3" />
}

type Variant = 'correct' | 'stiffThumb' | 'straightPinky' | 'fist'

function fingerStrokes(variant: Variant): Stroke[] {
  const f = BOW_HOLD_GEOMETRY.fingers
  const w = BOW_HOLD_GEOMETRY.fingerWidth
  if (variant === 'fist') {
    // các ngón quặp sâu, siết vòng quanh thân vĩ như nắm búa
    return [78, 112, 146, 180].map((x) => ({ d: smoothPath([[x, -30], [x + 8, -12], [x + 10, 10], [x - 2, 20], [x - 12, 10]]), w }))
  }
  const pinky: readonly Point[] = variant === 'straightPinky' ? [[78, -46], [78, -28], [78, -9]] : f.pinky
  return [
    { d: smoothPath(pinky), w: w - 2 },
    { d: smoothPath(f.ring), w },
    { d: smoothPath(f.middle), w },
    { d: smoothPath(f.index), w },
  ]
}

/** Bàn tay ở góc nhìn (a): mu bàn tay ở trên, các ngón vắt qua thân vĩ về phía người xem; ngón cái nằm sau (nét đứt). */
function HandOutside({ variant = 'correct' }: { variant?: Variant }) {
  const back = variant === 'fist' ? HAND_BACK.replace(/-(\d+)/g, (_m, n: string) => `-${Math.max(0, Number(n) - 16)}`) : HAND_BACK
  return (
    <g>
      <SkinShape dashed strokes={[{ d: smoothPath(BOW_HOLD_GEOMETRY.thumb), w: 16 }]} />
      <Bow />
      <SkinShape back={back} strokes={fingerStrokes(variant)} />
      {variant !== 'fist' && (
        <g fill="none" stroke="var(--c-ink-soft)" strokeWidth={INNER_STROKE} strokeLinecap="round">
          {/* nếp đốt ngón và đường khớp gốc ngón (chỉ gợi ý, rất nhẹ) */}
          <path d="M 70 -52 Q 128 -60 186 -54" opacity={0.6} />
          <path d="M 107 -22 Q 114 -20 121 -22" />
          <path d="M 141 -22 Q 148 -20 155 -22" />
          <path d="M 175 -24 Q 182 -21 189 -24" />
        </g>
      )}
    </g>
  )
}

/** Bàn tay ở góc nhìn (b): lòng bàn tay ở trên, các ngón vòng ra sau thân vĩ, ngón cái ở tiền cảnh. */
function HandInside({ variant = 'correct', clipId }: { variant?: Variant; clipId: string }) {
  const g = BOW_HOLD_GEOMETRY
  const thumb: readonly Point[] = variant === 'stiffThumb' ? [[156, -40], [146, -12], [136, 10]] : g.thumb
  return (
    <g>
      <clipPath id={clipId}>
        <rect x={-40} y={-200} width={480} height={198} />
      </clipPath>
      <g transform={`translate(${MIRROR_X} 0) scale(-1 1)`}>
        {/* các ngón vòng ra sau thân vĩ: chỉ thấy phần phía trên thân vĩ */}
        <g clipPath={`url(#${clipId})`}>
          <SkinShape back={HAND_BACK} strokes={fingerStrokes('correct')} />
        </g>
        <Bow />
        <SkinShape strokes={[{ d: smoothPath(thumb), w: 16 }]} />
        {variant === 'correct' && <path d="M 146 -6 Q 152 -2 152 4" fill="none" stroke="var(--c-ink-soft)" strokeWidth={INNER_STROKE} strokeLinecap="round" />}
      </g>
    </g>
  )
}

/** Ô hình nhỏ cho "lỗi thường gặp": dùng lại đúng bàn tay của hình chính, chỉ đổi một chi tiết. */
function MistakeIcon({ index }: { index: number }) {
  const variant: Variant = index === 0 ? 'stiffThumb' : index === 1 ? 'straightPinky' : 'fist'
  const focus: Point = index === 0 ? [MIRROR_X - 140, 2] : index === 1 ? [78, -24] : [124, 12]
  return (
    <svg x={0} y={0} width={150} height={100} viewBox={index === 0 ? '170 -70 220 146' : '10 -70 220 146'} overflow="hidden">
      {index === 0 ? <HandInside variant={variant} clipId="bowhold-mistake-clip" /> : <HandOutside variant={variant} />}
      <ContactRing at={focus} color="var(--c-bad)" />
    </svg>
  )
}

export function BowHoldDiagram() {
  const d = t.diagrams.bowHold
  const g = BOW_HOLD_GEOMETRY
  const thumbTip = g.thumb[g.thumb.length - 1] ?? [0, 0]
  const pinkyTip = g.fingers.pinky[g.fingers.pinky.length - 1] ?? [0, 0]
  const A_Y = 200 // thân vĩ của hình (a)
  const B_Y = 470 // thân vĩ của hình (b)
  return (
    <DiagramFrame width={W} height={H} maxWidth={440} title={d.title} desc={d.desc}>
      {/* ===== (a) Nhìn từ ngoài ===== */}
      <Note x={14} y={16} size={15.2} weight={700} fill="var(--c-ink)">
        {d.partA}
      </Note>
      <g transform={`translate(0 ${A_Y})`}>
        <HandOutside />
        <ContactRing at={thumbTip} />
        <ContactRing at={pinkyTip} />
      </g>
      <Leader from={[58, 66]} to={[64, A_Y - 22]} />
      <Label x={58} y={56} anchor="middle" text={d.pinky} />
      <Leader from={[112, 52]} to={[114, A_Y - 26]} />
      <Label x={112} y={42} anchor="middle" text={d.ring} />
      <Leader from={[170, 66]} to={[148, A_Y - 26]} />
      <Label x={176} y={56} anchor="middle" text={d.middle} />
      <Leader from={[250, 150]} to={[180, A_Y - 14]} />
      <Label x={254} y={150} text={d.index} />
      <Leader from={[150, A_Y + 78]} to={[thumbTip[0] + 4, A_Y + thumbTip[1] + 8]} />
      <Label x={150} y={A_Y + 88} anchor="middle" text={d.thumbBehind} />
      <Note x={60} y={A_Y + 62} anchor="middle">
        {d.frog}
      </Note>
      <Note x={320} y={A_Y - 18} anchor="middle">
        {d.stick}
      </Note>
      <Note x={290} y={A_Y + 60} anchor="middle">
        {d.hair}
      </Note>
      <Note x={392} y={A_Y + 60} anchor="end">
        {d.tip}
      </Note>

      {/* ===== (b) Nhìn từ trong: lật trái–phải so với (a) ===== */}
      <Note x={14} y={320} size={15.2} weight={700} fill="var(--c-ink)">
        {d.partB}
      </Note>
      <g transform={`translate(0 ${B_Y})`}>
        <HandInside clipId="bowhold-inside-clip" />
        <ContactRing at={[MIRROR_X - thumbTip[0], thumbTip[1]]} />
      </g>
      {/* hình (b) chỉ ghi ngón giữa (đối diện ngón cái) và ngón cái; tên các ngón khác đã có ở hình (a) */}
      <Leader from={[196, B_Y - 52]} to={[MIRROR_X - 148, B_Y - 28]} />
      <Label x={190} y={B_Y - 52} anchor="end" text={d.middle} />
      <Leader from={[MIRROR_X - 150, B_Y + 78]} to={[MIRROR_X - 148, B_Y - 4]} />
      <Label x={MIRROR_X - 150} y={B_Y + 88} anchor="middle" text={d.thumb} />
      <Note x={MIRROR_X - 60} y={B_Y + 62} anchor="middle">
        {d.frog}
      </Note>
      <Note x={80} y={B_Y - 18} anchor="middle">
        {d.stick}
      </Note>
      <Note x={110} y={B_Y + 60} anchor="middle">
        {d.hair}
      </Note>
      <Note x={8} y={B_Y + 60}>
        {d.tip}
      </Note>
      <Note x={14} y={B_Y + 118}>
        {d.dashedNote1}
      </Note>
      <Note x={14} y={B_Y + 138}>
        {d.dashedNote2}
      </Note>

      {/* chú giải */}
      {d.legend.map((row, i) => {
        const y = 650 + i * 44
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

      {/* lỗi thường gặp: cùng bàn tay của hình chính, chỉ đổi một chi tiết, vòng đỏ chỉ chỗ sai */}
      <text x={14} y={840} fontSize={15.2} fontWeight={700} fill="var(--c-bad)">
        {d.mistakesHeading}
      </text>
      {d.mistakes.map((m, i) => {
        const y = 852 + i * 100
        return (
          <g key={m.title}>
            <rect x={10} y={y} width={380} height={92} rx={12} fill="var(--c-bad-soft)" fillOpacity={0.5} stroke="var(--c-bad)" strokeOpacity={0.7} strokeWidth={1} />
            {/* ô hình có nền sáng để bàn tay nổi rõ */}
            <rect x={16} y={y + 6} width={120} height={80} rx={8} fill="var(--c-surface)" stroke="var(--c-bad)" strokeOpacity={0.4} strokeWidth={1} />
            <g transform={`translate(16 ${y + 6}) scale(0.8)`}>
              <MistakeIcon index={i} />
            </g>
            <CrossIcon cx={154} cy={y + 22} r={8} />
            <text x={168} y={y + 27} fontSize={15.2} fontWeight={700} fill="var(--c-ink)">
              {m.title}
            </text>
            <text x={146} y={y + 52} fontSize={14} fill="var(--c-ink)">
              {m.line1}
            </text>
            <text x={146} y={y + 72} fontSize={14} fill="var(--c-ink)">
              {m.line2}
            </text>
          </g>
        )
      })}
    </DiagramFrame>
  )
}
