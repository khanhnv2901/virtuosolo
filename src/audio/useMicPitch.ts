import { useCallback, useEffect, useRef, useState } from 'react'
import { PitchTracker, type PitchReading } from './pitch/detector'
import { isAudioSupported, unlockAudio } from './engine'
import { isMicSupported, openMic, MicError, type MicSession } from './mic'

export type MicState =
  | 'unsupported' // trình duyệt không hỗ trợ
  | 'idle' // chưa xin quyền
  | 'requesting' // đang xin
  | 'denied' // bị từ chối
  | 'no-device' // không có micro
  | 'error' // lỗi khác
  | 'listening' // đang nghe

export interface MicPitch {
  state: MicState
  /** Nốt hiện tại, null nếu không có tín hiệu */
  reading: PitchReading | null
  /** Đang nghe nhưng chưa có tín hiệu trong một lúc → gợi ý "hãy kéo một nốt dài" */
  silentTooLong: boolean
  /** Mức tín hiệu 0..1 (để hiện thanh mức) */
  level: number
  start: () => Promise<void>
  stop: () => void
}

const SILENT_HINT_MS = 2500

/**
 * Mở micro (sau cử chỉ người dùng) và chạy bộ theo dõi cao độ theo requestAnimationFrame.
 * Tự dừng khi rời màn hình hoặc khi tab bị ẩn.
 */
export function useMicPitch(a4: number): MicPitch {
  const [state, setState] = useState<MicState>(() =>
    isMicSupported() && isAudioSupported() ? 'idle' : 'unsupported',
  )
  const [reading, setReading] = useState<PitchReading | null>(null)
  const [silentTooLong, setSilentTooLong] = useState(false)
  const [level, setLevel] = useState(0)

  const trackerRef = useRef<PitchTracker | null>(null)
  const sessionRef = useRef<MicSession | null>(null)
  const rafRef = useRef<number>(0)
  const a4Ref = useRef(a4)
  /** Tăng mỗi lần stop/unmount/start mới: mọi `await` trong start() kiểm tra để không mở micro "mồ côi". */
  const genRef = useRef(0)
  const pendingRef = useRef(false)

  useEffect(() => {
    a4Ref.current = a4
    trackerRef.current?.setA4(a4)
  }, [a4])

  const stop = useCallback(() => {
    genRef.current++
    pendingRef.current = false
    cancelAnimationFrame(rafRef.current)
    sessionRef.current?.close()
    sessionRef.current = null
    trackerRef.current?.reset()
    setReading(null)
    setLevel(0)
    setSilentTooLong(false)
    setState((s) => (s === 'listening' || s === 'requesting' ? 'idle' : s))
  }, [])

  const start = useCallback(async () => {
    if (sessionRef.current || pendingRef.current) return
    const gen = ++genRef.current
    pendingRef.current = true
    setState('requesting')
    try {
      // Phải gọi đồng bộ trong cử chỉ người dùng để iOS Safari cho phép phát/ghi âm.
      const ctx = await unlockAudio()
      if (gen !== genRef.current) return
      const session = await openMic(ctx)
      if (gen !== genRef.current) {
        // Người dùng đã rời màn hình / tab ẩn trong lúc chờ quyền: tắt micro ngay.
        session.close()
        return
      }
      pendingRef.current = false
      sessionRef.current = session
      const tracker = new PitchTracker({ a4: a4Ref.current })
      trackerRef.current = tracker
      const buffer = new Float32Array(session.analyser.fftSize)
      let lastSignalAt = performance.now()
      setState('listening')

      const tick = () => {
        const sess = sessionRef.current
        if (!sess) return
        sess.analyser.getFloatTimeDomainData(buffer)
        const r = tracker.process(buffer, ctx.sampleRate)
        const now = performance.now()
        if (r) lastSignalAt = now
        setReading(r)
        setSilentTooLong(now - lastSignalAt > SILENT_HINT_MS)
        let sum = 0
        for (let i = 0; i < buffer.length; i++) sum += (buffer[i] as number) ** 2
        setLevel(Math.min(1, Math.sqrt(sum / buffer.length) * 6))
        rafRef.current = requestAnimationFrame(tick)
      }
      rafRef.current = requestAnimationFrame(tick)
    } catch (err) {
      if (gen !== genRef.current) return
      pendingRef.current = false
      sessionRef.current = null
      if (err instanceof MicError) setState(err.kind === 'unsupported' ? 'unsupported' : err.kind)
      else setState('error')
    }
  }, [])

  // Dừng khi rời màn hình hoặc tab ẩn.
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) stop()
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      // Cố ý đọc giá trị mới nhất lúc dọn dẹp (không phải một node DOM).
      // eslint-disable-next-line react-hooks/exhaustive-deps
      genRef.current++
      pendingRef.current = false
      cancelAnimationFrame(rafRef.current)
      sessionRef.current?.close()
      sessionRef.current = null
    }
  }, [stop])

  return { state, reading, silentTooLong, level, start, stop }
}
