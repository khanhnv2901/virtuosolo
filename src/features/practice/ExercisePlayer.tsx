import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { MicGate } from '../../audio/MicGate'
import { correctionArrow } from '../../audio/pitch/direction'
import { unlockAudio } from '../../audio/engine'
import { ExerciseRunner } from '../../audio/practice/runner'
import { summarize, type NoteResult, type RunSummary } from '../../audio/pitch/scoring'
import { Drone } from '../../audio/synth/synth'
import { useMicPitch } from '../../audio/useMicPitch'
import { useWakeLock } from '../../audio/useWakeLock'
import { ArrowDownIcon, ArrowUpIcon, Button, Card, CheckIcon, ChevronRightIcon, ControlTray, InfoIcon, InstrumentFaceplate, Notice, PlayIcon, Segmented, Slider, StopIcon, TendencyList, Toggle, useMedia } from '../../design'
import { t } from '../../i18n'
import { barCount, sliceBars, toAbc, tonicMidi, type BarSlice, type Exercise } from '../../music/exercise'
import { midiToHz } from '../../music/notes'
import { START_DELAY_OPTIONS, useProgress, type ExerciseFeedback, type StartDelay } from '../../store/progress'
import { describeTendency, topTendencies } from '../../store/tendency'
import { buildReport, markFor, noteName, type PracticeBar, type Report } from './report'
import { ScoreView, type ScoreHandle } from './ScoreView'

type Phase = 'ready' | 'delay' | 'countin' | 'playing' | 'selfcheck' | 'report'
type StopReason = 'user' | 'hidden' | 'finished-listen' | null
/** full = cả bài (ghi vào tiến độ); loop = lặp một đoạn (SPEC §14.2) */
type RunKind = 'full' | 'loop'

interface LoopConfig {
  slice: BarSlice
  bpm: number
  from: number
  to: number
}

interface Live {
  heard: string | null
  cents: number | null
  tone: 'good' | 'near' | 'bad' | 'idle'
  text: string
  target: string
}

/** Phím đang gõ vào ô nhập, hộp thoại, thanh trượt, nhóm chọn… hoặc nút/liên kết tự xử lý phím này: không bắt phím tắt. */
function shortcutBlocked(target: EventTarget | null, key: string): boolean {
  if (!(target instanceof HTMLElement)) return false
  if (target.isContentEditable) return true
  const always = 'input,textarea,select,dialog,[contenteditable],[role=slider],[role=switch],[role=checkbox],[role=spinbutton],[role=radio],[role=radiogroup],[role=tab],[role=tablist],[role=textbox],[role=listbox],[role=menu],[role=dialog],[role=alertdialog]'
  if (target.closest(always)) return true
  // Space/Enter kích hoạt nút, liên kết, tóm tắt đang có tiêu điểm: để trình duyệt làm việc đó.
  if ((key === ' ' || key === 'Enter') && target.closest('button,a[href],summary,[role=button]')) return true
  return false
}

const idleLive = (): Live => ({ heard: null, cents: null, tone: 'idle', text: t.practice.liveIdle, target: '' })

export interface ExercisePlayerProps {
  exercise: Exercise
  /** Bản gọn khi nhúng trong bài học */
  compact?: boolean
}

