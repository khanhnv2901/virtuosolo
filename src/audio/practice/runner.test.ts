// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { parseNote } from '../../music/notes'
import type { Exercise } from '../../music/exercise'

const fake = { ctx: { currentTime: 0, sampleRate: 48000, baseLatency: 0.01, outputLatency: 0.02 } }
const ticks: { time: number; accent: number }[] = []
const notesScheduled: { hz: number; start: number; dur: number }[] = []

vi.mock('../engine', () => ({ unlockAudio: async () => fake.ctx }))
vi.mock('../synth/synth', () => ({
  scheduleTick: (_ctx: unknown, time: number, accent: number) => ticks.push({ time, accent }),
  scheduleNote: (_ctx: unknown, hz: number, start: number, dur: number) => {
    notesScheduled.push({ hz, start, dur })
    return { stop: vi.fn() }
  },
}))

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
const SPB = 0.5
const FIRST = 0.06 // startDelay của bộ lập lịch
const T0 = FIRST + 4 * SPB // sau một ô nhịp đếm vào

/** Tiến đồng hồ audio tới `t` rồi cho timer (pump + bộ lập lịch) chạy. */
function advanceTo(t: number) {
  fake.ctx.currentTime = t
  vi.advanceTimersByTime(30)
}

beforeEach(() => {
  vi.useFakeTimers()
  fake.ctx.currentTime = 0
  ticks.length = 0
  notesScheduled.length = 0
})
afterEach(() => vi.useRealTimers())

