import { describe, expect, it } from 'vitest'
import { addClip, clipNumber, clockTime, compareSeek, defaultCompare, fileExtension, MAX_CLIPS, MIME_CANDIDATES, pickCompare, pickMimeType, resumePlan, removeClip, secondsLeft, seekTarget } from './clips'

describe('pickMimeType', () => {
  it('ưu tiên webm/vp9 khi có', () => {
    expect(pickMimeType(() => true)).toBe('video/webm;codecs=vp9,opus')
  })
  it('rơi về vp8 rồi webm rồi mp4 theo thứ tự', () => {
    expect(pickMimeType((m) => m.includes('vp8,opus') || m === 'video/mp4')).toBe('video/webm;codecs=vp8,opus')
    expect(pickMimeType((m) => m === 'video/webm' || m === 'video/mp4')).toBe('video/webm')
    expect(pickMimeType((m) => m === 'video/mp4')).toBe('video/mp4')
  })
  it('Safari kiểu cũ: chỉ mp4', () => {
    expect(pickMimeType((m) => m.startsWith('video/mp4'))).toBe('video/mp4')
  })
  it('không hỗ trợ gì → undefined (gương vẫn dùng được)', () => {
    expect(pickMimeType(() => false)).toBeUndefined()
  })
  it('chịu được isTypeSupported ném lỗi', () => {
    expect(pickMimeType((m) => { if (m !== 'video/mp4') throw new Error('x'); return true })).toBe('video/mp4')
  })
  it('danh sách ứng viên có đủ webm/vp9, vp8, mp4', () => {
    expect(MIME_CANDIDATES.some((m) => m.includes('vp9'))).toBe(true)
    expect(MIME_CANDIDATES.some((m) => m.includes('vp8'))).toBe(true)
    expect(MIME_CANDIDATES).toContain('video/mp4')
  })
})

describe('fileExtension', () => {
  it('theo mimeType', () => {
    expect(fileExtension('video/webm;codecs=vp9,opus')).toBe('webm')
    expect(fileExtension('video/mp4')).toBe('mp4')
  })
})

describe('danh sách đoạn quay', () => {
  const clip = (id: number) => ({ id })
  it('mới nhất ở đầu, giữ tối đa 3, trả về đoạn bị loại để thu hồi URL', () => {
    let list: { id: number }[] = []
    const dropped: number[] = []
    for (let i = 1; i <= 5; i++) {
      const r = addClip(list, clip(i))
      list = r.list
      dropped.push(...r.dropped.map((d) => d.id))
    }
    expect(list.map((c) => c.id)).toEqual([5, 4, 3])
    expect(dropped).toEqual([1, 2])
    expect(list).toHaveLength(MAX_CLIPS)
  })
  it('xoá một đoạn', () => {
    const r = removeClip([clip(3), clip(2), clip(1)], 2)
    expect(r.list.map((c) => c.id)).toEqual([3, 1])
    expect(r.removed?.id).toBe(2)
    expect(removeClip([clip(1)], 9).removed).toBeUndefined()
  })
})

describe('hẹn giờ và tua', () => {
  it('số giây còn lại trước khi tự dừng', () => {
    expect(secondsLeft(0)).toBe(60)
    expect(secondsLeft(59.2)).toBe(1)
    expect(secondsLeft(75)).toBe(0)
  })
  it('tua trong [0, độ dài]', () => {
    expect(seekTarget(10, 5, 60)).toBe(15)
    expect(seekTarget(2, -5, 60)).toBe(0)
    expect(seekTarget(58, 5, 60)).toBe(60)
    expect(seekTarget(10, 5, Infinity)).toBe(15)
    expect(seekTarget(10, 5, NaN)).toBe(15)
  })
})

describe('so sánh hai đoạn (SPEC §13.5)', () => {
  it('clockTime: HH:MM có số 0 đầu', () => {
    expect(clockTime(new Date(2026, 5, 1, 9, 5).getTime())).toBe('09:05')
    expect(clockTime(new Date(2026, 5, 1, 14, 32).getTime())).toBe('14:32')
  })
  it('compareSeek: đoạn ngắn hơn dừng ở cuối, không âm', () => {
    expect(compareSeek(8, 5, [10, 30])).toEqual([10, 13])
    expect(compareSeek(2, -5, [10, 30])).toEqual([0, 0])
    expect(compareSeek(12, 0, [10, 30])).toEqual([10, 12])
  })
  it('pickCompare: trùng ô kia thì hoán đổi', () => {
    expect(pickCompare([1, 2], 0, 3)).toEqual([3, 2])
    expect(pickCompare([1, 2], 0, 2)).toEqual([2, 1])
    expect(pickCompare([1, 2], 1, 1)).toEqual([2, 1])
  })
  it('defaultCompare: hai đoạn mới nhất, cũ trước; <2 đoạn → null', () => {
    expect(defaultCompare([3, 2, 1])).toEqual([2, 3])
    expect(defaultCompare([1])).toBeNull()
    expect(defaultCompare([])).toBeNull()
  })
})

describe('số đoạn và phát lại chung', () => {
  it('clipNumber: 1…n theo thứ tự quay, không phải id tăng mãi', () => {
    const list = [{ id: 9 }, { id: 8 }, { id: 7 }] // mới nhất trước
    expect([9, 8, 7].map((id) => clipNumber(list, id))).toEqual([3, 2, 1])
    expect(clipNumber([{ id: 12 }], 12)).toBe(1)
  })
  it('resumePlan: một đoạn đã hết, dừng đoạn dài giữa chừng → phát tiếp từ thời điểm chung, không kéo đoạn dài về lại', () => {
    const p = resumePlan([4, 6.5], [4, 10])
    expect(p.start).toEqual([4, 6.5])
    expect(p.play).toEqual([false, true])
  })
  it('resumePlan: cả hai đã hết → phát lại từ đầu; còn dở → cùng thời điểm', () => {
    expect(resumePlan([4, 10], [4, 10])).toEqual({ start: [0, 0], play: [true, true] })
    expect(resumePlan([2, 3], [4, 10])).toEqual({ start: [3, 3], play: [true, true] })
  })
})
