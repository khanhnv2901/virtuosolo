import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

/** v0.8.0 "Tập ở giá nhạc" (SPEC §14): giải thích "cent", Các bước nhanh, sửa giao diện nhỏ, axe cho các màn đã đổi. */

type Lang = 'vi' | 'en'
const KEY = 'virtuosolo.progress'
const IDS_TO_5_1 = ['0.1', '0.2', '0.3', '1.1', '1.2', '1.3', '1.4', '2.1', '2.2', '2.3', '2.4', '2.5', '3.1', '3.2', '3.3', '3.4', '3.5', '3.6', '4.1', '4.2', '4.3', '4.4', '4.5', '5.1']
const run = { accuracy: 0.8, bpm: 60, date: '2026-05-01' }

interface Seed {
  lang?: Lang
  theme?: 'light' | 'dark'
  done?: readonly string[]
  unlockAll?: boolean
  sessions?: { date: string; minutes: number }[]
  exercises?: Record<string, unknown>
}

/** Gieo tiến độ trước khi tải trang (chỉ khi chưa có). */
async function seed(page: Page, s: Seed = {}) {
  await page.addInitScript(
    ([key, v]) => {
      if (localStorage.getItem(key as string)) return
      const o = v as { lang: string; theme: string; done: string[]; unlockAll: boolean; sessions: unknown[]; exercises: Record<string, unknown> }
      localStorage.setItem(
        key as string,
        JSON.stringify({
          state: {
            version: 3,
            lessons: Object.fromEntries(o.done.map((id) => [id, { checks: [], completedAt: '2026-01-01T00:00:00Z' }])),
            sessions: o.sessions,
            settings: { theme: o.theme, a4: 440, tolGood: 10, tolNear: 25, lang: o.lang, sessionMinutes: 15, exerciseFeedback: 'self', latencyOffsetMs: 0, startStage: null, startDelaySec: 0 },
            exercises: o.exercises,
            log: [],
            unlockAll: o.unlockAll,
          },
          version: 3,
        }),
      )
    },
    [KEY, { lang: s.lang ?? 'vi', theme: s.theme ?? 'light', done: [...(s.done ?? [])], unlockAll: s.unlockAll ?? false, sessions: s.sessions ?? [], exercises: s.exercises ?? {} }] as const,
  )
}

async function axeErrors(page: Page, scope?: string) {
  const builder = new AxeBuilder({ page })
  const results = await (scope ? builder.include(scope) : builder).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
  return results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)
}

const CENT_VI = '100 cent = nửa cung'
const CENT_EN = '100 cents = a semitone'

test.describe('v0.8 — "cent" là gì (SPEC §14.3)', () => {
  for (const lang of ['vi', 'en'] as const) {
    const text = lang === 'vi' ? CENT_VI : CENT_EN
    test(`bài 0.3, Tuner (Nhìn) và Cài đặt đều có câu giải thích (${lang})`, async ({ page }) => {
      await seed(page, { lang, unlockAll: true })
      await page.goto('/hoc/0.3')
      await expect(page.locator('article')).toContainText(text)
      await page.goto('/cong-cu/len-day')
      await page.getByRole('button', { name: lang === 'vi' ? /Bật micro/ : /Turn on|Start/ }).first().click()
      await expect(page.getByTestId('cent-explain')).toContainText(text, { timeout: 15_000 })
      await page.goto('/cai-dat')
      await expect(page.getByTestId('cent-explain')).toContainText(text)
    })
  }
  test('Tuner "Tự nghe" không hiện câu giải thích (không có số cent để giải thích)', async ({ page }) => {
    await seed(page)
    await page.goto('/cong-cu/len-day')
    await page.getByRole('radio', { name: 'Tự nghe', exact: true }).click()
    await expect(page.getByTestId('cent-explain')).toHaveCount(0)
  })
})

