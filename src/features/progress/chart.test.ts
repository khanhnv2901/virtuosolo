import { describe, expect, it } from 'vitest'
import { monthLabelIndexes } from './chart'

const window14 = (endY: number, endM: number, endD: number): Date[] => Array.from({ length: 14 }, (_, i) => new Date(endY, endM - 1, endD - 13 + i))

describe('monthLabelIndexes (SPEC §14.5.5)', () => {
  it('cửa sổ trong một tháng: chỉ nhãn ở ngày đầu', () => {
    expect(monthLabelIndexes(window14(2026, 12, 20))).toEqual([0])
  })
  it('vắt qua hai tháng, tháng đầu có ≥ 3 ngày: cả hai nhãn', () => {
    const w = window14(2026, 12, 11) // 28/11 … 11/12: tháng 11 có 3 ngày
    expect(monthLabelIndexes(w)).toEqual([0, 3])
  })
  it('tháng đầu chỉ có < 3 ngày: bỏ nhãn tháng đầu, giữ nhãn tháng mới', () => {
    const w = window14(2026, 12, 12) // 29/11 … 12/12: tháng 11 có 2 ngày
    expect(w[0]?.getMonth()).toBe(10)
    expect(monthLabelIndexes(w)).toEqual([2])
    const one = window14(2026, 12, 13) // 30/11 … 13/12: tháng 11 có 1 ngày
    expect(monthLabelIndexes(one)).toEqual([1])
  })
  it('qua năm mới vẫn đúng', () => {
    expect(monthLabelIndexes(window14(2027, 1, 5))).toEqual([0, 9]) // 23/12 … 5/1: tháng 12 có 9 ngày
    expect(monthLabelIndexes(window14(2027, 1, 13))).toEqual([1]) // 31/12 … 13/1: tháng 12 chỉ có 1 ngày
  })
  it('danh sách rỗng', () => {
    expect(monthLabelIndexes([])).toEqual([])
  })
})
