import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from 'react'
import { t } from '../../i18n'
import type { NoteMark } from './report'

/** Điều khiển con trỏ từ ngoài (vòng rAF của trình chơi) — không gây render lại React. */
export interface ScoreHandle {
  /** Đặt con trỏ tại nốt `index`, `frac` = 0..1 trong nốt; `smooth` = nội suy tới nốt kế tiếp */
  setCursor: (index: number, frac: number, smooth: boolean) => void
  hideCursor: () => void
}

interface NoteBox {
  left: number
  right: number
  top: number
  bottom: number
  system: number
}

interface Layout {
  notes: NoteBox[]
  /** top/bottom của từng hệ khuông (system) */
  systems: { top: number; bottom: number }[]
}

export interface ScoreViewProps {
  /** Chuỗi ABC sinh bởi `toAbc` */
  abc: string
  ariaLabel: string
  marks?: Record<number, NoteMark>
  /** Chỉ số các nốt ĐẾN của một lần đổi thế: vẽ đường nối từ nốt liền trước (SPEC §11.1). */
  shifts?: readonly { index: number; up: boolean }[]
  /** Chỉ số nốt (theo danh sách nốt của bài, kể cả lặng) cần tô — tô nốt đang chơi */
  handleRef?: Ref<ScoreHandle>
  /** Lặp một đoạn (SPEC §14.2): chỉ số nốt đầu và cuối của đoạn; nốt ngoài đoạn mờ đi */
  dimOutside?: { from: number; to: number } | null
}

type LoadState = 'loading' | 'ready' | 'error'

/**
 * Bài ngắn (vd. 2 ô nhịp) chỉ chiếm một phần bề rộng khuông vì abcjs không giãn dòng cuối: căn giữa bản nhạc trong thẻ
 * bằng cách dịch SVG, không kéo giãn nốt (SPEC §14.5.4). Bài dài hoặc nhiều dòng đã đầy bề rộng thì không dịch.
 */
export function centerScore(root: HTMLElement): void {
  const svg = root.querySelector('svg')
  if (!svg) return
  svg.style.transform = ''
  try {
    const box = svg.getBBox()
    const vb = svg.viewBox.baseVal
    const rect = svg.getBoundingClientRect()
    if (vb.width === 0 || rect.width === 0) return
    const scale = rect.width / vb.width
    const left = box.x * scale
    const right = rect.width - (box.x + box.width) * scale
    const shift = (right - left) / 2
    if (shift > 4) svg.style.transform = `translateX(${Math.round(shift)}px)`
  } catch {
    /* không đo được (môi trường không có bố cục): để nguyên */
  }
}

/**
 * Vẽ bản nhạc bằng abcjs (tải lười — chunk riêng), kèm con trỏ chạy và lớp ký hiệu kết quả.
 * Chỉ vẽ: thời gian do bộ chạy bài tập quyết định, không dùng callback thời gian của abcjs.
 */