test.describe('v0.8 — Các bước nhanh (SPEC §14.4)', () => {
  test.use({ viewport: { width: 375, height: 812 } })
  for (const lang of ['vi', 'en'] as const) {
    test(`bài 1.2 có hộp "Các bước nhanh"; nút nổi mở tờ dưới ở 375 px (${lang})`, async ({ page }) => {
      await seed(page, { lang, unlockAll: true })
      await page.goto('/hoc/1.2')
      const name = lang === 'vi' ? 'Các bước nhanh' : 'Quick steps'
      const box = page.getByTestId('quick-steps')
      await expect(box.getByRole('heading', { name })).toBeVisible()
      expect(await box.locator('li').count()).toBeGreaterThanOrEqual(3)

      const fab = page.getByTestId('quick-steps-fab')
      await expect(fab).toBeVisible()
      await fab.click()
      const sheet = page.getByRole('dialog', { name })
      await expect(sheet).toBeVisible()
      // tờ dưới nằm sát đáy màn hình, chữ lớn
      const rect = await sheet.boundingBox()
      expect(rect && Math.abs(rect.y + rect.height - 812) < 2).toBe(true)
      expect(await sheet.locator('li').first().evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(19)
      expect(await axeErrors(page, '[data-testid="quick-steps-sheet"]')).toEqual([])
      // trang phía sau không cuộn được khi tờ dưới mở; trả lại khi đóng
      expect(await page.evaluate(() => document.body.style.overflow)).toBe('hidden')
      await page.keyboard.press('Escape')
      await expect(sheet).toHaveCount(0)
      expect(await page.evaluate(() => document.body.style.overflow)).not.toBe('hidden')
      await expect(fab).toBeFocused()
    })
  }
  test('thu gọn hộp rồi tải lại: vẫn thu gọn', async ({ page }) => {
    await seed(page, { unlockAll: true })
    await page.goto('/hoc/1.2')
    await page.getByTestId('quick-steps-toggle').click()
    await expect(page.getByTestId('quick-steps').locator('li').first()).toBeHidden()
    await page.reload()
    await expect(page.getByTestId('quick-steps-toggle')).toHaveAttribute('aria-expanded', 'false')
  })
  test('bài không phải cầm đàn (0.1) không có hộp và không có nút nổi', async ({ page }) => {
    await seed(page, { unlockAll: true })
    await page.goto('/hoc/0.1')
    await expect(page.getByTestId('quick-steps')).toHaveCount(0)
    await expect(page.getByTestId('quick-steps-fab')).toHaveCount(0)
  })
})

const SIZES = [
  { name: '390', viewport: { width: 390, height: 844 } },
  { name: '1280×800', viewport: { width: 1280, height: 800 } },
] as const

for (const size of SIZES) {
  for (const lang of ['vi', 'en'] as const) {
    test.describe(`v0.8 — sửa giao diện ${size.name} (${lang})`, () => {
      test.use({ viewport: size.viewport })
      const mobile = size.viewport.width < 500

      test('1+3. Bản đồ cần đàn: trạng thái trống gọn; chọn nốt rồi thì tên nốt, khuông và nút cùng trong màn hình', async ({ page }) => {
        await seed(page, { lang })
        await page.goto('/cong-cu/can-dan')
        const replay = page.getByRole('button', { name: lang === 'vi' ? 'Nghe lại' : 'Play again' })
        const staff = page.getByRole('img', { name: lang === 'vi' ? /khuông/i : /staff/i })
        const prompt = page.getByText(lang === 'vi' ? 'Chọn một vị trí trên cần đàn.' : /Pick a spot/i)
        if (mobile) {
          // chưa chọn: chỉ còn câu nhắc, không khuông trống, không nút "Nghe lại"
          await expect(prompt).toBeVisible()
          await expect(replay).toHaveCount(0)
          await expect(staff).toHaveCount(0)
          const h = (await prompt.boundingBox())?.height ?? 999
          expect(h).toBeLessThan(70) // ≤ 2 dòng, không còn ép thành ~5 dòng
        }
        await page.locator('g.fb-pos').nth(7).click()
        await expect(replay).toBeVisible()
        await expect(staff).toBeVisible()
        const nameLine = page.locator('[aria-live="polite"] .font-num').first()
        await expect(nameLine).toBeVisible()
        if (!mobile) {
          // desktop 1280×800: tên nốt + khuông + nút cùng nằm trong màn hình, không cần cuộn
          await expect(replay).toBeInViewport({ ratio: 1 })
          await expect(staff).toBeInViewport({ ratio: 1 })
          await expect(nameLine).toBeInViewport({ ratio: 1 })
        } else {
          // điện thoại: nút "Nghe lại" xuống hàng dưới khuông
          const s = await staff.boundingBox()
          const r = await replay.boundingBox()
          expect(r && s && r.y >= s.y + s.height - 4).toBe(true)
        }
        // nhãn "½ cung" cách mép phải của bản đồ ít nhất vài px
        const label = page.getByTestId('half-step-label').first()
        const svg = page.locator('svg[role="group"]').first()
        const lb = await label.boundingBox()
        const sb = await svg.boundingBox()
        expect(lb && sb && sb.x + sb.width - (lb.x + lb.width) >= 4).toBe(true)
      })

      test('2. Trang chủ giai đoạn nền tảng: phụ đề khớp các bước thật; nhãn "Bài học"; phút ghi rõ', async ({ page }) => {
        // chưa học bài nào: một bước duy nhất
        await seed(page, { lang })
        await page.goto('/')
        const session = page.getByTestId('today-session')
        await expect(session).toContainText(lang === 'vi' ? 'Buổi tập nền tảng: bài đang học.' : 'Foundation session: the lesson you’re on.')
        await expect(session).not.toContainText(lang === 'vi' ? 'lên dây' : 'tuning')
        await expect(session.getByText(lang === 'vi' ? 'Bài học' : 'Lesson', { exact: true })).toBeVisible()
        await expect(session.getByText(lang === 'vi' ? 'Bài' : 'Piece', { exact: true })).toHaveCount(0)
        await expect(session).toContainText(lang === 'vi' ? /\d+ phút trong buổi hôm nay/ : /\d+ min in today’s session/)
        await expect(page.getByTestId('home-current-lesson')).toContainText(lang === 'vi' ? /bài dài khoảng \d+ phút/ : /lesson takes about \d+ min/)
      })

      test('4. Bản nhạc bài ngắn được căn giữa thẻ (không kéo giãn nốt)', async ({ page }) => {
        test.skip(mobile, 'chỉ kiểm tra trên desktop')
        await seed(page, { lang })
        await page.goto('/luyen-tap/open-a-quarters')
        const svg = page.locator('.score-view svg').first()
        await expect(svg).toBeVisible({ timeout: 15_000 })
        // đo nội dung thật của bản nhạc (các nốt) so với bề rộng thẻ
        const m = await page.evaluate(() => {
          const wrap = document.querySelector('.score-view') as HTMLElement
          const w = wrap.getBoundingClientRect()
          const notes = Array.from(wrap.querySelectorAll('.abcjs-note')).map((n) => n.getBoundingClientRect())
          const left = Math.min(...notes.map((r) => r.left)) - w.left
          const right = w.right - Math.max(...notes.map((r) => r.right))
          return { left, right, width: w.width }
        })
        expect(Math.abs(m.left - m.right)).toBeLessThan(m.width * 0.12)
        expect(m.left).toBeGreaterThan(m.width * 0.1)
      })
    })
  }
}

test.describe('v0.8 — biểu đồ 14 ngày (SPEC §14.5.5)', () => {
  test('cửa sổ vắt qua hai tháng, tháng đầu < 3 ngày: chỉ còn nhãn tháng mới; desktop dùng hết bề rộng thẻ', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-12T10:00:00'))
    await seed(page, { sessions: [{ date: '2026-11-29', minutes: 12 }, { date: '2026-12-03', minutes: 20 }, { date: '2026-12-12', minutes: 8 }] })
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/tien-do')
    const chart = page.getByRole('img', { name: /14 ngày|14 days|biểu đồ|chart/i }).first()
    await expect(chart).toBeVisible()
    await expect(chart.getByText('tháng 11')).toHaveCount(0)
    await expect(chart.getByText('tháng 12')).toHaveCount(1)
    const card = chart.locator('xpath=ancestor::*[contains(@class,"card")][1]')
    const cb = await card.boundingBox()
    const sb = await chart.boundingBox()
    expect(cb && sb && sb.width > cb.width * 0.8).toBe(true)
  })
  test('tháng đầu có ≥ 3 ngày: giữ cả hai nhãn', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-11T10:00:00'))
    await seed(page, { sessions: [{ date: '2026-12-11', minutes: 8 }] })
    await page.goto('/tien-do')
    const chart = page.getByRole('img', { name: /14 ngày|14 days|biểu đồ|chart/i }).first()
    await expect(chart.getByText('tháng 11')).toHaveCount(1)
    await expect(chart.getByText('tháng 12')).toHaveCount(1)
  })
})

