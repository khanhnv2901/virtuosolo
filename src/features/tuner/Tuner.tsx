import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { MicGate } from '../../audio/MicGate'
import { unlockAudio } from '../../audio/engine'
import { Drone, playReferenceTone, type ToneHandle } from '../../audio/synth/synth'
import { useMicPitch } from '../../audio/useMicPitch'
import { useWakeLock } from '../../audio/useWakeLock'
import { useReportSounding, type SoundingProps } from '../../audio/useReportSounding'
import { correctionArrow } from '../../audio/pitch/direction'
import { LOCK_DURATION_MS, createStabilityState, pushStability, type StabilityState } from '../../audio/pitch/stability'
import { ArrowDownIcon, ArrowUpIcon, Button, CheckIcon, ControlTray, InfoIcon, InstrumentFaceplate, NoteLabel, Notice, PlayIcon, Segmented, SpeakerIcon, StopIcon } from '../../design'
import { t, noteName as fmtNote, stringName as fmtString } from '../../i18n'
import { midiToHz } from '../../music/notes'
import { VIOLIN_STRINGS, nearestString, type ViolinString } from '../../music/violin'
import { useProgress } from '../../store/progress'
import { Gauge } from './Gauge'
import { StabilityRibbon } from './StabilityRibbon'
import { verdictFor, verdictTone, type Verdict } from './verdict'

type Mode = 'auto' | 'manual'
/** look = Nhìn (kim trực tiếp), self = Tự nghe (ẩn kim, hiện kết quả sau), listen = Nghe (âm nền, không kim) */
export type TunerFeedback = 'look' | 'self' | 'listen'

/** Quá ngưỡng này (cent) so với dây gần nhất → coi là một nốt khác, không phải dây chạy lệch. */
const FAR_CENTS = 100

const verdictText = (): Record<Verdict, string> => ({
  'in-tune': t.tuner.inTune,
  'near-low': t.tuner.nearLow,
  'near-high': t.tuner.nearHigh,
  low: t.tuner.tooLow,
  high: t.tuner.tooHigh,
})

export interface TunerProps extends SoundingProps {
  initialFeedback?: TunerFeedback
  /** Bản gọn khi nhúng trong bài học */
  compact?: boolean
  /** Hiện tiêu đề trang (h1) — tự thu gọn khi đang nghe để gauge + dây vừa một màn hình */
  pageHeader?: boolean
}

