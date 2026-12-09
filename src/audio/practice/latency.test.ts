// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { parseNote } from '../../music/notes'
import type { Exercise } from '../../music/exercise'

const fake = { ctx: { currentTime: 0, sampleRate: 48000, baseLatency: 0.01, outputLatency: 0.02 } }
vi.mock('../engine', () => ({ unlockAudio: async () => fake.ctx }))
vi.mock('../synth/synth', () => ({ scheduleTick: vi.fn(), scheduleNote: () => ({ stop: vi.fn() }) }))

import { ExerciseRunner } from './runner'

const A4 = parseNote('A4')
const exercise: Exercise = {
  id: 't',
  title: 'T',
  kind: 'open',
  stage: 2,
  key: 'A',
  meter: [4, 4],
  bpm: 120,
  bpmMin: 40,
  bpmMax: 140,
  notes: [A4, A4, A4, A4].map((midi) => ({ midi, beats: 1 })),
}
const score = { a4: 440, tolGood: 10, tolNear: 25 }

async function latencyWith(offset: number | undefined): Promise<number> {
  const r = new ExerciseRunner({ exercise, bpm: 120, mode: 'self', metronome: false, score, ...(offset === undefined ? {} : { latencyOffsetMs: offset }) }, vi.fn())
  await r.start()
  const v = r.frameLatency()
  r.stop()
  return v
}

describe('bù trễ micro chỉnh tay (SPEC §10.5)', () => {
  it('mặc định 0: độ trễ tự tính không đổi', async () => {
    expect(await latencyWith(undefined)).toBeCloseTo(await latencyWith(0), 9)
  })
  it('cộng thẳng (ms → giây) vào độ trễ tự tính, cả dương lẫn âm', async () => {
    const base = await latencyWith(0)
    expect(await latencyWith(100)).toBeCloseTo(base + 0.1, 9)
    expect(await latencyWith(250)).toBeCloseTo(base + 0.25, 9)
    expect(await latencyWith(-50)).toBeCloseTo(base - 0.05, 9)
  })
  it('khung micro được dịch về trước đúng bằng độ trễ (kể cả phần bù tay)', async () => {
    const r = new ExerciseRunner({ exercise, bpm: 120, mode: 'self', metronome: false, score, latencyOffsetMs: 100 }, vi.fn())
    await r.start()
    const lat = r.frameLatency()
    r.addFrame(5, 440)
    const frames = (r as unknown as { frames: { t: number }[] }).frames
    expect(frames[0]?.t).toBeCloseTo(5 - lat, 9)
    r.stop()
  })
  it('đuôi và thời gian chờ chấm từng nốt dài thêm theo độ trễ (kể cả +300 ms)', async () => {
    const make = async (offset: number) => {
      const r = new ExerciseRunner({ exercise, bpm: 120, mode: 'look', metronome: false, score, latencyOffsetMs: offset }, vi.fn())
      await r.start()
      return r
    }
    const a = await make(0)
    const b = await make(300)
    expect(b.tailSeconds() - a.tailSeconds()).toBeCloseTo(0.3, 6)
    expect(b.tailSeconds()).toBeGreaterThan(0.35 + 0.3)
    a.stop()
    b.stop()
    // độ lệch âm không rút ngắn đuôi dưới mức cơ bản
    const c = await make(-100)
    expect(c.tailSeconds()).toBeGreaterThanOrEqual(0.35)
    c.stop()
  })
})