export function ScoreView({ abc, ariaLabel, marks, shifts, handleRef, dimOutside }: ScoreViewProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const cursorRef = useRef<HTMLDivElement>(null)
  const layoutRef = useRef<Layout | null>(null)
  const currentRef = useRef<Element | null>(null)
  const notesRef = useRef<Element[]>([])
  const [load, setLoad] = useState<LoadState>('loading')
  const [width, setWidth] = useState(0)
  const [layout, setLayout] = useState<Layout | null>(null)
  const lastCursor = useRef<{ index: number; frac: number; smooth: boolean } | null>(null)

  // Theo dõi bề rộng để vẽ lại khi xoay màn hình / đổi cỡ.
  useLayoutEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    setWidth(Math.floor(wrap.clientWidth))
    let timer = 0
    const ro = new ResizeObserver(() => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        const w = Math.floor(wrap.clientWidth)
        setWidth((prev) => (Math.abs(prev - w) > 24 ? w : prev))
      }, 150)
    })
    ro.observe(wrap)
    return () => {
      window.clearTimeout(timer)
      ro.disconnect()
    }
  }, [])

  const measure = useCallback(() => {
    const wrap = wrapRef.current
    if (!wrap) return null
    const wrapRect = wrap.getBoundingClientRect()
    const boxes: NoteBox[] = []
    let system = -1
    let prevLeft = Infinity
    for (const el of notesRef.current) {
      const target = el.querySelector('.abcjs-notehead') ?? el
      const r = target.getBoundingClientRect()
      const left = r.left - wrapRect.left
      if (left < prevLeft - 8) system++
      prevLeft = left
      boxes.push({ left, right: r.right - wrapRect.left, top: r.top - wrapRect.top, bottom: r.bottom - wrapRect.top, system: Math.max(system, 0) })
    }
    const systems: Layout['systems'] = []
    for (const b of boxes) {
      const s = systems[b.system] ?? { top: Infinity, bottom: -Infinity }
      s.top = Math.min(s.top, b.top)
      s.bottom = Math.max(s.bottom, b.bottom)
      systems[b.system] = s
    }
    return { notes: boxes, systems } satisfies Layout
  }, [])

  // Vẽ bản nhạc.
  useEffect(() => {
    const root = rootRef.current
    if (!root || width === 0) return
    let cancelled = false
    setLoad((s) => (s === 'ready' ? s : 'loading'))
    import('abcjs')
      .then((mod) => {
        if (cancelled || !rootRef.current) return
        const ABCJS = mod.default
        ABCJS.renderAbc(rootRef.current, abc, {
          add_classes: true,
          responsive: 'resize',
          staffwidth: Math.max(240, width - 8),
          paddingleft: 0,
          paddingright: 0,
          paddingbottom: 6,
          paddingtop: 6,
          wrap: { minSpacing: 1.6, maxSpacing: 2.6, preferredMeasuresPerLine: width < 520 ? 2 : 4 },
        })
        centerScore(rootRef.current)
        notesRef.current = Array.from(rootRef.current.querySelectorAll('.abcjs-note, .abcjs-rest'))
        currentRef.current = null
        const l = measure()
        layoutRef.current = l
        setLayout(l)
        setLoad('ready')
      })
      .catch(() => {
        if (!cancelled) setLoad('error')
      })
    return () => {
      cancelled = true
    }
  }, [abc, width, measure])

  // Vị trí tương đối có thể đổi khi cuộn/phông tải xong: đo lại khi bố cục bên ngoài đổi.
  useEffect(() => {
    if (load !== 'ready') return
    const id = window.requestAnimationFrame(() => {
      const l = measure()
      layoutRef.current = l
      setLayout(l)
    })
    return () => window.cancelAnimationFrame(id)
  }, [load, marks, measure])

  // Phần ngoài đoạn đang lặp mờ đi (vẽ lại bản nhạc thì áp lại).
  useEffect(() => {
    if (load !== 'ready') return
    notesRef.current.forEach((el, i) => {
      ;(el as SVGElement).style.opacity = dimOutside && (i < dimOutside.from || i > dimOutside.to) ? '0.3' : ''
    })
  }, [dimOutside, load, layout])

  const applyCursor = useCallback((index: number, frac: number, smooth: boolean) => {
    lastCursor.current = { index, frac, smooth }
    const l = layoutRef.current
    const cursor = cursorRef.current
    if (!l || !cursor) return
    const box = l.notes[index]
    if (!box) {
      cursor.style.display = 'none'
      return
    }
    const next = l.notes[index + 1]
    const x = smooth && next && next.system === box.system ? box.left + (next.left - box.left) * frac : box.left + (box.right - box.left) * (smooth ? Math.min(1, frac) * 0.4 : 0)
    const sys = l.systems[box.system]
    if (!sys) return
    cursor.style.display = 'block'
    cursor.style.transform = `translate(${x - 1.5}px, ${sys.top - 10}px)`
    cursor.style.height = `${sys.bottom - sys.top + 20}px`
    const el = notesRef.current[index]
    if (currentRef.current !== el) {
      currentRef.current?.classList.remove('is-current')
      el?.classList.add('is-current')
      currentRef.current = el ?? null
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      cursor.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' })
    }
  }, [])

  useImperativeHandle(
    handleRef,
    () => ({
      setCursor: applyCursor,
      hideCursor: () => {
        const cursor = cursorRef.current
        if (cursor) cursor.style.display = 'none'
        currentRef.current?.classList.remove('is-current')
        currentRef.current = null
      },
    }),
    [applyCursor],
  )

  // Vẽ lại bản nhạc (đổi bề rộng) thì đặt lại con trỏ.
  useEffect(() => {
    const c = lastCursor.current
    if (layout && c && cursorRef.current?.style.display === 'block') applyCursor(c.index, c.frac, c.smooth)
  }, [layout, applyCursor])

  return (
    <div ref={wrapRef} className="score-view relative w-full" role="img" aria-label={ariaLabel}>
      {load === 'loading' && <p className="py-6 text-center text-ink-soft">{t.practice.scoreLoading}</p>}
      {load === 'error' && <p className="py-6 text-center font-semibold text-bad">{t.practice.scoreError}</p>}
      <div ref={rootRef} aria-hidden="true" className={load === 'ready' ? 'block' : 'invisible h-0 overflow-hidden'} />
      <div
        ref={cursorRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 hidden w-[3px] rounded-full bg-accent shadow-[0_0_0_1px_var(--c-surface)]"
      />
      {layout && shifts && shifts.length > 0 && (
        <svg aria-hidden="true" data-testid="shift-lines" className="pointer-events-none absolute left-0 top-0 h-full w-full overflow-visible">
          {shifts.map(({ index, up }) => {
            const from = layout.notes[index - 1]
            const to = layout.notes[index]
            if (!from || !to) return null
            const toY = (to.top + to.bottom) / 2
            // Xuống dòng giữa hai nốt: vẽ đoạn dẫn ngắn vào nốt đến, dốc theo hướng đổi thế (lên khi nốt đến cao hơn).
            const sameLine = from.system === to.system
            const x1 = sameLine ? from.right + 1 : to.left - 16
            const y1 = sameLine ? (from.top + from.bottom) / 2 : toY + (up ? 6 : -6)
            return (
              <line
                key={index}
                data-testid="shift-line"
                x1={x1}
                y1={y1}
                x2={to.left - 1}
                y2={toY}
                stroke="var(--c-accent)"
                strokeWidth="2"
                strokeLinecap="round"
              />
            )
          })}
        </svg>
      )}
      {layout &&
        marks &&
        Object.entries(marks).map(([k, m]) => {
          const box = layout.notes[Number(k)]
          const sys = box ? layout.systems[box.system] : undefined
          if (!box || !sys) return null
          return (
            <span
              key={k}
              aria-hidden="true"
              className={[
                'pointer-events-none absolute -translate-x-1/2 whitespace-nowrap rounded-md border-2 px-1 text-center text-[11px] font-bold leading-tight',
                m.tone === 'good' && 'border-good bg-good-soft text-good',
                m.tone === 'near' && 'border-dashed border-near bg-near-soft text-near',
                m.tone === 'bad' && 'border-bad bg-bad-soft text-bad',
                m.tone === 'neutral' && 'border-line bg-surface-2 text-ink-soft',
              ]
                .filter(Boolean)
                .join(' ')}
              style={{ left: (box.left + box.right) / 2, top: sys.bottom + 6 }}
            >
              <span className="block text-sm leading-none">{m.symbol}</span>
              {m.cents && <span className="block font-num leading-none">{m.cents}</span>}
            </span>
          )
        })}
    </div>
  )
}
