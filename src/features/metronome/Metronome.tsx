import { useCallback, useEffect, useRef, useState } from 'react'
import { MetronomePlayer } from '../../audio/metronome/player'
import { METERS, NO_ACCENT_ID, MAX_BPM, MIN_BPM, TapTempo, clampBpm, type Meter } from '../../audio/metronome/scheduler'
import { isAudioSupported } from '../../audio/engine'
import { useWakeLock } from '../../audio/useWakeLock'
import { useReportSounding, type SoundingProps } from '../../audio/useReportSounding'
import { Button, MinusIcon, Notice, PlayIcon, PlusIcon, Segmented, Slider, StopIcon } from '../../design'
import { t } from '../../i18n'

export interface MetronomeProps extends SoundingProps {
  initialBpm?: number
  compact?: boolean
}

function tempoName(bpm: number): string {
  return (t.metronome.tempoMarks.find((m) => bpm <= m.max) ?? t.metronome.tempoMarks[0])!.name
}

export function Metronome({ initialBpm = 60, onSounding }: MetronomeProps) {
  const [bpm, setBpmState] = useState(clampBpm(initialBpm))
  const [meterId, setMeterId] = useState<Meter['id']>('4/4')
  const [running, setRunning] = useState(false)
  const [activeBeat, setActiveBeat] = useState<{ beat: number; accent: 0 | 1 | 2 } | null>(null)
  const player = useRef<MetronomePlayer | null>(null)
  useWakeLock(running)
  const tap = useRef(new TapTempo())
  const [tapCount, setTapCount] = useState(0)
  const tapTimer = useRef(0)
  const stopNow = useCallback(() => {
    player.current?.stop()
    setRunning(false)
    setActiveBeat(null)
  }, [])
  useReportSounding(onSounding, running, stopNow)
  const meter = METERS.find((m) => m.id === meterId) as Meter

  if (player.current === null) player.current = new MetronomePlayer()

  const setBpm = useCallback((v: number) => {
    const b = clampBpm(v)
    setBpmState(b)
    player.current?.setBpm(b)
  }, [])

  // Chỉ báo hình ảnh đồng bộ theo giờ audio.
  useEffect(() => {
    if (!running) return
    let raf = 0
    const loop = () => {
      const e = player.current?.currentBeat() ?? null
      setActiveBeat((cur) => (e && (!cur || cur.beat !== e.beat || cur.accent !== e.accent) ? { beat: e.beat, accent: e.accent } : cur))
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [running])

  useEffect(() => {
    const p = player.current
    return () => p?.stop()
  }, [])

  // Dừng khi tab ẩn (tránh gõ nhịp nền).
  useEffect(() => {
    const onHide = () => {
      if (document.hidden) {
        player.current?.stop()
        setRunning(false)
        setActiveBeat(null)
      }
    }
    document.addEventListener('visibilitychange', onHide)
    return () => document.removeEventListener('visibilitychange', onHide)
  }, [])

  async function toggle() {
    const p = player.current as MetronomePlayer
    if (running) {
      p.stop()
      setRunning(false)
      setActiveBeat(null)
    } else {
      await p.start(bpm, meter)
      setRunning(true)
    }
  }

  function onTap() {
    const next = tap.current.tap(performance.now())
    if (next !== null) setBpm(next)
    setTapCount((n) => n + 1)
    window.clearTimeout(tapTimer.current)
    tapTimer.current = window.setTimeout(() => setTapCount(0), 2000)
  }

  if (!isAudioSupported()) {
    return (
      <Notice tone="warn" title={t.metronome.title}>
        {t.metronome.noAudio}
      </Notice>
    )
  }

  return (
    <div className="grid gap-5 short:grid-cols-2 short:items-center short:gap-x-6 short:gap-y-3">
      <div className="space-y-4 short:space-y-2">
      <div className="text-center">
        <p className="font-num text-[6rem] leading-none sm:text-[8.5rem] short:text-[4.5rem]" aria-live="off">
          {bpm}
        </p>
        <p className="text-lg text-ink-soft">
          {t.common.bpm} · {tempoName(bpm)}
        </p>
      </div>

      <div
        className="flex items-center justify-center gap-3 sm:gap-4"
        role="img"
        aria-label={activeBeat ? t.metronome.beat(activeBeat.beat + 1, meter.beats) : t.metronome.beatIndicator}
      >
        {meter.accents.map((acc, i) => {
          const on = activeBeat?.beat === i
          return (
            <span
              key={i}
              className={[
                'block rounded-full border-2 transition-all duration-75',
                acc === 2 ? 'h-9 w-9 sm:h-11 sm:w-11' : acc === 1 ? 'h-8 w-8 sm:h-9 sm:w-9' : 'h-7 w-7 sm:h-8 sm:w-8',
                on ? (acc === 2 ? 'scale-110 border-accent bg-accent' : 'scale-110 border-rosin bg-rosin') : 'border-line bg-surface-2',
              ].join(' ')}
            />
          )
        })}
      </div>

      <Button
        size="lg"
        className="w-full"
        onClick={() => void toggle()}
        icon={running ? <StopIcon /> : <PlayIcon />}
        aria-pressed={running}
      >
        {running ? t.metronome.stop : t.metronome.start}
      </Button>
      </div>

      <div className="space-y-4 short:space-y-2">
      <div>
        <p className="font-medium" aria-hidden="true">
          {t.metronome.bpmLabel}
        </p>
        <div className="flex items-center gap-2">
        <Button variant="secondary" className="!px-0 w-12 shrink-0" onClick={() => setBpm(bpm - 1)} aria-label={t.metronome.slower}>
          <MinusIcon />
        </Button>
        <div className="min-w-0 flex-1">
          <Slider label={t.metronome.bpmLabel} value={bpm} min={MIN_BPM} max={MAX_BPM} onChange={setBpm} hideHeader />
        </div>
        <Button variant="secondary" className="!px-0 w-12 shrink-0" onClick={() => setBpm(bpm + 1)} aria-label={t.metronome.faster}>
          <PlusIcon />
        </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Segmented
            label={t.metronome.meterLabel}
            value={meterId}
            onChange={(id) => {
              setMeterId(id)
              player.current?.setMeter(METERS.find((m) => m.id === id) as Meter)
            }}
            options={METERS.map((m) => ({ value: m.id, label: m.id === NO_ACCENT_ID ? t.metronome.noAccent : m.label, hint: t.metronome.meterNotes[m.id] }))}
          />
        </div>
        <div>
          <Button variant="secondary" onClick={onTap}>
            {t.metronome.tap}
          </Button>
          <p className="mt-1 text-xs text-ink-soft" role="status">
            {tapCount === 1 ? t.metronome.tapNext : tapCount > 1 ? t.metronome.tapCount(tapCount) : t.metronome.tapHint}
          </p>
        </div>
      </div>

      </div>
    </div>
  )
}
