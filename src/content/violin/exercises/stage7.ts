import type { ExerciseData } from '../../../music/exercise'
import { notes } from './dsl'
import { stage6Exercises } from './stage6'

/** Chặng 7 (SPEC §12.5): mọi bài có cờ `vibrato` (chấm theo đỉnh rung, hiện "vib." trên nốt dài). Nốt tròn để có thời gian rung. */
const LONG = { kind: 'pattern', stage: 7, meter: [4, 4], bpm: 50, bpmMin: 40, bpmMax: 80, vibrato: true } as const satisfies Partial<ExerciseData>

const ode3 = stage6Exercises.find((e) => e.id === 'song-ode-g-pos3')
if (!ode3) throw new Error('Thiếu song-ode-g-pos3')

export const stage7Exercises: ExerciseData[] = [
  {
    // Mi5 (dây La, ngón 2, thế 3) trùng dây Mi buông: dùng dây Mi buông kiểm tra đỉnh rung. Dùng với Máy đo rung ngón, chế độ theo nhịp.
    id: 'vib-pulse-e5',
    ...LONG,
    bpm: 60,
    key: 'A',
    notes: notes('E5:4@A2^3 | E5:4@A2^3 | E5:4@A2^3 | E5:4@A2^3 | E5:4@A2^3 | E5:4@A2^3 | E5:4@A2^3 | E5:4@A2^3'),
  },
  {
    // Ngón 4 rung hẹp hơn là bình thường.
    id: 'vib-long-a-pos3',
    ...LONG,
    key: 'G',
    notes: notes('D5:4@A1^3 | E5:4@A2^3 | F#5:4@A3^3 | G5:4@A4^3 | F#5:4@A3^3 | E5:4@A2^3 | D5:4@A1^3'),
  },
  {
    id: 'vib-long-d-pos3',
    ...LONG,
    key: 'G',
    notes: notes('G4:4@D1^3 | A4:4@D2^3 | B4:4@D3^3 | A4:4@D2^3 | G4:4@D1^3'),
  },
  {
    // Thế 1 khó hơn: bàn tay không tựa vai đàn.
    id: 'vib-long-a-pos1',
    ...LONG,
    key: 'A',
    notes: notes('B4:4@A1 | C#5:4@A2 | D5:4@A3 | C#5:4@A2 | B4:4@A1'),
  },
  {
    // Dùng chung dữ liệu nốt với song-ode-g-pos3 (cùng mảng nốt); chỉ thêm cờ vibrato.
    id: 'song-ode-g-pos3-vib',
    kind: 'song',
    stage: 7,
    key: ode3.key,
    meter: ode3.meter,
    bpm: ode3.bpm,
    bpmMin: ode3.bpmMin,
    bpmMax: ode3.bpmMax,
    vibrato: true,
    notes: ode3.notes,
  },
]
