import type { ExerciseData } from '../../../music/exercise'
import { notes } from './dsl'

type Base = Pick<ExerciseData, 'kind' | 'stage' | 'meter' | 'bpm' | 'bpmMin' | 'bpmMax'>

const PATTERN: Base = { kind: 'pattern', stage: 4, meter: [4, 4], bpm: 60, bpmMin: 40, bpmMax: 100 }

/** Chặng 4: mẫu "2 thấp", Sol trưởng hai quãng tám, luyến, ngón 4. */
export const stage4Exercises: ExerciseData[] = [
  {
    id: 'a-low2-contrast',
    ...PATTERN,
    key: 'A',
    notes: notes('B4:2 C#5:2 | B4:2 C5:2 | B4 C#5 B4 C5 | A4:4'),
  },
  {
    id: 'scale-g-major-2oct',
    kind: 'scale',
    stage: 4,
    key: 'G',
    meter: [4, 4],
    bpm: 60,
    bpmMin: 40,
    bpmMax: 90,
    notes: notes('G3 A3 B3 C4 | D4 E4 F#4 G4 | A4 B4 C5 D5 | E5 F#5 G5:2 | F#5 E5 D5 C5 | B4 A4 G4 F#4 | E4 D4 C4 B3 | A3 G3:3'),
  },
  {
    id: 'slur-a-major',
    ...PATTERN,
    key: 'A',
    notes: notes('(A4:2 B4:2) | (C#5:2 D5:2) | (D5:2 C#5:2) | (B4:2 A4:2) | (A4 B4 C#5 D5) | (D5 C#5 B4 A4) | A4:4', { bows: true }),
  },
  {
    id: 'finger4-vs-open',
    ...PATTERN,
    key: 'D',
    notes: notes('D5 E5:3@A4 | E5:4 | G4 A4:3@D4 | A4:4'),
  },
  {
    id: 'song-ode-g',
    kind: 'song',
    stage: 4,
    key: 'G',
    meter: [4, 4],
    bpm: 60,
    bpmMin: 40,
    bpmMax: 90,
    notes: notes(
      'B4 B4 C5 D5 | D5 C5 B4 A4 | G4 G4 A4 B4 | B4:1.5 A4:.5 A4:2 | B4 B4 C5 D5 | D5 C5 B4 A4 | G4 G4 A4 B4 | A4:1.5 G4:.5 G4:2 | A4 A4 B4 G4 | A4 (B4:.5 C5:.5) B4 G4 | A4 (B4:.5 C5:.5) B4 A4 | G4 A4 D4:2 | B4 B4 C5 D5 | D5 C5 B4 A4 | G4 G4 A4 B4 | A4:1.5 G4:.5 G4:2',
    ),
  },
]
