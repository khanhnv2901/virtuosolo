import { slurVariant, type Exercise } from '../../../music/exercise'
import { notes } from './dsl'
import { stage3Exercises } from './stage3'
import { stage4Exercises } from './stage4'

type Base = Pick<Exercise, 'kind' | 'stage' | 'meter' | 'bpm' | 'bpmMin' | 'bpmMax'>

const ARPEGGIO: Base = { kind: 'arpeggio', stage: 5, meter: [4, 4], bpm: 60, bpmMin: 40, bpmMax: 96 }
const SCALE: Base = { kind: 'scale', stage: 5, meter: [4, 4], bpm: 60, bpmMin: 40, bpmMax: 90 }

/** Chặng 5: hợp âm rải La/Rê/Sol/Đô trưởng, âm giai Đô trưởng. */
const stage5Base: Exercise[] = [
  { id: 'arp-a-major', title: 'Hợp âm rải La trưởng (một quãng tám)', ...ARPEGGIO, key: 'A', notes: notes('A4 C#5 E5 A5 | E5 C#5 A4:2') },
  { id: 'arp-d-major', title: 'Hợp âm rải Rê trưởng (một quãng tám)', ...ARPEGGIO, key: 'D', notes: notes('D4 F#4 A4 D5 | A4 F#4 D4:2') },
  {
    id: 'arp-g-major-2oct',
    title: 'Hợp âm rải Sol trưởng (hai quãng tám)',
    ...ARPEGGIO,
    key: 'G',
    notes: notes('G3 B3 D4 G4 | B4 D5 G5:2 | D5 B4 G4 D4 | B3 G3:3'),
  },
  { id: 'arp-c-major', title: 'Hợp âm rải Đô trưởng (một quãng tám)', ...ARPEGGIO, key: 'C', notes: notes('C4 E4 G4 C5 | G4 E4 C4:2') },
  {
    id: 'scale-c-major-1oct',
    title: 'Âm giai Đô trưởng, một quãng tám',
    ...SCALE,
    key: 'C',
    notes: notes('C4 D4 E4 F4 | G4 A4 B4 C5 | B4 A4 G4 F4 | E4 D4 C4:2'),
  },
]

/** Các âm giai gốc có biến thể luyến 2 / luyến 4 (sinh bằng hàm thuần `slurVariant`). */
export const SLUR_BASE_IDS = ['scale-a-major-1oct', 'scale-d-major-1oct', 'scale-g-major-2oct', 'scale-c-major-1oct'] as const

export const SLUR_SUFFIX = { vi: { 2: ' — luyến 2', 4: ' — luyến 4' }, en: { 2: ' — slur 2', 4: ' — slur 4' } } as const

const sources = new Map<string, Exercise>([...stage3Exercises, ...stage4Exercises, ...stage5Base].map((e) => [e.id, e]))

const slurVariants: Exercise[] = SLUR_BASE_IDS.flatMap((id) => {
  const base = sources.get(id)
  if (!base) throw new Error(`Thiếu âm giai gốc: ${id}`)
  return ([2, 4] as const).map((size) =>
    slurVariant({ ...base, stage: 5 }, size, { id: `${id}-slur${size}`, title: base.title + SLUR_SUFFIX.vi[size] }),
  )
})

export const stage5Exercises: Exercise[] = [...stage5Base, ...slurVariants]
