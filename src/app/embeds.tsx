import { lazy } from 'react'
import type { ComponentType } from 'react'
import { getExercise, type ToolId } from '../content/violin'
import type { ToolEmbedProps } from './embedContext'

const LazyTuner = lazy(() => import('../features/tuner').then((m) => ({ default: m.Tuner })))
const LazyMetronome = lazy(() => import('../features/metronome').then((m) => ({ default: m.Metronome })))
const LazyDrone = lazy(() => import('../features/drone').then((m) => ({ default: m.Drone })))
const LazyPlayer = lazy(() => import('../features/practice').then((m) => ({ default: m.ExercisePlayer })))
const LazyFingerboard = lazy(() => import('../features/fingerboard').then((m) => ({ default: m.Fingerboard })))

function TunerEmbed({ preset }: ToolEmbedProps) {
  return <LazyTuner compact initialFeedback={preset?.feedback === 'self' ? 'self' : preset?.feedback === 'listen' ? 'listen' : 'look'} />
}
function MetronomeEmbed({ preset }: ToolEmbedProps) {
  return <LazyMetronome compact initialBpm={preset?.bpm ?? 60} />
}
function DroneEmbed({ preset }: ToolEmbedProps) {
  return <LazyDrone compact initialNote={preset?.note ?? 'A4'} />
}
function FingerboardEmbed() {
  return <LazyFingerboard compact />
}

export const toolEmbeds: Partial<Record<ToolId, ComponentType<ToolEmbedProps>>> = {
  tuner: TunerEmbed,
  metronome: MetronomeEmbed,
  drone: DroneEmbed,
  fingerboard: FingerboardEmbed,
}

/** Bài tập có chấm nhúng trong bài học. */
function ExerciseEmbed({ exerciseId }: { exerciseId: string }) {
  const exercise = getExercise(exerciseId)
  if (!exercise) return null
  return <LazyPlayer key={exercise.id} exercise={exercise} compact />
}

export const exerciseEmbeds = { Player: ExerciseEmbed }
