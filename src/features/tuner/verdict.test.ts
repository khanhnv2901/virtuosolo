import { describe, expect, it } from 'vitest'
import { verdictFor, verdictTone } from './verdict'

describe('verdictFor', () => {
  it('±10 cent = chuẩn', () => {
    expect(verdictFor(0, 10, 25)).toBe('in-tune')
    expect(verdictFor(10, 10, 25)).toBe('in-tune')
    expect(verdictFor(-10, 10, 25)).toBe('in-tune')
  })
  it('±25 cent = gần', () => {
    expect(verdictFor(18, 10, 25)).toBe('near-high')
    expect(verdictFor(-25, 10, 25)).toBe('near-low')
  })
  it('ngoài đó = lệch, có hướng', () => {
    expect(verdictFor(30, 10, 25)).toBe('high')
    expect(verdictFor(-40, 10, 25)).toBe('low')
  })
  it('theo ngưỡng tuỳ chỉnh', () => {
    expect(verdictFor(18, 20, 30)).toBe('in-tune')
  })
  it('tông màu không chỉ dựa vào màu: mỗi verdict có tone riêng', () => {
    expect(verdictTone('in-tune')).toBe('good')
    expect(verdictTone('near-low')).toBe('near')
    expect(verdictTone('high')).toBe('bad')
  })
})
