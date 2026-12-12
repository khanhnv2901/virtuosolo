/**
 * Một AudioContext dùng chung cho toàn app. Phải được tạo/resume trong handler của cử chỉ người dùng
 * (chính sách autoplay, nhất là iOS Safari) — gọi `unlockAudio()` từ onClick/onPointerDown.
 */

import { create } from 'zustand'

type AudioContextCtor = typeof AudioContext

/** `stuck` bật khi AudioContext không chạy được sau khi người học đã chạm (không có thiết bị âm thanh, bị chặn…). */
export const useAudioStatus = create<{ stuck: boolean }>(() => ({ stuck: false }))

/** Chờ tối đa chừng này khi resume; quá hạn thì app vẫn chạy tiếp (UI không treo) và hiện thông báo. */
export const RESUME_TIMEOUT_MS = 1500

let ctx: AudioContext | null = null
let master: GainNode | null = null

function resolveCtor(): AudioContextCtor | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as { AudioContext?: AudioContextCtor; webkitAudioContext?: AudioContextCtor }
  return w.AudioContext ?? w.webkitAudioContext ?? null
}

export function isAudioSupported(): boolean {
  return resolveCtor() !== null
}

/** Tạo (nếu cần) và resume AudioContext. Gọi trong cử chỉ người dùng. */
export async function unlockAudio(): Promise<AudioContext> {
  const Ctor = resolveCtor()
  if (!Ctor) throw new Error('Web Audio is not supported')
  if (!ctx || ctx.state === 'closed') {
    const created = new Ctor({ latencyHint: 'interactive' })
    // Khi trình duyệt cho chạy (dù trễ), tắt thông báo.
    created.addEventListener('statechange', () => {
      if (isRunning(created)) useAudioStatus.setState({ stuck: false })
    })
    ctx = created
    master = null
  }
  const current = ctx
  if (!isRunning(current)) {
    let timer: ReturnType<typeof setTimeout> | undefined
    const timeout = new Promise<void>((resolve) => {
      timer = setTimeout(resolve, RESUME_TIMEOUT_MS)
    })
    try {
      await Promise.race([current.resume().catch(() => undefined), timeout])
    } finally {
      clearTimeout(timer)
    }
    useAudioStatus.setState({ stuck: !isRunning(current) })
  }
  return current
}

function isRunning(c: AudioContext): boolean {
  return c.state === 'running'
}

/** AudioContext hiện có (có thể chưa chạy), hoặc null nếu chưa từng mở. */
export function peekAudioContext(): AudioContext | null {
  return ctx
}

/** Nút gain tổng của app, nối vào loa. */
export function getMaster(context: AudioContext): GainNode {
  if (!master || master.context !== context) {
    master = context.createGain()
    master.gain.value = 0.9
    master.connect(context.destination)
  }
  return master
}
