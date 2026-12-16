import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

/** Tên tệp trong `dist/` (và đường dẫn tương đối từ trang Giới thiệu). */
export const THIRD_PARTY_FILE = 'THIRD-PARTY-LICENSES.txt'

interface Pkg {
  name: string
  version: string
  license?: string
  homepage?: string
}

/**
 * Văn bản giấy phép đầy đủ của mọi thư viện chạy lúc runtime (`dependencies` trong package.json), lấy từ `node_modules`:
 * thông báo MIT của từng gói và toàn văn SIL OFL 1.1 của hai phông chữ. Sinh lúc build (xem vite.config.ts).
 */
export function buildThirdPartyLicenses(root: string): string {
  const rootPkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as { dependencies: Record<string, string> }
  const parts: string[] = [
    'THIRD-PARTY LICENSES — Virtuosolo',
    '',
    'Virtuosolo itself is MIT-licensed (source code) and CC BY-SA 4.0 (course content); see the project repository.',
    'This file reproduces the licence texts of the third-party packages that ship in the app (runtime dependencies).',
    '',
  ]
  for (const name of Object.keys(rootPkg.dependencies).sort()) {
    const dir = join(root, 'node_modules', name)
    const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')) as Pkg
    const file = readdirSync(dir).find((f) => /^(licen[sc]e|copying)(\.(md|txt))?$/i.test(f))
    if (!file || !existsSync(join(dir, file))) throw new Error(`Không tìm thấy tệp giấy phép của ${name}`)
    parts.push('='.repeat(78), `${pkg.name} ${pkg.version} — ${pkg.license ?? 'unknown licence'}`, pkg.homepage ?? '', '='.repeat(78), '', readFileSync(join(dir, file), 'utf8').trim(), '', '')
  }
  return parts.join('\n')
}
