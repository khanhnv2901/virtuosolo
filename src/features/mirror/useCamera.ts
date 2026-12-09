import { useCallback, useEffect, useRef, useState } from 'react'
import { classifyMicError } from '../../audio/mic'

export type CameraState = 'idle' | 'requesting' | 'live' | 'denied' | 'no-device' | 'unsupported' | 'error'

export function isCameraSupported(): boolean {
  return typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia
}

/**
 * Vòng đời camera: xin quyền, dừng MỌI track khi rời màn hình hoặc khi tab bị ẩn (SPEC §10.1), đổi camera nếu có
 * nhiều hơn một. Hình ảnh không đi đâu khỏi trình duyệt.
 */
export function useCamera(onStop?: () => void) {
  const [state, setState] = useState<CameraState>(isCameraSupported() ? 'idle' : 'unsupported')
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [cameraCount, setCameraCount] = useState(0)
  const streamRef = useRef<MediaStream | null>(null)
  const generation = useRef(0)
  const deviceIds = useRef<string[]>([])
  const deviceIndex = useRef(-1)
  const onStopRef = useRef(onStop)
  useEffect(() => {
    onStopRef.current = onStop
  })

  const stop = useCallback(() => {
    onStopRef.current?.()
    generation.current++
    const s = streamRef.current
    if (s) for (const track of s.getTracks()) track.stop()
    streamRef.current = null
    setStream(null)
    setState((prev) => (prev === 'live' || prev === 'requesting' ? 'idle' : prev))
  }, [])

  const open = useCallback(async (deviceId?: string) => {
    if (!isCameraSupported()) {
      setState('unsupported')
      return
    }
    const gen = ++generation.current
    const old = streamRef.current
    if (old) for (const track of old.getTracks()) track.stop()
    streamRef.current = null
    setStream(null)
    setState('requesting')
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: deviceId ? { deviceId: { exact: deviceId } } : { facingMode: 'user' } })
      if (gen !== generation.current) {
        // đã dừng / mở lại trong lúc chờ → trả camera ngay
        for (const track of s.getTracks()) track.stop()
        return
      }
      streamRef.current = s
      setStream(s)
      setState('live')
      try {
        const all = await navigator.mediaDevices.enumerateDevices()
        const cams = all.filter((d) => d.kind === 'videoinput' && d.deviceId !== '')
        deviceIds.current = cams.map((d) => d.deviceId)
        const current = s.getVideoTracks()[0]?.getSettings().deviceId
        deviceIndex.current = current ? deviceIds.current.indexOf(current) : -1
        if (gen === generation.current) setCameraCount(cams.length)
      } catch {
        /* không liệt kê được thì thôi, chỉ mất nút đổi camera */
      }
    } catch (err) {
      if (gen !== generation.current) return
      const kind = classifyMicError(err)
      setState(kind === 'unsupported' ? 'unsupported' : kind)
    }
  }, [])

  const start = useCallback(() => open(), [open])

  const switchCamera = useCallback(() => {
    const ids = deviceIds.current
    if (ids.length < 2) return
    const next = (deviceIndex.current + 1) % ids.length
    void open(ids[next])
  }, [open])

  useEffect(() => {
    const onHide = () => {
      if (document.hidden) stop()
    }
    document.addEventListener('visibilitychange', onHide)
    const gen = generation
    return () => {
      document.removeEventListener('visibilitychange', onHide)
      gen.current++
      const s = streamRef.current
      if (s) for (const track of s.getTracks()) track.stop()
      streamRef.current = null
    }
  }, [stop])

  return { state, stream, start, stop, switchCamera, canSwitch: cameraCount > 1 }
}
