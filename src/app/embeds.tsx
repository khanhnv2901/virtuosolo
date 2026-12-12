import { useCallback, useEffect, useRef, useState } from 'react'
import type { ComponentType, ReactNode } from 'react'
import type { OnSounding } from '../audio/useReportSounding'
import { Button, StopIcon } from '../design'
import { t } from '../i18n'
import { getExercise, type ToolId } from '../content/violin'
import type { ToolEmbedProps } from './embedContext'
import { lazyPage as lazy } from './lazyPage'

const LazyTuner = lazy(() => import('../features/tuner').then((m) => ({ default: m.Tuner })))
const LazyMetronome = lazy(() => import('../features/metronome').then((m) => ({ default: m.Metronome })))
const LazyDrone = lazy(() => import('../features/drone').then((m) => ({ default: m.Drone })))
const LazyPlayer = lazy(() => import('../features/practice').then((m) => ({ default: m.ExercisePlayer })))
const LazyMirror = lazy(() => import('../features/mirror').then((m) => ({ default: m.Mirror })))
const LazyVibrato = lazy(() => import('../features/vibrato').then((m) => ({ default: m.VibratoMeter })))
const LazyFingerboard = lazy(() => import('../features/fingerboard').then((m) => ({ default: m.Fingerboard })))

/**
 * Bọc công cụ nhúng: khi công cụ đang phát tiếng mà đã cuộn khỏi màn hình, hiện nút "Dừng" nổi
 * (không để tiếng chạy mãi mà không có cách tắt).
 */
function SoundingGuard({ stopLabel, render }: { stopLabel: string; render: (onSounding: OnSounding) => ReactNode }) {
  const [stop, setStop] = useState<(() => void) | null>(null)
  const [visible, setVisible] = useState(true)
  const ref = useRef<HTMLDivElement>(null)
  const onSounding = useCallback<OnSounding>((s) => setStop(() => s), [])
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([entry]) => setVisible(entry ? entry.isIntersecting : true))
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref}>
      {render(onSounding)}
      {stop && !visible && (
        <div
          className="fixed right-4 z-50 bottom-[calc(env(safe-area-inset-bottom)+5rem)] md:bottom-6"
          role="region"
          aria-label={t.embed.floatingRegion}
        >
          <Button size="lg" onClick={stop} icon={<StopIcon />} className="shadow-lg" data-testid="floating-stop">
            {stopLabel}
          </Button>
        </div>
      )}
    </div>
  )
}

function TunerEmbed({ preset }: ToolEmbedProps) {
  return (
    <SoundingGuard
      stopLabel={t.embed.stopTuner}
      render={(onSounding) => (
        <LazyTuner compact onSounding={onSounding} initialFeedback={preset?.feedback === 'self' ? 'self' : preset?.feedback === 'listen' ? 'listen' : 'look'} />
      )}
    />
  )
}
function MetronomeEmbed({ preset }: ToolEmbedProps) {
  return <SoundingGuard stopLabel={t.embed.stopMetronome} render={(onSounding) => <LazyMetronome compact onSounding={onSounding} initialBpm={preset?.bpm ?? 60} />} />
}
function DroneEmbed({ preset }: ToolEmbedProps) {
  return <SoundingGuard stopLabel={t.embed.stopDrone} render={(onSounding) => <LazyDrone compact onSounding={onSounding} initialNote={preset?.note ?? 'A4'} />} />
}
function FingerboardEmbed({ preset }: ToolEmbedProps) {
  return <LazyFingerboard compact initialPosition={preset?.position === 3 ? 3 : 1} />
}

function VibratoEmbed({ preset }: ToolEmbedProps) {
  return (
    <SoundingGuard
      stopLabel={t.embed.stopVibrato}
      render={(onSounding) => <LazyVibrato compact onSounding={onSounding} initialBpm={preset?.bpm} initialPulses={preset?.pulses} />}
    />
  )
}

function MirrorEmbed({ preset, lessonId }: ToolEmbedProps) {
  return <LazyMirror compact initialGuide={preset?.guide} lessonId={lessonId} />
}

export const toolEmbeds: Partial<Record<ToolId, ComponentType<ToolEmbedProps>>> = {
  tuner: TunerEmbed,
  metronome: MetronomeEmbed,
  drone: DroneEmbed,
  fingerboard: FingerboardEmbed,
  mirror: MirrorEmbed,
  vibrato: VibratoEmbed,
}

/** Bài tập có chấm nhúng trong bài học. */
function ExerciseEmbed({ exerciseId }: { exerciseId: string }) {
  const exercise = getExercise(exerciseId)
  if (!exercise) return null
  return <LazyPlayer key={exercise.id} exercise={exercise} compact />
}

export const exerciseEmbeds = { Player: ExerciseEmbed }
