import type { ExerciseData } from '../../../music/exercise'
import { notes } from './dsl'

/** Chặng 2: dây buông có vĩ — luyện kéo đều, nghe cao độ của chính dây buông. */
export const stage2Exercises: ExerciseData[] = [
  {
    id: 'open-a-quarters',
    kind: 'open',
    stage: 2,
    key: 'A',
    meter: [4, 4],
    bpm: 60,
    bpmMin: 40,
    bpmMax: 90,
    notes: notes('A4 A4 A4 A4 | A4 A4 A4 A4', { bows: true }),
  },
  {
    id: 'open-strings-up-down',
    kind: 'open',
    stage: 2,
    key: 'C',
    meter: [4, 4],
    bpm: 50,
    bpmMin: 40,
    bpmMax: 80,
    notes: notes('G3:2 D4:2 | A4:2 E5:2 | E5:2 A4:2 | D4:2 G3:2', { bows: true }),
  },
]
