/** Tín hiệu tổng hợp dùng cho test (thuần, xác định). */

/** Biên độ hoạ âm 1..n, kiểu violin: nhiều hoạ âm, giảm dần. */
export const VIOLIN_HARMONICS = [1, 0.7, 0.55, 0.4, 0.3, 0.2, 0.12, 0.08]

export function synthSignal(
  hz: number,
  length: number,
  sampleRate: number,
  opts: { harmonics?: readonly number[]; amplitude?: number; startSample?: number } = {},
): Float32Array {
  const harmonics = opts.harmonics ?? VIOLIN_HARMONICS
  const amplitude = opts.amplitude ?? 0.3
  const start = opts.startSample ?? 0
  const norm = harmonics.reduce((a, b) => Math.max(a, b), 0) || 1
  const out = new Float32Array(length)
  for (let i = 0; i < length; i++) {
    const t = (start + i) / sampleRate
    let v = 0
    for (let h = 0; h < harmonics.length; h++) {
      v += (harmonics[h] as number) * Math.sin(2 * Math.PI * hz * (h + 1) * t + h * 0.7)
    }
    out[i] = (amplitude * v) / (norm * 2)
  }
  return out
}

/** Bộ sinh số giả ngẫu nhiên xác định (mulberry32). */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function whiteNoise(length: number, amplitude: number, seed = 1): Float32Array {
  const rand = seededRandom(seed)
  const out = new Float32Array(length)
  for (let i = 0; i < length; i++) out[i] = (rand() * 2 - 1) * amplitude
  return out
}

export function detuneHz(hz: number, cents: number): number {
  return hz * Math.pow(2, cents / 1200)
}
