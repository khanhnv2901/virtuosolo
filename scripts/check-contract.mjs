/**
 * Khoá hợp đồng công khai theo bản phát hành (SPEC §16.1): so các id và route hiện tại với bản của tag `v*` mới nhất.
 * Test đơn vị chỉ so với tệp hiện tại (đổi tên đồng thời tệp và mã thì vẫn xanh); script này bắt đúng trường hợp đó:
 * mục có ở tag mà nay không còn = thay đổi phá vỡ (2.0). Chỉ được THÊM.
 * Nếu tag chưa có các tệp này (trước v1.0) thì bỏ qua kèm thông báo. Cần `git fetch --tags` (CI: fetch-depth 0).
 */
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const IDS = 'src/content/violin/stable-ids.json'
const ROUTES = 'src/app/publicRoutes.ts'

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })

let tag
try {
  tag = git('describe', '--tags', '--abbrev=0', '--match', 'v*').trim()
} catch {
  console.log('check-contract: không có tag v* — bỏ qua')
  process.exit(0)
}

const atTag = (file) => {
  try {
    return git('show', `${tag}:${file}`)
  } catch {
    return null
  }
}
const oldIds = atTag(IDS)
const oldRoutes = atTag(ROUTES)
if (oldIds === null || oldRoutes === null) {
  console.log(`check-contract: tag ${tag} chưa có ${IDS} / ${ROUTES} (trước v1.0) — bỏ qua`)
  process.exit(0)
}

const routesOf = (src) => {
  const block = src.match(/PUBLIC_ROUTES\s*=\s*\[([\s\S]*?)\]/)?.[1] ?? ''
  return [...block.matchAll(/'(\/[^']*)'/g)].map((m) => m[1])
}

const problems = []
const nowIds = JSON.parse(readFileSync(IDS, 'utf8'))
const thenIds = JSON.parse(oldIds)
for (const kind of ['lessons', 'exercises']) {
  const have = new Set(nowIds[kind] ?? [])
  for (const id of thenIds[kind] ?? []) if (!have.has(id)) problems.push(`${kind}: thiếu "${id}"`)
}
for (const [lesson, ids] of Object.entries(thenIds.checks ?? {})) {
  const have = new Set(nowIds.checks?.[lesson] ?? [])
  for (const id of ids) if (!have.has(id)) problems.push(`checks[${lesson}]: thiếu "${id}"`)
}
const nowRoutes = new Set(routesOf(readFileSync(ROUTES, 'utf8')))
for (const r of routesOf(oldRoutes)) if (!nowRoutes.has(r)) problems.push(`route: thiếu "${r}"`)

if (problems.length > 0) {
  console.error(`Hợp đồng công khai bị phá so với ${tag} (chỉ được thêm, đổi hay bỏ = 2.0):\n- ${problems.join('\n- ')}`)
  process.exit(1)
}
console.log(`check-contract: khớp hợp đồng của ${tag} (${nowIds.lessons.length} bài học, ${nowIds.exercises.length} bài tập, ${nowRoutes.size} route)`)
