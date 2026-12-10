import { describe, expect, it } from 'vitest'
import { getExercise, getLesson, nextLesson } from './index'
import { lessonsVi as lessons, stagesVi as stages } from './vi'
import { presetGuides } from '../../geometry/guides'
import type { DiagramId, ToolId } from './types'

const DIAGRAMS: DiagramId[] = ['violin-parts', 'bow-parts', 'bow-hold', 'bow-contact-point', 'elbow-levels', 'posture-angle', 'left-wrist', 'pattern-high2', 'pattern-low2', 'left-hand-frame', 'vibrato-motion']
const TOOLS: ToolId[] = ['tuner', 'metronome', 'drone', 'fingerboard', 'mirror', 'vibrato']

describe('nội dung giáo trình', () => {
  it('có đủ 37 bài của chặng 0–7 theo thứ tự', () => {
    expect(lessons.map((l) => l.id)).toEqual([
      '0.1', '0.2', '0.3', '1.1', '1.2', '1.3', '1.4', '2.1', '2.2', '2.3', '2.4', '2.5',
      '3.1', '3.2', '3.3', '3.4', '3.5', '3.6', '4.1', '4.2', '4.3', '4.4', '4.5',
      '5.1', '5.2', '5.3', '5.4', '5.5', '6.1', '6.2', '6.3', '6.4',
      '7.1', '7.2', '7.3', '7.4', '7.5',
    ])
  })
  it('id bài duy nhất, stage khớp tiền tố id', () => {
    const ids = lessons.map((l) => l.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const l of lessons) expect(l.id.startsWith(`${l.stage}.`)).toBe(true)
  })
  it('chỉ chặng 8 là "sắp ra mắt"; chặng 0–7 đều có bài', () => {
    expect(stages.map((s) => s.id)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8])
    expect(stages.filter((s) => s.comingSoon).map((s) => s.id)).toEqual([8])
    expect(lessons.some((l) => (l.stage as number) === 8)).toBe(false)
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
      it('bài tập được nhúng đều tồn tại và đúng chặng (không sớm hơn chặng của bài)', () => {
        for (const b of l.blocks) {
          if (b.type !== 'exercise') continue
          const ex = getExercise(b.exerciseId)
          expect(ex, `bài tập ${b.exerciseId}`).toBeDefined()
          expect(ex?.stage).toBeLessThanOrEqual(l.stage)
          expect(b.caption.length).toBeGreaterThan(10)
        }
      })
      it('không dùng cú pháp markdown trong chuỗi', () => {
        const strings: string[] = [l.title, ...l.goals, ...l.passCriteria, l.practice.text, ...l.selfCheck.map((s) => s.text)]
        for (const b of l.blocks) {
          if ('text' in b) strings.push(b.text)
          if (b.type === 'exercise') strings.push(b.caption)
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
  it('mỗi bài ở chặng 3–4 nhúng ít nhất một bài tập có chấm và mọi bài tập chặng 3–4 được dùng', () => {
    // 7.1 và 7.2 là bài động tác (không đàn / chưa kéo vĩ) nên chưa có bài tập chấm điểm.
    for (const l of lessons.filter((x) => x.stage >= 3 && !['7.1', '7.2'].includes(x.id))) {
      expect(l.blocks.some((b) => b.type === 'exercise'), `bài ${l.id}`).toBe(true)
    }
    const used = new Set(lessons.flatMap((l) => l.blocks.flatMap((b) => (b.type === 'exercise' ? [b.exerciseId] : []))))
    for (const id of ['a-string-a-b', 'a-string-0123', 'e-string-0123', 'g-string-0123', 'd-string-0123', 'scale-a-major-1oct', 'scale-d-major-1oct', 'song-twinkle-a', 'song-hot-cross-buns-a', 'song-au-clair-a', 'song-mary-d', 'song-frere-jacques-d', 'a-low2-contrast', 'scale-g-major-2oct', 'slur-a-major', 'finger4-vs-open', 'song-ode-g']) {
      expect(used.has(id), id).toBe(true)
    }
  })
  it('bài 6.1–6.4 nhúng đủ bài tập Chặng 6 và bản đồ cần đàn ở thế 3', () => {
    const stage6 = lessons.filter((l) => l.stage === 6)
    expect(stage6.map((l) => l.id)).toEqual(['6.1', '6.2', '6.3', '6.4'])
    const used = new Set(stage6.flatMap((l) => l.blocks.flatMap((b) => (b.type === 'exercise' ? [b.exerciseId] : []))))
    expect([...used].sort()).toEqual(['pos3-a-string', 'pos3-d-string', 'scale-g-major-pos3', 'shift-1-a', 'shift-2-a', 'song-ode-g-pos3'])
    const map = lessons.find((l) => l.id === '6.1')?.blocks.find((b) => b.type === 'tool' && b.tool === 'fingerboard')
    expect(map && map.type === 'tool' ? map.preset?.position : undefined).toBe(3)
  })
  it('bài tập chặng 3 chỉ dùng ngón 0–3 theo mẫu "2 sát 3" (giọng La/Rê), chặng 4 mới có ngón 4 và "2 thấp"', () => {
    const exs = ['a-string-a-b', 'a-string-0123', 'e-string-0123', 'd-string-0123', 'scale-a-major-1oct', 'scale-d-major-1oct', 'song-twinkle-a', 'song-hot-cross-buns-a', 'song-au-clair-a', 'song-mary-d', 'song-frere-jacques-d']
    for (const id of exs) {
      const ex = getExercise(id)
      expect(['A', 'D']).toContain(ex?.key)
      for (const n of ex?.notes ?? []) if (n.midi !== null) expect(n.finger).toBeLessThanOrEqual(3)
    }
  })
  it('nội dung bài chặng 3–4 không hứa hẹn quá mức (không có "hoàn hảo", "chắc chắn")', () => {
    for (const l of lessons.filter((x) => x.stage >= 3)) {
      const text = JSON.stringify(l)
      expect(text).not.toMatch(/hoàn hảo|chắc chắn đúng/i)
    }
  })
  it('tra cứu bài', () => {
    expect(getLesson('2.1')?.stage).toBe(2)
    expect(nextLesson('0.3')?.id).toBe('1.1')
    expect(nextLesson('2.5')?.id).toBe('3.1')
    expect(nextLesson('4.5')?.id).toBe('5.1')
    expect(nextLesson('5.5')?.id).toBe('6.1')
    expect(nextLesson('6.4')?.id).toBe('7.1')
    expect(nextLesson('7.5')).toBeUndefined()
  })

  it('gương nhúng đúng ở bài 1.2, 1.4, 2.1, 2.3, 3.1, 7.1, 7.2, 7.5 với bộ đường gióng hợp lệ', () => {
    const withMirror = lessons.filter((l) => l.blocks.some((b) => b.type === 'tool' && b.tool === 'mirror')).map((l) => l.id)
    expect(withMirror).toEqual(['1.2', '1.4', '2.1', '2.3', '3.1', '7.1', '7.2', '7.5'])
    for (const l of lessons) {
      for (const b of l.blocks) {
        if (b.type === 'tool' && b.tool === 'mirror') {
          expect(b.preset?.guide, l.id).toBeDefined()
          expect(presetGuides(b.preset?.guide ?? 'front').length).toBeGreaterThan(0)
        }
      }
    }
  })
})

describe('Chặng 7 — rung ngón (SPEC §12.6)', () => {
  const stage7 = lessons.filter((l) => l.stage === 7)
  it('năm bài 7.1–7.5; mỗi bài có cảnh báo tập tối đa 5 phút và dừng khi đau', () => {
    expect(stage7.map((l) => l.id)).toEqual(['7.1', '7.2', '7.3', '7.4', '7.5'])
    for (const l of stage7) {
      const warning = l.blocks.find((b) => b.type === 'warning' && /5 phút/.test(b.text) && /đau/.test(b.text))
      expect(warning, `bài ${l.id}`).toBeDefined()
      expect(l.practice.minutes, `bài ${l.id}`).toBeLessThanOrEqual(8)
    }
  })
  it('nhúng đúng bài tập, sơ đồ và công cụ', () => {
    const exIds = stage7.flatMap((l) => l.blocks.flatMap((b) => (b.type === 'exercise' ? [b.exerciseId] : [])))
    expect(exIds.sort()).toEqual(['song-ode-g-pos3-vib', 'vib-long-a-pos1', 'vib-long-a-pos3', 'vib-long-d-pos3', 'vib-pulse-e5'])
    const diagram = lessons.find((l) => l.id === '7.1')?.blocks.find((b) => b.type === 'diagram')
    expect(diagram && diagram.type === 'diagram' ? diagram.id : undefined).toBe('vibrato-motion')
    const meter = lessons.find((l) => l.id === '7.3')?.blocks.find((b) => b.type === 'tool' && b.tool === 'vibrato')
    expect(meter && meter.type === 'tool' ? meter.preset : undefined).toEqual({ bpm: 60, pulses: 2 })
    const free = lessons.find((l) => l.id === '7.4')?.blocks.find((b) => b.type === 'tool' && b.tool === 'vibrato')
    expect(free && free.type === 'tool' ? free.preset : undefined).toBeUndefined()
  })
  it('mọi bài tập Chặng 7 có cờ vibrato', () => {
    for (const l of stage7) for (const b of l.blocks) if (b.type === 'exercise') expect(getExercise(b.exerciseId)?.vibrato, b.exerciseId).toBe(true)
  })
})
