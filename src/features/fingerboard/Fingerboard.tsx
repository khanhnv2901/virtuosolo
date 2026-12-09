import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { unlockAudio } from '../../audio/engine'
import { playReferenceTone, type ToneHandle } from '../../audio/synth/synth'
import { Card, NoteLabel, Segmented } from '../../design'
import { t } from '../../i18n'
import { FINGER_PATTERNS, VIOLIN_STRINGS, firstPositionMap, fretFraction, type FingerPatternId, type FingerPosition } from '../../music/violin'
import { useProgress } from '../../store/progress'
import { Staff } from './Staff'

const NUT_Y = 70
/**
 * px cho toàn bộ chiều dài dây. Đủ lớn để hai ngón sát nhau (nửa cung, khoảng cách hẹp nhất ở ngón 2–3) cách nhau
 * ≥ 46 đơn vị viewBox ≈ 44 px thật ở màn 390 px: hai vùng chạm (bán kính 22) không chồng nhau.
 */
const SCALE = 1060
const STRING_X: readonly number[] = [95, 145, 195, 245]
const sx = (i: number): number => STRING_X[i] ?? 0
const W = 340
const H = 480

export interface FingerboardProps {
  compact?: boolean
}

export function Fingerboard({ compact = false }: FingerboardProps) {
  const a4 = useProgress((s) => s.settings.a4)
  const [pattern, setPattern] = useState<FingerPatternId>('high2')
  const [selected, setSelected] = useState<{ s: number; f: number } | null>(null)
  const tone = useRef<ToneHandle | null>(null)

  useEffect(() => () => tone.current?.stop(), [])

  const map = firstPositionMap(pattern, a4)
  const picked: FingerPosition | null = selected ? ((map[selected.s]?.[selected.f] as FingerPosition | undefined) ?? null) : null

  async function pick(s: number, f: number) {
    setSelected({ s, f })
    const pos = map[s]?.[f]
    if (!pos) return
    tone.current?.stop()
    const ctx = await unlockAudio()
    tone.current = playReferenceTone(ctx, pos.hz, 1.6)
  }

  function onKey(e: KeyboardEvent, s: number, f: number) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      void pick(s, f)
    }
  }

  const y = (semi: number) => NUT_Y + fretFraction(semi) * SCALE
  const pairHalf = (f: number) => {
    const o = FINGER_PATTERNS[pattern].offsets
    return f >= 2 && (o[f] as number) - (o[f - 1] as number) === 1
  }

  return (
    <div className="space-y-6">
      <Segmented
        label={t.fingerboard.patternLabel}
        value={pattern}
        onChange={setPattern}
        options={[
          { value: 'high2', label: t.fingerboard.high2 },
          { value: 'low2', label: t.fingerboard.low2 },
        ]}
      />
      <p className="text-ink-soft">{FINGER_PATTERNS[pattern].description}</p>

      <div className="grid gap-6 md:grid-cols-[minmax(0,22rem)_1fr]">
        <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label={t.fingerboard.mapAria} className="w-full max-w-sm">
          {/* mặt phím */}
          <path d={`M72 ${NUT_Y} L268 ${NUT_Y} L292 ${H - 10} L48 ${H - 10} Z`} fill="var(--c-surface-2)" stroke="var(--c-line)" strokeWidth="2" />
          <rect x="66" y={NUT_Y - 7} width="208" height="9" rx="3" fill="var(--c-ink)" />
          <text x="20" y={NUT_Y - 12} fontSize="13" fontWeight="600" fill="var(--c-ink-soft)">{t.fingerboard.nutLabel}</text>
          <text x="20" y={H - 14} fontSize="13" fontWeight="600" fill="var(--c-ink-faint)">{t.fingerboard.bridgeLabel} ↓</text>
          {/* dây */}
          {VIOLIN_STRINGS.map((s, i) => (
            <g key={s.id}>
              <line x1={sx(i)} x2={sx(i) + (i - 1.5) * 8} y1={NUT_Y} y2={H - 10} stroke="var(--c-ink-soft)" strokeWidth={4.2 - i * 0.7} strokeLinecap="round" />
              <text x={sx(i)} y={NUT_Y - 44} textAnchor="middle" fontSize="20" fontWeight="700" fontFamily="var(--font-display)" fill="var(--c-ink)">{s.id}</text>
              <text x={sx(i)} y={NUT_Y - 29} textAnchor="middle" fontSize="12" fill="var(--c-ink-soft)">{s.solfege}</text>
            </g>
          ))}
          {/* vạch nửa cung giữa hai ngón sát nhau */}
          {([2, 3] as const).map((f) =>
            pairHalf(f) ? (
              <rect key={f} x="60" y={y((FINGER_PATTERNS[pattern].offsets[f - 1] as number) + 0.5) - 20} width="226" height="40" rx="14" fill="var(--c-rosin-soft)" opacity="0.7" />
            ) : null,
          )}
          {/* các vị trí */}
          {map.map((row, si) =>
            row.map((pos, f) => {
              const cx = sx(si) + (si - 1.5) * 8 * fretFraction(pos.semitones) * 3.5
              const cy = f === 0 ? NUT_Y - 12 : y(pos.semitones)
              const isSel = selected?.s === si && selected?.f === f
              const label = t.fingerboard.position(pos.string.id, f === 0 ? t.fingerboard.openString : t.fingerboard.finger(f), pos.note.solfege)
              return (
                <g
                  key={`${si}-${f}`}
                  className="fb-pos"
                  role="button"
                  tabIndex={0}
                  aria-label={label}
                  aria-pressed={isSel}
                  onClick={() => void pick(si, f)}
                  onKeyDown={(e) => onKey(e, si, f)}
                  style={{ cursor: 'pointer' }}
                >
                  <circle className="fb-hit" cx={cx} cy={cy} r="22" fill="transparent" />
                  <circle className="fb-ring" cx={cx} cy={cy} r={f === 0 ? 19 : 24} fill="none" stroke="var(--c-focus)" strokeWidth="3.5" />
                  <circle
                    cx={cx}
                    cy={cy}
                    r={f === 0 ? 14 : 19}
                    fill={f === 0 ? 'var(--c-surface)' : isSel ? 'var(--c-accent)' : 'var(--c-accent-soft)'}
                    stroke={isSel ? 'var(--c-ink)' : 'var(--c-accent)'}
                    strokeWidth={isSel ? 3 : 2}
                  />
                  {f > 0 && (
                    <text x={cx} y={cy - 4} textAnchor="middle" fontSize="10" fontWeight="600" fill={isSel ? 'var(--c-accent-ink)' : 'var(--c-ink-soft)'}>
                      {f}
                    </text>
                  )}
                  <text x={cx} y={f === 0 ? cy + 4.5 : cy + 10} textAnchor="middle" fontSize={f === 0 ? 13 : 14} fontWeight="700" fill={isSel ? 'var(--c-accent-ink)' : 'var(--c-accent)'}>
                    {pos.note.letter}
                  </text>
                </g>
              )
            }),
          )}
        </svg>

        <Card className="flex flex-col items-center justify-start gap-3 self-start text-center" aria-live="polite">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-rosin-ink">{t.fingerboard.selectedNote}</p>
          {picked ? (
            <>
              <p className="font-num text-7xl leading-none">
                <NoteLabel letter={picked.note.letter} octave={picked.note.octave} />
              </p>
              <p className="font-display text-xl">{picked.note.solfege.replace(/(\d+)$/, ' $1')}</p>
              <p className="text-ink-soft">
                {t.fingerboard.position(picked.string.id, picked.finger === 0 ? t.fingerboard.openString : t.fingerboard.finger(picked.finger), `${Math.round(picked.hz * 10) / 10} ${t.common.hz}`)}
              </p>
            </>
          ) : (
            <p className="py-4 text-ink-soft">{t.fingerboard.pickPrompt}</p>
          )}
          <Staff midi={picked ? picked.midi : null} preferFlat={!!picked && picked.note.letter.includes('♭')} />
        </Card>
      </div>
      {!compact && <p className="text-sm text-ink-soft">{t.fingerboard.legend}</p>}
    </div>
  )
}
