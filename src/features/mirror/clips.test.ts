import { describe, expect, it } from 'vitest'
import { addClip, fileExtension, MAX_CLIPS, MIME_CANDIDATES, pickMimeType, removeClip, secondsLeft, seekTarget } from './clips'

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
