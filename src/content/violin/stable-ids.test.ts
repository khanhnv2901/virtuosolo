import { describe, expect, it } from 'vitest'
import stable from './stable-ids.json'
import { lessonIds } from './lessonIds'
import { exerciseData } from './exercises'
import { lessonsEn } from './en'
import { lessonsVi } from './vi'

/**
 * Hợp đồng công khai (SPEC §16.1.2): id bài học và bài tập là một phần của đường dẫn (`/hoc/:id`, `/luyen-tap/:id`) và
 * của dữ liệu tiến độ đã lưu, nên từ 1.0 chỉ được THÊM, không đổi tên hay bỏ. `stable-ids.json` chỉ được thêm dòng.
 */
describe('id ổn định (SPEC §16.1)', () => {
  it('không trùng lặp trong tệp', () => {
    expect(new Set(stable.lessons).size).toBe(stable.lessons.length)
    expect(new Set(stable.exercises).size).toBe(stable.exercises.length)
  })
  it('mọi id bài học trong stable-ids.json vẫn tồn tại', () => {
    const missing = stable.lessons.filter((id) => !lessonIds.includes(id))
    expect(missing, `Bài học bị đổi tên hoặc bỏ: ${missing.join(', ')} — đây là thay đổi phá vỡ (2.0)`).toEqual([])
  })
  it('mọi id bài tập trong stable-ids.json vẫn tồn tại', () => {
    const have = new Set(exerciseData.map((e) => e.id))
    const missing = stable.exercises.filter((id) => !have.has(id))
    expect(missing, `Bài tập bị đổi tên hoặc bỏ: ${missing.join(', ')} — đây là thay đổi phá vỡ (2.0)`).toEqual([])
  })
  it('id mới thêm thì phải ghi vào stable-ids.json (chỉ thêm dòng)', () => {
    const listed = new Set(stable.lessons)
    const unlisted = lessonIds.filter((id) => !listed.has(id))
    expect(unlisted, `Thêm vào src/content/violin/stable-ids.json: ${unlisted.join(', ')}`).toEqual([])
    const ex = new Set(stable.exercises)
    const unlistedEx = exerciseData.map((e) => e.id).filter((id) => !ex.has(id))
    expect(unlistedEx, `Thêm vào src/content/violin/stable-ids.json: ${unlistedEx.join(', ')}`).toEqual([])
  })
  it('id các mục tự kiểm (checks) lưu trong tệp xuất vẫn tồn tại, ở cả vi và en', () => {
    for (const [name, lessons] of [['vi', lessonsVi], ['en', lessonsEn]] as const) {
      const byId = new Map(lessons.map((l) => [l.id, new Set(l.selfCheck.map((c) => c.id))]))
      for (const [lessonId, ids] of Object.entries(stable.checks)) {
        const have = byId.get(lessonId)
        const missing = ids.filter((id) => !have?.has(id))
        expect(missing, `${name} ${lessonId}: mục tự kiểm bị đổi tên hoặc bỏ`).toEqual([])
      }
    }
  })
  it('mục tự kiểm mới thì phải ghi vào stable-ids.json', () => {
    for (const l of lessonsVi) {
      const listed = new Set((stable.checks as Record<string, string[]>)[l.id] ?? [])
      expect(l.selfCheck.map((c) => c.id).filter((id) => !listed.has(id)), `Bài ${l.id}`).toEqual([])
    }
  })
})
