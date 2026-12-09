import { STABILITY_WINDOW_MS, type StabilitySample } from '../../audio/pitch/stability'
import { t } from '../../i18n'

const W = 280
const H = 34
const PAD_X = 6
const PAD_Y = 4
const MAX_CENTS = 50
const GAP_MS = 280

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v))
}

export interface StabilityRibbonProps {
  samples: readonly StabilitySample[]
  nowMs: number
  tolGood: number
  locked: boolean
}

/** Dải lịch sử ổn định cao độ trong 3 giây gần nhất (chỉ hiện ở chế độ Nhìn). */
export function StabilityRibbon({ samples, nowMs, tolGood, locked }: StabilityRibbonProps) {
  const yOf = (cents: number) => {
    const c = clamp(cents, -MAX_CENTS, MAX_CENTS)
    return H / 2 - (c / MAX_CENTS) * (H / 2 - PAD_Y)
  }
  const xOf = (time: number) => PAD_X + clamp((time - (nowMs - STABILITY_WINDOW_MS)) / STABILITY_WINDOW_MS, 0, 1) * (W - PAD_X * 2)

  const bandTop = yOf(tolGood)
  const bandHeight = Math.max(2, yOf(-tolGood) - bandTop)

  // Tách đoạn nét khi khoảng nghỉ giữa hai mẫu > GAP_MS để không nối hai nốt rời nhau.
  const segments: string[] = []
  let cur: string[] = []
  let prevT = -Infinity
  for (const s of samples) {
    if (s.t - prevT > GAP_MS && cur.length > 0) {
      if (cur.length >= 2) segments.push(cur.join(' '))
      cur = []
    }
    cur.push(`${xOf(s.t).toFixed(1)},${yOf(s.cents).toFixed(1)}`)
    prevT = s.t
  }
  if (cur.length >= 2) segments.push(cur.join(' '))

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={t.tuner.stabilityLabel}
      data-testid="stability-ribbon"
      className="mx-auto mt-2 block h-8 w-full max-w-xs"
    >
      <rect x={1} y={1} width={W - 2} height={H - 2} rx={8} fill="var(--c-surface-2)" stroke="var(--c-line)" strokeWidth={1} />
      <rect x={2} y={bandTop} width={W - 4} height={bandHeight} fill="var(--c-good-soft)" opacity={locked ? 0.95 : 0.65} />
      <line x1={PAD_X} x2={W - PAD_X} y1={H / 2} y2={H / 2} stroke="var(--c-ink-faint)" strokeWidth={0.9} strokeDasharray="3 3" />
      {segments.map((pts, i) => (
        <polyline
          key={i}
          points={pts}
          fill="none"
          stroke={locked ? 'var(--c-good)' : 'var(--c-accent)'}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  )
}
