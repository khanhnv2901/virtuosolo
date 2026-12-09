import { useCallback, useEffect, useRef, useState } from 'react'
import { MetronomePlayer } from '../../audio/metronome/player'
import { METERS, NO_ACCENT_ID, MAX_BPM, MIN_BPM, TapTempo, clampBpm, type Meter } from '../../audio/metronome/scheduler'
import { isAudioSupported } from '../../audio/engine'
import { useWakeLock } from '../../audio/useWakeLock'
import { useReportSounding, type SoundingProps } from '../../audio/useReportSounding'
import { Button, ControlTray, InstrumentFaceplate, MinusIcon, Notice, PlayIcon, PlusIcon, Segmented, Slider, StopIcon } from '../../design'
import { t } from '../../i18n'

const TEMPO_PRESETS = [50, 60, 76, 96, 120] as const

const INTERACTIVE_ROLES = new Set(['radio', 'slider', 'switch', 'button', 'textbox', 'checkbox', 'tab', 'option', 'combobox', 'spinbutton', 'menuitem'])

function isInteractiveTarget(el: Element | null): boolean {
  if (!el || !(el instanceof HTMLElement)) return false
  const tag = el.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON' || tag === 'A' || tag === 'SUMMARY') return true
  const role = el.getAttribute('role')
  if (role && INTERACTIVE_ROLES.has(role)) return true
  return el.isContentEditable
}

export interface MetronomeProps extends SoundingProps {
  initialBpm?: number
  compact?: boolean
}

function tempoName(bpm: number): string {
  return (t.metronome.tempoMarks.find((m) => bpm <= m.max) ?? t.metronome.tempoMarks[0])!.name
}

