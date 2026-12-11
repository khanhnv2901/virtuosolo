import { beforeAll, describe, expect, it } from 'vitest'
import { loadDictionary } from '../i18n'
import { applyExerciseRun } from './progress'
import { describeTendency, topTendencies, updateTendencyAvg } from './tendency'

describe('tendencyAvg (SPEC §13.4)', () => {
  it('lượt đầu = giá trị lượt đó; sau đó EMA α = 0,3', () => {
    const a = updateTendencyAvg(undefined, { '76:A:4': -10 })
    expect(a['76:A:4']).toEqual({ mean: -10, n: 1 })
    const b = updateTendencyAvg(a, { '76:A:4': 10 })
    expect(b['76:A:4']).toEqual({ mean: -4, n: 2 }) // 0.3·10 + 0.7·(−10)
  })
  it('giữ khoá không xuất hiện ở lượt mới; n tối đa 99', () => {
    let a = updateTendencyAvg(undefined, { '76:A:4': 5, '69:A:0': 2 })
    for (let i = 0; i < 120; i++) a = updateTendencyAvg(a, { '76:A:4': 5 })
    expect(a['69:A:0']).toEqual({ mean: 2, n: 1 })
    expect(a['76:A:4']?.n).toBe(99)
  })
  it('chỉ nốt có điểm (chuẩn/gần/lệch) góp vào: khoá không có trong `tendency` của lượt thì không đổi', () => {
    const p1 = applyExerciseRun(undefined, { accuracy: 0.9, bpm: 60, tendency: { '76:A:4': -12 } }, '2026-03-01')
    const p2 = applyExerciseRun(p1, { accuracy: 0.9, bpm: 60, tendency: {} }, '2026-03-02')
    expect(p2.tendencyAvg).toEqual({ '76:A:4': { mean: -12, n: 1 } })
  })
  it('topTendencies: |mean| ≥ 8 và n ≥ 3, xếp theo |mean| giảm dần, tối đa 3', () => {
    const avg = {
      '76:A:4': { mean: -12, n: 3 },
      '71:A:1': { mean: 20, n: 5 },
      '74:D:0': { mean: 7.9, n: 9 }, // dưới ngưỡng cent
      '72:A:2': { mean: 30, n: 2 }, // chưa đủ lượt
      '69:A:0': { mean: -8, n: 3 },
      '67:D:4': { mean: 9, n: 4 },
      '65:D:3': { mean: -15, n: 6 },
    }
    expect(topTendencies(avg).map((x) => x.key)).toEqual(['71:A:1', '65:D:3', '76:A:4'])
    expect(topTendencies(undefined)).toEqual([])
    expect(topTendencies({ '76:A:4': { mean: -12, n: 2 } })).toEqual([])
  })
})

describe('describeTendency: chữ và gợi ý cố định', () => {
  beforeAll(async () => {
    await loadDictionary('vi')
  })
  it('thấp → ↑ + chữ + gợi ý ngựa đàn; cao → ↓ + cuộn xoắn; dây buông → kiểm tra lên dây', () => {
    const [low] = topTendencies({ '76:A:4': { mean: -12.4, n: 4 } })
    const v = describeTendency(low!)
    expect(v.verdict).toBe('↑ thường thấp 12 cent')
    expect(v.hint).toBe('Dời ngón một chút về phía ngựa đàn.')
    expect(v.where).toContain('ngón 4')
    const [high] = topTendencies({ '71:A:1': { mean: 15, n: 4 } })
    expect(describeTendency(high!).verdict).toBe('↓ thường cao 15 cent')
    expect(describeTendency(high!).hint).toBe('Dời ngón một chút về phía cuộn xoắn.')
    const [open] = topTendencies({ '69:A:0': { mean: 15, n: 4 } })
    expect(describeTendency(open!).hint).toBe('Nốt dây buông: kiểm tra lên dây.')
    // khoá kiểu cũ (chỉ có cao độ): gợi ý trung tính, không bảo dời ngón
    const [legacy] = topTendencies({ '71': { mean: 15, n: 4 } })
    expect(describeTendency(legacy!).hint).toBe('Đối chiếu nốt này với Âm nền hoặc máy lên dây.')
  })
})
