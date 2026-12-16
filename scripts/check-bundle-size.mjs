/**
 * Kiểm tra ngân sách JS ban đầu (SPEC §7): ≤ 200 kB gzip cho MỖI ngôn ngữ.
 * JS ban đầu = các tệp JS được `dist/index.html` nạp ngay + các chunk của ngôn ngữ đó (`vi-*.js` hoặc `en-*.js`:
 * từ điển và giáo trình). Mỗi ngôn ngữ là chunk riêng nên không bản nào kéo theo bản kia.
 * Chạy sau `pnpm build`.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'

const BUDGET = 200_000
const dist = new URL('../dist/', import.meta.url)
const gz = (file) => gzipSync(readFileSync(new URL(file, dist)), { level: 9 }).length

const html = readFileSync(new URL('index.html', dist), 'utf8')
const initial = [...new Set([...html.matchAll(/assets\/[^"']+\.js/g)].map((m) => m[0]))]
const assets = readdirSync(new URL('assets/', dist))
let failed = false
const base = initial.reduce((sum, f) => sum + gz(f), 0)

for (const lang of ['vi', 'en']) {
  const other = lang === 'vi' ? 'en' : 'vi'
  const own = assets.filter((f) => f.startsWith(`${lang}-`) && f.endsWith('.js')).map((f) => `assets/${f}`)
  if (own.length === 0) {
    console.error(`Không thấy chunk ngôn ngữ "${lang}"`)
    failed = true
    continue
  }
  // Chunk ban đầu không được chứa chữ của ngôn ngữ kia (chunk ngôn ngữ nạp động riêng).
  if (initial.some((f) => f.startsWith(`assets/${other}-`))) {
    console.error(`JS ban đầu đang kéo theo chunk "${other}"`)
    failed = true
  }
  const total = base + own.reduce((sum, f) => sum + gz(f), 0)
  const ok = total <= BUDGET
  console.log(`${lang}: ${(total / 1000).toFixed(1)} kB gzip (ngân sách ${BUDGET / 1000} kB) ${ok ? 'OK' : 'VƯỢT'}`)
  if (!ok) failed = true
}

// Precache (SPEC §15.2): mọi tệp js/css/woff2 trong dist/assets phải nằm trong danh sách precache của dist/sw.js,
// nếu không trang sẽ không chạy được khi mất mạng (chunk lười không có sẵn).
const sw = readFileSync(new URL('sw.js', dist), 'utf8')
const precacheUrls = [...sw.matchAll(/url:\s*"([^"]+)"/g)].map((m) => m[1])
const precached = new Set(precacheUrls)
// URL trùng làm Workbox báo lỗi/ghi đè không rõ ràng và phình danh sách precache (SPEC §16.5).
const duplicates = [...new Set(precacheUrls.filter((u, i) => precacheUrls.indexOf(u) !== i))]
if (duplicates.length > 0) {
  console.error(`Precache có URL trùng: ${duplicates.join(', ')}`)
  failed = true
}
const wanted = assets.filter((f) => /\.(js|css|woff2)$/.test(f)).map((f) => `assets/${f}`)
const missing = wanted.filter((f) => !precached.has(f))
const kib = [...precached].reduce((n, f) => {
  try {
    return n + readFileSync(new URL(f, dist)).length
  } catch {
    return n
  }
}, 0)
console.log(`precache: ${precached.size} mục, ${(kib / 1024).toFixed(0)} KiB; ${wanted.length} tệp assets đều được kiểm`)
if (missing.length > 0) {
  console.error(`Thiếu trong precache (mất mạng sẽ hỏng): ${missing.join(', ')}`)
  failed = true
}

// Giấy phép bên thứ ba (SPEC §16.3): có trong dist, được precache, nhắc tới mọi thư viện runtime.
const TP = 'THIRD-PARTY-LICENSES.txt'
const deps = Object.keys(JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).dependencies)
try {
  const text = readFileSync(new URL(TP, dist), 'utf8')
  const lacking = deps.filter((d) => !text.includes(`${d} `))
  if (lacking.length > 0) {
    console.error(`${TP} thiếu: ${lacking.join(', ')}`)
    failed = true
  }
  if (!precached.has(TP)) {
    console.error(`${TP} chưa nằm trong precache (không dùng được offline)`)
    failed = true
  }
  console.log(`${TP}: ${deps.length} thư viện, trong precache`)
} catch {
  console.error(`Không thấy dist/${TP}`)
  failed = true
}
process.exit(failed ? 1 : 0)