export function ExercisePlayer({ exercise, compact = false }: ExercisePlayerProps) {
  const settings = useProgress((s) => s.settings)
  const { a4, tolGood, tolNear } = settings
  const recordRun = useProgress((s) => s.recordExerciseRun)
  const recordLoop = useProgress((s) => s.recordLoopRun)
  const updateSettings = useProgress((s) => s.updateSettings)
  const avgTendency = useProgress((s) => s.exercises[exercise.id]?.tendencyAvg)
  const best = useProgress((s) => s.exercises[exercise.id]?.best)

  const [mode, setMode] = useState<ExerciseFeedback>(settings.exerciseFeedback)
  const [bpm, setBpm] = useState(exercise.bpm)
  const [metronome, setMetronome] = useState(true)
  const [droneOn, setDroneOn] = useState(false)
  const [showFingers, setShowFingers] = useState(true)
  const [showBows, setShowBows] = useState(true)
  const [phase, setPhase] = useState<Phase>('ready')
  const [stopReason, setStopReason] = useState<StopReason>(null)
  const [countBeat, setCountBeat] = useState(0)
  const [live, setLive] = useState<Live>(idleLive)
  const [currentIndex, setCurrentIndex] = useState(-1)
  const [liveResults, setLiveResults] = useState<NoteResult[]>([])
  const [final, setFinal] = useState<{ results: NoteResult[]; summary: RunSummary; report: Report; bpm: number } | null>(null)
  const [guess, setGuess] = useState<Set<number>>(() => new Set())
  const [guessShown, setGuessShown] = useState<{ picked: number; hit: number; off: number } | null>(null)
  const [announce, setAnnounce] = useState('')
  const [delayLeft, setDelayLeft] = useState(0)
  const [loopFrom, setLoopFrom] = useState(1)
  const [loopTo, setLoopTo] = useState(() => barCount(exercise))
  const [loopBpmPick, setLoopBpmPick] = useState<number | null>(null)
  const [runKind, setRunKind] = useState<RunKind>('full')
  const [loopRound, setLoopRound] = useState(0)
  const [loopReport, setLoopReport] = useState<{ round: number; range: string; pct: number; trend?: string; neutral?: boolean } | null>(null)
  const [practiceDrone, setPracticeDrone] = useState(false)
  const [loopOpen, setLoopOpen] = useState(false)
  const narrowScreen = useMedia('(max-width: 767px)')

  const runnerRef = useRef<ExerciseRunner | null>(null)
  const scoreRef = useRef<ScoreHandle>(null)
  const rafRef = useRef(0)
  const latestHz = useRef<{ hz: number | null; at: number }>({ hz: null, at: 0 })
  const droneRef = useRef<Drone | null>(null)
  const modeRef = useRef(mode)
  const phaseRef = useRef(phase)
  const bpmRef = useRef(bpm)
  const loopRef = useRef<() => void>(() => {})
  const startingRef = useRef(false)
  const delayCancelRef = useRef<(() => void) | null>(null)
  const beginRef = useRef<(kind?: RunKind) => Promise<void>>(async () => {})
  const loopCfgRef = useRef<LoopConfig | null>(null)
  const lastKindRef = useRef<RunKind>('full')
  const roundRef = useRef(1)
  const finishRoundRef = useRef<() => void>(() => {})
  const canStartRef = useRef(false)
  /** Âm nền do "Luyện ô này" bật: tắt khi vòng lặp dừng */
  const practiceDroneRef = useRef(false)
  const stopRef = useRef<() => void>(() => {})
  const startDelay: StartDelay = settings.startDelaySec ?? 0
  const reportHeadingRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    modeRef.current = mode
    phaseRef.current = phase
    bpmRef.current = bpm
  })

  // Khi báo cáo hiện ra (kể cả sau khi thẻ tự đánh giá đóng) đưa tiêu điểm vào tiêu đề báo cáo, không để rơi về <body>.
  useEffect(() => {
    if (phase === 'report') reportHeadingRef.current?.focus()
  }, [phase])

  const mic = useMicPitch(a4, {
    publish: false,
    // Bài có rung ngón: bộ theo dõi không làm trơn, để dao động 5–7 Hz không bị bộ lọc trung vị làm dẹt (SPEC §12.2).
    tracker: exercise.vibrato ? { medianSize: 1 } : undefined,
    onFrame: (f) => {
      const hz = f.reading?.hz ?? null
      latestHz.current = { hz, at: performance.now() }
      runnerRef.current?.addFrame(f.time, hz)
    },
  })
  const micStop = mic.stop

  const running = phase === 'delay' || phase === 'countin' || phase === 'playing'
  useWakeLock(running)

  const tonic = tonicMidi(exercise.key)
  const tonicName = noteName(tonic)
  const abc = useMemo(() => toAbc(exercise, { fingers: showFingers, bows: showBows }), [exercise, showFingers, showBows])
  const shifts = useMemo(() => exercise.notes.flatMap((n, i) => (n.shift ? [{ index: i, up: (n.midi ?? 0) > (exercise.notes[i - 1]?.midi ?? 0) }] : [])), [exercise])
  const hasBows = exercise.notes.some((n) => n.bow)
  const total = barCount(exercise)
  // Tempo lặp riêng: mặc định 80 % tempo hiện tại (làm tròn, không dưới bpmMin) cho đến khi người học tự chọn.
  const loopBpm = loopBpmPick ?? Math.min(exercise.bpmMax, Math.max(exercise.bpmMin, Math.round(bpm * 0.8)))
  const slice = useMemo(() => {
    try {
      return sliceBars(exercise, loopFrom, loopTo)
    } catch {
      return null
    }
  }, [exercise, loopFrom, loopTo])

  // ---------- dừng / dọn dẹp ----------
  const cleanupRun = useCallback(() => {
    window.cancelAnimationFrame(rafRef.current)
    runnerRef.current?.stop()
    runnerRef.current = null
    scoreRef.current?.hideCursor()
    micStop()
  }, [micStop])

  const stopDrone = useCallback(() => {
    droneRef.current?.stop()
    setDroneOn(false)
  }, [])

  const stopRun = useCallback(
    (reason: StopReason) => {
      delayCancelRef.current?.()
      cleanupRun()
      if (practiceDroneRef.current) {
        practiceDroneRef.current = false
        droneRef.current?.stop()
        setDroneOn(false)
      }
      setPhase('ready')
      setStopReason(reason)
      setCountBeat(0)
      setLive(idleLive())
      setCurrentIndex(-1)
      setLiveResults([])
    },
    [cleanupRun],
  )

  useEffect(
    () => () => {
      window.cancelAnimationFrame(rafRef.current)
      delayCancelRef.current?.()
      runnerRef.current?.stop()
      droneRef.current?.stop()
    },
    [],
  )

  useEffect(() => {
    const onHide = () => {
      if (!document.hidden) return
      droneRef.current?.stop()
      setDroneOn(false)
      if (phaseRef.current === 'delay' || phaseRef.current === 'countin' || phaseRef.current === 'playing') stopRun('hidden')
    }
    document.addEventListener('visibilitychange', onHide)
    return () => document.removeEventListener('visibilitychange', onHide)
  }, [stopRun])

  // ---------- kết thúc lượt ----------
  const finishRun = useCallback(() => {
    const runner = runnerRef.current
    window.cancelAnimationFrame(rafRef.current)
    scoreRef.current?.hideCursor()
    setCountBeat(0)
    setLive(idleLive())
    setCurrentIndex(-1)
    if (!runner) return
    const listen = modeRef.current === 'listen'
    const results = listen ? [] : runner.results()
    runnerRef.current = null
    micStop()
    if (listen) {
      setPhase('ready')
      setStopReason('finished-listen')
      setAnnounce(t.practice.finishedListen)
      return
    }
    const summary = summarize(results, { tolGood })
    const usedBpm = bpmRef.current
    const report = buildReport(exercise, usedBpm, results, summary)
    setFinal({ results, summary, report, bpm: usedBpm })
    setGuess(new Set())
    setGuessShown(null)
    // Lưu kết quả (trừ khi micro không nghe thấy gì cả — lỗi thiết bị, không phải kết quả tập).
    if (summary.scored > 0 && summary.counts.missed < summary.scored) {
      recordRun(exercise.id, { accuracy: summary.accuracy, bpm: usedBpm, tendency: summary.meanByKey })
    }
    if (modeRef.current === 'self') {
      setPhase('selfcheck')
      setAnnounce(t.practice.selfCheckTitle)
    } else {
      setPhase('report')
      setAnnounce(`${t.practice.reportTitle}: ${report.counts}`)
    }
  }, [exercise, micStop, recordRun, tolGood])

  // ---------- vòng hoạt hình: con trỏ, đếm vào, kim "Nhìn" ----------
  const loop = useCallback((): void => {
    const runner = runnerRef.current
    if (!runner) return
    const snap = runner.snapshot()
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (snap.phase === 'countin') {
      setCountBeat((b) => (b === snap.countBeat ? b : snap.countBeat))
    } else if (snap.phase === 'playing') {
      if (phaseRef.current === 'countin') {
        setPhase('playing')
        setCountBeat(0)
        setAnnounce(modeRef.current === 'listen' ? t.practice.playingListen : modeRef.current === 'look' ? t.practice.playingLook : t.practice.playingSelf)
      }
      // Khi lặp một đoạn, chỉ số nốt của bộ chạy tính từ đầu đoạn: cộng độ lệch để về chỉ số trong bài gốc.
      const offset = loopCfgRef.current?.slice.offset ?? 0
      const noteIndex = snap.noteIndex >= 0 ? snap.noteIndex + offset : -1
      if (noteIndex >= 0) {
        scoreRef.current?.setCursor(noteIndex, snap.progress, !reduce)
        setCurrentIndex((i) => (i === noteIndex ? i : noteIndex))
      }
      if (modeRef.current === 'look') {
        const note = exercise.notes[noteIndex]
        const lastHz = latestHz.current
        const fresh = lastHz.hz !== null && performance.now() - lastHz.at < 250
        if (note?.midi != null) {
          const target = noteName(note.midi)
          if (fresh && lastHz.hz !== null) {
            const cents = 1200 * Math.log2(lastHz.hz / midiToHz(note.midi, a4))
            const abs = Math.abs(cents)
            const rounded = Math.round(cents)
            const heardMidi = Math.round(69 + 12 * Math.log2(lastHz.hz / a4))
            let next: Live
            if (abs > 50) next = { heard: noteName(heardMidi), cents: rounded, tone: 'bad', text: t.practice.liveWrongNote(noteName(heardMidi)), target }
            else if (abs <= tolGood) next = { heard: target, cents: rounded, tone: 'good', text: t.practice.liveGood, target }
            else if (cents < 0) next = { heard: target, cents: rounded, tone: abs <= tolNear ? 'near' : 'bad', text: t.practice.liveFlat(Math.abs(rounded)), target }
            else next = { heard: target, cents: rounded, tone: abs <= tolNear ? 'near' : 'bad', text: t.practice.liveSharp(Math.abs(rounded)), target }
            setLive((l) => (l.text === next.text && l.cents === next.cents && l.target === next.target ? l : next))
          } else {
            setLive((l) => (l.tone === 'idle' && l.target === target ? l : { ...idleLive(), target }))
          }
        }
        const done = runner.finishedResults().map((r) => (offset === 0 ? r : { ...r, index: r.index + offset }))
        setLiveResults((prev) => (prev.length === done.length ? prev : done))
      }
    }
    rafRef.current = window.requestAnimationFrame(() => loopRef.current())
  }, [a4, exercise.notes, tolGood, tolNear])
  useEffect(() => {
    loopRef.current = loop
  }, [loop])

  // ---------- bắt đầu ----------
  /** Đếm ngược `sec` giây (hiện số lớn, đọc qua vùng lịch sự). Trả về false nếu bị dừng giữa chừng. */
  const waitDelay = useCallback(
    (sec: number) =>
      new Promise<boolean>((resolve) => {
        let left = sec
        setPhase('delay')
        setDelayLeft(left)
        setAnnounce(t.practice.delayAnnounce(left))
        const id = window.setInterval(() => {
          left -= 1
          if (left <= 0) {
            window.clearInterval(id)
            delayCancelRef.current = null
            resolve(true)
            return
          }
          setDelayLeft(left)
          if (left <= 3) setAnnounce(t.practice.delayAnnounce(left))
        }, 1000)
        delayCancelRef.current = () => {
          window.clearInterval(id)
          delayCancelRef.current = null
          resolve(false)
        }
      }),
    [],
  )

  /** Tạo và chạy một bộ chạy (cả bài hoặc một vòng của đoạn lặp). Micro đã mở sẵn. */
  const launchRunner = useCallback(async (): Promise<boolean> => {
    const cfg = loopCfgRef.current
    const runner = new ExerciseRunner(
      {
        exercise: cfg ? cfg.slice.exercise : exercise,
        bpm: cfg ? cfg.bpm : bpm,
        mode: modeRef.current,
        metronome,
        score: { a4, tolGood, tolNear, vibrato: exercise.vibrato },
        latencyOffsetMs: settings.latencyOffsetMs,
      },
      () => (cfg ? finishRoundRef.current() : finishRun()),
    )
    runnerRef.current = runner
    await runner.start()
    // Người học bấm Dừng (hoặc rời trang) trong lúc đang khởi động → huỷ.
    if (runnerRef.current !== runner) {
      runner.stop()
      return false
    }
    setLiveResults([])
    setCurrentIndex(-1)
    setPhase('countin')
    setAnnounce(cfg ? t.practice.loopCountIn(roundRef.current) : t.practice.countIn)
    window.cancelAnimationFrame(rafRef.current)
    rafRef.current = window.requestAnimationFrame(() => loopRef.current())
    return true
  }, [a4, bpm, exercise, finishRun, metronome, tolGood, tolNear, settings.latencyOffsetMs])

  // Hết một vòng lặp: chấm vòng đó (góp vào "nốt hay lệch", KHÔNG ghi kỷ lục/lịch sử/lịch ôn), rồi sang vòng kế mà không đóng micro.
  const finishRound = useCallback(() => {
    const runner = runnerRef.current
    const cfg = loopCfgRef.current
    window.cancelAnimationFrame(rafRef.current)
    scoreRef.current?.hideCursor()
    setCountBeat(0)
    setLive(idleLive())
    setCurrentIndex(-1)
    if (!runner || !cfg) return
    const listen = modeRef.current === 'listen'
    const results = listen ? [] : runner.results()
    runnerRef.current = null
    const round = roundRef.current
    if (!listen) {
      const summary = summarize(results, { tolGood })
      if (summary.scored > 0 && summary.counts.missed < summary.scored) {
        // Vẫn ghi độ lệch; riêng "Tự nghe" không hiện kết quả từng vòng (người học tự đánh giá trước, như lượt đầy đủ).
        recordLoop(exercise.id, summary.meanByKey)
        const range = t.practice.loopRange(cfg.from, cfg.to)
        if (modeRef.current === 'self') {
          setLoopReport({ round, range, pct: 0, neutral: true })
          setAnnounce(t.practice.loopRoundDone(round))
        } else {
          const rep = buildReport(cfg.slice.exercise, cfg.bpm, results, summary)
          setLoopReport({ round, range, pct: rep.accuracyPct, trend: rep.trends[0] })
          setAnnounce(t.practice.loopReportLine(round, range, rep.accuracyPct))
        }
      }
    }
    roundRef.current = round + 1
    setLoopRound(round + 1)
    void launchRunner()
  }, [exercise.id, launchRunner, recordLoop, tolGood])
  useEffect(() => {
    finishRoundRef.current = finishRound
  })

  const begin = useCallback(
    async (kind: RunKind = 'full', override?: { from: number; to: number; bpm: number }) => {
      // Một lần bắt đầu tại một thời điểm (nhấn Enter lặp, bấm nhanh): lần sau bị bỏ qua.
      if (startingRef.current || runnerRef.current) return
      let cfg: LoopConfig | null = null
      if (kind === 'loop') {
        const from = override?.from ?? loopFrom
        const to = override?.to ?? loopTo
        try {
          cfg = { slice: sliceBars(exercise, from, to), bpm: override?.bpm ?? loopBpm, from, to }
        } catch {
          return
        }
      }
      startingRef.current = true
      try {
        loopCfgRef.current = cfg
        lastKindRef.current = kind
        roundRef.current = 1
        setRunKind(kind)
        setLoopRound(1)
        if (kind === 'full') setLoopReport(null)
        setStopReason(null)
        setFinal(null)
        setLiveResults([])
        setGuessShown(null)
        const needsMic = modeRef.current !== 'listen'
        if (needsMic && mic.state !== 'listening') {
          const ok = await mic.start()
          if (!ok) return
        } else {
          await unlockAudio()
        }
        if (startDelay > 0) {
          // Chờ trước khi vào nhịp: người học kịp đặt đàn lên vai (SPEC §14.1). Micro đã mở từ cử chỉ bấm nút.
          const ok = await waitDelay(startDelay)
          if (!ok) return
        }
        await launchRunner()
      } finally {
        startingRef.current = false
      }
    },
    [exercise, launchRunner, loopBpm, loopFrom, loopTo, mic, startDelay, waitDelay],
  )
  useEffect(() => {
    beginRef.current = begin
    stopRef.current = () => stopRun('user')
  })

  // ---------- phím tắt (bàn đạp lật trang thường gửi PageDown/PageUp hoặc mũi tên) ----------
  useEffect(() => {
    // Chỉ trình chơi của trang Luyện tập bắt phím: bài học có thể nhúng nhiều trình chơi cùng lúc.
    if (compact) return
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
      const k = e.key === 'Spacebar' ? ' ' : e.key
      if (!(k === ' ' || k === 'Enter' || k === 'PageDown' || k === 'PageUp' || k === 'ArrowRight' || k === 'ArrowLeft')) return
      if (shortcutBlocked(e.target, k)) return
      const active = phaseRef.current === 'delay' || phaseRef.current === 'countin' || phaseRef.current === 'playing'
      if (active) {
        // Đang chạy: Space, PageUp, ← dừng. Phím khác (PageDown, →, Enter) không làm gì và KHÔNG bị chặn (trang vẫn cuộn được).
        if (k === ' ' || k === 'PageUp' || k === 'ArrowLeft') {
          e.preventDefault()
          stopRef.current()
        }
        return
      }
      // Đang nghỉ: Space, PageDown, →, Enter làm đúng việc của nút chính đang hiện (cả bài hoặc lặp đoạn), và theo cùng điều kiện
      // bật/tắt của nút đó (vd. micro bị chặn thì không xin lại). PageUp/← lúc nghỉ không làm gì và không bị chặn.
      if ((k === ' ' || k === 'PageDown' || k === 'ArrowRight' || k === 'Enter') && canStartRef.current && !startingRef.current) {
        e.preventDefault()
        void beginRef.current(lastKindRef.current)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [compact])

  async function toggleDrone(on: boolean) {
    practiceDroneRef.current = false
    if (!on) {
      stopDrone()
      return
    }
    const ctx = await unlockAudio()
    if (!droneRef.current) droneRef.current = new Drone(ctx)
    droneRef.current.start(midiToHz(tonic, a4), false)
    setDroneOn(true)
  }

  // Đổi tempo khi đang có drone không ảnh hưởng; đổi chế độ thì xoá báo cáo cũ.
  function changeMode(m: ExerciseFeedback) {
    if (running) return
    setMode(m)
    setFinal(null)
    setPhase('ready')
    setStopReason(null)
    setLiveResults([])
  }

  const marks = useMemo(() => {
    if (phase === 'report' && final) return final.report.marks
    if (phase === 'selfcheck') return undefined
    if (mode === 'look' && (phase === 'playing' || phase === 'countin')) {
      const out: Record<number, ReturnType<typeof markFor>> = {}
      for (const r of liveResults) out[r.index] = markFor(r)
      return out
    }
    return undefined
  }, [phase, final, mode, liveResults])

  const micErrors = mic.state === 'denied' || mic.state === 'no-device' || mic.state === 'unsupported' || mic.state === 'error'
  const needsMic = mode !== 'listen'
  const canStart = (phase === 'ready' || phase === 'report' || phase === 'selfcheck') && !(needsMic && micErrors)
  useEffect(() => {
    canStartRef.current = canStart
  })
  const keyName = t.practice.keyNames[exercise.key] ?? exercise.key
  // Đang lặp một đoạn: phần ngoài đoạn mờ đi.
  const dim = useMemo(() => (running && runKind === 'loop' && slice ? { from: slice.offset, to: slice.offset + slice.exercise.notes.length - 1 } : null), [running, runKind, slice])
  const loopRange = t.practice.loopRange(loopFrom, loopTo)

  /** "Luyện ô này" từ báo cáo: đoạn = đúng ô đó, tempo chậm hơn như gợi ý, âm nền chủ âm nếu người học chọn (SPEC §14.2). */
  function practiceBar(p: PracticeBar) {
    setLoopFrom(p.bar)
    setLoopTo(p.bar)
    setLoopBpmPick(p.bpm)
    if (practiceDrone && !droneOn) {
      void toggleDrone(true)
      practiceDroneRef.current = true
    }
    void begin('loop', { from: p.bar, to: p.bar, bpm: p.bpm })
  }

  return (
    <div className={compact ? 'space-y-3' : 'space-y-4'}>
      <div className="space-y-2 text-sm text-ink-soft">
        <p>
          {t.practice.keyOf(keyName)} · {t.practice.meterOf(`${exercise.meter[0]}/${exercise.meter[1]}`)} · {t.practice.bars(total)}
          {best && <> · {t.practice.bestResult(Math.round(best.accuracy * 100), best.bpm)}</>}
        </p>
      </div>

      {/* Bản nhạc + con trỏ */}
      <InstrumentFaceplate padding="none" className="relative p-2.5 sm:p-5">
        <ScoreView abc={abc} shifts={shifts} ariaLabel={`${phase === 'report' ? t.practice.reportScoreAria : t.practice.scoreLabel}: ${exercise.title}`} marks={marks} handleRef={scoreRef} dimOutside={dim} />
        {phase === 'delay' && (
          <div aria-hidden="true" data-testid="start-delay-overlay" className="pointer-events-none absolute inset-0 grid place-items-start justify-center rounded-[inherit] bg-surface/80 pt-6">
            <div className="text-center">
              <p data-testid="start-delay-count" className="font-num text-[8rem] leading-none text-accent">
                {delayLeft}
              </p>
              <p className="font-semibold text-ink-soft">{t.practice.delayCaption}</p>
            </div>
          </div>
        )}
        {(phase === 'countin' || (phase === 'playing' && countBeat > 0)) && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-items-start justify-center rounded-[inherit] bg-surface/80 pt-6">
            <div className="text-center">
              <p className="font-num text-[6rem] leading-none text-accent">{countBeat || 1}</p>
              <p className="font-semibold text-ink-soft">{t.practice.countIn}</p>
            </div>
          </div>
        )}
        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1">
          <label className="flex min-h-11 cursor-pointer items-center gap-2">
            <input type="checkbox" checked={showFingers} onChange={(e) => setShowFingers(e.target.checked)} className="h-5 w-5 accent-[var(--c-accent)]" />
            <span>{t.practice.showFingers}</span>
          </label>
          {hasBows && (
            <label className="flex min-h-11 cursor-pointer items-center gap-2">
              <input type="checkbox" checked={showBows} onChange={(e) => setShowBows(e.target.checked)} className="h-5 w-5 accent-[var(--c-accent)]" />
              <span>{t.practice.showBows}</span>
            </label>
          )}
        </div>
        {phase === 'report' && <p className="mt-1 text-sm text-ink-soft">{t.practice.legend}</p>}
        {total >= 2 && (
          <fieldset disabled={running} data-testid="loop-panel" className="mt-3 space-y-2 border-0 border-t border-line p-0 pt-3">
            {narrowScreen ? (
              <legend className="float-left w-full font-semibold">
                <button type="button" aria-expanded={loopOpen} aria-controls="loop-body" onClick={() => setLoopOpen((o) => !o)} className="flex min-h-11 w-full items-center justify-between gap-2 text-left font-semibold">
                  {t.practice.loopTitle}
                  <ChevronRightIcon size={18} className={loopOpen ? 'rotate-90' : ''} />
                </button>
              </legend>
            ) : (
              <legend className="float-left mb-2 w-full font-semibold">{t.practice.loopTitle}</legend>
            )}
            <div id="loop-body" hidden={narrowScreen && !loopOpen} className="clear-both space-y-2">
            <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
              <label className="flex items-center gap-2">
                <span>{t.practice.loopFrom}</span>
                <select
                  data-testid="loop-from"
                  value={loopFrom}
                  onChange={(e) => {
                    const v = Number(e.target.value)
                    setLoopFrom(v)
                    if (loopTo < v) setLoopTo(v)
                  }}
                  className="min-h-11 rounded-[var(--radius-md)] border border-line bg-surface px-3"
                >
                  {Array.from({ length: total }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {t.practice.loopBarOption(n)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-2">
                <span>{t.practice.loopTo}</span>
                <select
                  data-testid="loop-to"
                  value={loopTo}
                  onChange={(e) => {
                    const v = Number(e.target.value)
                    setLoopTo(v)
                    if (loopFrom > v) setLoopFrom(v)
                  }}
                  className="min-h-11 rounded-[var(--radius-md)] border border-line bg-surface px-3"
                >
                  {Array.from({ length: total }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {t.practice.loopBarOption(n)}
                    </option>
                  ))}
                </select>
              </label>
              <Button variant="secondary" data-testid="loop-start" disabled={!slice || (needsMic && micErrors)} onClick={() => void begin('loop')}>
                {t.practice.loopStart}
              </Button>
            </div>
            <Slider label={t.practice.loopTempo} value={loopBpm} min={exercise.bpmMin} max={exercise.bpmMax} onChange={setLoopBpmPick} format={t.practice.tempoValue} />
            <p className="text-sm text-ink-soft">{t.practice.loopHint}</p>
            </div>
          </fieldset>
        )}
      </InstrumentFaceplate>

      {/* Nút chạy/dừng luôn nằm trong tầm với: dính phía trên thanh điều hướng dưới */}
      <ControlTray padding="sm" radius="lg" className="card-shadow sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-20 space-y-2 bg-surface/95 backdrop-blur md:bottom-4 short:bottom-2">
        <div className="flex flex-wrap items-center gap-3">
          {running ? (
            <Button size="lg" variant="secondary" onClick={() => stopRun('user')} icon={<StopIcon />}>
              {t.practice.stop}
            </Button>
          ) : (
            <>
              <Button size="lg" disabled={!canStart} onClick={() => void begin(runKind)} icon={<PlayIcon />} data-testid="primary-start">
                {runKind === 'loop' ? t.practice.loopAgain : phase === 'report' || phase === 'selfcheck' || stopReason ? t.practice.again : mode === 'listen' ? t.practice.startListen : t.practice.start}
              </Button>
              {runKind === 'loop' && (
                <Button size="lg" variant="secondary" disabled={!canStart} onClick={() => void begin('full')}>
                  {t.practice.playFull}
                </Button>
              )}
            </>
          )}
          {running && runKind === 'loop' && (
            <p className="font-semibold" data-testid="loop-status">
              {t.practice.loopStatus(loopRound, loopRange, loopBpm)}
            </p>
          )}
          {running && mode === 'self' && <p className="text-ink-soft">{t.practice.playingSelf}</p>}
          {running && mode === 'listen' && phase === 'playing' && <p className="text-ink-soft">{t.practice.playingListen}</p>}
        </div>
        {!compact && (
          <p className="text-sm text-ink-soft max-md:sr-only" data-testid="shortcuts">
            <span className="font-semibold">{t.practice.shortcutsTitle}: </span>
            {t.practice.shortcuts.map((x, i) => (
              <span key={x.keys}>
                {i > 0 && ' · '}
                <kbd className="rounded border border-line bg-surface-2 px-1 font-num text-[0.85em]">{x.keys}</kbd> {x.action}
              </span>
            ))}
            <span className="sr-only"> — {t.practice.shortcutsHint}</span>
          </p>
        )}
        {stopReason === 'hidden' && <p className="text-ink-soft">{t.practice.stoppedHidden}</p>}
        {stopReason === 'user' && <p className="text-ink-soft">{t.practice.stoppedByUser}</p>}
        {stopReason === 'finished-listen' && <p className="text-ink-soft">{t.practice.finishedListen}</p>}
      </ControlTray>

      {loopReport && (
        <Card className="space-y-1" data-testid="loop-report" aria-labelledby="loop-report-title">
          <h2 id="loop-report-title">{t.practice.loopReportTitle}</h2>
          {loopReport.neutral ? (
            <>
              <p className="font-display text-xl">{t.practice.loopRoundDone(loopReport.round)}</p>
              <p className="text-sm text-ink-soft">{t.practice.loopSelfNote}</p>
            </>
          ) : (
            <>
              <p className="font-display text-xl">{t.practice.loopReportLine(loopReport.round, loopReport.range, loopReport.pct)}</p>
              <p>{loopReport.trend ?? t.practice.noTrends}</p>
              <p className="text-sm text-ink-soft">{t.practice.loopNote}</p>
            </>
          )}
        </Card>
      )}

      {/* Trạng thái nghe thay đổi → đọc bằng aria-live (lịch sự) */}
      <div role="status" aria-live="polite" className="sr-only">
        {announce}
      </div>

      {/* "Nhìn": chỉ báo lệch trực tiếp */}
      {mode === 'look' && (phase === 'playing' || phase === 'countin') && (
        <Card role="group" aria-label={t.practice.liveTarget(live.target || '—')} className="text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-rosin-ink">{live.target ? t.practice.liveTarget(live.target) : t.practice.liveIdle}</p>
          <div
            className={[
              'mx-auto mt-2 inline-flex min-h-11 items-center gap-2 rounded-full border-2 px-4 text-base font-bold sm:text-lg',
              live.tone === 'good' && 'border-good bg-good-soft text-good',
              live.tone === 'near' && 'border-near bg-near-soft text-near',
              live.tone === 'bad' && 'border-bad bg-bad-soft text-bad',
              live.tone === 'idle' && 'border-line bg-surface-2 text-ink-faint',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {live.tone === 'good' && <CheckIcon size={20} />}
            {/* Cùng quy ước với tuner và báo cáo: thấp → ↑ nâng lên, cao → ↓ hạ xuống (luôn kèm chữ). */}
            {live.cents !== null && live.tone !== 'good' && (correctionArrow(live.cents) === 'up' ? <ArrowUpIcon size={20} /> : <ArrowDownIcon size={20} />)}
            <span>{live.text}</span>
            {live.cents !== null && <span className="font-num text-sm font-semibold opacity-80">{t.tuner.centsLabel(live.cents)}</span>}
          </div>
          {currentIndex >= 0 && live.heard && live.tone !== 'bad' && <p className="mt-1 text-sm text-ink-soft">{t.practice.liveHeard(live.heard)}</p>}
        </Card>
      )}

      {/* "Tự nghe": hỏi người học trước khi cho xem báo cáo */}
      {phase === 'selfcheck' && final && (
        <Card className="space-y-4">
          <h2>{t.practice.selfCheckTitle}</h2>
          <p className="text-ink-soft">{t.practice.selfCheckBody}</p>
          <ul className="flex flex-wrap gap-2">
            {final.results.map((r, i) => {
              const picked = guess.has(r.index)
              return (
                <li key={r.index}>
                  <button
                    type="button"
                    aria-pressed={picked}
                    onClick={() =>
                      setGuess((g) => {
                        const next = new Set(g)
                        if (next.has(r.index)) next.delete(r.index)
                        else next.add(r.index)
                        return next
                      })
                    }
                    className={[
                      'min-h-11 min-w-11 rounded-[var(--radius-md)] border-2 px-3 font-semibold',
                      picked ? 'border-accent bg-accent text-accent-ink' : 'border-line bg-surface text-ink hover:border-accent',
                    ].join(' ')}
                  >
                    {picked && <CheckIcon size={16} className="mr-1 inline" />}
                    {t.practice.selfCheckNote(i + 1, noteName(r.midi))}
                  </button>
                </li>
              )
            })}
          </ul>
          <div className="flex flex-wrap gap-3">
            <Button
              onClick={() => {
                const attention = new Set(final.results.filter((r) => r.grade === 'off' || r.grade === 'wrong').map((r) => r.index))
                setGuessShown({ picked: guess.size, hit: [...guess].filter((i) => attention.has(i)).length, off: attention.size })
                setPhase('report')
                setAnnounce(`${t.practice.reportTitle}: ${final.report.counts}`)
              }}
            >
              {t.practice.selfCheckShow}
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setGuessShown(null)
                setPhase('report')
                setAnnounce(`${t.practice.reportTitle}: ${final.report.counts}`)
              }}
            >
              {t.practice.selfCheckSkip}
            </Button>
          </div>
        </Card>
      )}

      {/* Báo cáo */}
      {phase === 'report' && final && (
        <Card className="space-y-4" aria-labelledby="report-title">
          <div>
            <h2 id="report-title" ref={reportHeadingRef} tabIndex={-1} className="outline-offset-4">
              {t.practice.reportTitle}
            </h2>
            <p className="mt-1 font-display text-2xl">{t.practice.reportAccuracy(final.report.accuracyPct)}</p>
            <p className="text-ink-soft">{final.report.counts}</p>
            <p className="mt-1">{final.report.sentence}</p>
          </div>
          {guessShown && <p className="rounded-[var(--radius-md)] bg-surface-2 p-3">{t.practice.selfCheckGuess(guessShown.picked, guessShown.hit, guessShown.off)}</p>}
          <div>
            <h3>{t.practice.trendsTitle}</h3>
            {final.report.trends.length > 0 ? (
              <ul className="mt-1 list-disc space-y-1 pl-6 marker:text-rosin-ink">
                {final.report.trends.map((x, i) => (
                  <li key={i}>{x}</li>
                ))}
              </ul>
            ) : (
              <p className="text-ink-soft">{t.practice.noTrends}</p>
            )}
          </div>
          <div data-testid="report-tendency">
            <h3>{t.tendency.title}</h3>
            <TendencyList className="mt-2" items={topTendencies(avgTendency).map(describeTendency)} />
          </div>
          <Notice tone="info" title={t.practice.adviceTitle}>
            {final.report.advice}
          </Notice>
          {final.report.practice && total >= 2 && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2" data-testid="practice-bar">
              <Button variant="secondary" disabled={needsMic && micErrors} onClick={() => final.report.practice && practiceBar(final.report.practice)}>
                {t.practice.practiceBar}
              </Button>
              <span className="text-sm text-ink-soft">{t.practice.practiceBarWhere(final.report.practice.bar, final.report.practice.bpm)}</span>
              <label className="flex min-h-11 cursor-pointer items-center gap-2">
                <input type="checkbox" checked={practiceDrone} onChange={(e) => setPracticeDrone(e.target.checked)} className="h-5 w-5 accent-[var(--c-accent)]" />
                <span>{t.practice.practiceBarDrone(tonicName)}</span>
              </label>
            </div>
          )}
          <details>
            <summary className="min-h-11 cursor-pointer py-2 font-semibold">{t.practice.reportDetails}</summary>
            <ol className="mt-2 grid gap-1 sm:grid-cols-2">
              {final.report.details.map((d, i) => (
                <li key={d.index} className="flex items-baseline gap-2">
                  <span aria-hidden="true" className="w-6 shrink-0 text-right font-num text-ink-faint">
                    {i + 1}.
                  </span>
                  <span aria-hidden="true" className="w-5 shrink-0 text-center font-bold">
                    {d.mark.symbol}
                  </span>
                  <span>{d.label}</span>
                </li>
              ))}
            </ol>
          </details>
          <p className="text-sm text-ink-soft">{t.practice.saved}</p>
        </Card>
      )}

      {/* Điều khiển */}
      <Card className="space-y-4">
        <Segmented<ExerciseFeedback>
          label={t.practice.modeLabel}
          value={mode}
          onChange={changeMode}
          options={[
            { value: 'listen', label: t.practice.modeListen, hint: t.practice.modeListenHint },
            { value: 'look', label: t.practice.modeLook, hint: t.practice.modeLookHint },
            { value: 'self', label: t.practice.modeSelf, hint: t.practice.modeSelfHint },
          ]}
        />
        <fieldset disabled={running} className="space-y-3 border-0 p-0">
          <Slider label={t.practice.tempo} value={bpm} min={exercise.bpmMin} max={exercise.bpmMax} onChange={setBpm} format={t.practice.tempoValue} />
          <Toggle checked={metronome} onChange={setMetronome} label={t.practice.metronome} hint={t.practice.metronomeHint} />
          <div>
            <p className="mb-1.5 font-medium">{t.practice.startDelayLabel}</p>
            <Segmented<StartDelay>
              label={t.practice.startDelayLabel}
              value={startDelay}
              onChange={(startDelaySec) => updateSettings({ startDelaySec })}
              options={START_DELAY_OPTIONS.map((n) => ({ value: n, label: t.practice.startDelayOption(n) }))}
            />
            <p className="mt-1 text-sm text-ink-soft">{t.practice.startDelayHint}</p>
          </div>
        </fieldset>
        <Toggle checked={droneOn} onChange={(v) => void toggleDrone(v)} label={t.practice.drone} hint={t.practice.droneHint(tonicName)} />
        {droneOn && needsMic && (
          <Notice tone="warn" role="status">
            {t.practice.headphones}
          </Notice>
        )}

        {needsMic && micErrors && (
          <div className="space-y-3">
            <MicGate state={mic.state} onStart={() => void begin(lastKindRef.current)}>
              {null}
            </MicGate>
            <Button variant="secondary" onClick={() => changeMode('listen')}>
              {t.practice.switchToListen}
            </Button>
          </div>
        )}
        {needsMic && !micErrors && !running && mic.state !== 'listening' && (
          <p className="flex items-start gap-2 text-sm text-ink-soft">
            <InfoIcon size={18} className="mt-0.5 shrink-0" />
            {t.practice.micNeeded}
          </p>
        )}

      </Card>
    </div>
  )
}
