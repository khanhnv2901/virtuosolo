import { afterEach, describe, expect, it } from 'vitest'
import { getExercises, registerContentPack, setContentLanguage } from '.'
import { exerciseTextEn, lessonsEn, stagesEn } from './en'
import { lessonsVi } from './vi'
import type { Lesson } from './types'

registerContentPack('en', { lessons: lessonsEn, stages: stagesEn, exerciseText: exerciseTextEn })
afterEach(() => setContentLanguage('vi'))

/** Chuỗi trong dấu ngoặc kép (“…” hoặc "…") dài như một tên bài tập; bỏ qua tên chế độ ngắn (Tự nghe, By ear…). */
function quoted(l: Lesson): string[] {
  const out: string[] = []
  for (const text of l.passCriteria) for (const m of text.matchAll(/[“"]([^”"]{14,})[”"]/g)) out.push(m[1] as string)
  return out
}

for (const [lang, lessons] of [
  ['vi', lessonsVi],
  ['en', lessonsEn],
] as const) {
  describe(`tên bài tập trích trong điều kiện đạt khớp tên trong thư viện (${lang})`, () => {
    it('mọi tên được trích dẫn là tên một bài tập có thật', () => {
      setContentLanguage(lang)
      const titles = new Set(getExercises().map((e) => e.title))
      const bad: string[] = []
      for (const l of lessons) for (const q of quoted(l)) if (!q.includes('%') && !titles.has(q)) bad.push(`${l.id}: ${q}`)
      expect(bad).toEqual([])
    })
  })
}
