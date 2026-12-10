import { describe, expect, it } from 'vitest'
import { midiToHz, parseNote } from '../../music/notes'
import { NoteLock, RELEASE_SEC } from './noteLock'

const E5 = parseNote('E5')
const hzAt = (midi: number, cents: number) => midiToHz(midi, 440) * Math.pow(2, cents / 1200)

describe('NoteLock', () => {
  it('nốt thấp rung rộng (tâm −45, biên ±35) qua mốc −50 vẫn tính so với cùng một nốt', () => {
    const lock = new NoteLock()
    const out: number[] = []
    for (let i = 0; i < 120; i++) {
      const t = i / 60
      const c = -45 + 35 * Math.sin(2 * Math.PI * 5 * t)
      out.push(lock.update(t, hzAt(E5, c), 440) as number)
    }
    expect(lock.midi).toBe(E5)
    // không có bước nhảy ~ +100 cent: mọi giá trị nằm trong [-85, -5]
    for (const c of out) {
      expect(c).toBeLessThan(0)
      expect(c).toBeGreaterThan(-90)
    }
  })
  it('đổi nốt thật (lệch > 80 cent liên tục ≥ 150 ms) thì chọn lại', () => {
    const lock = new NoteLock()
    for (let i = 0; i < 30; i++) lock.update(i / 60, hzAt(E5, 0), 440)
    let last = 0
    for (let i = 30; i < 60; i++) last = lock.update(i / 60, hzAt(E5 + 2, 0), 440) as number
    expect(lock.midi).toBe(E5 + 2)
    expect(Math.abs(last)).toBeLessThan(1)
  })
  it('lệch xa chỉ thoáng qua (< 150 ms) thì giữ nguyên khoá', () => {
    const lock = new NoteLock()
    for (let i = 0; i < 30; i++) lock.update(i / 60, hzAt(E5, 0), 440)
    for (let i = 30; i < 34; i++) lock.update(i / 60, hzAt(E5 + 1, 0), 440)
    lock.update(35 / 60, hzAt(E5, 0), 440)
    expect(lock.midi).toBe(E5)
  })
  it('im lặng quá RELEASE_SEC thì bỏ khoá và chọn lại nốt kế tiếp', () => {
    const lock = new NoteLock()
    lock.update(0, hzAt(E5, 0), 440)
    expect(lock.update(0.1, null, 440)).toBeNull()
    expect(lock.midi).toBe(E5)
    lock.update(RELEASE_SEC + 0.2, null, 440)
    expect(lock.midi).toBeNull()
    lock.update(1, hzAt(E5 + 3, 0), 440)
    expect(lock.midi).toBe(E5 + 3)
  })

  it('A4 → A♯4 chơi lệch thấp 25 cent (legato, cách A4 +75) thì chuyển khoá sang A♯4', () => {
    const lock = new NoteLock()
    const A4 = parseNote('A4')
    for (let i = 0; i < 30; i++) lock.update(i / 60, hzAt(A4, 0), 440)
    let last = 0
    for (let i = 30; i < 90; i++) last = lock.update(i / 60, hzAt(A4 + 1, -25), 440) as number
    expect(lock.midi).toBe(A4 + 1)
    expect(last).toBeCloseTo(-25, 0)
  })
  it('nốt bắt đầu thấp 55 cent rồi giữ thấp 25 cent: khoá về nốt đúng, không kẹt ở nốt dưới', () => {
    const lock = new NoteLock()
    const A4 = parseNote('A4')
    for (let i = 0; i < 12; i++) lock.update(i / 60, hzAt(A4, -55), 440)
    for (let i = 12; i < 90; i++) lock.update(i / 60, hzAt(A4, -25), 440)
    expect(lock.midi).toBe(A4)
  })
  it('rung rộng trên nốt thấp (tâm −45, đáy −75) không đổi nốt', () => {
    const lock = new NoteLock()
    for (let i = 0; i < 240; i++) lock.update(i / 60, hzAt(E5, -45 + 30 * Math.sin(2 * Math.PI * 5.5 * (i / 60))), 440)
    expect(lock.midi).toBe(E5)
  })
})
