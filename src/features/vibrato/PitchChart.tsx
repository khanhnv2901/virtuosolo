import { useEffect, useRef, type RefObject } from 'react'
import type { VibratoFrame } from '../../audio/pitch/vibrato'

/** Cửa sổ thời gian của đồ thị (giây) và dải cent (SPEC §12.3). */
export const CHART_SECONDS = 4
export const CHART_MIN_CENTS = -60
export const CHART_MAX_CENTS = 30
/** Vùng rung "tốt": từ cao độ đúng (0) xuống −40 cent. */
export const GOOD_ZONE_LOW = -40

const GAP_SECONDS = 0.1
const TICKS = [0, -20, -40] as const

interface Palette {
  line: string
  zero: string
  band: string
  grid: string
  text: string
}

function readPalette(el: Element): Palette {
  const cs = getComputedStyle(el)
  const v = (name: string) => cs.getPropertyValue(name).trim() || 'currentColor'
  return {
    line: v('--c-accent'),
    zero: v('--c-ink'),
    band: v('--c-good-soft'),
    grid: v('--c-line'),
    text: v('--c-ink-soft'),
  }
}

/**
 * Đồ thị cao độ vẽ bằng canvas, 60 khung/giây khi `active`: trục ngang thời gian (CHART_SECONDS giây gần nhất),
 * trục dọc cent. Màu lấy từ token của giao diện (đọc lại định kỳ để theo sáng/tối). Kích thước do CSS quyết định,
 * không làm xô lệch bố cục.
 */
export function PitchChart({ framesRef, active, className }: { framesRef: RefObject<VibratoFrame[]>; active: boolean; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let raf = 0
    let palette = readPalette(canvas)
    let frameNo = 0
    let w = 0
    let h = 0
    let dpr = 1

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      dpr = Math.min(2, window.devicePixelRatio || 1)
      w = Math.max(1, Math.round(rect.width))
      h = Math.max(1, Math.round(rect.height))
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
    }

    const draw = () => {
      if (frameNo++ % 30 === 0) palette = readPalette(canvas)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      const padL = 34
      const padR = 8
      const padY = 8
      const plotW = Math.max(1, w - padL - padR)
      const plotH = Math.max(1, h - padY * 2)
      const yOf = (c: number) => padY + ((CHART_MAX_CENTS - Math.max(CHART_MIN_CENTS, Math.min(CHART_MAX_CENTS, c))) / (CHART_MAX_CENTS - CHART_MIN_CENTS)) * plotH

      // vùng rung tốt
      ctx.globalAlpha = 0.75
      ctx.fillStyle = palette.band
      ctx.fillRect(padL, yOf(0), plotW, yOf(GOOD_ZONE_LOW) - yOf(0))
      ctx.globalAlpha = 1

      // lưới dọc mỗi giây + nhãn cent
      ctx.strokeStyle = palette.grid
      ctx.lineWidth = 1
      ctx.beginPath()
      for (let s = 1; s < CHART_SECONDS; s++) {
        const x = padL + (plotW * s) / CHART_SECONDS
        ctx.moveTo(x, padY)
        ctx.lineTo(x, padY + plotH)
      }
      for (const c of TICKS) {
        if (c === 0) continue
        ctx.moveTo(padL, yOf(c))
        ctx.lineTo(padL + plotW, yOf(c))
      }
      ctx.stroke()
      ctx.fillStyle = palette.text
      ctx.font = '600 11px "Be Vietnam Pro Variable", "Be Vietnam Pro", system-ui, sans-serif'
      ctx.textAlign = 'right'
      ctx.textBaseline = 'middle'
      for (const c of TICKS) ctx.fillText(c === 0 ? '0' : `−${Math.abs(c)}`, padL - 6, yOf(c))

      // đường cao độ đúng (đậm)
      ctx.strokeStyle = palette.zero
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.moveTo(padL, yOf(0))
      ctx.lineTo(padL + plotW, yOf(0))
      ctx.stroke()

      // đường cao độ đo được
      const frames = framesRef.current ?? []
      const last = frames.length ? (frames[frames.length - 1] as VibratoFrame).t : 0
      const from = last - CHART_SECONDS
      const xOf = (t: number) => padL + ((t - from) / CHART_SECONDS) * plotW
      ctx.strokeStyle = palette.line
      ctx.lineWidth = 2.5
      ctx.lineJoin = 'round'
      ctx.lineCap = 'round'
      ctx.beginPath()
      let prevT = -Infinity
      let pen = false
      for (const f of frames) {
        if (f.t < from) continue
        if (f.cents === null) {
          pen = false
          continue
        }
        const x = xOf(f.t)
        const y = yOf(f.cents)
        if (!pen || f.t - prevT > GAP_SECONDS) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
        pen = true
        prevT = f.t
      }
      ctx.stroke()
    }

    const loop = () => {
      draw()
      raf = requestAnimationFrame(loop)
    }

    resize()
    draw()
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => {
      resize()
      draw()
    })
    ro?.observe(canvas)
    if (active) raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      ro?.disconnect()
    }
  }, [active, framesRef])

  return <canvas ref={canvasRef} className={className} aria-hidden="true" data-testid="vibrato-chart" />
}
