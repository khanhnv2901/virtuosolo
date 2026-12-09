// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { MicPitch } from '../../audio/useMicPitch'
import { midiToNote, hzToPitch } from '../../music/notes'

const micState: { current: MicPitch } = {
  current: { state: 'listening', reading: null, silentTooLong: false, level: 0, start: async () => true, stop: () => {} },
}
vi.mock('../../audio/useMicPitch', () => ({ useMicPitch: () => micState.current }))

import { Tuner } from './Tuner'

function reading(hz: number) {
  const p = hzToPitch(hz)
  return { ...p, hz, clarity: 0.99, rms: 0.1 }
}
function setReading(hz: number | null) {
  micState.current = { ...micState.current, reading: hz === null ? null : reading(hz) }
}

describe('Tuner — chế độ "Tự nghe" không lộ đáp án khi đang có âm thanh', () => {
  beforeEach(() => setReading(null))

  it('Nhìn: chip dây sáng lên, hiện nốt và cent', () => {
    setReading(440)
    render(<Tuner initialFeedback="look" />)
    expect(screen.getByRole('button', { name: /dây La \(A4\) để lên dây — đang nhận/ })).toBeInTheDocument()
    expect(screen.getByText(/Chuẩn rồi/)).toBeInTheDocument()
    expect(screen.getByText(/cent/)).toBeInTheDocument()
  })

  it('Tự nhận dây: nốt xa dây buông (Si4 ≈ +200 cent so với La) hiện tên nốt, không khuyên vặn lên/xuống', () => {
    setReading(493.88)
    render(<Tuner initialFeedback="look" />)
    expect(screen.getAllByText(/Cách dây La/).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/Nếu là dây La buông: cao quá/).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/Đang ở nốt Si4/).length).toBeGreaterThan(0)
    expect(screen.queryByRole('button', { name: /đang nhận/ })).toBeNull()
  })

  it('Tự nhận dây: G3 chùng −150 cent: hiện nốt, khoảng cách và lời khuyên có điều kiện (vặn lên từng chút)', () => {
    setReading(196 * Math.pow(2, -150 / 1200) * 1)
    render(<Tuner initialFeedback="look" />)
    expect(screen.getAllByText(/Nếu bạn đang gảy dây Sol buông: dây đang chùng nhiều, vặn lên từng chút/).length).toBeGreaterThan(0)
    expect(screen.queryByText(/không phải dây lệch/)).toBeNull()
  })

  it('Tự nhận dây: E5 cao +150 cent → cảnh báo mạnh cho dây Mi', () => {
    setReading(659.26 * Math.pow(2, 150 / 1200))
    render(<Tuner initialFeedback="look" />)
    expect(screen.getAllByText(/dây Mi rất dễ đứt — nới xuống ngay/).length).toBeGreaterThan(0)
  })

  it('Tự nhận dây: dây Mi vặn quá cao (khoảng Sol5) vẫn báo tên nốt', () => {
    setReading(784)
    render(<Tuner initialFeedback="look" />)
    expect(screen.getAllByText(/Đang ở nốt Sol5/).length).toBeGreaterThan(0)
  })

  it('Tự nghe: có âm thanh → không chip nào "đang nhận", không tên nốt, không cent, aria-live trống', () => {
    setReading(440)
    const { container } = render(<Tuner initialFeedback="self" />)
    expect(screen.queryByRole('button', { name: /đang nhận/ })).toBeNull()
    expect(screen.queryByText(/cent/)).toBeNull()
    expect(screen.queryByText(/Chuẩn rồi|thấp quá|cao quá/i)).toBeNull()
    expect(screen.getByText(/Kim đang ẩn/)).toBeInTheDocument()
    const live = container.querySelector('[aria-live="polite"]')
    expect(live?.textContent).toBe('')
    // không chip nào được tô sáng
    expect(container.querySelector('button[class*="bg-rosin-soft"]')).toBeNull()
  })

  it('Tự nghe: chỉ báo kết quả sau khi nốt kết thúc', () => {
    setReading(440)
    const { rerender } = render(<Tuner initialFeedback="self" />)
    setReading(null)
    rerender(<Tuner initialFeedback="self" />)
    expect(screen.getAllByText(/Nốt vừa rồi: La \(A4\)/).length).toBeGreaterThan(0)
    expect(midiToNote(69).name).toBe('A4')
  })

  it('Nghe: không có kim, có nút bật âm nền', () => {
    render(<Tuner initialFeedback="listen" />)
    expect(screen.getByRole('button', { name: 'Bật âm nền' })).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: /Đồng hồ|cent/ })).toBeNull()
  })
})
