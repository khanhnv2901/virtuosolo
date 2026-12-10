import { useCallback, useEffect, useRef, useState } from 'react'
import { MicGate } from '../../audio/MicGate'
import { MetronomePlayer } from '../../audio/metronome/player'
import { METERS, NO_ACCENT_ID, type Meter } from '../../audio/metronome/scheduler'
import { DEFAULT_TRACKER_OPTIONS } from '../../audio/pitch/detector'
import { NoteLock } from '../../audio/pitch/noteLock'
import {
  analyzeVibrato,
  rateBand,
  rateMatches,
  targetRateHz,
  widthBand,
  type VibratoFrame,
  type VibratoStats,
} from '../../audio/pitch/vibrato'
import { useMicPitch } from '../../audio/useMicPitch'
import { useReportSounding, type SoundingProps } from '../../audio/useReportSounding'
import { useWakeLock } from '../../audio/useWakeLock'
import { Button, CheckIcon, ControlTray, InfoIcon, InstrumentFaceplate, Notice, PlayIcon, Segmented, Slider, StopIcon } from '../../design'
import { noteName as fmtNote, t } from '../../i18n'
import { hzToPitch, midiToHz } from '../../music/notes'
import { useProgress } from '../../store/progress'
import { PitchChart } from './PitchChart'

export type VibratoMode = 'free' | 'beat'
export type Pulses = 2 | 3 | 4

export const VIBRATO_MIN_BPM = 40
export const VIBRATO_MAX_BPM = 100
/** Sau chừng này micro mở liên tục thì nhắc nghỉ (SPEC §12.3). */
export const BREAK_AFTER_MS = 5 * 60 * 1000
const BUFFER_SECONDS = 5
const STATS_EVERY_MS = 200
/** Giữ số đo cuối thêm chừng này (ms) khi một lần phân tích tạm không thấy dao động, để số không nhấp nháy. */
const HOLD_MS = 900
const ANNOUNCE_EVERY_MS = 1500
const PULSES: readonly Pulses[] = [2, 3, 4]

const clampBpm = (v: number): number => Math.min(VIBRATO_MAX_BPM, Math.max(VIBRATO_MIN_BPM, Math.round(v)))

export interface VibratoMeterProps extends SoundingProps {
  /** Có giá trị → mở ở chế độ theo nhịp với tốc độ này (bài học nhúng) */
  initialBpm?: number
  initialPulses?: Pulses
  /** Bản gọn khi nhúng trong bài học */
  compact?: boolean
}

interface Shown {
  stats: VibratoStats | null
  /** Có tiếng trong ~0,5 giây gần nhất */
  voiced: boolean
  note: string | null
}

