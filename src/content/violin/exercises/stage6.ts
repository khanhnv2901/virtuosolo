import type { ExerciseData } from '../../../music/exercise'
import { parseNote } from '../../../music/notes'
import { notes, toPosition } from './dsl'
import { stage4Exercises } from './stage4'

type Base = Pick<ExerciseData, 'kind' | 'stage' | 'meter' | 'bpm' | 'bpmMin' | 'bpmMax'>

const PATTERN: Base = { kind: 'pattern', stage: 6, meter: [4, 4], bpm: 50, bpmMin: 40, bpmMax: 80 }

/** Ghi chú: `@Dây Ngón^Thế`, hậu tố `>` = nốt đến của một lần đổi thế (xem dsl.ts). */
const ode = stage4Exercises.find((e) => e.id === 'song-ode-g')
if (!ode) throw new Error('Thiếu song-ode-g')

/**
 * Chặng 6 (SPEC §11.2): thế 3 và đổi thế. Cao độ khớp bảng thế 3 (xem `fingerFor`):
 * dây D: G4 A4 B4 C5 = ngón 1–4; dây A: D5 E5 F♯5 G5 = ngón 1–4.
 */
export const stage6Exercises: ExerciseData[] = [
  {
    id: 'pos3-a-string',
    ...PATTERN,
    key: 'G',
    notes: notes('D5:2@A1^3 E5:2@A2^3 | F#5:2@A3^3 G5:2@A4^3 | F#5:2@A3^3 E5:2@A2^3 | D5:4@A1^3'),
  },
  {
    id: 'pos3-d-string',
    ...PATTERN,
    key: 'G',
    notes: notes('G4:2@D1^3 A4:2@D2^3 | B4:2@D3^3 C5:2@D4^3 | B4:2@D3^3 A4:2@D2^3 | G4:4@D1^3'),
  },
  {
    // Đổi thế trên ngón 1 (dây A): B4 (thế 1) ↔ D5 (thế 3). Nốt tròn trước, rồi nốt trắng.
    id: 'shift-1-a',
    ...PATTERN,
    key: 'A',
    notes: notes('B4:4@A1 | D5:4@A1^3> | B4:4@A1^1> | D5:4@A1^3> | B4:2@A1^1> D5:2@A1^3> | B4:2@A1^1> D5:2@A1^3> | B4:4@A1^1>'),
  },
  {
    // Đổi thế trên ngón 2 (dây A): C♯5 (thế 1) ↔ E5 (thế 3). E5 phải trùng dây Mi buông.
    id: 'shift-2-a',
    ...PATTERN,
    key: 'A',
    notes: notes('C#5:4@A2 | E5:4@A2^3> | C#5:4@A2^1> | E5:4@A2^3> | C#5:2@A2^1> E5:2@A2^3> | C#5:2@A2^1> E5:2@A2^3> | C#5:4@A2^1>'),
  },
  {
    // Sol trưởng một quãng tám HOÀN TOÀN ở thế 3: G4–C5 trên dây D, D5–G5 trên dây A, lên và xuống.
    id: 'scale-g-major-pos3',
    kind: 'scale',
    stage: 6,
    key: 'G',
    meter: [4, 4],
    bpm: 60,
    bpmMin: 40,
    bpmMax: 90,
    notes: notes(
      'G4@D1^3 A4@D2^3 B4@D3^3 C5@D4^3 | D5@A1^3 E5@A2^3 F#5@A3^3 G5:1@A4^3 | F#5@A3^3 E5@A2^3 D5@A1^3 C5@D4^3 | B4@D3^3 A4@D2^3 G4:2@D1^3',
    ),
  },
  {
    // Cùng cao độ và trường độ với song-ode-g (dữ liệu dùng chung), chỉ soạn lại dây/ngón ở thế 3; D4 là dây Rê buông.
    id: 'song-ode-g-pos3',
    kind: 'song',
    stage: 6,
    key: 'G',
    meter: [4, 4],
    bpm: 60,
    bpmMin: 40,
    bpmMax: 90,
    notes: toPosition(ode.notes, 3, [parseNote('D4')]),
  },
]
