/** Vòng đời micro: getUserMedia với ba bộ lọc xử lý TẮT, và phân loại lỗi quyền. */

export type MicErrorKind = 'unsupported' | 'denied' | 'no-device' | 'error'

export class MicError extends Error {
  readonly kind: MicErrorKind
  constructor(kind: MicErrorKind, message: string) {
    super(message)
    this.kind = kind
  }
}

/** Ràng buộc bắt buộc: các bộ lọc này làm hỏng tín hiệu nhạc cụ. */
export const MIC_CONSTRAINTS: MediaStreamConstraints = {
  audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
}

export function isMicSupported(): boolean {
  return typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia
}

export function classifyMicError(err: unknown): MicErrorKind {
  const name = err instanceof DOMException || err instanceof Error ? err.name : ''
  if (name === 'NotAllowedError' || name === 'SecurityError' || name === 'PermissionDeniedError') return 'denied'
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError' || name === 'OverconstrainedError') return 'no-device'
  return 'error'
}

export interface MicSession {
  stream: MediaStream
  analyser: AnalyserNode
  /** Dừng stream và ngắt kết nối */
  close(): void
}

export const ANALYSER_FFT_SIZE = 2048

/** Mở micro và nối vào một AnalyserNode (không nối ra loa). */
export async function openMic(context: AudioContext): Promise<MicSession> {
  if (!isMicSupported()) throw new MicError('unsupported', 'Microphone is not supported')
  let stream: MediaStream
  try {
    stream = await navigator.mediaDevices.getUserMedia(MIC_CONSTRAINTS)
  } catch (err) {
    throw new MicError(classifyMicError(err), err instanceof Error ? err.message : 'Could not open the microphone')
  }
  const source = context.createMediaStreamSource(stream)
  const analyser = context.createAnalyser()
  analyser.fftSize = ANALYSER_FFT_SIZE
  analyser.smoothingTimeConstant = 0
  source.connect(analyser)
  return {
    stream,
    analyser,
    close() {
      source.disconnect()
      for (const track of stream.getTracks()) track.stop()
    },
  }
}