export function VibratoMeter({ initialBpm, initialPulses = 2, compact = false, onSounding }: VibratoMeterProps) {
  const a4 = useProgress((s) => s.settings.a4)
  const [mode, setMode] = useState<VibratoMode>(initialBpm !== undefined ? 'beat' : 'free')
  const [bpm, setBpmState] = useState(clampBpm(initialBpm ?? 60))
  const [pulses, setPulses] = useState<Pulses>(PULSES.includes(initialPulses) ? initialPulses : 2)
  const [clickOn, setClickOn] = useState(false)
  const [shown, setShown] = useState<Shown>({ stats: null, voiced: false, note: null })
  const [announce, setAnnounce] = useState('')
  const [needBreak, setNeedBreak] = useState(false)

  const framesRef = useRef<VibratoFrame[]>([])
  const lastVoicedRef = useRef<{ at: number; letter: string; octave: number } | null>(null)
  const goodRef = useRef<{ at: number; stats: VibratoStats } | null>(null)
  const listenSinceRef = useRef<number | null>(null)
  const playerRef = useRef<MetronomePlayer | null>(null)
  const bpmRef = useRef(bpm)
  const startingRef = useRef(false)
  const mountedRef = useRef(true)
  const lockRef = useRef(new NoteLock())
  if (playerRef.current === null) playerRef.current = new MetronomePlayer()

  const mic = useMicPitch(a4, {
    publish: false,
    // Không làm trơn: bộ lọc trung vị 5 khung sẽ làm dẹt dao động 5–7 Hz (SPEC §12.2).
    tracker: { medianSize: 1 },
    onFrame: (f) => {
      const r = f.reading
      const voiced = r !== null && r.rms >= DEFAULT_TRACKER_OPTIONS.rmsGate
      const frames = framesRef.current
      // Cent so với nốt đã khoá trong suốt đoạn có tiếng (không nhảy sang nốt bên cạnh khi rung rộng).
      const cents = lockRef.current.update(f.time, voiced ? r.hz : null, a4)
      frames.push({ t: f.time, cents })
      const locked = lockRef.current.midi
      if (voiced && locked !== null) {
        const p = hzToPitch(midiToHz(locked, a4), a4)
        lastVoicedRef.current = { at: performance.now(), letter: p.letter, octave: p.octave }
      }
      // Cắt bớt khung cũ theo lô để không dịch mảng mỗi khung.
      if (frames.length > 600 && (frames[0] as VibratoFrame).t < f.time - BUFFER_SECONDS) {
        const keepFrom = frames.findIndex((x) => x.t >= f.time - BUFFER_SECONDS)
        if (keepFrom > 0) frames.splice(0, keepFrom)
      }
    },
  })
  const listening = mic.state === 'listening'
  const micStop = mic.stop
  useWakeLock(listening)

  const stopClick = useCallback(() => {
    playerRef.current?.stop()
    setClickOn(false)
  }, [])
  useReportSounding(onSounding, clickOn, stopClick)

  // Phân tích định kỳ (5 lần/giây) thay vì mỗi khung hình.
  useEffect(() => {
    if (!listening) {
      framesRef.current = []
      lockRef.current.reset()
      goodRef.current = null
      lastVoicedRef.current = null
      listenSinceRef.current = null
      // Dọn trạng thái sau khi micro đóng (hoãn để không setState đồng bộ trong effect).
      const id = window.setTimeout(() => {
        setShown({ stats: null, voiced: false, note: null })
        setAnnounce('')
        setNeedBreak(false)
      }, 0)
      return () => window.clearTimeout(id)
    }
    listenSinceRef.current = performance.now()
    const id = window.setInterval(() => {
      const now = performance.now()
      const fresh = analyzeVibrato(framesRef.current)
      if (fresh) goodRef.current = { at: now, stats: fresh }
      const good = goodRef.current && now - goodRef.current.at < HOLD_MS ? goodRef.current.stats : null
      const lv = lastVoicedRef.current
      const voiced = lv !== null && now - lv.at < 500
      const note = lv !== null && now - lv.at < 1500 ? fmtNote(lv) : null
      setShown((cur) => (cur.stats === good && cur.voiced === voiced && cur.note === note ? cur : { stats: good, voiced, note }))
      if (listenSinceRef.current !== null && now - listenSinceRef.current >= BREAK_AFTER_MS) setNeedBreak(true)
    }, STATS_EVERY_MS)
    return () => window.clearInterval(id)
  }, [listening])

  // Nhịp đếm: dừng khi rời chế độ theo nhịp, khi tab ẩn, khi rời trang.
  useEffect(() => {
    if (mode !== 'beat') {
      playerRef.current?.stop()
      const id = window.setTimeout(() => setClickOn(false), 0)
      return () => window.clearTimeout(id)
    }
  }, [mode])
  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])
  useEffect(() => {
    const player = playerRef.current
    const onHide = () => {
      if (document.hidden) {
        player?.stop()
        setClickOn(false)
      }
    }
    document.addEventListener('visibilitychange', onHide)
    return () => {
      document.removeEventListener('visibilitychange', onHide)
      player?.stop()
    }
  }, [])

  const setBpm = useCallback((v: number) => {
    const b = clampBpm(v)
    bpmRef.current = b
    setBpmState(b)
    playerRef.current?.setBpm(b)
  }, [])

  const toggleClick = useCallback(async () => {
    if (startingRef.current) return
    const p = playerRef.current as MetronomePlayer
    if (clickOn) {
      stopClick()
      return
    }
    startingRef.current = true
    try {
      await p.start(bpmRef.current, METERS.find((m) => m.id === NO_ACCENT_ID) as Meter)
      // Rời trang (hoặc tab ẩn) trong lúc chờ mở audio: tắt nhịp đếm ngay, không để chạy mồ côi.
      if (!mountedRef.current || document.hidden) p.stop()
      else setClickOn(true)
    } finally {
      startingRef.current = false
    }
  }, [clickOn, stopClick])

  const { stats, voiced, note } = shown
  const target = targetRateHz(bpm, pulses)
  const beatMode = mode === 'beat'
  const rb = stats ? rateBand(stats.rateHz) : null
  const wb = stats ? widthBand(stats.widthCents) : null
  const rateText = stats ? t.vibrato.rateValue(stats.rateHz) : '–'
  const widthText = stats ? t.vibrato.widthValue(stats.widthCents) : '–'
  const regText = stats ? (stats.regular ? t.vibrato.regular : t.vibrato.irregular) : '–'
  const statusText = stats ? '' : voiced ? t.vibrato.noVibrato : t.vibrato.needNote
  const diff = stats ? stats.rateHz - target : 0
  const matched = stats !== null && rateMatches(stats.rateHz, target)

  // aria-live có tiết lưu (1,5 s), chỉ đọc khi có số đo.
  const announceText = stats ? t.vibrato.summary(rateText, widthText, regText) : ''
  const announceRef = useRef('')
  useEffect(() => {
    announceRef.current = announceText
  }, [announceText])
  useEffect(() => {
    if (!listening) return
    const id = window.setInterval(() => setAnnounce((cur) => (cur === announceRef.current ? cur : announceRef.current)), ANNOUNCE_EVERY_MS)
    return () => window.clearInterval(id)
  }, [listening])

  const tile = (label: string, value: string, testId: string, unitless?: boolean) => (
    <div className="min-w-0 rounded-[var(--radius-md)] border border-line bg-surface-2 px-2 py-2 text-center">
      <p className="text-xs font-semibold text-ink-soft sm:text-sm">{label}</p>
      <p className={['font-num leading-tight', unitless ? 'text-xl sm:text-2xl' : 'text-xl sm:text-3xl'].join(' ')} data-testid={testId}>
        {value}
      </p>
    </div>
  )

  const hintLine = (key: string, ok: boolean, text: string) => (
    <li key={key} className="flex items-start gap-2">
      <span className={['mt-0.5 shrink-0', ok ? 'text-good' : 'text-near'].join(' ')}>{ok ? <CheckIcon size={18} /> : <InfoIcon size={18} />}</span>
      <span>{text}</span>
    </li>
  )

  return (
    <div className="grid gap-3 short:grid-cols-2 short:items-start short:gap-x-6">
      {/* A — điều khiển */}
      <ControlTray padding="none" className="order-2 space-y-3 p-2 sm:p-3 short:col-start-2">
        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            label={t.vibrato.modeLabel}
            value={mode}
            onChange={setMode}
            options={[
              { value: 'free', label: t.vibrato.modeFree, hint: compact ? undefined : t.vibrato.modeFreeHint },
              { value: 'beat', label: t.vibrato.modeBeat, hint: compact ? undefined : t.vibrato.modeBeatHint },
            ]}
          />
          {listening && (
            <Button variant="secondary" onClick={micStop} icon={<StopIcon size={18} />}>
              {t.mic.stopListening}
            </Button>
          )}
        </div>
        {beatMode && (
          <div className="space-y-3">
            <Slider label={t.vibrato.tempoLabel} value={bpm} min={VIBRATO_MIN_BPM} max={VIBRATO_MAX_BPM} onChange={setBpm} />
            <Segmented label={t.vibrato.pulsesLabel} value={pulses} onChange={setPulses} options={PULSES.map((n) => ({ value: n, label: t.vibrato.pulsesOption(n) }))} />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-ink-soft">
                {t.vibrato.targetLabel}:{' '}
                <strong className="font-num text-ink" data-testid="vibrato-target">
                  {t.vibrato.targetValue(target)}
                </strong>
              </p>
              <Button variant="secondary" onClick={() => void toggleClick()} aria-pressed={clickOn} icon={clickOn ? <StopIcon size={18} /> : <PlayIcon size={18} />}>
                {clickOn ? t.vibrato.metronomeStop : t.vibrato.metronomeStart}
              </Button>
            </div>
            <p className="text-sm text-ink-soft">{t.vibrato.headphones}</p>
          </div>
        )}
      </ControlTray>

      {/* B — đồ thị và số đo */}
      <div className="order-1 short:col-start-1 short:row-span-2 short:row-start-1">
        <InstrumentFaceplate padding="sm" className="smooth-panel">
          <MicGate state={mic.state} onStart={mic.start}>
            <div className="space-y-3">
              <div className="relative">
                <p className="sr-only" id="vibrato-chart-desc">
                  {t.vibrato.chartAria}
                </p>
                <div role="img" aria-label={t.vibrato.chartLabel} aria-describedby="vibrato-chart-desc">
                  <PitchChart framesRef={framesRef} active={listening} className={['block w-full', compact ? 'h-40' : 'h-44 sm:h-60'].join(' ')} />
                </div>
                <span className="pointer-events-none absolute right-2 top-1 rounded-full bg-surface/80 px-2 py-0.5 font-num text-sm font-semibold" data-testid="vibrato-note">
                  <span className="sr-only">{t.vibrato.noteCorner}: </span>
                  {note ?? '–'}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {tile(t.vibrato.rateLabel, rateText, 'vibrato-rate')}
                {tile(t.vibrato.widthLabel, widthText, 'vibrato-width')}
                {tile(t.vibrato.regularityLabel, regText, 'vibrato-regularity', true)}
              </div>

              {stats ? (
                <ul className="space-y-1.5 text-sm" data-testid="vibrato-hints">
                  {rb && hintLine('rate', rb === 'ok', t.vibrato.rateHint[rb])}
                  {wb && hintLine('width', wb === 'good', t.vibrato.widthHint[wb])}
                  {hintLine('reg', stats.regular, stats.regular ? t.vibrato.regularHint.yes : t.vibrato.regularHint.no)}
                  {stats.topCents > 10 && hintLine('top', false, t.vibrato.topHint(stats.topCents))}
                </ul>
              ) : (
                <p className="rounded-full border-2 border-line bg-surface-2 px-4 py-2 text-center font-semibold text-ink-soft" data-testid="vibrato-status">
                  {statusText}
                </p>
              )}

              {beatMode && (
                <div
                  data-testid="vibrato-match"
                  data-match={stats ? (matched ? 'yes' : 'no') : 'none'}
                  className={[
                    'flex items-center justify-center gap-2 rounded-full border-2 px-4 py-2 font-semibold',
                    !stats ? 'border-line bg-surface-2 text-ink-faint' : matched ? 'border-good bg-good-soft text-good' : 'border-near bg-near-soft text-near',
                  ].join(' ')}
                >
                  {stats && (matched ? <CheckIcon size={20} /> : <InfoIcon size={20} />)}
                  <span>{!stats ? t.vibrato.beatNone : matched ? t.vibrato.beatMatch : diff > 0 ? t.vibrato.beatFast(Math.abs(diff)) : t.vibrato.beatSlow(Math.abs(diff))}</span>
                </div>
              )}

            </div>
          </MicGate>
        </InstrumentFaceplate>
        <div aria-live="polite" className="sr-only">
          {announce}
        </div>
      </div>

      {needBreak && listening && (
        <div className="order-1 short:col-start-2">
          <Notice
            tone="warn"
            title={t.vibrato.breakTitle}
            role="status"
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  listenSinceRef.current = performance.now()
                  setNeedBreak(false)
                }}
              >
                {t.vibrato.breakDone}
              </Button>
            }
          >
            {t.vibrato.breakBody}
          </Notice>
        </div>
      )}

      {!compact && (
        <div className="order-3 space-y-2 short:col-start-2">
          <p className="text-sm text-ink-soft">{t.vibrato.references}</p>
          <Notice tone="warn" title={t.vibrato.safetyTitle}>
            {t.vibrato.safetyBody}
          </Notice>
        </div>
      )}
    </div>
  )
}
