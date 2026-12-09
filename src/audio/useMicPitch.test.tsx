// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const fakeCtx = {
  sampleRate: 48000,
  createMediaStreamSource: () => ({ connect: () => {}, disconnect: () => {} }),
  createAnalyser: () => ({ fftSize: 2048, smoothingTimeConstant: 0, getFloatTimeDomainData: () => {} }),
}
vi.mock('./engine', () => ({
  unlockAudio: async () => fakeCtx,
  isAudioSupported: () => true,
}))

import { useMicPitch } from './useMicPitch'

/** getUserMedia treo cho tới khi test gọi resolve() — mô phỏng hộp thoại xin quyền đang mở. */
function mockPendingGetUserMedia() {
  const track = { stop: vi.fn() }
  const stream = { getTracks: () => [track] } as unknown as MediaStream
  let resolve: (s: MediaStream) => void = () => {}
  const getUserMedia = vi.fn(
    () =>
      new Promise<MediaStream>((r) => {
        resolve = r
      }),
  )
  Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia }, configurable: true })
  return { track, getUserMedia, resolve: () => resolve(stream) }
}

const flush = () => act(async () => { await new Promise((r) => setTimeout(r, 0)) })

describe('useMicPitch — micro không bị "mồ côi" khi rời màn hình lúc đang chờ quyền', () => {
  beforeEach(() => {
    vi.stubGlobal('requestAnimationFrame', () => 1)
    vi.stubGlobal('cancelAnimationFrame', () => {})
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    Object.defineProperty(document, 'hidden', { value: false, configurable: true })
  })

  it('luôn mở micro với ba bộ lọc xử lý tắt', async () => {
    const m = mockPendingGetUserMedia()
    const { result, unmount } = renderHook(() => useMicPitch(440))
    await act(async () => { void result.current.start() })
    await flush()
    expect(m.getUserMedia).toHaveBeenCalledWith({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })
    unmount()
  })

  it('unmount trước khi getUserMedia trả về → track bị dừng ngay khi trả về', async () => {
    const m = mockPendingGetUserMedia()
    const { result, unmount } = renderHook(() => useMicPitch(440))
    await act(async () => { void result.current.start() })
    await flush()
    unmount()
    m.resolve()
    await flush()
    expect(m.track.stop).toHaveBeenCalledTimes(1)
  })

  it('tab bị ẩn trong lúc chờ quyền → track bị dừng, trạng thái về idle', async () => {
    const m = mockPendingGetUserMedia()
    const { result } = renderHook(() => useMicPitch(440))
    await act(async () => { void result.current.start() })
    await flush()
    Object.defineProperty(document, 'hidden', { value: true, configurable: true })
    act(() => { document.dispatchEvent(new Event('visibilitychange')) })
    m.resolve()
    await flush()
    expect(m.track.stop).toHaveBeenCalledTimes(1)
    expect(result.current.state).toBe('idle')
  })

  it('bình thường: start → listening, stop → track dừng', async () => {
    const m = mockPendingGetUserMedia()
    const { result } = renderHook(() => useMicPitch(440))
    await act(async () => { void result.current.start() })
    await flush()
    m.resolve()
    await flush()
    expect(result.current.state).toBe('listening')
    act(() => result.current.stop())
    expect(m.track.stop).toHaveBeenCalledTimes(1)
    expect(result.current.state).toBe('idle')
  })
})
