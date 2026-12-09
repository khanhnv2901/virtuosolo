import { useEffect, useMemo, useRef, useState } from 'react'
import { MicGate } from '../../audio/MicGate'
import { unlockAudio } from '../../audio/engine'
import { playReferenceTone, type ToneHandle } from '../../audio/synth/synth'
import { useMicPitch } from '../../audio/useMicPitch'
import { ArrowDownIcon, ArrowUpIcon, Button, CheckIcon, Notice, Segmented, SpeakerIcon, StopIcon } from '../../design'
import { t } from '../../i18n'
import { midiToHz } from '../../music/notes'
import { VIOLIN_STRINGS, nearestString, type ViolinString } from '../../music/violin'
import { useProgress } from '../../store/progress'
import { Gauge } from './Gauge'
import { verdictFor, verdictTone, type Verdict } from './verdict'

type Mode = 'auto' | 'manual'
type Feedback = 'look' | 'self'

const VERDICT_TEXT: Record<Verdict, string> = {
  'in-tune': t.tuner.inTune,
  'near-low': t.tuner.nearLow,
  'near-high': t.tuner.nearHigh,
  low: t.tuner.tooLow,
  high: t.tuner.tooHigh,
}

export interface TunerProps {
  initialFeedback?: Feedback
  /** Bản gọn khi nhúng trong bài học */
  compact?: boolean
}

