import { slurVariant, type ExerciseData } from '../../../music/exercise'
import { notes } from './dsl'
import { stage3Exercises } from './stage3'
import { stage4Exercises } from './stage4'

type Base = Pick<ExerciseData, 'kind' | 'stage' | 'meter' | 'bpm' | 'bpmMin' | 'bpmMax'>

const ARPEGGIO: Base = { kind: 'arpeggio', stage: 5, meter: [4, 4], bpm: 60, bpmMin: 40, bpmMax: 96 }
const SCALE: Base = { kind: 'scale', stage: 5, meter: [4, 4], bpm: 60, bpmMin: 40, bpmMax: 90 }

/** Chặng 5: hợp âm rải La/Rê/Sol/Đô trưởng, âm giai Đô trưởng và các âm giai La/Rê nốt đen. */
const stage5Base: ExerciseData[] = [
  { id: 'arp-a-major', ...ARPEGGIO, key: 'A', notes: notes('A4 C#5 E5 A5 | E5 C#5 A4:2') },
  { id: 'arp-d-major', ...ARPEGGIO, key: 'D', notes: notes('D4 F#4 A4 D5 | A4 F#4 D4:2') },
  { id: 'arp-g-major-2oct', ...ARPEGGIO, key: 'G', notes: notes('G3 B3 D4 G4 | B4 D5 G5:2 | D5 B4 G4 D4 | B3 G3:3') },
  { id: 'arp-c-major', ...ARPEGGIO, key: 'C', notes: notes('C4 E4 G4 C5 | G4 E4 C4:2') },
  { id: 'scale-a-major-1oct-quarters', ...SCALE, key: 'A', notes: notes('A4 B4 C#5 D5 | E5 F#5 G#5 A5 | G#5 F#5 E5 D5 | C#5 B4 A4:2') },
  { id: 'scale-d-major-1oct-quarters', ...SCALE, key: 'D', notes: notes('D4 E4 F#4 G4 | A4 B4 C#5 D5 | C#5 B4 A4 G4 | F#4 E4 D4:2') },
  { id: 'scale-c-major-1oct', ...SCALE, key: 'C', notes: notes('C4 D4 E4 F4 | G4 A4 B4 C5 | B4 A4 G4 F4 | E4 D4 C4:2') },
]

/** Các âm giai gốc có biến thể luyến 2 / luyến 4 (sinh bằng hàm thuần `slurVariant`). */
export const SLUR_BASE_IDS = ['scale-a-major-1oct', 'scale-d-major-1oct', 'scale-g-major-2oct', 'scale-c-major-1oct'] as const

/** Hậu tố tên của biến thể luyến theo ngôn ngữ (tên = tên âm giai gốc + hậu tố). */
export const SLUR_SUFFIX = { vi: { 2: ' — luyến 2', 4: ' — luyến 4' }, en: { 2: ' — slur 2', 4: ' — slur 4' } } as const

const sources = new Map<string, ExerciseData>([...stage3Exercises, ...stage4Exercises, ...stage5Base].map((e) => [e.id, e]))

/**
 * Âm giai gốc của La và Rê trưởng là nốt trắng (luyến 4 sẽ dài 8 phách một đường vĩ), nên biến thể luyến của chúng sinh từ
 * bản nốt đen `<id>-quarters` (4 phách một đường vĩ ở luyến 4). Id biến thể vẫn theo âm giai gốc.
 */
const slurVariants: ExerciseData[] = SLUR_BASE_IDS.flatMap((id) => {
  const base = sources.get(id)
  if (!base) throw new Error(`Missing base scale: ${id}`)
  const source = sources.get(`${id}-quarters`) ?? base
  return ([2, 4] as const).map((size) => slurVariant({ ...source, stage: 5 }, size, { id: `${id}-slur${size}` }))
})

export const stage5Exercises: ExerciseData[] = [...stage5Base, ...slurVariants]
