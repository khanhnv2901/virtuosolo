import { useCallback, useEffect, useRef, useState } from 'react'
import { MIC_CONSTRAINTS } from '../../audio/mic'
import { addClip, MAX_CLIP_SECONDS, pickMimeType, removeClip, type Clip, type TimerSeconds } from './clips'

/** `starting` = đang xin micro (trước đếm ngược), `countdown` = đếm ngược, `recording` = đang quay. */
export type RecordPhase = 'idle' | 'starting' | 'countdown' | 'recording'

/** Bỏ qua lần bấm "Huỷ" trong khoảng này sau khi bấm "Quay" (chạm đúp không tự huỷ). */
export const CANCEL_GUARD_MS = 700

export function recorderMimeType(): string | undefined {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') return undefined
  return pickMimeType((m) => MediaRecorder.isTypeSupported(m))
}

/**
 * Tự quay: xin micro (ba bộ lọc tắt) → hẹn giờ → quay (tối đa 60 giây, tự dừng) → đoạn quay chỉ nằm trong bộ nhớ
 * (Blob URL), tối đa 3 đoạn gần nhất. Micro được mở TRƯỚC khi đếm ngược (hộp xin quyền hiện lúc người học còn ở máy) và
 * đóng ngay khi quay xong, huỷ, rời tab hay rời trang. Mọi `await` đều có "thẻ thế hệ": nếu huỷ/rời trang trong lúc chờ
 * thì track vừa mở bị dừng ngay.
 */
export function useRecorder(stream: MediaStream | null, mirrored: boolean) {
  const [phase, setPhase] = useState<RecordPhase>('idle')
  const [countdown, setCountdown] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [clips, setClips] = useState<Clip[]>([])
  const [error, setError] = useState(false)
  const [limitHit, setLimitHit] = useState(false)
  const [withSound, setWithSound] = useState<boolean | null>(null)
  const [mime] = useState(recorderMimeType)

  const recorder = useRef<MediaRecorder | null>(null)
  const audio = useRef<MediaStream | null>(null)
  const tick = useRef<number | null>(null)
  const generation = useRef(0)
  const pressedAt = useRef(0)
  const nextId = useRef(1)
  const clipsRef = useRef<Clip[]>([])
  const mirroredRef = useRef(mirrored)
  useEffect(() => {
    mirroredRef.current = mirrored
  }, [mirrored])
  useEffect(() => {
    clipsRef.current = clips
  }, [clips])

  const clearTick = () => {
    if (tick.current !== null) window.clearInterval(tick.current)
    tick.current = null
  }
  const stopAudio = () => {
    if (audio.current) for (const track of audio.current.getTracks()) track.stop()
    audio.current = null
  }

  const finish = useCallback(() => {
    const rec = recorder.current
    if (rec && rec.state !== 'inactive') rec.stop()
  }, [])

  /** Bắt đầu quay (đồng bộ): micro đã mở sẵn. */
  const beginRecording = useCallback(
    (cam: MediaStream) => {
      if (!mime) return
      const mic = audio.current
      const combined = new MediaStream([...cam.getVideoTracks(), ...(mic ? mic.getAudioTracks() : [])])
      const chunks: Blob[] = []
      let rec: MediaRecorder
      try {
        rec = new MediaRecorder(combined, { mimeType: mime })
      } catch {
        stopAudio()
        setError(true)
        setPhase('idle')
        return
      }
      recorder.current = rec
      const startedAt = performance.now()
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data)
      }
      rec.onerror = () => setError(true)
      rec.onstop = () => {
        clearTick()
        stopAudio()
        recorder.current = null
        const seconds = Math.min(MAX_CLIP_SECONDS, (performance.now() - startedAt) / 1000)
        setPhase('idle')
        if (chunks.length === 0) return
        const blob = new Blob(chunks, { type: mime })
        const clip: Clip = { id: nextId.current++, url: URL.createObjectURL(blob), mime, seconds, mirrored: mirroredRef.current, recordedAt: Date.now() }
        const { list, dropped } = addClip(clipsRef.current, clip)
        for (const d of dropped) URL.revokeObjectURL(d.url)
        clipsRef.current = list
        setClips(list)
      }
      rec.start(250)
      setElapsed(0)
      setPhase('recording')
      clearTick()
      tick.current = window.setInterval(() => {
        const s = (performance.now() - startedAt) / 1000
        setElapsed(s)
        if (s >= MAX_CLIP_SECONDS) {
          setLimitHit(true)
          finish()
        }
      }, 250)
    },
    [mime, finish],
  )

  const start = useCallback(
    (seconds: TimerSeconds) => {
      if (!stream || !mime || phase !== 'idle') return
      const gen = ++generation.current
      pressedAt.current = performance.now()
      setError(false)
      setLimitHit(false)
      setWithSound(null)
      setPhase('starting')
      // Xin micro trước đếm ngược. Không có micro thì vẫn quay hình.
      void navigator.mediaDevices
        .getUserMedia({ audio: MIC_CONSTRAINTS.audio })
        .catch(() => null)
        .then((mic) => {
          if (gen !== generation.current) {
            // Đã huỷ / rời tab / rời trang trong lúc chờ: trả micro ngay.
            if (mic) for (const track of mic.getTracks()) track.stop()
            return
          }
          audio.current = mic
          setWithSound(mic !== null)
          setCountdown(seconds)
          setPhase('countdown')
          clearTick()
          let left = seconds
          tick.current = window.setInterval(() => {
            left--
            if (left <= 0) {
              clearTick()
              setCountdown(0)
              beginRecording(stream)
            } else {
              setCountdown(left)
            }
          }, 1000)
        })
    },
    [stream, mime, phase, beginRecording],
  )

  /** Huỷ khi đang xin micro hoặc đếm ngược. Bỏ qua nếu vừa bấm "Quay" (chống chạm đúp). */
  const cancel = useCallback(() => {
    if (phase !== 'starting' && phase !== 'countdown') return
    if (performance.now() - pressedAt.current < CANCEL_GUARD_MS) return
    generation.current++
    clearTick()
    stopAudio()
    setPhase('idle')
    setCountdown(0)
  }, [phase])

  const deleteClip = useCallback((id: number) => {
    const { list, removed } = removeClip(clipsRef.current, id)
    if (removed) URL.revokeObjectURL(removed.url)
    clipsRef.current = list
    setClips(list)
  }, [])

  /** Camera sắp bị tắt (nút, rời tab…): huỷ chờ/đếm ngược (trả micro), hoặc chốt đoạn đang quay. */
  const abort = useCallback(() => {
    if (phase === 'starting' || phase === 'countdown') {
      generation.current++
      clearTick()
      stopAudio()
      setPhase('idle')
      setCountdown(0)
    }
    if (phase === 'recording') finish()
  }, [phase, finish])

  // Rời trang: dừng mọi thứ, trả micro (kể cả lời xin micro còn treo), thu hồi URL.
  useEffect(() => {
    const gen = generation
    return () => {
      gen.current++
      clearTick()
      const rec = recorder.current
      if (rec) {
        rec.onstop = null
        if (rec.state !== 'inactive') rec.stop()
      }
      recorder.current = null
      stopAudio()
      for (const c of clipsRef.current) URL.revokeObjectURL(c.url)
      clipsRef.current = []
    }
  }, [])

  return { phase, countdown, elapsed, clips, error, limitHit, withSound, supported: mime !== undefined, start, cancel, abort, stop: finish, deleteClip }
}