test.describe('v0.8 — nhãn "Đến hạn ôn" (SPEC §14.5.6)', () => {
  test('chỉ hiện ở bài có thể được ôn: không ở bài của bài học đang dở', async ({ page }) => {
    await seed(page, {
      done: IDS_TO_5_1,
      exercises: {
        // bài của bài học Chặng 3 (đã xong) đến hạn → có nhãn
        'a-string-a-b': { runs: 3, best: run, last: run, tendency: {}, history: [run], review: { box: 3, due: '2026-01-01' } },
        // bài của bài 5.2 (đang dở), đã chơi lâu ngày → KHÔNG nhãn
        'arp-d-major': { runs: 2, best: run, last: run, tendency: {}, history: [run] },
      },
    })
    await page.goto('/luyen-tap')
    const card = (name: RegExp) => page.getByRole('link', { name })
    await expect(card(/Dây La: La – Si luân phiên/).getByTestId('due-badge')).toBeVisible()
    await page.getByRole('radio', { name: 'Hợp âm rải', exact: true }).click()
    await expect(card(/Hợp âm rải Rê trưởng \(một quãng tám\)/)).toBeVisible()
    await expect(page.getByTestId('due-badge')).toHaveCount(0)
  })
})

test.describe('v0.8 — axe trên các màn đã đổi', () => {
  for (const lang of ['vi', 'en'] as const) {
    for (const theme of ['light', 'dark'] as const) {
      test(`không lỗi nghiêm trọng (${lang}, ${theme})`, async ({ page }) => {
        const state = { lang, theme, done: IDS_TO_5_1 }
        await seed(page, { ...state, unlockAll: true })
        const errors: Record<string, string[]> = {}
        for (const [name, url] of [
          ['fingerboard', '/cong-cu/can-dan'],
          ['home', '/'],
          ['practice', '/luyen-tap/open-a-quarters'],
          ['lesson 1.2', '/hoc/1.2'],
          ['lesson 0.3', '/hoc/0.3'],
          ['settings', '/cai-dat'],
          ['progress', '/tien-do'],
          ['library', '/luyen-tap'],
        ] as const) {
          await page.goto(url)
          await page.waitForLoadState('networkidle')
          if (name === 'practice') await expect(page.locator('.score-view svg')).toBeVisible({ timeout: 15_000 })
          if (name === 'fingerboard') await page.locator('g.fb-pos').nth(7).click()
          const found = await axeErrors(page)
          if (found.length > 0) errors[name] = found
        }
        expect(errors).toEqual({})
      })
    }
  }
})