export function Tuner({ initialFeedback = 'look', compact = false }: TunerProps) {
  const settings = useProgress((s) => s.settings)
  const { a4, tolGood, tolNear } = settings
  const mic = useMicPitch(a4)
  const [mode, setMode] = useState<Mode>('auto')
  const [feedback, setFeedback] = useState<Feedback>(initialFeedback)
  const [manualId, setManualId] = useState<ViolinString['id']>('A')
  const [playing, setPlaying] = useState<ViolinString['id'] | null>(null)
  const toneRef = useRef<ToneHandle | null>(null)
  const playTimer = useRef<number>(0)

  useEffect(
    () => () => {
      toneRef.current?.stop()
      window.clearTimeout(playTimer.current)
    },
    [],
  )

  const reading = mic.reading
  const manualString = VIOLIN_STRINGS.find((s) => s.id === manualId) as ViolinString

  // Xác định dây mục tiêu + độ lệch cent.
  const match = useMemo(() => {
    if (!reading) return null
    if (mode === 'manual') {
      const target = midiToHz(manualString.midi, a4)
      const cents = 1200 * Math.log2(reading.hz / target)
      return { string: manualString, cents }
    }
    return nearestString(reading.hz, a4)
  }, [reading, mode, manualString, a4])

  const verdict = match ? verdictFor(match.cents, tolGood, tolNear) : null
  const tone = verdict ? verdictTone(verdict) : 'idle'
  const roundedCents = match ? Math.round(match.cents) : 0

  // Chế độ "Tự nghe": ghi lại nốt gần nhất, chỉ hiện kết quả sau khi dừng chơi.
  const lastMatchRef = useRef<{ name: string; cents: number } | null>(null)
  const [selfResult, setSelfResult] = useState<{ name: string; cents: number } | null>(null)
  useEffect(() => {
    if (match) {
      lastMatchRef.current = { name: `${match.string.solfege} (${match.string.noteName})`, cents: Math.round(match.cents) }
    } else if (lastMatchRef.current) {
      setSelfResult(lastMatchRef.current)
      lastMatchRef.current = null
    }
  }, [match])

  // aria-live có tiết lưu: thông báo tối đa 1 lần / 1,5 s.
  const announceRef = useRef('')
  const [announce, setAnnounce] = useState('')
  const announceText = match && verdict ? `${match.string.solfege}. ${VERDICT_TEXT[verdict]}` : ''
  useEffect(() => {
    announceRef.current = announceText
  }, [announceText])
  useEffect(() => {
    const id = window.setInterval(() => setAnnounce((cur) => (cur === announceRef.current ? cur : announceRef.current)), 1500)
    return () => window.clearInterval(id)
  }, [])

  async function playString(s: ViolinString) {
    toneRef.current?.stop()
    window.clearTimeout(playTimer.current)
    if (playing === s.id) {
      setPlaying(null)
      return
    }
    const ctx = await unlockAudio()
    toneRef.current = playReferenceTone(ctx, midiToHz(s.midi, a4), 3)
    setPlaying(s.id)
    playTimer.current = window.setTimeout(() => setPlaying(null), 3300)
  }

  const showNeedle = feedback === 'look'
  const detectedId = mode === 'auto' ? match?.string.id : manualId
  const bigName = match ? match.string : mode === 'manual' ? manualString : null

  return (
    <div className="space-y-6">
      <MicGate state={mic.state} onStart={mic.start}>
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Segmented
              label={t.tuner.modeLabel}
              value={mode}
              onChange={setMode}
              options={[
                { value: 'auto', label: t.tuner.modeAuto },
                { value: 'manual', label: t.tuner.modeManual },
              ]}
            />
            <Segmented
              label={t.tuner.feedbackLabel}
              value={feedback}
              onChange={(f) => {
                setFeedback(f)
                setSelfResult(null)
              }}
              options={[
                { value: 'look', label: t.tuner.feedbackLook, hint: t.tuner.feedbackLookHint },
                { value: 'self', label: t.tuner.feedbackSelf, hint: t.tuner.feedbackSelfHint },
              ]}
            />
          </div>

          {showNeedle ? (
            <div>
              <Gauge
                cents={match ? match.cents : null}
                tolGood={tolGood}
                tolNear={tolNear}
                tone={tone}
                ariaLabel={match && verdict ? t.tuner.gaugeAria(match.string.noteName, roundedCents, VERDICT_TEXT[verdict]) : t.tuner.noSignal}
              />
              <div className="-mt-2 text-center">
                <p className="font-num text-[5.5rem] leading-none sm:text-[7rem]" aria-hidden="true">
                  {bigName ? bigName.id : '–'}
                  {bigName && <span className="ml-1 align-top text-3xl text-ink-soft">{bigName.noteName.slice(1)}</span>}
                </p>
                <p className="mt-1 font-display text-xl text-ink-soft">
                  {bigName ? `${bigName.solfege} · ${bigName.noteName}` : mic.silentTooLong ? t.mic.listeningNoSignal : t.tuner.noSignal}
                </p>
                <div
                  className={[
                    'mx-auto mt-4 inline-flex min-h-12 items-center gap-2.5 rounded-full border-2 px-5 text-lg font-bold',
                    tone === 'good' && 'border-good bg-good-soft text-good',
                    tone === 'near' && 'border-near bg-near-soft text-near',
                    tone === 'bad' && 'border-bad bg-bad-soft text-bad',
                    tone === 'idle' && 'border-line bg-surface-2 text-ink-faint',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  {verdict === 'in-tune' && <CheckIcon size={22} />}
                  {(verdict === 'low' || verdict === 'near-low') && <ArrowUpIcon size={22} />}
                  {(verdict === 'high' || verdict === 'near-high') && <ArrowDownIcon size={22} />}
                  <span>{verdict ? VERDICT_TEXT[verdict] : t.tuner.noSignal}</span>
                  {match && <span className="font-num text-base font-semibold opacity-80">{t.tuner.centsLabel(roundedCents)}</span>}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-[var(--radius-lg)] border border-dashed border-line bg-surface-2 p-6 text-center">
              <p className="text-ink-soft">{match ? t.tuner.selfHidden : selfResult ? '' : t.mic.listeningNoSignal}</p>
              {!match && selfResult && (
                <p className="font-display text-2xl" role="status">
                  {t.tuner.selfResult(selfResult.name, selfResult.cents)}
                </p>
              )}
              {!match && selfResult && (
                <p className="mt-2 text-lg font-semibold">
                  {VERDICT_TEXT[verdictFor(selfResult.cents, tolGood, tolNear)]}
                </p>
              )}
            </div>
          )}

          <div aria-live="polite" className="sr-only">
            {announce}
          </div>

          {!compact && (
            <div
              className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2"
              role="meter"
              aria-label={t.tuner.levelLabel}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(mic.level * 100)}
            >
              <div className="h-full bg-rosin transition-[width] duration-100" style={{ width: `${mic.level * 100}%` }} />
            </div>
          )}

          <Button variant="secondary" onClick={mic.stop} icon={<StopIcon size={18} />}>
            {t.mic.stopListening}
          </Button>
        </div>
      </MicGate>

      {/* Bốn dây — luôn hiện để nghe âm mẫu, kể cả khi chưa bật micro */}
      <section aria-label={t.tuner.stringsLabel}>
        <div className="grid grid-cols-4 gap-2.5 sm:gap-4">
          {VIOLIN_STRINGS.map((s) => {
            const active = mic.state === 'listening' && detectedId === s.id
            const selectable = mode === 'manual'
            const body = (
              <>
                <span className="font-num text-4xl leading-none sm:text-5xl">{s.id}</span>
                <span className="text-sm text-ink-soft">{s.solfege}</span>
                <span className="text-xs text-ink-faint">{s.noteName}</span>
              </>
            )
            const cls = [
              'flex min-h-24 flex-col items-center justify-center gap-0.5 rounded-t-[var(--radius-md)] border-2 px-1 py-3 transition-colors',
              active ? 'border-rosin bg-rosin-soft text-ink shadow-[0_0_0_4px_color-mix(in_srgb,var(--c-rosin)_30%,transparent)]' : 'border-line bg-surface',
              selectable && manualId === s.id ? '!border-accent !bg-accent-soft' : '',
            ].join(' ')
            return (
              <div key={s.id} className="flex flex-col">
                {selectable ? (
                  <button type="button" className={cls} aria-pressed={manualId === s.id} aria-label={t.tuner.stringButton(s.solfege, s.noteName)} onClick={() => setManualId(s.id)}>
                    {body}
                  </button>
                ) : (
                  <div className={cls} aria-current={active ? 'true' : undefined} role="img" aria-label={t.tuner.stringButton(s.solfege, s.noteName) + (active ? t.tuner.detectedSuffix : '')}>
                    {body}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => void playString(s)}
                  aria-pressed={playing === s.id}
                  aria-label={playing === s.id ? t.tuner.stopReference : t.tuner.referenceFor(s.solfege, s.noteName)}
                  className="flex min-h-11 items-center justify-center gap-1.5 rounded-b-[var(--radius-md)] border-2 border-t-0 border-line bg-surface-2 text-sm font-semibold text-accent hover:bg-accent-soft"
                >
                  {playing === s.id ? <StopIcon size={18} /> : <SpeakerIcon size={20} />}
                  <span className="sr-only sm:not-sr-only">{playing === s.id ? t.common.stop : t.tuner.listen}</span>
                </button>
              </div>
            )
          })}
        </div>
        <p className="mt-2 text-sm text-ink-soft">
          {t.tuner.a4Label}: <strong>{a4} {t.common.hz}</strong>
        </p>
      </section>

      {!compact && (
        <Notice tone="warn" title={t.tuner.safetyTitle}>
          {t.tuner.safetyBody}
        </Notice>
      )}
    </div>
  )
}
