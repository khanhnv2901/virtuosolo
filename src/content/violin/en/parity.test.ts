import { describe, expect, it } from 'vitest'
import { getExercises } from '..'
import { lessonsVi as lessons, stagesVi as stages } from '../vi'
import { SLUR_BASE_IDS } from '../exercises/stage5'
import { exerciseTextEn, lessonsEn, stagesEn } from '.'
import { QUICK_STEP_MAX, type Block, type Lesson } from '../types'

const exercises = getExercises()
const VI_CHARS = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i
/** Tên riêng gốc Pháp được phép có dấu (Frère Jacques…). */const isVietnamese = (s: string): boolean => VI_CHARS.test(s.replaceAll('Frère', 'Frere'))

/** Chữ ký cấu trúc của một block: loại + các tham chiếu + số phần tử (không có chữ). */
function shape(b: Block): unknown {
  switch (b.type) {
    case 'heading':
    case 'p':
    case 'warning':
    case 'tip':
      return [b.type]
    case 'steps':
    case 'list':
      return [b.type, b.items.length, b.title !== undefined]
    case 'diagram':
      return [b.type, b.id]
    case 'tool':
      return [b.type, b.tool, b.preset ?? null]
    case 'exercise':
      return [b.type, b.exerciseId]
  }
}

function strings(l: Lesson): string[] {
  const out: string[] = [l.title, ...l.goals, l.practice.text, ...l.passCriteria, ...l.selfCheck.map((s) => s.text)]
  for (const b of l.blocks) {
    switch (b.type) {
      case 'heading':
      case 'p':
        out.push(b.text)
        break
      case 'steps':
      case 'list':
        out.push(...b.items, ...(b.title ? [b.title] : []))
        break
      case 'warning':
      case 'tip':
        out.push(b.text, ...(b.title ? [b.title] : []))
        break
      case 'diagram':
        out.push(b.caption)
        break
      case 'tool':
      case 'exercise':
        out.push(b.caption)
        break
    }
  }
  return out
}

describe('giáo trình tiếng Anh khớp cấu trúc với tiếng Việt (SPEC §10.3)', () => {
  it('cùng danh sách id bài, cùng thứ tự', () => {
    expect(lessonsEn.map((l) => l.id)).toEqual(lessons.map((l) => l.id))
  })
  it('cùng các chặng (id, sắp ra mắt)', () => {
    expect(stagesEn.map((s) => [s.id, !!s.comingSoon])).toEqual(stages.map((s) => [s.id, !!s.comingSoon]))
    for (const s of stagesEn) {
      expect(s.title.length).toBeGreaterThan(3)
      expect(isVietnamese(s.title + s.summary), s.title).toBe(false)
    }
  })

  for (const vi of lessons) {
    const en = lessonsEn.find((l) => l.id === vi.id)
    describe(`bài ${vi.id}`, () => {
      it('có bản tiếng Anh với cùng chặng và số phút', () => {
        expect(en).toBeDefined()
        expect(en?.stage).toBe(vi.stage)
        expect(en?.minutes).toBe(vi.minutes)
        expect(en?.practice.minutes).toBe(vi.practice.minutes)
      })
      it('cùng số và loại block, cùng tham chiếu sơ đồ / công cụ / bài tập', () => {
        expect(en?.blocks.map(shape)).toEqual(vi.blocks.map(shape))
      })
      it('cùng id selfCheck, cùng số mục tiêu và điều kiện đạt', () => {
        expect(en?.selfCheck.map((s) => s.id)).toEqual(vi.selfCheck.map((s) => s.id))
        expect(en?.goals.length).toBe(vi.goals.length)
        expect(en?.passCriteria.length).toBe(vi.passCriteria.length)
      })
      it('toàn bộ chữ là tiếng Anh (không dấu tiếng Việt) và không rỗng', () => {
        for (const s of en ? strings(en) : []) {
          expect(s.trim().length, s).toBeGreaterThan(0)
          expect(isVietnamese(s), s).toBe(false)
        }
      })
    })
  }
})

describe('tên bài tập tiếng Anh', () => {
  it('mọi bài tập (kể cả biến thể luyến) có tên tiếng Anh, hoặc sinh từ bài gốc', () => {
    for (const ex of exercises) {
      const base = ex.id.replace(/-slur[24]$/, '')
      expect(exerciseTextEn[ex.id] ?? exerciseTextEn[base], ex.id).toBeDefined()
    }
  })
  it('mọi bài hát có nguồn gốc tiếng Anh', () => {
    for (const ex of exercises.filter((e) => e.kind === 'song')) expect(exerciseTextEn[ex.id]?.origin?.length ?? 0, ex.id).toBeGreaterThan(5)
  })
  it('chữ tiếng Anh không có dấu tiếng Việt', () => {
    for (const [id, t] of Object.entries(exerciseTextEn)) expect(isVietnamese(t.title + (t.origin ?? '')), id).toBe(false)
  })
  it('không có tên thừa cho bài tập không tồn tại', () => {
    const ids = new Set(exercises.map((e) => e.id))
    for (const id of Object.keys(exerciseTextEn)) expect(ids.has(id), id).toBe(true)
    for (const id of SLUR_BASE_IDS) expect(exerciseTextEn[id], id).toBeDefined()
  })
})

describe('chính tả Mỹ nhất quán trong bản tiếng Anh', () => {
  it('không còn dạng Anh (practise, centre, neighbour, colour…)', () => {
    const uk = /\b(practis\w*|centre\w*|neighbour\w*|colour\w*|favour\w*|grey|whilst|metre|programme|towards|behaviour|recognis\w*|realis\w*|organis\w*)\b/i
    const all = [...lessonsEn.flatMap(strings), ...Object.values(exerciseTextEn).flatMap((t) => [t.title, t.origin ?? ''])]
    expect(all.filter((s) => uk.test(s))).toEqual([])
  })
})

describe('Các bước nhanh khi đang cầm đàn (SPEC §14.4)', () => {
  const WITH = ['0.2', '0.3', '1.2', '1.3', '1.4', '2.1', '2.2', '2.3', '2.4', '2.5']
  it('có ở các bài cầm đàn/vĩ Chặng 0–2 (và chỉ ở Chặng 0–2)', () => {
    expect(lessons.filter((l) => l.quickSteps).map((l) => l.id)).toEqual(WITH)
    expect(lessonsEn.filter((l) => l.quickSteps).map((l) => l.id)).toEqual(WITH)
  })
  for (const vi of lessons.filter((l) => l.quickSteps)) {
    it(`bài ${vi.id}: 3–5 bước, mỗi bước ≤ ${QUICK_STEP_MAX} ký tự, vi và en cùng số bước, en không lẫn tiếng Việt`, () => {
      const en = lessonsEn.find((l) => l.id === vi.id)
      for (const q of [vi.quickSteps ?? [], en?.quickSteps ?? []]) {
        expect(q.length).toBeGreaterThanOrEqual(3)
        expect(q.length).toBeLessThanOrEqual(5)
        for (const step of q) {
          expect(step.length, step).toBeLessThanOrEqual(QUICK_STEP_MAX)
          expect(step.trim()).toBe(step)
          expect(step.length).toBeGreaterThan(10)
        }
      }
      expect(en?.quickSteps).toHaveLength(vi.quickSteps?.length ?? -1)
      for (const step of en?.quickSteps ?? []) expect(isVietnamese(step), step).toBe(false)
    })
  }
})
