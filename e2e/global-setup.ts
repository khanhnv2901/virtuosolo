import { mkdirSync, writeFileSync } from 'node:fs'

/** Sinh WAV mono 16-bit, 48 kHz, 440 Hz (A4) dài 10 giây — Chromium lặp lại khi hết tệp. */
export function makeSineWav(hz: number, seconds: number, sampleRate = 48000): Buffer {
  const n = Math.floor(seconds * sampleRate)
  const data = Buffer.alloc(n * 2)
  for (let i = 0; i < n; i++) {
    // Có thêm hoạ âm nhẹ cho giống tiếng đàn hơn sóng sin trần.
    const t = i / sampleRate
    const v = 0.5 * Math.sin(2 * Math.PI * hz * t) + 0.2 * Math.sin(2 * Math.PI * 2 * hz * t) + 0.1 * Math.sin(2 * Math.PI * 3 * hz * t)
    data.writeInt16LE(Math.round(v * 0.9 * 32767), i * 2)
  }
  const header = Buffer.alloc(44)
  header.write('RIFF', 0)
  header.writeUInt32LE(36 + data.length, 4)
  header.write('WAVE', 8)
  header.write('fmt ', 12)
  header.writeUInt32LE(16, 16)
  header.writeUInt16LE(1, 20) // PCM
  header.writeUInt16LE(1, 22) // mono
  header.writeUInt32LE(sampleRate, 24)
  header.writeUInt32LE(sampleRate * 2, 28)
  header.writeUInt16LE(2, 32)
  header.writeUInt16LE(16, 34)
  header.write('data', 36)
  header.writeUInt32LE(data.length, 40)
  return Buffer.concat([header, data])
}

export default function globalSetup(): void {
  mkdirSync('e2e/.generated', { recursive: true })
  writeFileSync('e2e/.generated/a4-440hz.wav', makeSineWav(440, 10))
  // G3 chùng 150 cent và E5 cao 150 cent — để kiểm tra lời khuyên khi nốt xa dây buông.
  writeFileSync('e2e/.generated/g3-minus150.wav', makeSineWav(196 * Math.pow(2, -150 / 1200), 10))
  writeFileSync('e2e/.generated/e5-plus150.wav', makeSineWav(659.255 * Math.pow(2, 150 / 1200), 10))
}
