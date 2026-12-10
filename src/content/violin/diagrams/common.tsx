import { useId } from 'react'
import type { ReactNode } from 'react'

/** Cỡ chữ nhãn (đơn vị viewBox; viewBox rộng ~400 nên ≥ 13 vẫn đọc được trên điện thoại 360px). */
export const LABEL_SIZE = 15.2

/** Nét line-art kỹ thuật thống nhất cho các sơ đồ tay và tư thế: viền ngoài 1,75 px, nét trong 1 px. */
export const OUTER_STROKE = 1.75
export const INNER_STROKE = 1

export type Point = readonly [number, number]

interface DiagramFrameProps {
  width: number
  height: number
  maxWidth: number
  title: string
  desc: string
  children: ReactNode
}

/** Khung <svg> chung: văn bản thay thế, căn giữa, không viền riêng (trang bài học đã bọc hình trong khung), phông chữ của app. */
export function DiagramFrame({ width, height, maxWidth, title, desc, children }: DiagramFrameProps) {
  const uid = useId()
  const titleId = `${uid}-title`
  const descId = `${uid}-desc`
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      role="img"
      aria-labelledby={`${titleId} ${descId}`}
      style={{ maxWidth, height: 'auto', display: 'block', margin: '0 auto', fontFamily: 'var(--font-body)' }}
    >
      <title id={titleId}>{title}</title>
      <desc id={descId}>{desc}</desc>
      {children}
    </svg>
  )
}

interface LeaderProps {
  from: Point
  to: Point
  /** Điểm gấp khúc (tuỳ chọn) giữa from và to. */
  via?: Point
}

/** Đường dẫn từ nhãn tới bộ phận, kết thúc bằng chấm nhỏ. */
export function Leader({ from, to, via }: LeaderProps) {
  const pts = (via ? [from, via, to] : [from, to]).map((p) => `${p[0]},${p[1]}`).join(' ')
  return (
    <g>
      <polyline
        points={pts}
        fill="none"
        stroke="var(--c-ink-soft)"
        strokeWidth={1.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={to[0]} cy={to[1]} r={3.2} fill="var(--c-accent)" stroke="var(--c-surface)" strokeWidth={1.2} />
    </g>
  )
}

interface LabelProps {
  x: number
  /** Tâm dọc của dòng chữ. */
  y: number
  anchor?: 'start' | 'middle' | 'end'
  text: string
  /** Thuật ngữ quốc tế, hiện trong ngoặc, nhạt hơn. */
  term?: string
}

export function Label({ x, y, anchor = 'start', text, term }: LabelProps) {
  return (
    <text
      x={x}
      y={y + 4.8}
      textAnchor={anchor}
      fontSize={LABEL_SIZE}
      fontWeight={600}
      fill="var(--c-ink)"
      stroke="var(--c-surface)"
      strokeWidth={3}
      paintOrder="stroke"
    >
      {text}
      {term ? (
        <tspan dx={4} fontWeight={400} fill="var(--c-ink-soft)">
          {' '}({term})
        </tspan>
      ) : null}
    </text>
  )
}

interface NoteProps {
  x: number
  y: number
  anchor?: 'start' | 'middle' | 'end'
  size?: number
  weight?: number
  fill?: string
  children: ReactNode
}

/** Dòng chữ phụ (chú thích, tiêu đề nhỏ). */
export function Note({ x, y, anchor = 'start', size = 15.2, weight = 400, fill = 'var(--c-ink-soft)', children }: NoteProps) {
  return (
    <text x={x} y={y + 4.6} textAnchor={anchor} fontSize={size} fontWeight={weight} fill={fill}>
      {children}
    </text>
  )
}

interface BadgeProps {
  cx: number
  cy: number
  n: number
  r?: number
}

/** Chấm số tròn dùng cho chú thích đánh số. */
export function NumberBadge({ cx, cy, n, r = 10 }: BadgeProps) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="var(--c-accent)" stroke="var(--c-surface)" strokeWidth={1.5} />
      <text x={cx} y={cy + 4.8} textAnchor="middle" fontSize={15.2} fontWeight={700} fill="var(--c-accent-ink)">
        {n}
      </text>
    </g>
  )
}

