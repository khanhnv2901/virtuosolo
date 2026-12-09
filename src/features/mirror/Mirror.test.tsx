// @vitest-environment jsdom
import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Mirror } from './Mirror'

interface FakeTrack {
  stop: ReturnType<typeof vi.fn>
  getSettings: () => { deviceId: string }
}
let tracks: FakeTrack[] = []
let getUserMedia: ReturnType<typeof vi.fn>

function fakeStream(): MediaStream {
  const track: FakeTrack = { stop: vi.fn(), getSettings: () => ({ deviceId: 'cam1' }) }
  tracks.push(track)
  return { getTracks: () => [track], getVideoTracks: () => [track], getAudioTracks: () => [] } as unknown as MediaStream
}

beforeEach(() => {
  tracks = []
  getUserMedia = vi.fn(async () => fakeStream())
  Object.defineProperty(navigator, 'mediaDevices', {
    configurable: true,
    value: { getUserMedia, enumerateDevices: async () => [{ kind: 'videoinput', deviceId: 'cam1' }] },
  })
  HTMLMediaElement.prototype.play = vi.fn(async () => undefined)
})
afterEach(() => {
  vi.restoreAllMocks()
})

describe('Gương camera', () => {
  it('chưa bật: giải thích quyền và nói rõ hình không rời máy; chỉ xin camera khi bấm nút', async () => {
    render(<Mirror />)
    expect(screen.getByRole('heading', { name: 'Cho phép dùng camera' })).toBeInTheDocument()
    expect(screen.getByText(/không bao giờ rời khỏi máy/)).toBeInTheDocument()
    expect(getUserMedia).not.toHaveBeenCalled()
  })

  it('xin camera hướng người dùng (không kèm âm thanh); hình hiển thị lật gương; có đường gióng của bộ đã chọn', async () => {
    const user = userEvent.setup()
    render(<Mirror initialGuide="front" />)
    await user.click(screen.getByTestId('camera-start'))
    expect(getUserMedia).toHaveBeenCalledWith({ video: { facingMode: 'user' } })
    const video = await screen.findByTestId('mirror-video')
    expect(video).toHaveAttribute('data-flipped', 'true')
    expect(video.style.transform).toBe('scaleX(-1)')
    expect(screen.getByTestId('guide-axis')).toBeInTheDocument()
    expect(screen.getByTestId('guide-shoulders')).toBeInTheDocument()
  })

  it('đường gióng dịch bằng mũi tên và xoay bằng Shift + mũi tên', async () => {
    const user = userEvent.setup()
    render(<Mirror initialGuide="front" />)
    await user.click(screen.getByTestId('camera-start'))
    const g = await screen.findByTestId('guide-shoulders')
    expect(g).toHaveAttribute('data-x', '50')
    g.focus()
    fireEvent.keyDown(g, { key: 'ArrowRight' })
    expect(screen.getByTestId('guide-shoulders')).toHaveAttribute('data-x', '52')
    fireEvent.keyDown(screen.getByTestId('guide-shoulders'), { key: 'ArrowRight', shiftKey: true })
    expect(screen.getByTestId('guide-shoulders')).toHaveAttribute('data-angle', '2')
    await user.click(screen.getByTestId('guides-reset'))
    expect(screen.getByTestId('guide-shoulders')).toHaveAttribute('data-x', '50')
    expect(screen.getByTestId('guide-shoulders')).toHaveAttribute('data-angle', '0')
  })

  it('tắt camera dừng mọi track; rời trang (unmount) cũng dừng', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<Mirror />)
    await user.click(screen.getByTestId('camera-start'))
    await screen.findByTestId('mirror-video')
    await user.click(screen.getByTestId('camera-stop'))
    expect(tracks[0]?.stop).toHaveBeenCalled()

    await user.click(screen.getByTestId('camera-start'))
    await screen.findByTestId('mirror-video')
    unmount()
    expect(tracks[1]?.stop).toHaveBeenCalled()
  })

  it('tab bị ẩn thì dừng camera', async () => {
    const user = userEvent.setup()
    render(<Mirror />)
    await user.click(screen.getByTestId('camera-start'))
    await screen.findByTestId('mirror-video')
    Object.defineProperty(document, 'hidden', { configurable: true, value: true })
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'))
    })
    expect(tracks[0]?.stop).toHaveBeenCalled()
    expect(screen.queryByTestId('mirror-video')).not.toBeInTheDocument()
    Object.defineProperty(document, 'hidden', { configurable: true, value: false })
  })

  it('từ chối quyền → hướng dẫn bật lại', async () => {
    const user = userEvent.setup()
    getUserMedia.mockRejectedValueOnce(Object.assign(new Error('x'), { name: 'NotAllowedError' }))
    render(<Mirror />)
    await user.click(screen.getByTestId('camera-start'))
    expect(await screen.findByRole('alert')).toHaveTextContent('Camera đang bị chặn')
    expect(screen.getByRole('button', { name: 'Thử lại' })).toBeInTheDocument()
  })

  it('không có camera / không hỗ trợ có thông báo riêng', async () => {
    const user = userEvent.setup()
    getUserMedia.mockRejectedValueOnce(Object.assign(new Error('x'), { name: 'NotFoundError' }))
    render(<Mirror />)
    await user.click(screen.getByTestId('camera-start'))
    expect(await screen.findByRole('alert')).toHaveTextContent('Không tìm thấy camera')
  })

  it('trình duyệt không hỗ trợ camera', () => {
    Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: undefined })
    render(<Mirror />)
    expect(screen.getByRole('alert')).toHaveTextContent('Trình duyệt chưa hỗ trợ camera')
  })

  it('không có MediaRecorder: gương vẫn dùng được, có giải thích', async () => {
    const user = userEvent.setup()
    const saved = (globalThis as { MediaRecorder?: unknown }).MediaRecorder
    delete (globalThis as { MediaRecorder?: unknown }).MediaRecorder
    render(<Mirror />)
    await user.click(screen.getByTestId('camera-start'))
    await screen.findByTestId('mirror-video')
    expect(screen.getByText('Trình duyệt này chưa quay được video')).toBeInTheDocument()
    expect(screen.queryByTestId('record-start')).not.toBeInTheDocument()
    if (saved) (globalThis as { MediaRecorder?: unknown }).MediaRecorder = saved
  })
})