export function Tuner({ initialFeedback = 'look', compact = false, pageHeader = false, onSounding }: TunerProps) {
  const settings = useProgress((s) => s.settings)
  const { a4, tolGood, tolNear } = settings
  const mic = useMicPitch(a4)
  const [mode, setMode] = useState<Mode>('auto')
  const [feedback, setFeedback] = useState<TunerFeedback>(initialFeedback)
  const [manualId, setManualId] = useState<ViolinString['id']>('A')
  const [playing, setPlaying] = useState<ViolinString['id'] | null>(null)
  const [droneOn, setDroneOn] = useState(false)
  const toneRef = useRef<ToneHandle | null>(null)
  const droneRef = useRef<Drone | null>(null)
  const playTimer = useRef<number>(0)

  const listening = mic.state === 'listening'
  useWakeLock(listening || droneOn)
  const stopTones = useCallback(() => {
    toneRef.current?.stop()
    droneRef.current?.stop()
    window.clearTimeout(playTimer.current)
    setPlaying(null)
    setDroneOn(false)
  }, [])
  useReportSounding(onSounding, droneOn || playing !== null, stopTones)

  useEffect(
    () => () => {
      toneRef.current?.stop()
      droneRef.current?.stop()
      window.clearTimeout(playTimer.current)
    },
    [],
  )

  // Vào chế độ Nghe thì tắt micro; rời chế độ Nghe thì tắt âm nền (trong onChange bên dưới).
  const stopMic = mic.stop
  useEffect(() => {
    if (feedback === 'listen') stopMic()
  }, [feedback, stopMic])

  useEffect(() => {
    const onHide = () => {
      if (document.hidden) {
        droneRef.current?.stop()
        setDroneOn(false)
      }
    }
    document.addEventListener('visibilitychange', onHide)
    return () => document.removeEventListener('visibilitychange', onHide)
  }, [])

  const reading = mic.reading
  const manualString = VIOLIN_STRINGS.find((s) => s.id === manualId) as ViolinString
  const manualSelect = mode === 'manual' || feedback === 'listen'

  // Dây mục tiêu + độ lệch cent.
  const match = useMemo(() => {
    if (!reading) return null
    if (mode === 'manual') {
      const target = midiToHz(manualString.midi, a4)
      return { string: manualString, cents: 1200 * Math.log2(reading.hz / target) }
    }
    return nearestString(reading.hz, a4, Infinity)
  }, [reading, mode, manualString, a4])

  // Tự nhận dây: nếu nốt cách dây gần nhất > 100 cent thì đó không phải "dây lệch" mà là một nốt khác —
  // hiện tên nốt đang nghe thay vì lời khuyên vặn lên/xuống.
  const far = mode === 'auto' && !!match && !!reading && Math.abs(match.cents) > FAR_CENTS
  const verdict = match && !far ? verdictFor(match.cents, tolGood, tolNear) : null
  const tone = verdict ? verdictTone(verdict) : 'idle'
  const roundedCents = match ? Math.round(match.cents) : 0

  // "Tự nghe": ghi nốt gần nhất; chỉ hiện kết quả SAU KHI nốt kết thúc.
  const lastMatchRef = useRef<{ name: string; cents: number; far?: boolean } | null>(null)
  const [selfResult, setSelfResult] = useState<{ name: string; cents: number; far?: boolean } | null>(null)
  useEffect(() => {
    if (match) {
      lastMatchRef.current = far && reading ? { name: `${fmtNote(reading)} (${reading.name})`, cents: 0, far: true } : { name: `${fmtString(match.string.id)} (${match.string.noteName})`, cents: Math.round(match.cents) }
    } else if (lastMatchRef.current) {
      setSelfResult(lastMatchRef.current)
      lastMatchRef.current = null
    }
  }, [match, far, reading])

  const looking = feedback === 'look'
  const selfMode = feedback === 'self'
  // Mọi thứ lộ ra ngoài (chip sáng, aria-live, Hz, dải ổn định, khoá chuẩn) chỉ khi ở chế độ Nhìn.
  const revealLive = looking

  // Theo dõi ổn định cao độ 3 giây và xác nhận "đã chuẩn" liên tục ≥ 700 ms (chỉ trong chế độ Nhìn).
  const [stability, setStability] = useState<{ state: StabilityState; nowMs: number }>(() => ({
    state: createStabilityState(),
    nowMs: 0,
  }))
  const liveCents = revealLive && listening && match && !far ? match.cents : null
  const liveStringId = revealLive && listening && match && !far ? match.string.id : null
  useEffect(() => {
    const id = window.setTimeout(() => {
      if (!revealLive || !listening) {
        setStability({ state: createStabilityState(), nowMs: 0 })
        return
      }
      const now = performance.now()
      setStability((prev) => ({ state: pushStability(prev.state, now, liveCents, tolGood, liveStringId), nowMs: now }))
    }, 0)
    return () => window.clearTimeout(id)
  }, [revealLive, listening, reading, liveCents, liveStringId, tolGood])

  useEffect(() => {
    if (!revealLive || !listening || liveCents === null || Math.abs(liveCents) > tolGood) return
    const since = stability.state.inTuneSince
    if (since === null || stability.state.locked) return
    const wait = Math.max(0, LOCK_DURATION_MS - (performance.now() - since))
    const id = window.setTimeout(() => {
      const now = performance.now()
      setStability((prev) => ({ state: pushStability(prev.state, now, liveCents, tolGood, liveStringId), nowMs: now }))
    }, wait + 10)
    return () => window.clearTimeout(id)
  }, [revealLive, listening, liveCents, liveStringId, tolGood, stability.state.inTuneSince, stability.state.locked])

  const locked = revealLive && listening && stability.state.locked

  // aria-live có tiết lưu: tối đa 1 lần / 1,5 s.
  const farText = far && reading && match ? t.tuner.farFromString(fmtNote(reading), fmtString(match.string.id), Math.round(match.cents)) : ''
  const farHint = far && match ? t.tuner.farHint(match.cents < 0, match.string.id, fmtString(match.string.id)) : ''
  const announceText = revealLive ? (farText ? `${farText}. ${farHint}` : (match && verdict ? `${fmtString(match.string.id)}. ${verdictText()[verdict]}` : '')) : ''
  const announceRef = useRef('')
  const [announce, setAnnounce] = useState('')
  useEffect(() => {
    announceRef.current = announceText
  }, [announceText])
  useEffect(() => {
    const id = window.setInterval(() => setAnnounce((cur) => (cur === announceRef.current ? cur : announceRef.current)), 1500)
    return () => window.clearInterval(id)
  }, [])
  const selfAnnounce =
    selfMode && !match && selfResult ? (selfResult.far ? t.tuner.selfResultFar(selfResult.name) : `${t.tuner.selfResult(selfResult.name, selfResult.cents)}. ${verdictText()[verdictFor(selfResult.cents, tolGood, tolNear)]}`) : ''

  async function playString(s: ViolinString) {
    toneRef.current?.stop()
    window.clearTimeout(playTimer.current)
    if (playing === s.id) {
      setPlaying(null)
      return
    }
    // Chỉ một âm mẫu tại một thời điểm: bật âm mẫu thì tắt âm nền.
    droneRef.current?.stop()
    setDroneOn(false)
    const ctx = await unlockAudio()
    toneRef.current = playReferenceTone(ctx, midiToHz(s.midi, a4), 3)
    setPlaying(s.id)
    playTimer.current = window.setTimeout(() => setPlaying(null), 3300)
  }

  async function toggleDrone() {
    if (droneOn) {
      droneRef.current?.stop()
      setDroneOn(false)
      return
    }
    // Bật âm nền thì tắt âm mẫu đang phát.
    toneRef.current?.stop()
    window.clearTimeout(playTimer.current)
    setPlaying(null)
    const ctx = await unlockAudio()
    if (!droneRef.current) droneRef.current = new Drone(ctx)
    droneRef.current.start(midiToHz(manualString.midi, a4), false)
    setDroneOn(true)
  }

  function selectString(id: ViolinString['id']) {
    setManualId(id)
    // Chạm một dây khi đang tự nhận → chuyển sang chọn tay với dây đó.
    if (feedback !== 'listen' && mode === 'auto') setMode('manual')
    const s = VIOLIN_STRINGS.find((x) => x.id === id) as ViolinString
    if (droneOn) droneRef.current?.update(midiToHz(s.midi, a4), false)
  }

  // Chip chỉ sáng khi người dùng được phép thấy kết quả (Nhìn), hoặc là dây đang chọn (thủ công/Nghe).
  const highlightedId = manualSelect ? manualId : revealLive && listening && !far ? match?.string.id : undefined
  const bigName = match ? match.string : mode === 'manual' ? manualString : null
  const showHeading = pageHeader && !(listening && !compact)

  return (
    <div className="grid gap-3 short:grid-cols-2 short:grid-rows-[auto_1fr] short:items-start short:gap-x-6 short:gap-y-3">
      {pageHeader && <h1 className={showHeading ? 'short:hidden' : 'sr-only'}>{t.tuner.title}</h1>}
      {pageHeader && !listening && (
        <p className="-mt-1 min-h-[5.4rem] max-w-prose text-ink-soft sm:min-h-[3.6rem] short:hidden">{feedback === 'listen' ? t.tuner.introListen : feedback === 'self' ? t.tuner.introSelf : t.tuner.intro}</p>
      )}

      {/* A — điều khiển */}
      <ControlTray padding="none" className="flex flex-wrap items-center gap-2 p-2 sm:p-2.5 short:col-start-2 short:row-start-1 short:flex-col short:items-stretch">
        <Segmented
          label={t.tuner.feedbackLabel}
          value={feedback}
          onChange={(f) => {
            setFeedback(f)
            setSelfResult(null)
            if (f !== 'listen') {
              droneRef.current?.stop()
              setDroneOn(false)
            } else {
              toneRef.current?.stop()
              window.clearTimeout(playTimer.current)
              setPlaying(null)
            }
          }}
          options={[
            // Trang riêng đã có một câu mô tả theo chế độ (intro): không lặp lại bằng chú thích dưới nút chọn.
            { value: 'look', label: t.tuner.feedbackLook, hint: pageHeader || listening ? undefined : t.tuner.feedbackLookHint },
            { value: 'self', label: t.tuner.feedbackSelf, hint: pageHeader || listening ? undefined : t.tuner.feedbackSelfHint },
            { value: 'listen', label: t.tuner.feedbackListen, hint: pageHeader ? undefined : t.tuner.feedbackListenHint },
          ]}
        />
        <div className="flex flex-wrap items-center gap-2">
          {/* Ở chế độ Nghe vẫn giữ chỗ (ẩn) của hàng này để khối bốn dây không nhảy khi đổi chế độ. */}
          <div className={feedback === 'listen' ? 'invisible' : undefined} aria-hidden={feedback === 'listen' || undefined} inert={feedback === 'listen' || undefined}>
            <Segmented
              label={t.tuner.modeLabel}
              value={mode}
              onChange={setMode}
              options={[
                { value: 'auto', label: t.tuner.modeAuto },
                { value: 'manual', label: t.tuner.modeManual },
              ]}
            />
          </div>
          {listening && (
            <Button variant="secondary" onClick={mic.stop} icon={<StopIcon size={18} />}>
              {t.mic.stopListening}
            </Button>
          )}
        </div>
      </ControlTray>

      {/* B — hiển thị */}
      <div className="short:col-start-1 short:row-span-2 short:row-start-1">
        {feedback === 'listen' ? (
          <InstrumentFaceplate padding="sm" className="smooth-panel flex min-h-[21.5rem] sm:min-h-[23.5rem] flex-col items-center justify-center text-center short:min-h-0">
            <p className="font-num text-[4.5rem] leading-none sm:text-[6rem] short:text-[3.5rem]">
              {manualString.id}
              <span className="ml-1 align-top text-2xl text-ink-soft">{manualString.noteName.slice(1)}</span>
            </p>
            <p className="font-display text-lg text-ink-soft">
              {fmtString(manualString.id)} · {manualString.noteName}
            </p>
            <Button className="mt-4" size="lg" onClick={() => void toggleDrone()} icon={droneOn ? <StopIcon /> : <PlayIcon />}>
              {droneOn ? t.tuner.listenStop : t.tuner.listenStart}
            </Button>
            <p role="status" className="mt-3 text-sm text-ink-soft">
              {droneOn ? t.tuner.listenPlaying(fmtString(manualString.id), manualString.noteName) : t.tuner.listenPick}
            </p>
          </InstrumentFaceplate>
        ) : (
          <InstrumentFaceplate
            locked={locked}
            padding="sm"
            // Khi đang nghe, chiều cao tối thiểu bằng nội dung đầy đủ của chế độ "Nhìn" để đổi Nhìn ↔ Tự nghe không làm khối dây nhích;
            // lúc chưa bật micro giữ thấp hơn để nút "Bật micro" nằm trên thanh điều hướng ở màn 390×844.
            className={`smooth-panel short:min-h-0 ${listening ? 'min-h-[23rem] sm:min-h-[25rem]' : 'flex min-h-[21.5rem] flex-col justify-center sm:min-h-[23.5rem]'}`}
          >
          <MicGate state={mic.state} onStart={mic.start}>
            {looking ? (
              <div>
                <Gauge
                  className="mx-auto block w-full max-w-[16rem] sm:max-w-[17rem] short:max-w-[14rem]"
                  cents={match && !far ? match.cents : null}
                  tolGood={tolGood}
                  tolNear={tolNear}
                  tone={tone}
                  locked={locked}
                  ariaLabel={far ? farText : match && verdict ? t.tuner.gaugeAria(match.string.noteName, roundedCents, locked ? t.tuner.lockedInTune : verdictText()[verdict]) : t.tuner.noSignal}
                />
                <div className="-mt-2 text-center">
                  <p className="font-num text-[4rem] leading-none sm:text-[4.75rem] short:text-[3rem]" aria-hidden="true">
                    {far && reading ? <NoteLabel letter={reading.letter} octave={reading.octave} /> : bigName ? bigName.id : '–'}
                    {!far && bigName && <span className="ml-1 align-top text-2xl text-ink-soft">{bigName.noteName.slice(1)}</span>}
                  </p>
                  <p className="font-display text-lg text-ink-soft">
                    {far ? farText : bigName ? `${fmtString(bigName.id)} · ${bigName.noteName}` : mic.silentTooLong ? t.mic.listeningNoSignal : t.tuner.noSignal}
                    {reading && (
                      <span className="ml-2 font-num text-sm text-ink-faint" data-testid="tuner-hz">
                        · {t.tuner.hzValue(reading.hz)}
                      </span>
                    )}
                  </p>
                  <div
                    data-locked={locked ? 'true' : undefined}
                    className={[
                      'smooth-panel mx-auto mt-1.5 inline-flex min-h-11 items-center gap-2 rounded-full border-2 px-4 text-base font-bold sm:text-lg',
                      tone === 'good' && 'border-good bg-good-soft text-good',
                      tone === 'near' && 'border-near bg-near-soft text-near',
                      tone === 'bad' && 'border-bad bg-bad-soft text-bad',
                      tone === 'idle' && 'border-line bg-surface-2 text-ink-faint',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    {far && <InfoIcon size={20} />}
                    {verdict === 'in-tune' && <CheckIcon size={20} />}
                    {/* Quy ước chung với "Nhìn" và báo cáo bài tập: thấp → ↑, cao → ↓ */}
                    {verdict && verdict !== 'in-tune' && (correctionArrow(match?.cents ?? 0) === 'up' ? <ArrowUpIcon size={20} /> : <ArrowDownIcon size={20} />)}
                    <span>{far && match ? t.tuner.farPillLabel(fmtString(match.string.id), Math.round(match.cents)) : locked ? t.tuner.lockedInTune : verdict ? verdictText()[verdict] : t.tuner.noSignal}</span>
                    {match && !far && <span className="font-num text-sm font-semibold opacity-80">{t.tuner.centsLabel(roundedCents)}</span>}
                  </div>
                  {far && match && (
                    <p className={['mx-auto mt-1.5 max-w-sm text-sm font-semibold', match.string.id === 'E' && match.cents > 0 ? 'text-bad' : 'text-ink'].join(' ')}>{farHint}</p>
                  )}
                  <StabilityRibbon samples={stability.state.samples} nowMs={stability.nowMs} tolGood={tolGood} locked={locked} />
                </div>
              </div>
            ) : (
              <div className="grid min-h-[20rem] sm:min-h-[21.5rem] place-content-center rounded-[var(--radius-md)] border border-dashed border-line bg-surface-2 p-5 text-center short:min-h-0">
                {/* Tự nghe: khi có âm thanh thì KHÔNG lộ dây, nốt, Hz hay cent. */}
                {match ? (
                  <p className="text-ink-soft">{t.tuner.selfHidden}</p>
                ) : selfResult ? (
                  <>
                    {selfResult.far ? (
                      <p className="font-display text-2xl">{t.tuner.selfResultFar(selfResult.name)}</p>
                    ) : (
                      <>
                        <p className="font-display text-2xl">{t.tuner.selfResult(selfResult.name, selfResult.cents)}</p>
                        <p className="mt-2 text-lg font-semibold">{verdictText()[verdictFor(selfResult.cents, tolGood, tolNear)]}</p>
                      </>
                    )}
                  </>
                ) : (
                  <p className="text-ink-soft">{t.mic.listeningNoSignal}</p>
                )}
              </div>
            )}
            {!compact && (
              <div
                className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface-2"
                role="meter"
                aria-label={t.tuner.levelLabel}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(mic.level * 100)}
              >
                <div className="h-full bg-rosin transition-[width] duration-100" style={{ width: `${mic.level * 100}%` }} />
              </div>
            )}
          </MicGate>
          </InstrumentFaceplate>
        )}
        <div aria-live="polite" className="sr-only">
          {announceText ? announce : selfAnnounce}
        </div>
      </div>

      {/* C — bốn dây (luôn hiện để chọn dây; ở chế độ Nghe ẩn nút âm mẫu 3 giây tránh trùng với âm nền) */}
      <section aria-label={t.tuner.stringsLabel} className="short:col-start-2 short:row-start-2">
        <ControlTray padding="none" className="p-2 sm:p-3">
        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          {VIOLIN_STRINGS.map((s) => {
            const active = highlightedId === s.id
            const detected = revealLive && listening && !far && match?.string.id === s.id
            const showRefBtn = feedback !== 'listen'
            const body = (
              <>
                <span className="font-num text-3xl leading-none sm:text-4xl">{s.id}</span>{' '}
                <span className="text-xs text-ink-soft">
                  {fmtString(s.id)} · {s.noteName}
                </span>
              </>
            )
            const chosen = manualSelect && manualId === s.id
            // Tên truy cập phải chứa đúng chữ đang hiện trên nút (WCAG 2.5.3).
            const visibleName = `${s.id} ${fmtString(s.id)} · ${s.noteName}`
            const cls = [
              'flex min-h-[4.25rem] flex-col items-center justify-center gap-0.5 border-2 px-1 py-2 transition-colors',
              showRefBtn ? 'rounded-t-[var(--radius-md)]' : 'rounded-[var(--radius-md)]',
              active ? 'border-rosin bg-rosin-soft text-ink' : 'border-line bg-surface hover:border-accent',
              chosen ? '!border-accent !bg-accent-soft' : '',
            ].join(' ')
            return (
              // Vòng sáng bọc cả thẻ dây lẫn nút "Nghe" bên dưới (không chỉ nửa trên).
              <div
                key={s.id}
                className={['flex flex-col rounded-[var(--radius-md)]', active || chosen ? 'shadow-[0_0_0_4px_color-mix(in_srgb,var(--c-rosin)_35%,transparent)]' : ''].join(' ')}
              >
                <button
                  type="button"
                  className={cls}
                  aria-pressed={manualSelect ? chosen : undefined}
                  aria-label={manualSelect ? t.tuner.stringButton(visibleName) : t.tuner.pickString(visibleName) + (detected ? t.tuner.detectedSuffix : '')}
                  onClick={() => selectString(s.id)}
                >
                  {body}
                </button>
                {showRefBtn && (
                  <button
                    type="button"
                    onClick={() => void playString(s)}
                    aria-pressed={playing === s.id}
                    aria-label={playing === s.id ? t.tuner.stopReference : t.tuner.referenceFor(fmtString(s.id), s.noteName)}
                    className="flex min-h-11 items-center justify-center gap-1.5 rounded-b-[var(--radius-md)] border-2 border-t-0 border-line bg-surface-2 text-sm font-semibold text-accent hover:bg-accent-soft"
                  >
                    {playing === s.id ? <StopIcon size={18} /> : <SpeakerIcon size={20} />}
                    <span className="sr-only sm:not-sr-only">{playing === s.id ? t.common.stop : t.tuner.listen}</span>
                  </button>
                )}
              </div>
            )
          })}
        </div>
        </ControlTray>
        {!compact && (
          <p className="mt-2 text-sm text-ink-soft short:hidden">
            {t.tuner.a4Label}: <strong>{a4} {t.common.hz}</strong>
          </p>
        )}
      </section>
      {!compact && looking && (
        // Dưới cả mục bốn dây (ngoài thẻ đồng hồ và ngoài mục dây) để bốn dây không nhích khi đổi Nhìn ↔ Tự nghe.
        <p className="mt-1 text-sm text-ink-soft short:hidden" data-testid="cent-explain">
          {t.cent.explain}
        </p>
      )}

      {!compact && (
        <div className="short:hidden">
          <Notice tone="warn" title={t.tuner.safetyTitle}>
            {t.tuner.safetyBody}
          </Notice>
        </div>
      )}
    </div>
  )
}
