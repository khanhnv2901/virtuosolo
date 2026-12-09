import type { Exercise, StageId } from '../../../music/exercise'
import { stage2Exercises } from './stage2'
import { stage3Exercises } from './stage3'
import { stage4Exercises } from './stage4'

export const exercises: readonly Exercise[] = [...stage2Exercises, ...stage3Exercises, ...stage4Exercises]

const byId = new Map(exercises.map((e) => [e.id, e]))

export function getExercise(id: string): Exercise | undefined {
  return byId.get(id)
}

export function exercisesOfStage(stage: StageId): Exercise[] {
  return exercises.filter((e) => e.stage === stage)
}
