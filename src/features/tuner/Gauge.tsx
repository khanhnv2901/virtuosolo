import { useMemo } from 'react'
import { t } from '../../i18n'

const CX = 170
const CY = 178
const R = 140
const SWEEP = 58 // độ mỗi phía tương ứng ±50 cent

function polar(deg: number, r: number): [number, number] {
  const rad = ((deg - 90) * Math.PI) / 180
  return [CX + r * Math.cos(rad), CY + r * Math.sin(rad)]
}

function arc(fromDeg: number, toDeg: number, r: number): string {
  const [x1, y1] = polar(fromDeg, r)
  const [x2, y2] = polar(toDeg, r)
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`
}

const toDeg = (cents: number) => (Math.max(-50, Math.min(50, cents)) / 50) * SWEEP

export interface GaugeProps {
  /** null = ẩn kim (không có tín hiệu hoặc chế độ Tự nghe) */
  cents: number | null
  tolGood: number
  tolNear: number
  tone: 'good' | 'near' | 'bad' | 'idle'
  /** Xác nhận đã giữ chuẩn liên tục trong vùng ±tolGood */
  locked?: boolean
  ariaLabel: string
  className?: string
}

/** Mặt đồng hồ hình cung, lấy cảm hứng từ đường cong thân đàn và lỗ chữ f. */
export function Gauge({ cents, tolGood, tolNear, tone, locked = false, ariaLabel, className }: GaugeProps) {
  const ticks = useMemo(() => {
    const out: { x1: number; y1: number; x2: number; y2: number; major: boolean }[] = []
    for (let c = -50; c <= 50; c += 5) {
      const major = c % 25 === 0
      const [x1, y1] = polar(toDeg(c), R - (major ? 20 : 11))
      const [x2, y2] = polar(toDeg(c), R - 1)
      out.push({ x1, y1, x2, y2, major })
    }
    return out
  }, [])

  const needleColor =
    tone === 'good' ? 'var(--c-good)' : tone === 'near' ? 'var(--c-near)' : tone === 'bad' ? 'var(--c-bad)' : 'var(--c-ink-faint)'
  const deg = cents === null ? 0 : toDeg(cents)

  return (
    <svg viewBox="0 0 340 200" role="img" aria-label={ariaLabel} className={className ?? "mx-auto block w-full max-w-md"}>
      <title>{t.tuner.gaugeLabel}</title>
      {/* nền cung */}
      <path d={arc(-SWEEP - 3, SWEEP + 3, R + 12)} fill="none" stroke="var(--c-surface-2)" strokeWidth="30" strokeLinecap="round" />
      {/* vùng "gần" và "chuẩn" */}
      <path d={arc(-toDeg(tolNear), toDeg(tolNear), R - 5)} fill="none" stroke="var(--c-rosin)" strokeWidth="14" opacity="0.6" />
      <path d={arc(-toDeg(tolGood), toDeg(tolGood), R - 5)} fill="none" stroke="var(--c-good)" strokeWidth={locked ? '18' : '14'} opacity={locked ? '1' : '0.9'} />
      {/* vạch chia */}
      {ticks.map((k, i) => (
        <line
          key={i}
          x1={k.x1}
          y1={k.y1}
          x2={k.x2}
          y2={k.y2}
          stroke="var(--c-ink-soft)"
          strokeWidth={k.major ? 2.4 : 1.2}
          strokeLinecap="round"
          opacity={k.major ? 0.9 : 0.5}
        />
      ))}
      {/* nhãn dấu */}
      <text x={polar(-SWEEP, R + 22)[0]} y={polar(-SWEEP, R + 22)[1] + 4} textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--c-ink-soft)">♭</text>
      <text x={polar(SWEEP, R + 22)[0]} y={polar(SWEEP, R + 22)[1] + 4} textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--c-ink-soft)">♯</text>
      <text x={CX} y={CY - R - 14} textAnchor="middle" fontSize="13" fontWeight="600" fill="var(--c-ink-faint)">0</text>
      {/* kim */}
      <g
        style={{
          transform: `rotate(${deg}deg)`,
          transformOrigin: `${CX}px ${CY}px`,
          transition: 'transform 140ms cubic-bezier(.3,.7,.4,1), opacity 200ms',
          opacity: cents === null ? 0.25 : 1,
        }}
      >
        <path d={`M ${CX - 5} ${CY} L ${CX} ${CY - R + 16} L ${CX + 5} ${CY} Z`} fill={needleColor} />
        <line x1={CX} y1={CY} x2={CX} y2={CY + 14} stroke={needleColor} strokeWidth="5" strokeLinecap="round" />
      </g>
      <circle cx={CX} cy={CY} r="12" fill={locked ? 'var(--c-good)' : 'var(--c-accent)'} />
      <circle cx={CX} cy={CY} r="4.5" fill={locked ? 'var(--c-accent-ink)' : 'var(--c-rosin)'} />
      {locked && <circle cx={CX} cy={CY} r="17" fill="none" stroke="var(--c-good)" strokeWidth="2" opacity="0.7" />}
    </svg>
  )
}