export function Metronome({ initialBpm = 60, compact = false, onSounding }: MetronomeProps) {
  const [bpm, setBpmState] = useState(clampBpm(initialBpm))
  const [meterId, setMeterId] = useState<Meter['id']>('4/4')
  const [running, setRunning] = useState(false)
  const [activeBeat, setActiveBeat] = useState<{ beat: number; accent: 0 | 1 | 2; step: number } | null>(null)
  const player = useRef<MetronomePlayer | null>(null)
  const bpmRef = useRef(bpm)
  const holdDelay = useRef(0)
  const holdInterval = useRef(0)
  const didHold = useRef(false)
  const startingRef = useRef(false)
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
    bpmRef.current = b
    setBpmState(b)
    player.current?.setBpm(b)
  }, [])

  const stopHold = useCallback((resetDidHold = true) => {
    window.clearTimeout(holdDelay.current)
    window.clearInterval(holdInterval.current)
    if (resetDidHold) didHold.current = false
  }, [])

  function startHold(delta: number) {
    stopHold()
    didHold.current = false
    holdDelay.current = window.setTimeout(() => {
      didHold.current = true
      setBpm(bpmRef.current + delta)
      holdInterval.current = window.setInterval(() => {
        setBpm(bpmRef.current + delta)
      }, 75)
    }, 360)
  }

  // Kích hoạt bằng bàn phím (detail = 0) luôn bước một nấc. Click của con trỏ ngay sau một lần nhấn giữ thì bỏ qua:
  // trên cảm ứng trình duyệt bắn pointerup → pointerleave → click, nên cờ didHold chỉ được đặt lại ở pointerdown kế tiếp.
  function onStepClick(detail: number, delta: number) {
    if (detail !== 0 && didHold.current) {
      didHold.current = false
      return
    }
    didHold.current = false
    setBpm(bpmRef.current + delta)
  }

  // Chỉ báo hình ảnh đồng bộ theo giờ audio; bộ đếm step tăng liên tục để con lắc luôn đổi chiều qua vạch nhịp (kể cả 3/4).
  useEffect(() => {
    if (!running) return
    let raf = 0
    const loop = () => {
      const e = player.current?.currentBeat() ?? null
      setActiveBeat((cur) => {
        if (!e) return cur
        if (cur && cur.beat === e.beat && cur.accent === e.accent) return cur
        return { beat: e.beat, accent: e.accent, step: cur ? cur.step + 1 : 0 }
      })
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [running])

  useEffect(() => {
    const p = player.current
    return () => {
      p?.stop()
      stopHold(true)
    }
  }, [stopHold])

  // Dừng gõ và dừng nhấn giữ khi tab ẩn hoặc cửa sổ mất tiêu điểm.
  useEffect(() => {
    const onHide = () => {
      if (document.hidden) {
        stopHold(true)
        player.current?.stop()
        setRunning(false)
        setActiveBeat(null)
      }
    }
    const onBlur = () => stopHold(true)
    document.addEventListener('visibilitychange', onHide)
    window.addEventListener('blur', onBlur)
    return () => {
      document.removeEventListener('visibilitychange', onHide)
      window.removeEventListener('blur', onBlur)
    }
  }, [stopHold])

  const toggle = useCallback(async () => {
    if (startingRef.current) return
    const p = player.current as MetronomePlayer
    if (running) {
      p.stop()
      setRunning(false)
      setActiveBeat(null)
      return
    }
    startingRef.current = true
    try {
      await p.start(bpmRef.current, meter)
      setRunning(true)
    } finally {
      startingRef.current = false
    }
  }, [running, meter])

  // Phím tắt cho máy tính đặt trên giá nhạc (chỉ ở trang độc lập, không chặn khi tiêu điểm trong ô điều khiển).
  useEffect(() => {
    if (compact) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (isInteractiveTarget(document.activeElement)) return
      if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault()
        if (e.repeat) return
        void toggle()
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setBpm(bpmRef.current + 1)
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setBpm(bpmRef.current - 1)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [compact, toggle, setBpm])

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

  const swingRight = activeBeat !== null && activeBeat.step % 2 === 1

  return (
    <div className="grid gap-5 short:grid-cols-2 short:items-center short:gap-x-6 short:gap-y-3">
      <InstrumentFaceplate padding="none" className="space-y-4 p-2.5 sm:p-6 short:space-y-2">
        <div className="text-center">
          <p className="font-num text-[5.5rem] leading-none sm:text-[7.5rem] short:text-[4rem]" aria-live="off">
            {bpm}
          </p>
          <p className="text-lg text-ink-soft">
            {t.common.bpm} · {tempoName(bpm)}
          </p>
        </div>

        {/* Thanh con lắc + dãy phách (phách 1 hình thoi, phách phụ hình vuông bo góc, phách thường hình tròn) */}
        <div
          className="space-y-3"
          role="img"
          aria-label={activeBeat ? t.metronome.beat(activeBeat.beat + 1, meter.beats) : t.metronome.beatIndicator}
        >
          <div className="relative mx-auto h-2 w-48 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
            <span
              data-pendulum={running ? (swingRight ? 'right' : 'left') : 'idle'}
              className={[
                'absolute top-0 h-full w-10 rounded-full transition-transform duration-150',
                running ? (activeBeat?.accent === 2 ? 'bg-accent' : 'bg-rosin') : 'bg-line',
                !running ? 'translate-x-[4.75rem]' : swingRight ? 'translate-x-[9.5rem]' : 'translate-x-0',
              ].join(' ')}
            />
          </div>
          <div className="flex items-center justify-center gap-3.5 sm:gap-4">
            {meter.accents.map((acc, i) => {
              const on = activeBeat?.beat === i
              const shape = acc === 2 ? 'h-8 w-8 rotate-45 rounded-[4px] sm:h-9 sm:w-9' : acc === 1 ? 'h-7 w-7 rounded-[6px] sm:h-8 sm:w-8' : 'h-7 w-7 rounded-full sm:h-8 sm:w-8'
              return (
                <span
                  key={i}
                  data-beat-shape={acc === 2 ? 'diamond' : acc === 1 ? 'square' : 'circle'}
                  className={[
                    'grid place-items-center border-2 transition-all duration-75',
                    shape,
                    on ? (acc === 2 ? 'scale-110 border-accent bg-accent text-accent-ink' : 'scale-110 border-rosin bg-rosin text-ebony') : 'border-line bg-surface-2 text-ink-faint',
                  ].join(' ')}
                >
                  <span className={acc === 2 ? '-rotate-45 text-xs font-bold' : 'text-xs font-semibold'}>{i + 1}</span>
                </span>
              )
            })}
          </div>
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
        {!compact && <p className="hidden text-center text-xs text-ink-faint lg:block">{t.metronome.shortcutsHint}</p>}
      </InstrumentFaceplate>

      <ControlTray padding="none" className="space-y-4 p-2 sm:p-4 short:space-y-2">
        <div>
          <p className="font-medium" aria-hidden="true">
            {t.metronome.bpmLabel}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              className="!px-0 w-12 shrink-0 select-none"
              onClick={(e) => onStepClick(e.detail, -1)}
              onPointerDown={(e) => {
                if (e.button === 0) startHold(-1)
              }}
              onPointerUp={() => stopHold(false)}
              onPointerLeave={() => stopHold(false)}
              onPointerCancel={() => stopHold(false)}
              aria-label={t.metronome.slower}
            >
              <MinusIcon />
            </Button>
            <div className="min-w-0 flex-1">
              <Slider label={t.metronome.bpmLabel} value={bpm} min={MIN_BPM} max={MAX_BPM} onChange={setBpm} hideHeader />
            </div>
            <Button
              variant="secondary"
              className="!px-0 w-12 shrink-0 select-none"
              onClick={(e) => onStepClick(e.detail, 1)}
              onPointerDown={(e) => {
                if (e.button === 0) startHold(1)
              }}
              onPointerUp={() => stopHold(false)}
              onPointerLeave={() => stopHold(false)}
              onPointerCancel={() => stopHold(false)}
              aria-label={t.metronome.faster}
            >
              <PlusIcon />
            </Button>
          </div>
          <div role="group" aria-label={t.metronome.presetsLabel} className="mt-2 flex flex-wrap gap-1.5">
            {TEMPO_PRESETS.map((p) => {
              const active = bpm === p
              return (
                <button
                  key={p}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setBpm(p)}
                  className={[
                    'min-h-11 min-w-11 rounded-[var(--radius-sm)] border px-2.5 font-num text-sm font-semibold transition-colors',
                    active ? 'border-accent bg-accent text-accent-ink' : 'border-line bg-surface text-ink-soft hover:border-accent hover:text-ink',
                  ].join(' ')}
                >
                  {p}
                </button>
              )
            })}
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
      </ControlTray>
    </div>
  )
}
