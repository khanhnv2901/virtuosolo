import type { Exercise } from '../../../music/exercise'
import { notes } from './dsl'

type Base = Pick<Exercise, 'kind' | 'stage' | 'meter' | 'bpm' | 'bpmMin' | 'bpmMax'>

const PATTERN: Base = { kind: 'pattern', stage: 3, meter: [4, 4], bpm: 60, bpmMin: 40, bpmMax: 100 }
const SCALE: Base = { kind: 'scale', stage: 3, meter: [4, 4], bpm: 60, bpmMin: 40, bpmMax: 90 }
const SONG: Base = { kind: 'song', stage: 3, meter: [4, 4], bpm: 66, bpmMin: 40, bpmMax: 100 }

/** Chặng 3: mẫu ngón "2 sát 3", giọng La trưởng và Rê trưởng. */
export const stage3Exercises: Exercise[] = [
  { id: 'a-string-a-b', title: 'Dây La: La – Si luân phiên', ...PATTERN, key: 'A', notes: notes('A4 B4 A4 B4 | A4:2 B4:2 | B4:2 A4:2 | A4:4') },
  {
    id: 'a-string-0123',
    title: 'Dây La: 0 – 1 – 2 – 3 – 2 – 1 – 0',
    ...PATTERN,
    key: 'A',
    notes: notes('A4 B4 C#5 D5 | C#5 B4 A4 R | A4:2 B4:2 | C#5:2 D5:2 | C#5:2 B4:2 | A4:4'),
  },
  {
    id: 'e-string-0123',
    title: 'Dây Mi: 0 – 1 – 2 – 3 – 2 – 1 – 0',
    ...PATTERN,
    key: 'A',
    notes: notes('E5 F#5 G#5 A5 | G#5 F#5 E5 R | E5:2 F#5:2 | G#5:2 A5:2 | G#5:2 F#5:2 | E5:4'),
  },
  {
    id: 'g-string-0123',
    title: 'Dây Sol: 0 – 1 – 2 – 3 – 2 – 1 – 0',
    ...PATTERN,
    key: 'G',
    notes: notes('G3 A3 B3 C4 | B3 A3 G3 R | G3:2 A3:2 | B3:2 C4:2 | B3:2 A3:2 | G3:4'),
  },
  {
    id: 'd-string-0123',
    title: 'Dây Rê: 0 – 1 – 2 – 3 – 2 – 1 – 0',
    ...PATTERN,
    key: 'D',
    notes: notes('D4 E4 F#4 G4 | F#4 E4 D4 R | D4:2 E4:2 | F#4:2 G4:2 | F#4:2 E4:2 | D4:4'),
  },
  {
    id: 'scale-a-major-1oct',
    title: 'Âm giai La trưởng, một quãng tám',
    ...SCALE,
    key: 'A',
    notes: notes('A4:2 B4:2 | C#5:2 D5:2 | E5:2 F#5:2 | G#5:2 A5:2 | G#5:2 F#5:2 | E5:2 D5:2 | C#5:2 B4:2 | A4:4'),
  },
  {
    id: 'scale-d-major-1oct',
    title: 'Âm giai Rê trưởng, một quãng tám',
    ...SCALE,
    key: 'D',
    notes: notes('D4:2 E4:2 | F#4:2 G4:2 | A4:2 B4:2 | C#5:2 D5:2 | C#5:2 B4:2 | A4:2 G4:2 | F#4:2 E4:2 | D4:4'),
  },
  {
    id: 'song-twinkle-a',
    title: 'Ah! vous dirai-je, maman (La trưởng)',
    origin: 'Dân gian Pháp, thế kỷ 18 — ở nước ngoài thường hát với lời "Twinkle, Twinkle, Little Star"',
    ...SONG,
    key: 'A',
    notes: notes(
      'A4 A4 E5 E5 | F#5 F#5 E5:2 | D5 D5 C#5 C#5 | B4 B4 A4:2 | E5 E5 D5 D5 | C#5 C#5 B4:2 | E5 E5 D5 D5 | C#5 C#5 B4:2 | A4 A4 E5 E5 | F#5 F#5 E5:2 | D5 D5 C#5 C#5 | B4 B4 A4:2',
    ),
  },
  {
    id: 'song-hot-cross-buns-a',
    title: 'Hot Cross Buns (La trưởng)',
    origin: 'Dân gian Anh, tiếng rao bánh có từ thế kỷ 18',
    ...SONG,
    key: 'A',
    notes: notes('C#5 B4 A4:2 | C#5 B4 A4:2 | A4:.5 A4:.5 A4:.5 A4:.5 B4:.5 B4:.5 B4:.5 B4:.5 | C#5 B4 A4:2'),
  },
  {
    id: 'song-au-clair-a',
    title: 'Au clair de la lune — đoạn đầu (La trưởng)',
    origin: 'Dân gian Pháp, thế kỷ 18',
    ...SONG,
    key: 'A',
    notes: notes('A4 A4 A4 B4 | C#5:2 B4:2 | A4 C#5 B4 B4 | A4:4'),
  },
  {
    id: 'song-frere-jacques-d',
    title: 'Frère Jacques (Rê trưởng)',
    origin: 'Dân gian Pháp, thế kỷ 18',
    ...SONG,
    key: 'D',
    notes: notes(
      'D4 E4 F#4 D4 | D4 E4 F#4 D4 | F#4 G4 A4:2 | F#4 G4 A4:2 | A4:.5 B4:.5 A4:.5 G4:.5 F#4 D4 | A4:.5 B4:.5 A4:.5 G4:.5 F#4 D4 | D4 A3 D4:2 | D4 A3 D4:2',
    ),
  },
  {
    id: 'song-mary-d',
    title: 'Mary Had a Little Lamb (Rê trưởng)',
    origin: 'Thập niên 1830 (lời của Sarah Josepha Hale, Mỹ)',
    ...SONG,
    key: 'D',
    notes: notes('F#4 E4 D4 E4 | F#4 F#4 F#4:2 | E4 E4 E4:2 | F#4 A4 A4:2 | F#4 E4 D4 E4 | F#4 F#4 F#4 F#4 | E4 E4 F#4 E4 | D4:4'),
  },
]
