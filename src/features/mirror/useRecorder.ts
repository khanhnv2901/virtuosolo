import { useCallback, useEffect, useRef, useState } from 'react'
import { MIC_CONSTRAINTS } from '../../audio/mic'
import { addClip, MAX_CLIP_SECONDS, pickMimeType, removeClip, type Clip, type TimerSeconds } from './clips'

export type RecordPhase = 'idle' | 'countdown' | 'recording'

export function recorderMimeType(): string | undefined {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') return undefined
  return pickMimeType((m) => MediaRecorder.isTypeSupported(m))
}

/**
 * Tự quay: hẹn giờ → quay (tối đa 60 giây, tự dừng) → đoạn quay chỉ nằm trong bộ nhớ (Blob URL), tối đa 3 đoạn gần nhất.
 * Micro được mở lúc bắt đầu quay (ba bộ lọc tắt) và đóng ngay khi quay xong; mọi URL được thu hồi khi xoá/rời trang.
 */
export function useRecorder(stream: MediaStream | null, mirrored: boolean) {
  const [phase, setPhase] = useState<RecordPhase>('idle')
  const [countdown, setCountdown] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [clips, setClips] = useState<Clip[]>([])
  const [error, setError] = useState(false)
  const [limitHit, setLimitHit] = useState(false)
  const [withSound, setWithSound] = useState(false)
  const [mime] = useState(recorderMimeType)

  const recorder = useRef<MediaRecorder | null>(null)
  const audio = useRef<MediaStream | null>(null)
  const tick = useRef<number | null>(null)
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

  const beginRecording = useCallback(async () => {
    if (!stream || !mime) {
      setPhase('idle')
      return
    }
    // Micro: tắt ba bộ lọc (SPEC §3). Không có micro thì vẫn quay hình.
    const mic: MediaStream | null = await navigator.mediaDevices.getUserMedia({ audio: MIC_CONSTRAINTS.audio }).catch(() => null)
    audio.current = mic
    setWithSound(mic !== null)
    const combined = new MediaStream([...stream.getVideoTracks(), ...(mic ? mic.getAudioTracks() : [])])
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
      const clip: Clip = { id: nextId.current++, url: URL.createObjectURL(blob), mime, seconds, mirrored: mirroredRef.current }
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
  }, [stream, mime, finish])

  const start = useCallback(
    (seconds: TimerSeconds) => {
      if (!stream || !mime || phase !== 'idle') return
      setError(false)
      setLimitHit(false)
      setCountdown(seconds)
      setPhase('countdown')
      clearTick()
      let left = seconds
      tick.current = window.setInterval(() => {
        left--
        if (left <= 0) {
          clearTick()
          setCountdown(0)
          void beginRecording()
        } else {
          setCountdown(left)
        }
      }, 1000)
    },
    [stream, mime, phase, beginRecording],
  )

  const cancel = useCallback(() => {
    if (phase === 'countdown') {
      clearTick()
      setPhase('idle')
      setCountdown(0)
    }
  }, [phase])

  const deleteClip = useCallback((id: number) => {
    const { list, removed } = removeClip(clipsRef.current, id)
    if (removed) URL.revokeObjectURL(removed.url)
    clipsRef.current = list
    setClips(list)
  }, [])

  /** Camera sắp bị tắt (nút, rời tab…): huỷ đếm ngược, hoặc chốt đoạn đang quay. */
  const abort = useCallback(() => {
    if (phase === 'countdown') {
      clearTick()
      setPhase('idle')
      setCountdown(0)
    }
    if (phase === 'recording') finish()
  }, [phase, finish])

  // Rời trang: dừng mọi thứ, trả micro, thu hồi URL.
  useEffect(
    () => () => {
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
    },
    [],
  )

  return { phase, countdown, elapsed, clips, error, limitHit, withSound, supported: mime !== undefined, start, cancel, abort, stop: finish, deleteClip }
}
