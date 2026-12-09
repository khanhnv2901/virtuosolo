import { stage0Lessons } from './stage0'
import { stage1Lessons } from './stage1'
import { stage2Lessons } from './stage2'
import { stage3Lessons } from './stage3'
import { stage4Lessons } from './stage4'
import type { Lesson, Stage } from './types'

export * from './exercises'
export type { Block, DiagramId, Lesson, SelfCheckItem, Stage, StageId, ToolId } from './types'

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
    title: 'Mở rộng',
    summary: 'Âm giai và hợp âm rải, kho bài mở rộng.',
    comingSoon: true,
  },
]

export const lessons: readonly Lesson[] = [...stage0Lessons, ...stage1Lessons, ...stage2Lessons, ...stage3Lessons, ...stage4Lessons]

const byId = new Map(lessons.map((l) => [l.id, l]))

export function getLesson(id: string): Lesson | undefined {
  return byId.get(id)
}

export function lessonsOfStage(stage: number): Lesson[] {
  return lessons.filter((l) => l.stage === stage)
}

export function lessonIndex(id: string): number {
  return lessons.findIndex((l) => l.id === id)
}

export function nextLesson(id: string): Lesson | undefined {
  const i = lessonIndex(id)
  return i >= 0 ? lessons[i + 1] : undefined
}

export function previousLesson(id: string): Lesson | undefined {
  const i = lessonIndex(id)
  return i > 0 ? lessons[i - 1] : undefined
}
