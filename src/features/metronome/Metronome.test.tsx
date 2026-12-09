// @vitest-environment jsdom
import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

const startSpy = vi.fn(async () => {})
const stopSpy = vi.fn()
const setBpmSpy = vi.fn()

vi.mock('../../audio/engine', () => ({ isAudioSupported: () => true }))
vi.mock('../../audio/metronome/player', () => ({
  MetronomePlayer: class {
    start = startSpy
    stop = stopSpy
    setBpm = setBpmSpy
    setMeter = vi.fn()
    currentBeat = () => null
  },
}))

import { Metronome } from './Metronome'

describe('Metronome — phím tắt, preset, nhấn giữ và hình dạng phách', () => {
  afterEach(() => {
    vi.clearAllMocks()
    vi.useRealTimers()
  })

  it('phách 1 mang hình thoi (khác hình tròn phách thường) và nút chọn nhanh cập nhật BPM', () => {
    const { container } = render(<Metronome initialBpm={60} />)
    const shapes = [...container.querySelectorAll('[data-beat-shape]')].map((el) => el.getAttribute('data-beat-shape'))
    expect(shapes[0]).toBe('diamond')
    expect(shapes[1]).toBe('circle')

    const preset76 = screen.getByRole('button', { name: '76' })
    fireEvent.click(preset76)
    expect(preset76).toHaveAttribute('aria-pressed', 'true')
    expect(setBpmSpy).toHaveBeenCalledWith(76)
  })

  it('nhấn giữ nút + tăng BPM liên tục và dừng khi thả tay', () => {
    vi.useFakeTimers()
    render(<Metronome initialBpm={60} />)
    const faster = screen.getByRole('button', { name: 'Nhanh hơn 1 BPM' })
    fireEvent.pointerDown(faster, { button: 0 })
    act(() => {
      vi.advanceTimersByTime(600)
    })
    fireEvent.pointerUp(faster)
    expect(setBpmSpy.mock.calls.length).toBeGreaterThanOrEqual(3)
  })

  it('phím Space bật/tắt và ↑/↓ chỉnh BPM khi tiêu điểm không ở ô điều khiển, nhưng không chặn khi đang ở nút/slider', async () => {
    render(<Metronome initialBpm={60} />)
    expect(screen.getByText(/Space/)).toBeInTheDocument()

    // Tiêu điểm ở body → phím tắt hoạt động
    fireEvent.keyDown(window, { key: 'ArrowUp' })
    expect(setBpmSpy).toHaveBeenLastCalledWith(61)
    fireEvent.keyDown(window, { key: 'ArrowDown' })
    expect(setBpmSpy).toHaveBeenLastCalledWith(60)
    await act(async () => {
      fireEvent.keyDown(window, { key: ' ', code: 'Space' })
    })
    expect(startSpy).toHaveBeenCalledTimes(1)

    // Tiêu điểm nằm trên slider → phím tắt KHÔNG chạy
    const slider = screen.getByRole('slider')
    slider.focus()
    setBpmSpy.mockClear()
    fireEvent.keyDown(window, { key: 'ArrowUp' })
    expect(setBpmSpy).not.toHaveBeenCalled()

    // Tiêu điểm nằm trên nút → Space KHÔNG kích hoạt thêm qua phím tắt cửa sổ
    const btn = screen.getByRole('button', { name: '76' })
    btn.focus()
    startSpy.mockClear()
    stopSpy.mockClear()
    fireEvent.keyDown(window, { key: ' ', code: 'Space' })
    expect(stopSpy).not.toHaveBeenCalled()
  })
})
