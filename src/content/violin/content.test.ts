import { describe, expect, it } from 'vitest'
import { getLesson, lessons, nextLesson, stages } from './index'
import type { DiagramId, ToolId } from './types'

const DIAGRAMS: DiagramId[] = ['violin-parts', 'bow-parts', 'bow-hold', 'bow-contact-point', 'elbow-levels', 'posture-angle', 'left-wrist']
const TOOLS: ToolId[] = ['tuner', 'metronome', 'drone', 'fingerboard']

describe('nội dung giáo trình', () => {
  it('có đủ 12 bài của chặng 0–2 theo thứ tự', () => {
    expect(lessons.map((l) => l.id)).toEqual([
      '0.1', '0.2', '0.3', '1.1', '1.2', '1.3', '1.4', '2.1', '2.2', '2.3', '2.4', '2.5',
    ])
  })
  it('id bài duy nhất, stage khớp tiền tố id', () => {
    const ids = lessons.map((l) => l.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const l of lessons) expect(l.id.startsWith(`${l.stage}.`)).toBe(true)
  })
  it('chặng 3–4 là "sắp ra mắt", chặng 0–2 thì không', () => {
    expect(stages.filter((s) => s.comingSoon).map((s) => s.id)).toEqual([3, 4])
    for (const s of stages.filter((s) => !s.comingSoon)) {
      expect(lessons.some((l) => l.stage === s.id)).toBe(true)
    }
  })
  for (const l of lessons) {
    describe(`bài ${l.id}`, () => {
      it('đủ trường bắt buộc', () => {
        expect(l.title.length).toBeGreaterThan(3)
        expect(l.minutes).toBeGreaterThan(0)
        expect(l.goals.length).toBeGreaterThan(0)
        expect(l.blocks.length).toBeGreaterThan(3)
        expect(l.practice.text.length).toBeGreaterThan(10)
        expect(l.practice.minutes).toBeGreaterThan(0)
      })
      it('có selfCheck và passCriteria', () => {
        expect(l.selfCheck.length).toBeGreaterThan(0)
        expect(l.passCriteria.length).toBeGreaterThan(0)
      })
      it('id selfCheck duy nhất', () => {
        const ids = l.selfCheck.map((s) => s.id)
        expect(new Set(ids).size).toBe(ids.length)
      })
      it('sơ đồ và công cụ được tham chiếu đều tồn tại', () => {
        for (const b of l.blocks) {
          if (b.type === 'diagram') expect(DIAGRAMS).toContain(b.id)
          if (b.type === 'tool') expect(TOOLS).toContain(b.tool)
        }
      })
      it('không dùng cú pháp markdown trong chuỗi', () => {
        const strings: string[] = [l.title, ...l.goals, ...l.passCriteria, l.practice.text, ...l.selfCheck.map((s) => s.text)]
        for (const b of l.blocks) {
          if ('text' in b) strings.push(b.text)
          if ('items' in b) strings.push(...b.items)
        }
        for (const s of strings) expect(s).not.toMatch(/\*\*|^#+ /m)
      })
    })
  }
  it('mọi sơ đồ đều được dùng ít nhất một lần', () => {
    const used = new Set(lessons.flatMap((l) => l.blocks.flatMap((b) => (b.type === 'diagram' ? [b.id] : []))))
    for (const d of DIAGRAMS) expect(used.has(d)).toBe(true)
  })
  it('tra cứu bài', () => {
    expect(getLesson('2.1')?.stage).toBe(2)
    expect(nextLesson('0.3')?.id).toBe('1.1')
    expect(nextLesson('2.5')).toBeUndefined()
  })
})
