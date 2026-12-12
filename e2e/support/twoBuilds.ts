import { execFileSync } from 'node:child_process'
import { createReadStream, existsSync, mkdtempSync, statSync } from 'node:fs'
import { createServer, type Server } from 'node:http'
import { tmpdir } from 'node:os'
import { extname, join, normalize } from 'node:path'
import { resolve } from 'node:path'

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
  '.json': 'application/json',
}

/** Dựng một bản production vào thư mục tạm với `VITE_BUILD_ID` riêng (nội dung JS khác nhau giữa hai bản). */
export function buildVariant(id: string): string {
  const out = join(mkdtempSync(join(tmpdir(), 'vsl-e2e-')), id)
  execFileSync(process.execPath, [resolve('node_modules/vite/bin/vite.js'), 'build', '--outDir', out, '--emptyOutDir'], {
    env: { ...process.env, VITE_BUILD_ID: id },
    stdio: 'ignore',
  })
  return out
}

/** Máy chủ tĩnh (có SPA fallback) mà thư mục gốc đổi được lúc đang chạy — giả lập việc phát hành bản mới. */
export function serveSwitchable(initial: string, port: number): { server: Server; setRoot: (dir: string) => void; close: () => Promise<void> } {
  let root = initial
  const server = createServer((req, res) => {
    const path = decodeURIComponent((req.url ?? '/').split('?')[0] ?? '/')
    let file = normalize(join(root, path))
    if (!file.startsWith(root)) {
      res.writeHead(403).end()
      return
    }
    if (!existsSync(file) || statSync(file).isDirectory()) file = join(root, 'index.html')
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-cache' })
    createReadStream(file).pipe(res)
  })
  server.listen(port, '127.0.0.1')
  return {
    server,
    setRoot: (dir) => {
      root = dir
    },
    close: () => new Promise((r) => server.close(() => r())),
  }
}
