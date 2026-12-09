import { describe, expect, it } from 'vitest'
import { METERS, MetronomeScheduler, TapTempo, clampBpm, type BeatEvent, type Meter } from './scheduler'

/** Đồng hồ giả: timer chạy khi `advance`. */
function makeFake() {
  let now = 0
  let timers: { at: number; fn: () => void; id: number }[] = []
  let nextId = 1
  const events: BeatEvent[] = []
  const deps = {
    now: () => now,
    schedule: (e: BeatEvent) => events.push(e),
    setTimer: (fn: () => void, ms: number) => {
      const id = nextId++
      timers.push({ at: now + ms / 1000, fn, id })
      return id
    },
    clearTimer: (h: unknown) => {
      timers = timers.filter((t) => t.id !== h)
    },
  }
  function advance(seconds: number) {
    const end = now + seconds
    for (;;) {
      timers.sort((a, b) => a.at - b.at)
      const t = timers[0]
      if (!t || t.at > end) break
      timers.shift()
      now = t.at
      t.fn()
    }
    now = end
  }
  return { deps, events, advance }
}

const meter = (id: Meter['id']) => METERS.find((m) => m.id === id) as Meter

describe('MetronomeScheduler', () => {
  it('đặt lịch đúng khoảng cách theo BPM (120 → 0,5 s) và không trôi', () => {
    const { deps, events, advance } = makeFake()
    const s = new MetronomeScheduler(deps)
    s.setBpm(120)
    s.start()
    advance(10)
    expect(events.length).toBeGreaterThanOrEqual(20)
    for (let i = 1; i < events.length; i++) {
      expect((events[i] as BeatEvent).time - (events[i - 1] as BeatEvent).time).toBeCloseTo(0.5, 9)
    }
  })

  it('luôn đặt lịch trước giờ phát (lookahead) và không đặt quá xa', () => {
    const { deps, events, advance } = makeFake()
    const s = new MetronomeScheduler(deps)
    s.setBpm(240)
    s.start()
    let t = 0
    while (t < 3) {
      advance(0.025)
      t += 0.025
      const last = events[events.length - 1] as BeatEvent
      expect(last.time).toBeLessThan(t + 0.1 + 0.25) // ≤ lookahead + 1 phách
    }
    // mọi tiếng được lên lịch khi giờ audio chưa tới nó
    expect(events.length).toBeGreaterThan(10)
  })

  it('nhấn phách mạnh theo nhịp 4/4 và 6/8', () => {
    const f = makeFake()
    const s = new MetronomeScheduler(f.deps)
    s.setMeter(meter('4/4'))
    s.setBpm(240)
    s.start()
    f.advance(2)
    expect(f.events.slice(0, 8).map((e) => e.accent)).toEqual([2, 0, 1, 0, 2, 0, 1, 0])
    expect(f.events.slice(0, 5).map((e) => e.beat)).toEqual([0, 1, 2, 3, 0])

    const g = makeFake()
    const s2 = new MetronomeScheduler(g.deps)
    s2.setMeter(meter('6/8'))
    s2.setBpm(240)
    s2.start()
    g.advance(2)
    expect(g.events.slice(0, 6).map((e) => e.accent)).toEqual([2, 0, 0, 1, 0, 0])
  })

  it('đổi BPM giữa chừng có hiệu lực từ phách kế tiếp', () => {
    const { deps, events, advance } = makeFake()
    const s = new MetronomeScheduler(deps)
    s.setBpm(60)
    s.start()
    advance(3)
    s.setBpm(120)
    advance(5)
    const gaps = events.slice(1).map((e, i) => e.time - (events[i] as BeatEvent).time)
    expect(gaps[0]).toBeCloseTo(1, 9)
    expect(gaps[gaps.length - 1]).toBeCloseTo(0.5, 9)
  })

  it('stop dừng đặt lịch', () => {
    const { deps, events, advance } = makeFake()
    const s = new MetronomeScheduler(deps)
    s.start()
    advance(2)
    s.stop()
    const n = events.length
    advance(5)
    expect(events.length).toBe(n)
    expect(s.isRunning).toBe(false)
  })

  it('currentBeat trả phách đang vang theo giờ audio', () => {
    const { deps, advance } = makeFake()
    const s = new MetronomeScheduler(deps, { startDelaySec: 0 })
    s.setBpm(60)
    s.start()
    advance(0.5)
    expect(s.currentBeat(0.5)?.beat).toBe(0)
    advance(1)
    expect(s.currentBeat(1.5)?.beat).toBe(1)
  })

  it('giới hạn BPM 30–240', () => {
    expect(clampBpm(10)).toBe(30)
    expect(clampBpm(999)).toBe(240)
    expect(clampBpm(99.6)).toBe(100)
  })
})

describe('TapTempo', () => {
  it('tính BPM từ các lần chạm cách đều', () => {
    const t = new TapTempo()
    expect(t.tap(0)).toBeNull()
    expect(t.tap(500)).toBe(120)
    expect(t.tap(1000)).toBe(120)
    expect(t.tap(1500)).toBe(120)
  })
  it('tự reset sau khoảng nghỉ dài', () => {
    const t = new TapTempo()
    t.tap(0)
    t.tap(500)
    expect(t.tap(10000)).toBeNull()
    expect(t.tap(11000)).toBe(60)
  })
})

describe('nhịp "Không nhấn"', () => {
  it('mọi tiếng tick cùng mức, vẫn đủ 4 phách mỗi nhịp và đều theo BPM', () => {
    const f = makeFake()
    const s = new MetronomeScheduler(f.deps)
    s.setMeter(meter('flat'))
    s.setBpm(240)
    s.start()
    f.advance(3)
    expect(f.events.length).toBeGreaterThan(8)
    expect(new Set(f.events.map((e) => e.accent))).toEqual(new Set([0]))
    expect(f.events.slice(0, 9).map((e) => e.beat)).toEqual([0, 1, 2, 3, 0, 1, 2, 3, 0])
    expect(meter('flat').beats).toBe(4)
  })
})