describe('ExerciseRunner — một đồng hồ audio cho đếm vào, con trỏ, metronome và chấm điểm', () => {
  it('đếm vào một ô nhịp rồi mới chạy; con trỏ theo giờ audio đã bù độ trễ đầu ra', async () => {
    const onFinish = vi.fn()
    const r = new ExerciseRunner({ exercise, bpm: 120, mode: 'self', metronome: true, score }, onFinish)
    await r.start()
    expect(r.currentPhase).toBe('countin')
    advanceTo(0.5)
    let snap = r.snapshot()
    expect(snap.phase).toBe('countin')
    expect(snap.countBeat).toBe(1)
    expect(snap.countTotal).toBe(4)
    expect(snap.noteIndex).toBe(-1)
    advanceTo(1.7)
    expect(r.snapshot().countBeat).toBe(4)
    advanceTo(T0 + 0.02 + 0.6)
    snap = r.snapshot()
    expect(r.currentPhase).toBe('playing')
    expect(snap.noteIndex).toBe(1) // 0,6 s sau phách đầu → nốt thứ hai
    expect(snap.seconds).toBeCloseTo(0.6, 2)
    expect(snap.progress).toBeCloseTo(0.2, 1)
    r.stop()
  })

  it('đếm vào luôn có tiếng; sau đó chỉ có tiếng khi bật metronome', async () => {
    const run = async (metronome: boolean) => {
      ticks.length = 0
      fake.ctx.currentTime = 0
      const r = new ExerciseRunner({ exercise, bpm: 120, mode: 'self', metronome, score }, vi.fn())
      await r.start()
      for (let t = 0.1; t < T0 + 1.6; t += 0.1) advanceTo(t)
      r.stop()
      return ticks.map((x) => x.time)
    }
    const off = await run(false)
    expect(off).toHaveLength(4) // chỉ 4 tiếng đếm vào
    expect(Math.max(...off)).toBeLessThan(T0)
    const on = await run(true)
    expect(on.length).toBeGreaterThan(4)
    // nhịp liên tục, đều đặn theo cùng một lưới thời gian
    for (let i = 1; i < on.length; i++) expect((on[i] as number) - (on[i - 1] as number)).toBeCloseTo(SPB, 5)
    expect(on.some((t) => Math.abs(t - T0) < 1e-6)).toBe(true) // phách đầu của bài trùng T0
  })

  it('chấm điểm bằng khung micro đã trừ độ trễ; kết thúc sau nốt cuối và gọi onFinish', async () => {
    const onFinish = vi.fn()
    const r = new ExerciseRunner({ exercise, bpm: 120, mode: 'self', metronome: true, score }, onFinish)
    await r.start()
    const latency = r.frameLatency()
    expect(latency).toBeGreaterThan(0.03 + 1024 / 48000)
    // người chơi đúng nhịp theo những gì NGHE: frame đọc ở currentTime = (giờ nốt + độ trễ)
    for (let t = 0; t < T0 + 2.3; t += 1 / 60) {
      fake.ctx.currentTime = t
      const played = t - latency
      const inPiece = played >= T0 && played < T0 + 2
      r.addFrame(t, inPiece ? 440 : null)
      if (Math.round(t * 60) % 2 === 0) vi.advanceTimersByTime(30)
    }
    advanceTo(T0 + 2 + 0.35 + latency + 0.1)
    expect(onFinish).toHaveBeenCalledTimes(1)
    expect(r.currentPhase).toBe('done')
    const results = r.results()
    expect(results).toHaveLength(4)
    expect(results.every((x) => x.grade === 'good')).toBe(true)
  })

  it('"Nhìn": chỉ trả các nốt đã xong để tô ngay; chưa đủ thời gian thì chưa có', async () => {
    const r = new ExerciseRunner({ exercise, bpm: 120, mode: 'look', metronome: true, score }, vi.fn())
    await r.start()
    const latency = r.frameLatency()
    for (let t = 0; t < T0 + 1.3; t += 1 / 60) {
      fake.ctx.currentTime = t
      r.addFrame(t, t - latency >= T0 ? 440 : null)
      if (Math.round(t * 60) % 2 === 0) vi.advanceTimersByTime(30)
    }
    // ~1,3 s sau nốt đầu: nốt 0 (0–0,5 s) và nốt 1 (0,5–1 s) xong, nốt 2 chưa
    const done = r.finishedResults()
    expect(done.map((x) => x.index)).toEqual([0, 1])
    expect(done.every((x) => x.grade === 'good')).toBe(true)
    r.stop()
  })

  it('"Nghe": lên lịch từng nốt bằng synth theo đúng giờ, không chấm điểm bằng micro', async () => {
    const r = new ExerciseRunner({ exercise, bpm: 120, mode: 'listen', metronome: false, score }, vi.fn())
    await r.start()
    for (let t = 0.1; t < T0 + 2.5; t += 0.1) advanceTo(t)
    expect(notesScheduled).toHaveLength(4)
    expect(notesScheduled.map((n) => Number(n.start.toFixed(3)))).toEqual([T0, T0 + 0.5, T0 + 1, T0 + 1.5].map((x) => Number(x.toFixed(3))))
    for (const n of notesScheduled) {
      expect(n.hz).toBeCloseTo(440, 3)
      expect(n.dur).toBeCloseTo(0.5, 5)
    }
    r.stop()
  })

  it('dừng giữa chừng: không gọi onFinish, không còn tiếng tick mới', async () => {
    const onFinish = vi.fn()
    const r = new ExerciseRunner({ exercise, bpm: 120, mode: 'self', metronome: true, score }, onFinish)
    await r.start()
    advanceTo(0.8)
    r.stop()
    const before = ticks.length
    advanceTo(3)
    advanceTo(6)
    expect(ticks.length).toBe(before)
    expect(onFinish).not.toHaveBeenCalled()
  })

  it('tempo khác → cùng một lưới thời gian theo BPM', async () => {
    const r = new ExerciseRunner({ exercise, bpm: 60, mode: 'self', metronome: true, score }, vi.fn())
    await r.start()
    for (let t = 0.1; t < 4; t += 0.1) advanceTo(t)
    const gaps = ticks.slice(1).map((x, i) => x.time - (ticks[i] as { time: number }).time)
    for (const g of gaps) expect(g).toBeCloseTo(1, 5)
    r.stop()
  })

  it('start idempotent: hai lần gọi cùng lúc chỉ tạo một bộ lập lịch', async () => {
    const r = new ExerciseRunner({ exercise, bpm: 120, mode: 'self', metronome: true, score }, vi.fn())
    await Promise.all([r.start(), r.start()])
    for (let t = 0.1; t < 2.2; t += 0.1) advanceTo(t)
    r.stop()
    const times = ticks.map((x) => x.time)
    expect(new Set(times.map((x) => x.toFixed(4))).size).toBe(times.length) // không có tick trùng giờ
  })

  it('stop trong lúc đang khởi động huỷ lần khởi động: không có tick, không onFinish', async () => {
    const onFinish = vi.fn()
    const r = new ExerciseRunner({ exercise, bpm: 120, mode: 'self', metronome: true, score }, onFinish)
    const starting = r.start()
    r.stop()
    await starting
    expect(r.currentPhase).toBe('done')
    advanceTo(1)
    advanceTo(5)
    expect(ticks).toHaveLength(0)
    expect(onFinish).not.toHaveBeenCalled()
  })
})
