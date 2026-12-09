/**
 * Một AudioContext dùng chung cho toàn app. Phải được tạo/resume trong handler của cử chỉ người dùng
 * (chính sách autoplay, nhất là iOS Safari) — gọi `unlockAudio()` từ onClick/onPointerDown.
 */

type AudioContextCtor = typeof AudioContext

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
  if (!Ctor) throw new Error('Trình duyệt không hỗ trợ Web Audio')
  if (!ctx || ctx.state === 'closed') {
    ctx = new Ctor({ latencyHint: 'interactive' })
    master = null
  }
  if (ctx.state === 'suspended') await ctx.resume()
  return ctx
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
