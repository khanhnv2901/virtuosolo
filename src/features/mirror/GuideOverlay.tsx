import { useCallback, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { aimGuide, applyGuideKey, guideEndpoints, placeGuide, type Guide, type GuideSpec, type Point, type Size } from '../../geometry/guides'
import { t } from '../../i18n'

export interface GuideItem extends Guide {
  labelKey: GuideSpec['labelKey']
}

/** Khoảng cách (điểm ảnh) từ tâm đến núm xoay, theo cạnh ngắn của khung. */
function handleRadius(size: Size): number {
  return Math.max(48, Math.min(120, Math.min(size.w, size.h) * 0.28))
}

/**
 * Lớp SVG phủ trên video: mỗi đường kéo được (chuột/chạm) và xoay được bằng núm tròn, và dùng được bằng bàn phím
 * (mũi tên dịch, Shift + mũi tên xoay, Alt = bước mịn). Mỗi đường vẽ hai lớp (viền tối + nét sáng) để đủ tương phản
 * trên mọi nền. Toạ độ chuẩn hoá [0, 1] trong khung.
 */
export function GuideOverlay({ guides, size, onChange }: { guides: readonly GuideItem[]; size: Size; onChange: (next: GuideItem) => void }) {
  const drag = useRef<{ id: string; mode: 'move' | 'rotate'; grab: Point } | null>(null)
  /** Phía của núm xoay so với tâm (+1 theo hướng đường, −1 ngược lại); đổi khi kéo qua tâm để núm không nhảy. */
  const [sides, setSides] = useState<Record<string, 1 | -1>>({})

  const toNormalized = useCallback(
    (e: PointerEvent<SVGElement>): Point => {
      const rect = (e.currentTarget.ownerSVGElement ?? (e.currentTarget as unknown as SVGSVGElement)).getBoundingClientRect()
      return { x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height }
    },
    [],
  )

  const begin = (g: GuideItem, mode: 'move' | 'rotate') => (e: PointerEvent<SVGElement>) => {
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    const p = toNormalized(e)
    drag.current = { id: g.id, mode, grab: { x: g.cx - p.x, y: g.cy - p.y } }
  }
  const dragMove = (g: GuideItem) => (e: PointerEvent<SVGElement>) => {
    const d = drag.current
    if (!d || d.id !== g.id) return
    const p = toNormalized(e)
    if (d.mode === 'move') onChange({ ...g, ...placeGuide(g, { x: p.x + d.grab.x, y: p.y + d.grab.y }) })
    else {
      const next = aimGuide(g, p, size)
      // Núm theo sát con trỏ: nếu con trỏ ở phía đối diện hướng đường thì đổi phía.
      const rad = (next.angle * Math.PI) / 180
      const dot = (p.x - g.cx) * size.w * Math.cos(rad) + (p.y - g.cy) * size.h * Math.sin(rad)
      setSides((m) => ({ ...m, [g.id]: dot >= 0 ? 1 : -1 }))
      onChange({ ...g, ...next })
    }
  }
  const end = (e: PointerEvent<SVGElement>) => {
    drag.current = null
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId)
  }
  const onKey = (g: GuideItem) => (e: KeyboardEvent<SVGGElement>) => {
    const next = applyGuideKey(g, { key: e.key, shift: e.shiftKey, alt: e.altKey })
    if (!next) return
    e.preventDefault()
    onChange({ ...g, ...next })
  }

  const radius = handleRadius(size)
  return (
    <svg
      className="absolute inset-0 h-full w-full touch-none select-none"
      viewBox={`0 0 ${size.w} ${size.h}`}
      preserveAspectRatio="none"
      data-testid="guide-overlay"
    >
      {guides.map((g) => {
        const [a, b] = guideEndpoints(g, size)
        const cx = g.cx * size.w
        const cy = g.cy * size.h
        const rad = (g.angle * Math.PI) / 180
        // Núm xoay nằm trong khung: nếu phía mặc định ra ngoài thì lật sang phía kia.
        const inside = (sgn: 1 | -1) => {
          const x = cx + sgn * Math.cos(rad) * radius
          const y = cy + sgn * Math.sin(rad) * radius
          return x >= 24 && x <= size.w - 24 && y >= 24 && y <= size.h - 24
        }
        const preferred = sides[g.id] ?? 1
        const sign: 1 | -1 = inside(preferred) || !inside(preferred === 1 ? -1 : 1) ? preferred : preferred === 1 ? -1 : 1
        const hx = cx + sign * Math.cos(rad) * radius
        const hy = cy + sign * Math.sin(rad) * radius
        const label = t.mirror.guideLabels[g.labelKey]
        const x = Math.round(g.cx * 100)
        const y = Math.round(g.cy * 100)
        const angle = Math.round(g.angle * 10) / 10
        return (
          <g
            key={g.id}
            tabIndex={0}
            role="group"
            aria-roledescription={t.mirror.guideRole}
            aria-label={t.mirror.guideAria(label, angle, x, y)}
            data-testid={`guide-${g.id}`}
            data-angle={angle}
            data-x={x}
            data-y={y}
            onKeyDown={onKey(g)}
            className="guide-line outline-none"
          >
            {/* vùng chạm rộng (≥ 44 px) */}
            <line
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke="transparent"
              strokeWidth={44}
              style={{ cursor: 'move' }}
              onPointerDown={begin(g, 'move')}
              onPointerMove={dragMove(g)}
              onPointerUp={end}
              onPointerCancel={end}
            />
            {/* viền tối + nét sáng: đủ tương phản trên nền sáng lẫn tối */}
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="var(--c-mat-edge)" strokeWidth={6} strokeLinecap="round" opacity={0.85} pointerEvents="none" />
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="var(--c-mat-hair)" strokeWidth={2.5} strokeDasharray="14 7" strokeLinecap="round" pointerEvents="none" />
            <line x1={cx} y1={cy} x2={hx} y2={hy} stroke="var(--c-rosin)" strokeWidth={3} pointerEvents="none" />
            <circle cx={cx} cy={cy} r={6} fill="var(--c-mat-hair)" stroke="var(--c-mat-edge)" strokeWidth={2} pointerEvents="none" />
            {/* nhãn */}
            <text x={cx + 10} y={cy - 12} fontSize={14} fontWeight={600} fill="var(--c-mat-hair)" stroke="var(--c-mat-edge)" strokeWidth={3} paintOrder="stroke" pointerEvents="none">
              {label}
            </text>
            {/* núm xoay (vùng chạm 44 px) */}
            <circle
              cx={hx}
              cy={hy}
              r={22}
              fill="transparent"
              style={{ cursor: 'grab' }}
              aria-label={t.mirror.rotateHandle(label)}
              data-testid={`rotate-${g.id}`}
              onPointerDown={begin(g, 'rotate')}
              onPointerMove={dragMove(g)}
              onPointerUp={end}
              onPointerCancel={end}
            />
            <circle cx={hx} cy={hy} r={11} fill="var(--c-rosin)" stroke="var(--c-mat-edge)" strokeWidth={3} pointerEvents="none" />
            {/* vòng tiêu điểm bàn phím */}
            <circle cx={cx} cy={cy} r={16} fill="none" stroke="var(--c-focus)" strokeWidth={4} className="guide-focus-ring" pointerEvents="none" />
          </g>
        )
      })}
    </svg>
  )
}
