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

/** Nét "viền kép" cho ngón tay / thân đàn: viền ngoài đậm, ruột sáng. */
export function DoubleStroke({ d, width }: { d: string; width: number }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke="var(--c-accent)" strokeWidth={width + 4} />
      <path d={d} stroke="var(--c-accent-soft)" strokeWidth={width} />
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
