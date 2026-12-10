import type { Exercise, ExerciseData } from '../../music/exercise'
import { exerciseData } from './exercises'
import { SLUR_SUFFIX } from './exercises/stage5'
import { lessonIds } from './lessonIds'
import type { Lesson, Stage } from './types'

export { lessonIds } from './lessonIds'
export type { Block, DiagramId, Lesson, SelfCheckItem, Stage, StageId, ToolId, ToolPreset } from './types'

export type ContentLang = 'vi' | 'en'

/** Gói giáo trình của một ngôn ngữ: chữ của bài học, các chặng, tên và nguồn gốc bài tập. */
export interface ContentPack {
  lessons: readonly Lesson[]
  stages: readonly Stage[]
  exerciseText: Record<string, { title: string; origin?: string }>
}

const packs: Partial<Record<ContentLang, ContentPack>> = {}
let currentLang: ContentLang = 'vi'

interface Cache {
  lang: ContentLang
  lessons: readonly Lesson[]
  stages: readonly Stage[]
  exercises: readonly Exercise[]
  byId: Map<string, Lesson>
  exById: Map<string, Exercise>
}
let cache: Cache | null = null

/** Nạp (nếu cần) gói của `lang` — mỗi ngôn ngữ là một chunk riêng — rồi chuyển sang ngôn ngữ đó. */
export async function loadContentLanguage(lang: ContentLang): Promise<void> {
  if (!packs[lang]) {
    if (lang === 'en') {
      const m = await import('./en')
      packs.en = { lessons: m.lessonsEn, stages: m.stagesEn, exerciseText: m.exerciseTextEn }
    } else {
      const m = await import('./vi')
      packs.vi = { lessons: m.lessonsVi, stages: m.stagesVi, exerciseText: m.exerciseTextVi }
    }
  }
  setContentLanguage(lang)
}

/** Đặt ngôn ngữ (gói phải đã nạp/đăng ký; chưa có thì giữ ngôn ngữ cũ). */
export function setContentLanguage(lang: ContentLang): void {
  if (!packs[lang]) return
  if (lang !== currentLang) cache = null
  currentLang = lang
}

/** Đăng ký sẵn một gói (dùng cho test, nơi không nạp động). */
export function registerContentPack(lang: ContentLang, pack: ContentPack): void {
  packs[lang] = pack
  cache = null
}

function titleFor(pack: ContentPack, id: string, lang: ContentLang): { title: string; origin?: string } {
  const direct = pack.exerciseText[id]
  if (direct) return direct
  // Biến thể luyến: tên âm giai gốc + hậu tố
  const m = /^(.*)-slur([24])$/.exec(id)
  const base = m ? pack.exerciseText[m[1] as string] : undefined
  if (m && base) return { title: base.title + SLUR_SUFFIX[lang][Number(m[2]) as 2 | 4] }
  return { title: id }
}

function localize(ex: ExerciseData, pack: ContentPack, lang: ContentLang): Exercise {
  const text = titleFor(pack, ex.id, lang)
  const out: Exercise = { ...ex, title: text.title }
  if (text.origin !== undefined) out.origin = text.origin
  return out
}

const EMPTY: ContentPack = { lessons: [], stages: [], exerciseText: {} }

function data(): Cache {
  if (cache && cache.lang === currentLang) return cache
  const pack = packs[currentLang] ?? EMPTY
  const exs = exerciseData.map((e) => localize(e, pack, currentLang))
  cache = {
    lang: currentLang,
    lessons: pack.lessons,
    stages: pack.stages,
    exercises: exs,
    byId: new Map(pack.lessons.map((l) => [l.id, l])),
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
