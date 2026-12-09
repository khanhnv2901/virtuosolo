import { lazy } from 'react'
import type { ComponentType } from 'react'
import type { ToolId } from '../content/violin'
import type { ToolEmbedProps } from './embedContext'

const LazyTuner = lazy(() => import('../features/tuner').then((m) => ({ default: m.Tuner })))
const LazyMetronome = lazy(() => import('../features/metronome').then((m) => ({ default: m.Metronome })))
const LazyDrone = lazy(() => import('../features/drone').then((m) => ({ default: m.Drone })))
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
