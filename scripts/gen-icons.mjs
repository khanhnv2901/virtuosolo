// Sinh biểu tượng PWA (PNG) từ SVG tự vẽ. Chạy: node scripts/gen-icons.mjs
import { mkdirSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'

const BG = '#7a3b1d'
const INK = '#fff8ee'
const ROSIN = '#e0b04a'

// Dấu hiệu: cuộn xoắn đàn violin trên nền vecni. `pad` = lề an toàn cho bản maskable.
function mark(size, { rounded, pad }) {
  const s = size
  const r = rounded ? s * 0.22 : 0
  const k = (s * (1 - 2 * pad)) / 40
  const ox = s * pad
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">
  <rect width="${s}" height="${s}" rx="${r}" fill="${BG}"/>
  <g transform="translate(${ox} ${ox}) scale(${k})">
    <path d="M22 8c-6 0-9 4-9 8.500 0 4.500 3.500 7 7 6.500 3-.4 4.500-2.700 4-5-.4-1.800-2-2.800-3.600-2.400-1.400.4-1.900 1.800-1.300 2.800" fill="none" stroke="${INK}" stroke-width="2.200" stroke-linecap="round"/>
    <path d="M20 24v9" stroke="${ROSIN}" stroke-width="2.200" stroke-linecap="round"/>
  </g>
</svg>`
}

mkdirSync('public/icons', { recursive: true })
const targets = [
  ['public/icons/icon-192.png', 192, { rounded: true, pad: 0.1 }],
  ['public/icons/icon-512.png', 512, { rounded: true, pad: 0.1 }],
  ['public/icons/icon-maskable-512.png', 512, { rounded: false, pad: 0.22 }],
]
for (const [file, size, opts] of targets) {
  await sharp(Buffer.from(mark(size, opts))).png().toFile(file)
  console.log('đã tạo', file)
}
writeFileSync('public/favicon.svg', mark(64, { rounded: true, pad: 0.08 }))
console.log('đã tạo public/favicon.svg')
