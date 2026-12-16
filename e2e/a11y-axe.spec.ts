import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from './fixtures'

type Lang = 'vi' | 'en'
type Theme = 'light' | 'dark'

interface Route {
  name: string
  path: string
  /** Chuẩn bị thêm sau khi trang đã tải (mở hộp thoại, bấm nút…). */
  prepare?: (page: Page) => Promise<void>
  /** Cấu hình tiến độ bổ sung. */
  unlockAll?: boolean
}

const ROUTES: Route[] = [
  { name: 'home', path: '/' },
  { name: 'stage-question', path: '/', unlockAll: true },
  { name: 'learn-map', path: '/hoc' },
  { name: 'lesson 2.2', path: '/hoc/2.2', unlockAll: true },
  { name: 'lesson 6.2', path: '/hoc/6.2', unlockAll: true },
  { name: 'lesson 7.3', path: '/hoc/7.3', unlockAll: true },
  { name: 'tools hub', path: '/cong-cu' },
  { name: 'tuner', path: '/cong-cu/len-day' },
  { name: 'metronome', path: '/cong-cu/metronome' },
  { name: 'drone', path: '/cong-cu/drone' },
  { name: 'fingerboard', path: '/cong-cu/can-dan' },
  { name: 'mirror', path: '/cong-cu/guong' },
  { name: 'vibrato meter', path: '/cong-cu/rung-ngon' },
  { name: 'practice library', path: '/luyen-tap', unlockAll: true },
  { name: 'exercise player', path: '/luyen-tap/open-a-quarters', unlockAll: true },
  { name: 'progress', path: '/tien-do' },
  { name: 'settings', path: '/cai-dat' },
  { name: 'about', path: '/gioi-thieu' },
  { name: 'settings delete dialog', path: '/cai-dat', prepare: openDeleteDialog },
  { name: 'not found', path: '/khong-co-trang-nay' },
]

async function openDeleteDialog(page: Page) {
  await page.getByRole('button', { name: /Xoá toàn bộ dữ liệu|Delete all data/ }).click()
}

async function seed(page: Page, lang: Lang, theme: Theme, unlockAll: boolean) {
  await page.addInitScript(
    ([l, th, u]) => {
      localStorage.setItem(
        'virtuosolo.progress',
        JSON.stringify({ state: { version: 3, lessons: {}, sessions: [], settings: { theme: th, a4: 440, tolGood: 10, tolNear: 25, lang: l, sessionMinutes: 20, exerciseFeedback: 'self', latencyOffsetMs: 0, startStage: null }, exercises: {}, log: [], unlockAll: u }, version: 3 }),
      )
    },
    [lang, theme, unlockAll] as const,
  )
}

/** Ma trận đầy đủ chỉ chạy cho vi + sáng; en và tối chạy trên bộ đại diện để e2e không quá lâu. */
const REPRESENTATIVE = new Set(['home', 'lesson 7.3', 'tuner', 'vibrato meter', 'exercise player', 'settings', 'about', 'settings delete dialog', 'not found'])

for (const viewport of [
  { width: 375, height: 812 },
  { width: 1280, height: 800 },
]) {
  for (const lang of ['vi', 'en'] as const) {
    for (const theme of ['light', 'dark'] as const) {
      test.describe(`axe ${viewport.width}px ${lang} ${theme}`, () => {
        test.use({ viewport, colorScheme: theme })
        const routes = lang === 'vi' && theme === 'light' ? ROUTES : ROUTES.filter((r) => REPRESENTATIVE.has(r.name))
        for (const r of routes) {
          test(r.name, async ({ page }) => {
            await seed(page, lang, theme, r.unlockAll ?? false)
            await page.goto(r.path)
            await expect(page.locator('main h1, main h2').first()).toBeVisible()
            await r.prepare?.(page)
            const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
            if (process.env.A11Y_VERBOSE) for (const v of results.violations) console.log(`[${v.impact}] ${r.name}: ${v.id} ${v.nodes.length}x ${v.nodes[0]?.target.join(' ')}`)
            const bad = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
            expect(
              bad.map((v) => `${v.id}: ${v.nodes.slice(0, 4).map((n) => n.target.join(' ')).join(' | ')}`),
            ).toEqual([])
          })
        }
      })
    }
  }
}
