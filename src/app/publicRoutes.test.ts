// @vitest-environment node
import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { PUBLIC_ROUTES as FROZEN, PUBLIC_ROUTE_SAMPLES } from './publicRoutes'
import { PATHS } from './routeLoaders'

/** Hợp đồng công khai (SPEC §16.1.2): đường dẫn chỉ được thêm. Việc mở được từng route (không rơi vào 404) kiểm ở e2e. */
const PUBLIC_ROUTES: readonly string[] = FROZEN

describe('danh sách route đóng băng (SPEC §16.1)', () => {
  const src = fs.readFileSync(path.resolve(__dirname, 'App.tsx'), 'utf8')
  const declared = [...src.matchAll(/<Route\s+(index|path="([^"]+)")/g)].map((m) => (m[1] === 'index' ? '/' : `/${m[2]}`)).filter((p) => p !== '/*')

  it('mọi route đóng băng vẫn được khai báo trong App.tsx', () => {
    const missing = PUBLIC_ROUTES.filter((r) => !declared.includes(r))
    expect(missing, `Route bị bỏ hoặc đổi tên: ${missing.join(', ')} — thay đổi phá vỡ (2.0)`).toEqual([])
  })
  it('route mới thêm thì phải ghi vào publicRoutes.ts', () => {
    expect(declared.filter((r) => !PUBLIC_ROUTES.includes(r))).toEqual([])
  })
  it('mỗi route có ví dụ để e2e mở; mọi route nạp lười được bộ nạp chunk nhận ra', () => {
    expect(Object.keys(PUBLIC_ROUTE_SAMPLES).sort()).toEqual([...PUBLIC_ROUTES].sort())
    for (const sample of Object.values(PUBLIC_ROUTE_SAMPLES)) {
      if (sample !== '/' && sample !== '/cong-cu') expect(PATHS.some(([re]) => re.test(sample)), sample).toBe(true)
    }
  })
  it('có route /gioi-thieu', () => {
    expect(PUBLIC_ROUTES).toContain('/gioi-thieu')
  })
})