/** Đường cong mượt (Catmull-Rom → Bézier bậc ba) đi qua mọi điểm của một trục (ngón tay, cẳng tay…). */
export function smoothPath(pts: readonly Point[]): string {
  const first = pts[0]
  if (!first) return ''
  let d = `M ${first[0]} ${first[1]}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] ?? p2
    if (!p0 || !p1 || !p2 || !p3) continue
    const c1: Point = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2: Point = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C ${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`
  }
  return d
}

export interface SkinStroke {
  d: string
  /** Bề dày phần da (đơn vị viewBox). */
  w: number
}

/**
 * Vẽ bàn tay / cánh tay thành MỘT khối da liền mạch: lớp viền (nét dày hơn 2 × OUTER_STROKE) cho mọi phần trước,
 * rồi lớp da phủ lên. Ngón, mu bàn tay và cẳng tay hoà thành một hình, không có đường nối giữa chúng.
 * `dashed`: phần nằm khuất (sau cây vĩ, sau cần đàn) chỉ vẽ nét đứt.
 */
export function SkinShape({ back, strokes, dashed = false }: { back?: string; strokes: readonly SkinStroke[]; dashed?: boolean }) {
  if (dashed) {
    return (
      <g fill="none" stroke="var(--c-ink)" strokeWidth={INNER_STROKE * 1.4} strokeDasharray="4 3" strokeLinecap="round">
        {strokes.map((s) => (
          <path key={s.d} d={s.d} />
        ))}
      </g>
    )
  }
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {back && <path d={back} fill="var(--c-ink)" stroke="var(--c-ink)" strokeWidth={OUTER_STROKE * 2} />}
      {strokes.map((s) => (
        <path key={`o${s.d}`} d={s.d} fill="none" stroke="var(--c-ink)" strokeWidth={s.w + OUTER_STROKE * 2} />
      ))}
      {back && <path d={back} fill="var(--c-accent-soft)" />}
      {strokes.map((s) => (
        <path key={`i${s.d}`} d={s.d} fill="none" stroke="var(--c-accent-soft)" strokeWidth={s.w} />
      ))}
    </g>
  )
}

/** Biểu tượng đúng (dấu tích) — luôn đi kèm chữ, không chỉ dựa vào màu. */
export function CheckIcon({ cx, cy, r = 10 }: { cx: number; cy: number; r?: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="var(--c-good-soft)" stroke="var(--c-good)" strokeWidth={1.6} />
      <path
        d={`M ${cx - r * 0.45} ${cy + r * 0.02} L ${cx - r * 0.1} ${cy + r * 0.38} L ${cx + r * 0.5} ${cy - r * 0.34}`}
        fill="none"
        stroke="var(--c-good)"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  )
}

/** Biểu tượng sai (dấu nhân). */
export function CrossIcon({ cx, cy, r = 10 }: { cx: number; cy: number; r?: number }) {
  const k = r * 0.38
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="var(--c-bad-soft)" stroke="var(--c-bad)" strokeWidth={1.6} />
      <path
        d={`M ${cx - k} ${cy - k} L ${cx + k} ${cy + k} M ${cx + k} ${cy - k} L ${cx - k} ${cy + k}`}
        fill="none"
        stroke="var(--c-bad)"
        strokeWidth={2.2}
        strokeLinecap="round"
      />
    </g>
  )
}

interface TwoLineLabelProps {
  x: number
  /** Tâm dọc của dòng đầu. */
  y: number
  anchor?: 'start' | 'middle' | 'end'
  text: string
  term?: string
}

/** Nhãn hai dòng: tên tiếng Việt đậm, thuật ngữ tiếng Anh trong ngoặc ở dòng dưới. */
export function TwoLineLabel({ x, y, anchor = 'start', text, term }: TwoLineLabelProps) {
  return (
    <text
      x={x}
      y={y + 4.8}
      textAnchor={anchor}
      fontSize={LABEL_SIZE}
      fontWeight={600}
      fill="var(--c-ink)"
      stroke="var(--c-surface)"
      strokeWidth={3}
      paintOrder="stroke"
    >
      {text}
      {term ? (
        <tspan x={x} dy={16} fontWeight={400} fill="var(--c-ink-soft)">
          ({term})
        </tspan>
      ) : null}
    </text>
  )
}
