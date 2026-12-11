import { Fragment, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { unlockAudio } from '../../audio/engine'
import { playReferenceTone, type ToneHandle } from '../../audio/synth/synth'
import { Button, ControlTray, InstrumentFaceplate, NoteLabel, QUERY_SHORT, Segmented, SpeakerIcon, useMedia } from '../../design'
import { t, noteName as fmtNote, stringName as fmtString } from '../../i18n'
import type { Position } from '../../music/exercise'
import { FINGER_PATTERNS, THIRD_POSITION_OFFSETS, VIOLIN_STRINGS, firstPositionMap, fretFraction, thirdPositionMap, type FingerPatternId, type FingerPosition } from '../../music/violin'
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
/** Chỗ thêm dưới cần đàn cho nhãn "Ngựa đàn" */
const LABEL_ROOM = 26

const QUERY_COMPACT = `(max-width: 767px), ${QUERY_SHORT}`
/** Bề rộng (px) của khung chứa từ đó bản đồ và cột điều khiển mới xếp cạnh nhau (khớp `@xl` của Tailwind = 36rem). */
const SIDE_BY_SIDE_MIN = 576

/**
 * Thế 3: ngón 1 ở nửa cung thứ 5 trên dây buông. Để các vùng chạm không chồng nhau (cặp ngón 3–4 chỉ cách nửa cung) bản đồ
 * dùng tỉ lệ lớn hơn và RÚT GỌN đoạn cần đàn giữa đầu cần và ngón 1 (có đường đứt và nhãn).
 */
const SCALE3 = 1420
const Y3_FIRST = 160
const BREAK_Y = 112

export interface FingerboardProps {
  compact?: boolean
  /** Thế tay ban đầu (mặc định 1). */
  initialPosition?: Position
}

export function Fingerboard({ compact = false, initialPosition = 1 }: FingerboardProps) {
  const a4 = useProgress((s) => s.settings.a4)
  const [position, setPosition] = useState<Position>(initialPosition)
  const [pattern, setPattern] = useState<FingerPatternId>('high2')
  const [selected, setSelected] = useState<{ s: number; f: number } | null>(null)
  /** Vị trí giữ tab stop (roving tabindex): cả bản đồ chỉ có MỘT điểm dừng tab, mũi tên di chuyển giữa các vị trí. */
  const [focusPos, setFocusPos] = useState<{ s: number; f: number }>({ s: 2, f: 1 })
  const tone = useRef<ToneHandle | null>(null)
  const refs = useRef<(SVGGElement | null)[]>([])
  const narrowViewport = useMedia(QUERY_COMPACT)
  const root = useRef<HTMLDivElement | null>(null)
  /** Bề rộng khung chứa: nhúng trong cột bài học (hẹp) thì xếp chồng dù màn hình rộng. */
  const [boxWidth, setBoxWidth] = useState<number | null>(null)
  const narrow = narrowViewport || (boxWidth !== null && boxWidth < SIDE_BY_SIDE_MIN)
  const short = useMedia(QUERY_SHORT)

  useEffect(() => () => tone.current?.stop(), [])
  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    setBoxWidth(el.clientWidth)
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => setBoxWidth(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const third = position === 3
  const offsets = third ? THIRD_POSITION_OFFSETS : FINGER_PATTERNS[pattern].offsets
  const map = third ? thirdPositionMap(a4) : firstPositionMap(pattern, a4)
  const picked: FingerPosition | null = selected ? ((map[selected.s]?.[selected.f] as FingerPosition | undefined) ?? null) : null

  async function pick(s: number, f: number) {
    setSelected({ s, f })
    setFocusPos({ s, f })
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
      return
    }
    // Trái/phải: sang dây bên cạnh; lên/xuống: ngón kế tiếp (lên = về phía đầu cần).
    const d: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
    const step = d[e.key]
    if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault()
      goto(s, e.key === 'Home' ? 0 : 4)
    } else if (step) {
      e.preventDefault()
      goto(Math.min(3, Math.max(0, s + step[0])), Math.min(4, Math.max(0, f + step[1])))
    }
  }

  function goto(s: number, f: number) {
    setFocusPos({ s, f })
    refs.current[s * 5 + f]?.focus()
  }

  const y = (semi: number) => (third ? Y3_FIRST + (fretFraction(semi) - fretFraction(5)) * SCALE3 : NUT_Y + fretFraction(semi) * SCALE)
  const pairHalf = (f: number) => f >= 2 && (offsets[f] as number) - (offsets[f - 1] as number) === 1
  /** Hoành độ của vị trí trên dây (dây nghiêng dần về phía ngựa đàn). */
  const xAt = (si: number, semi: number, cy: number) =>
    third ? sx(si) + (si - 1.5) * 8 * ((cy - NUT_Y) / (H - 10 - NUT_Y)) : sx(si) + (si - 1.5) * 8 * fretFraction(semi) * 3.5
  const changePosition = (p: Position) => {
    setPosition(p)
    setSelected(null)
    setFocusPos({ s: 2, f: 1 })
    tone.current?.stop()
  }

  const positionText = picked
    ? t.fingerboard.position(picked.string.id, picked.finger === 0 ? t.fingerboard.openString : t.fingerboard.finger(picked.finger), `${Math.round(picked.hz * 10) / 10} ${t.common.hz}`)
    : ''
  const replay = (
    <Button variant="secondary" disabled={!selected} onClick={() => selected && void pick(selected.s, selected.f)} icon={<SpeakerIcon size={20} />}>
      {t.fingerboard.replay}
    </Button>
  )

  const summaryCompact = (
    <div
      className={['sticky z-20 self-start @xl:col-start-2 @xl:row-start-2 rounded-[var(--radius-lg)] border border-line bg-surface p-2 shadow-sm', short ? 'top-0' : 'top-[3.75rem]'].join(' ')}
      aria-live="polite"
      aria-label={t.fingerboard.cardLabel}
      role="group"
    >
      {/* Chiều cao giữ nguyên giữa "chưa chọn" và "đã chọn" để bản đồ bên dưới không nhảy khi chạm. */}
      {picked ? (
        <div className="flex min-h-[9.9rem] flex-wrap items-center gap-x-3 gap-y-2 short:min-h-[6.2rem]">
          <div className="flex min-w-0 flex-[1_1_16rem] items-center gap-3">
            <div className="w-28 shrink-0">
              <Staff midi={picked.midi} preferFlat={picked.note.letter.includes('♭')} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-num text-4xl leading-none">
                <NoteLabel letter={picked.note.letter} octave={picked.note.octave} />
              </p>
              <p className="font-display text-base">{fmtNote(picked.note).replace(/(\d+)$/, ' $1')}</p>
              <p className="text-sm text-ink-soft">{positionText}</p>
            </div>
          </div>
          {replay}
        </div>
      ) : (
        <div className="grid min-h-[9.9rem] place-items-center p-2 text-center short:min-h-[6.2rem]">
          <p className="max-w-xs text-lg text-ink-soft">{t.fingerboard.pickPrompt}</p>
        </div>
      )}
    </div>
  )

  const summaryCard = (
    <InstrumentFaceplate className="flex flex-col items-center justify-start gap-2 self-start text-center" aria-live="polite">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-rosin-ink">{t.fingerboard.selectedNote}</p>
      <div className="flex min-h-[9.5rem] w-full flex-wrap items-center justify-center gap-x-4 gap-y-2">
        <div className="flex w-[10.5rem] shrink-0 flex-col items-center justify-center gap-1">
          {picked ? (
            <>
              <p className="font-num text-6xl leading-none">
                <NoteLabel letter={picked.note.letter} octave={picked.note.octave} />
              </p>
              <p className="font-display text-xl">{fmtNote(picked.note).replace(/(\d+)$/, ' $1')}</p>
              <p className="text-sm text-ink-soft">{positionText}</p>
            </>
          ) : (
            <p className="text-ink-soft">{t.fingerboard.pickPrompt}</p>
          )}
        </div>
        <div className="w-48 shrink-0">
          <Staff midi={picked ? picked.midi : null} preferFlat={!!picked && picked.note.letter.includes('♭')} />
        </div>
      </div>
      {replay}
    </InstrumentFaceplate>
  )

  const boardSvg = (
    <svg
      viewBox={`0 0 ${W} ${H + LABEL_ROOM}`}
      role="group"
      aria-label={third ? t.fingerboard.mapAria3 : t.fingerboard.mapAria}
      className="mx-auto w-full max-w-sm"
      // Điện thoại nằm ngang: giữ NGUYÊN tỉ lệ (vùng chạm ≥ 44 px, chữ ≥ 12 px) và cho cột bản đồ cuộn dọc,
      // thay vì co bản đồ cho vừa chiều cao màn hình.
      style={short ? { width: '22rem', maxWidth: '100%' } : undefined}
    >
      {/* mặt phím + lược đàn (nut) có rãnh dây */}
      <path d={`M72 ${NUT_Y} L268 ${NUT_Y} L292 ${H - 10} L48 ${H - 10} Z`} fill="var(--c-surface-2)" stroke="var(--c-line)" strokeWidth="2" />
      <rect x="66" y={NUT_Y - 7} width="208" height="9" rx="3" fill="var(--c-mat-ebony)" stroke="var(--c-mat-edge)" strokeWidth="1" />
      {VIOLIN_STRINGS.map((s, i) => (
        <line key={`nut-${s.id}`} x1={sx(i)} x2={sx(i)} y1={NUT_Y - 7} y2={NUT_Y + 2} stroke="var(--c-rosin)" strokeWidth="1.6" />
      ))}
      <text x="20" y={NUT_Y - 12} fontSize="13" fontWeight="600" fill="var(--c-ink-soft)">{t.fingerboard.nutLabel}</text>
      <text x={W / 2} y={H + 14} textAnchor="middle" fontSize="13" fontWeight="600" fill="var(--c-ink-soft)">{t.fingerboard.bridgeLabel} ↓</text>
      {/* dây */}
      {VIOLIN_STRINGS.map((s, i) => (
        <g key={s.id}>
          <line x1={sx(i)} x2={sx(i) + (i - 1.5) * 8} y1={NUT_Y} y2={H - 10} stroke="var(--c-ink-soft)" strokeWidth={4.2 - i * 0.7} strokeLinecap="round" />
          <text x={sx(i)} y={NUT_Y - 44} textAnchor="middle" fontSize="20" fontWeight="700" fontFamily="var(--font-display)" fill="var(--c-ink)">{s.id}</text>
          <text x={sx(i)} y={NUT_Y - 29} textAnchor="middle" fontSize="12" fill="var(--c-ink-soft)">{fmtString(s.id)}</text>
        </g>
      ))}
      {/* vạch nửa cung giữa hai ngón sát nhau + nhãn "½ cung" */}
      {third && (
        <g aria-hidden="true">
          <rect x="52" y={BREAK_Y - 17} width="236" height="34" rx="8" fill="var(--c-surface-2)" stroke="var(--c-line)" strokeWidth="1" strokeDasharray="5 4" />
          <text x={W / 2} y={BREAK_Y + 4.5} textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--c-ink-soft)">{t.fingerboard.breakLabel}</text>
        </g>
      )}
      {([2, 3, 4] as const).map((f) => {
        if (!pairHalf(f)) return null
        const midY = y((offsets[f - 1] as number) + 0.5)
        return (
          <g key={f}>
            <rect x="60" y={midY - 20} width="226" height="40" rx="14" fill="var(--c-rosin-soft)" stroke="var(--c-rosin)" strokeWidth="1" strokeDasharray="4 3" opacity="0.85" />
            <text x="315" y={midY + 4} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--c-rosin-ink)" data-testid="half-step-label">
              {t.fingerboard.halfStepShort}
            </text>
          </g>
        )
      })}
      {/* các vị trí */}
      {map.map((row, si) =>
        row.map((pos, f) => {
          const cy = f === 0 ? NUT_Y - 12 : y(pos.semitones)
          const cx = xAt(si, pos.semitones, cy)
          const isSel = selected?.s === si && selected?.f === f
          const label = t.fingerboard.position(pos.string.id, f === 0 ? t.fingerboard.openString : t.fingerboard.finger(f), fmtNote(pos.note))
          return (
            <Fragment key={`${si}-${f}`}>
            <g
              ref={(el) => {
                refs.current[si * 5 + f] = el
              }}
              className="fb-pos"
              role="button"
              tabIndex={focusPos.s === si && focusPos.f === f ? 0 : -1}
              aria-label={label}
              aria-pressed={isSel}
              onClick={() => void pick(si, f)}
              onKeyDown={(e) => onKey(e, si, f)}
              onFocus={() => setFocusPos({ s: si, f })}
              style={{ cursor: 'pointer' }}
            >
              <circle className="fb-hit" cx={cx} cy={cy} r="23.5" fill="transparent" />
              <circle className="fb-ring" cx={cx} cy={cy} r={f === 0 ? 19 : 24} fill="none" stroke="var(--c-focus)" strokeWidth="3.5" />
              <circle
                cx={cx}
                cy={cy}
                r={f === 0 ? 14 : 19}
                fill={isSel ? 'var(--c-accent)' : f === 0 ? 'var(--c-surface)' : 'var(--c-accent-soft)'}
                stroke={isSel ? 'var(--c-ink)' : 'var(--c-accent)'}
                strokeWidth={isSel ? 3 : 2}
              />
            </g>
            {/* Chữ nằm ngoài nút để tên truy cập (aria-label) không phải khớp với chữ trong hình (WCAG 2.5.3) */}
            <g aria-hidden="true" pointerEvents="none">
                {f > 0 && (
                  <text x={cx} y={cy - 5} textAnchor="middle" fontSize="12" fontWeight="600" fill={isSel ? 'var(--c-accent-ink)' : 'var(--c-ink-soft)'}>
                    {f}
                  </text>
                )}
                <text x={cx} y={f === 0 ? cy + 4.5 : cy + 10} textAnchor="middle" fontSize={f === 0 ? 13 : 14} fontWeight="700" fill={isSel ? 'var(--c-accent-ink)' : 'var(--c-accent)'}>
                  {pos.note.letter}
                </text>
            </g>
          </Fragment>
          )
        }),
      )}
    </svg>
  )

  const board = short ? (
    <div className="max-h-[calc(100dvh-2.5rem)] overflow-y-auto overscroll-contain">
      {boardSvg}
    </div>
  ) : (
    boardSvg
  )

  const controls = (
    <ControlTray padding="none" className="space-y-3 p-2 sm:p-3">
      <Segmented
        label={t.fingerboard.positionLabel}
        value={position}
        onChange={changePosition}
        options={[
          { value: 1, label: t.fingerboard.position1 },
          { value: 3, label: t.fingerboard.position3 },
        ]}
      />
      {third ? (
        <p className="text-ink-soft short:hidden">{t.fingerboard.pattern34.description}</p>
      ) : (
        <>
          <Segmented
            label={t.fingerboard.patternLabel}
            value={pattern}
            onChange={setPattern}
            options={[
              { value: 'high2', label: t.fingerboard.high2 },
              { value: 'low2', label: t.fingerboard.low2 },
            ]}
          />
          <p className="text-ink-soft short:hidden">{t.fingerboard.patterns[pattern].description}</p>
        </>
      )}
    </ControlTray>
  )

  return (
    <div ref={root} className="@container space-y-4">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 @xl:grid-cols-[minmax(0,22rem)_1fr] @xl:gap-x-6 short:grid-cols-[minmax(0,22rem)_1fr] short:gap-x-4">
        <div className="space-y-4 @xl:col-start-2 @xl:row-start-1">{controls}</div>
        {narrow ? summaryCompact : <div className="@xl:col-start-2 @xl:row-start-2">{summaryCard}</div>}
        <InstrumentFaceplate padding="none" className="@xl:col-start-1 @xl:row-span-2 @xl:row-start-1 sm:p-3 short:row-span-2 short:p-0">{board}</InstrumentFaceplate>
      </div>
      {!compact && <p className="text-sm text-ink-soft short:hidden">{third ? t.fingerboard.legend3 : t.fingerboard.legend}</p>}
    </div>
  )
}
