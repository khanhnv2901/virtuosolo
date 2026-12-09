import type { Exercise } from '../../music/exercise'
import { exercises } from './exercises'
import { SLUR_SUFFIX } from './exercises/stage5'
import { stage0Lessons } from './stage0'
import { stage1Lessons } from './stage1'
import { stage2Lessons } from './stage2'
import { stage3Lessons } from './stage3'
import { stage4Lessons } from './stage4'
import { stage5Lessons } from './stage5'
import type { Lesson, Stage } from './types'

export { exercises } from './exercises'
export type { Block, DiagramId, Lesson, SelfCheckItem, Stage, StageId, ToolId } from './types'

export type ContentLang = 'vi' | 'en'

/** Đề mục các chặng bằng tiếng Việt. Chặng 6 "sắp ra mắt". */
export const stages: readonly Stage[] = [
  { id: 0, title: 'Làm quen với cây đàn', summary: 'Gọi tên các bộ phận, chuẩn bị đàn và vĩ, lên dây an toàn.' },
  { id: 1, title: 'Tư thế và tiếng đàn đầu tiên', summary: 'Đứng, ngồi, đặt đàn lên vai, gảy dây buông — chưa dùng vĩ.' },
  { id: 2, title: 'Cây vĩ', summary: 'Cầm vĩ, kéo ra tiếng sạch trên dây buông, bốn dây và tiết tấu cơ bản.' },
  {
    id: 3,
    title: 'Ngón tay trái',
    summary: 'Mẫu ngón "2 sát 3", La trưởng và Rê trưởng một quãng tám, những giai điệu đầu tiên.',
  },
  {
    id: 4,
    title: 'Mẫu ngón "2 thấp" và luyến',
    summary: 'Sol trưởng hai quãng tám, luyến (slur) và ngón 4.',
  },
  {
    id: 5,
    title: 'Âm giai và hợp âm rải',
    summary: 'Hợp âm rải La, Rê, Sol, Đô trưởng, vòng âm giai hằng ngày và kho giai điệu mở rộng.',
  },
  {
    id: 6,
    title: 'Sắp ra mắt',
    summary: 'Thêm giọng, đổi thế tay và rung ngón đang được chuẩn bị.',
    comingSoon: true,
  },
]

/** Giáo trình tiếng Việt (nguồn gốc cấu trúc). */
export const lessons: readonly Lesson[] = [
  ...stage0Lessons,
  ...stage1Lessons,
  ...stage2Lessons,
  ...stage3Lessons,
  ...stage4Lessons,
  ...stage5Lessons,
]

/** Mã bài theo thứ tự — giống nhau ở mọi ngôn ngữ (test khớp cấu trúc kiểm tra). */
export const lessonIds: readonly string[] = lessons.map((l) => l.id)

// ---------- Ngôn ngữ hiện tại ----------

interface EnglishPack {
  lessons: readonly Lesson[]
  stages: readonly Stage[]
  exerciseText: Record<string, { title: string; origin?: string }>
}

interface Cache {
  lessons: readonly Lesson[]
  stages: readonly Stage[]
  exercises: readonly Exercise[]
  byId: Map<string, Lesson>
  exById: Map<string, Exercise>
}

let currentLang: ContentLang = 'vi'
let english: EnglishPack | null = null
let cache: Cache | null = null

/** Nạp giáo trình tiếng Anh (chunk riêng, chỉ khi cần) rồi chuyển ngôn ngữ. */
export async function loadContentLanguage(lang: ContentLang): Promise<void> {
  if (lang === 'en' && !english) {
    const m = await import('./en')
    english = { lessons: m.lessonsEn, stages: m.stagesEn, exerciseText: m.exerciseTextEn }
  }
  setContentLanguage(lang)
}

/** Đặt ngôn ngữ (với `en` thì gói tiếng Anh phải đã nạp; nếu chưa thì dùng tiếng Việt). */
export function setContentLanguage(lang: ContentLang): void {
  const next: ContentLang = lang === 'en' && english ? 'en' : 'vi'
  if (next !== currentLang) cache = null
  currentLang = next
}

/** Dùng cho test: gắn gói tiếng Anh có sẵn. */
export function registerEnglishContent(pack: EnglishPack): void {
  english = pack
  cache = null
}

function localizedExercise(ex: Exercise): Exercise {
  if (currentLang !== 'en' || !english) return ex
  const direct = english.exerciseText[ex.id]
  if (direct) {
    const out: Exercise = { ...ex, title: direct.title }
    if (direct.origin !== undefined) out.origin = direct.origin
    else delete out.origin
    return out
  }
  // Biến thể luyến: tên bài gốc + hậu tố
  const m = /^(.*)-slur([24])$/.exec(ex.id)
  const baseText = m ? english.exerciseText[m[1] as string] : undefined
  if (m && baseText) return { ...ex, title: baseText.title + SLUR_SUFFIX.en[Number(m[2]) as 2 | 4] }
  return ex
}

function data(): Cache {
  if (cache) return cache
  const useEn = currentLang === 'en' && english !== null
  const ls = useEn && english ? english.lessons : lessons
  const exs = exercises.map(localizedExercise)
  cache = {
    lessons: ls,
    stages: useEn && english ? english.stages : stages,
    exercises: exs,
    byId: new Map(ls.map((l) => [l.id, l])),
    exById: new Map(exs.map((e) => [e.id, e])),
  }
  return cache
}

export function getLessons(): readonly Lesson[] {
  return data().lessons
}

export function getStages(): readonly Stage[] {
  return data().stages
}

export function getExercises(): readonly Exercise[] {
  return data().exercises
}

export function getExercise(id: string): Exercise | undefined {
  return data().exById.get(id)
}

export function exercisesOfStage(stage: number): Exercise[] {
  return data().exercises.filter((e) => e.stage === stage)
}

export function getLesson(id: string): Lesson | undefined {
  return data().byId.get(id)
}

export function lessonsOfStage(stage: number): Lesson[] {
  return data().lessons.filter((l) => l.stage === stage)
}

export function lessonIndex(id: string): number {
  return lessonIds.indexOf(id)
}

export function nextLesson(id: string): Lesson | undefined {
  const i = lessonIndex(id)
  return i >= 0 ? data().lessons[i + 1] : undefined
}

export function previousLesson(id: string): Lesson | undefined {
  const i = lessonIndex(id)
  return i > 0 ? data().lessons[i - 1] : undefined
}
