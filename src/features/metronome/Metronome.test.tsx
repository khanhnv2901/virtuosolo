// @vitest-environment jsdom
import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

let currentBeatMock: { beat: number; accent: 0 | 1 | 2 } | null = null
let startImpl: () => Promise<void> = async () => {}

const startSpy = vi.fn(() => startImpl())
const stopSpy = vi.fn()
const setBpmSpy = vi.fn()

vi.mock('../../audio/engine', () => ({ isAudioSupported: () => true }))
vi.mock('../../audio/metronome/player', () => ({
  MetronomePlayer: class {
    start = startSpy
    stop = stopSpy
    setBpm = setBpmSpy
    setMeter = vi.fn()
    currentBeat = () => currentBeatMock
  },
}))

import { Metronome } from './Metronome'

describe('Metronome — phím tắt, preset, nhấn giữ, con lắc và hình dạng phách', () => {
  afterEach(() => {
    currentBeatMock = null
    startImpl = async () => {}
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

  it('nhấn giữ nút + tăng BPM liên tục, dừng khi blur/leave và không nuốt lần kích hoạt kế tiếp', () => {
    vi.useFakeTimers()
    render(<Metronome initialBpm={60} />)
    const faster = screen.getByRole('button', { name: 'Nhanh hơn 1 BPM' })
    fireEvent.pointerDown(faster, { button: 0 })
    act(() => {
      vi.advanceTimersByTime(600)
    })
    const callsAfterHold = setBpmSpy.mock.calls.length
    expect(callsAfterHold).toBeGreaterThanOrEqual(3)

    // Trượt ra khỏi nút rồi thả: dừng giữ; lần kích hoạt bằng bàn phím (detail = 0) kế tiếp không bị nuốt
    fireEvent.pointerLeave(faster)
    act(() => {
      vi.advanceTimersByTime(300)
    })
    expect(setBpmSpy.mock.calls.length).toBe(callsAfterHold)
    fireEvent.click(faster, { detail: 0 })
    expect(setBpmSpy.mock.calls.length).toBe(callsAfterHold + 1)

    // Mất tiêu điểm cửa sổ (blur) cũng dừng nhấn giữ
    fireEvent.pointerDown(faster, { button: 0 })
    act(() => {
      vi.advanceTimersByTime(500)
    })
    const beforeBlur = setBpmSpy.mock.calls.length
    fireEvent(window, new Event('blur'))
    act(() => {
      vi.advanceTimersByTime(300)
    })
    expect(setBpmSpy.mock.calls.length).toBe(beforeBlur)
  })

  it('nhấn giữ bằng cảm ứng (pointerup → pointerleave → click) không thêm thừa một nấc khi thả tay', () => {
    vi.useFakeTimers()
    render(<Metronome initialBpm={60} />)
    const faster = screen.getByRole('button', { name: 'Nhanh hơn 1 BPM' })
    fireEvent.pointerDown(faster, { button: 0, pointerType: 'touch' })
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    fireEvent.pointerUp(faster, { pointerType: 'touch' })
    fireEvent.pointerLeave(faster, { pointerType: 'touch' })
    const afterRelease = setBpmSpy.mock.calls.length
    fireEvent.click(faster, { detail: 1 })
    expect(setBpmSpy.mock.calls.length).toBe(afterRelease)

    // Chạm thường sau đó vẫn bước một nấc
    fireEvent.pointerDown(faster, { button: 0, pointerType: 'touch' })
    fireEvent.pointerUp(faster, { pointerType: 'touch' })
    fireEvent.click(faster, { detail: 1 })
    expect(setBpmSpy.mock.calls.length).toBe(afterRelease + 1)
  })

  it('phím Space bỏ qua e.repeat và chặn toggle chồng khi start() đang chờ', async () => {
    let resolveStart: () => void = () => {}
    startImpl = () =>
      new Promise<void>((r) => {
        resolveStart = r
      })

    render(<Metronome initialBpm={60} />)
    fireEvent.keyDown(window, { key: ' ', code: 'Space', repeat: true })
    expect(startSpy).not.toHaveBeenCalled()

    // Bấm Space hai lần liên tiếp khi start() chưa xong → chỉ gọi start một lần
    fireEvent.keyDown(window, { key: ' ', code: 'Space' })
    fireEvent.keyDown(window, { key: ' ', code: 'Space' })
    expect(startSpy).toHaveBeenCalledTimes(1)
    await act(async () => {
      resolveStart()
    })
  })

  it('con lắc luôn đổi chiều qua vạch nhịp ở nhịp 3/4 (phách 1 → 2 → 3 → 1)', async () => {
    const rafQueue: FrameRequestCallback[] = []
    const origRaf = window.requestAnimationFrame
    const origCancel = window.cancelAnimationFrame
    window.requestAnimationFrame = (cb) => {
      rafQueue.push(cb)
      return rafQueue.length
    }
    window.cancelAnimationFrame = () => {}

    try {
      const { container } = render(<Metronome initialBpm={60} />)
      fireEvent.click(screen.getByRole('radio', { name: '3/4' }))
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: 'Bắt đầu' }))
      })

      const states: string[] = []
      for (const b of [
        { beat: 0, accent: 2 as const },
        { beat: 1, accent: 0 as const },
        { beat: 2, accent: 0 as const },
        { beat: 0, accent: 2 as const },
      ]) {
        currentBeatMock = b
        const cb = rafQueue.pop()
        act(() => {
          cb?.(0)
        })
        states.push(container.querySelector('[data-pendulum]')?.getAttribute('data-pendulum') ?? '')
      }
      expect(states).toEqual(['left', 'right', 'left', 'right'])
    } finally {
      window.requestAnimationFrame = origRaf
      window.cancelAnimationFrame = origCancel
    }
  })

  it('phím Space/↑/↓ hoạt động khi tiêu điểm ở body nhưng không chặn trong ô điều khiển hay summary/checkbox/tab', async () => {
    render(
      <div>
        <Metronome initialBpm={60} />
        <details>
          <summary data-testid="sum">More</summary>
        </details>
        <div role="tab" tabIndex={0} data-testid="tab">Tab</div>
      </div>,
    )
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

    // Tiêu điểm nằm trên slider, summary, role="tab" → phím tắt KHÔNG chạy
    for (const el of [screen.getByRole('slider'), screen.getByTestId('sum'), screen.getByTestId('tab')]) {
      el.focus()
      setBpmSpy.mockClear()
      stopSpy.mockClear()
      fireEvent.keyDown(window, { key: 'ArrowUp' })
      fireEvent.keyDown(window, { key: ' ', code: 'Space' })
      expect(setBpmSpy).not.toHaveBeenCalled()
      expect(stopSpy).not.toHaveBeenCalled()
    }
  })
})
