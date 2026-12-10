import { useCallback, useEffect, useRef, useState } from 'react'
import { PitchTracker, type PitchReading, type TrackerOptions } from './pitch/detector'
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
  /** Mở micro; trả true nếu đã nghe được. */
  start: () => Promise<boolean>
  stop: () => void
}

export interface MicFrame {
  /** Giờ audio (AudioContext.currentTime) lúc đọc khung này, CHƯA trừ độ trễ */
  time: number
  reading: PitchReading | null
  context: AudioContext
}

export interface MicPitchOptions {
  /** Gọi mỗi khung (rAF) — dùng cho chấm điểm, không gây render lại. */
  onFrame?: (frame: MicFrame) => void
  /** false → không cập nhật state `reading`/`level`/`silentTooLong` mỗi khung (tránh render lại liên tục). Mặc định true. */
  publish?: boolean
  /** Ghi đè tuỳ chọn bộ theo dõi lúc mở micro (vd `medianSize: 1` để đo rung ngón không làm trơn). */
  tracker?: Partial<TrackerOptions>
}

const SILENT_HINT_MS = 2500

/**
 * Mở micro (sau cử chỉ người dùng) và chạy bộ theo dõi cao độ theo requestAnimationFrame.
 * Tự dừng khi rời màn hình hoặc khi tab bị ẩn.
 */
export function useMicPitch(a4: number, options: MicPitchOptions = {}): MicPitch {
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
  const optionsRef = useRef(options)
  useEffect(() => {
    optionsRef.current = options
  })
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

  const start = useCallback(async (): Promise<boolean> => {
    if (sessionRef.current) return true
    if (pendingRef.current) return false
    const gen = ++genRef.current
    pendingRef.current = true
    setState('requesting')
    try {
      // Phải gọi đồng bộ trong cử chỉ người dùng để iOS Safari cho phép phát/ghi âm.
      const ctx = await unlockAudio()
      if (gen !== genRef.current) return false
      const session = await openMic(ctx)
      if (gen !== genRef.current) {
        // Người dùng đã rời màn hình / tab ẩn trong lúc chờ quyền: tắt micro ngay.
        session.close()
        return false
      }
      pendingRef.current = false
      sessionRef.current = session
      const tracker = new PitchTracker({ ...optionsRef.current.tracker, a4: a4Ref.current })
      trackerRef.current = tracker
      const buffer = new Float32Array(session.analyser.fftSize)
      let lastSignalAt = performance.now()
      setState('listening')

      const tick = () => {
        const sess = sessionRef.current
        if (!sess) return
        sess.analyser.getFloatTimeDomainData(buffer)
        const r = tracker.process(buffer, ctx.sampleRate)
        optionsRef.current.onFrame?.({ time: ctx.currentTime, reading: r, context: ctx })
        const now = performance.now()
        if (r) lastSignalAt = now
        if (optionsRef.current.publish !== false) {
          setReading(r)
          setSilentTooLong(now - lastSignalAt > SILENT_HINT_MS)
          let sum = 0
          for (let i = 0; i < buffer.length; i++) sum += (buffer[i] as number) ** 2
          setLevel(Math.min(1, Math.sqrt(sum / buffer.length) * 6))
        }
        rafRef.current = requestAnimationFrame(tick)
      }
      rafRef.current = requestAnimationFrame(tick)
      return true
    } catch (err) {
      if (gen !== genRef.current) return false
      pendingRef.current = false
      sessionRef.current = null
      if (err instanceof MicError) setState(err.kind === 'unsupported' ? 'unsupported' : err.kind)
      else setState('error')
      return false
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
