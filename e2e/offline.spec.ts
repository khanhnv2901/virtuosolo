import { expect, test, type Page } from './fixtures'
import { seedProgress } from './support'

/** Chờ service worker kích hoạt (precache xong) rồi tải lại để trang được SW kiểm soát. */
async function readyAndControlled(page: Page): Promise<void> {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.reload()
  await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true)
}

test.describe('offline (SPEC §15.2)', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'setOffline + service worker chỉ đáng tin cậy ở Chromium trong Playwright; WebKit/Firefox không được kiểm offline ở e2e; việc mọi tệp assets nằm trong precache được kiểm ở pnpm check:size (CI)')

  test('sau lần mở đầu: trang chủ → bài 2.2 (có hình) → tuner → tiến độ → tải lại, đều chạy khi mất mạng', async ({ page, context }) => {
    await seedProgress(page, { unlockAll: true })
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1, name: 'Hôm nay' })).toBeVisible()
    await readyAndControlled(page)

    await context.setOffline(true)
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1, name: 'Hôm nay' })).toBeVisible()

    // Chunk lười chưa từng nạp: bài học + hình khắc/sơ đồ.
    await page.goto('/hoc/2.2')
    await expect(page.locator('main h1')).toBeVisible()
    const figure = page.locator('main svg[role=img], main img').first()
    await expect(figure).toBeVisible()

    await page.goto('/cong-cu/len-day')
    await expect(page.getByRole('heading', { level: 1, name: 'Lên dây' })).toBeVisible()
    // Trang Giới thiệu nằm trong precache (SPEC §16.2).
    await page.goto('/gioi-thieu')
    await expect(page.getByRole('heading', { level: 1, name: 'Giới thiệu' })).toBeVisible()
    await expect(page.getByTestId('about-libraries')).toBeVisible()
    // Giấy phép bên thứ ba (toàn văn OFL/MIT) cũng dùng được offline.
    const licenceUrl = await page.getByTestId('about-third-party').getAttribute('href')
    const licenceText = await page.evaluate(async (u) => (await fetch(u as string)).text(), licenceUrl)
    expect(licenceText).toContain('SIL OPEN FONT LICENSE')
    await page.goto('/tien-do')
    await expect(page.getByRole('heading', { level: 1, name: 'Tiến độ' })).toBeVisible()
    await page.reload()
    await expect(page.getByRole('heading', { level: 1, name: 'Tiến độ' })).toBeVisible()
    // Tiêu đề tab và lang đúng khi khởi động offline (SPEC §15.4).
    await expect(page).toHaveTitle(/Tiến độ — Virtuosolo/)
    expect(await page.evaluate(() => document.documentElement.lang)).toBe('vi')
  })

  test('tiếng Anh cũng chạy offline dù chưa từng mở trước đó (chunk en nằm trong precache)', async ({ page, context }) => {
    await seedProgress(page, { lang: 'en', unlockAll: true })
    await page.goto('/')
    await readyAndControlled(page)
    await context.setOffline(true)
    await page.goto('/hoc/2.2')
    await expect(page.getByRole('link', { name: /Back to Today|Today/ }).first()).toBeVisible()
    await expect(page).toHaveTitle(/Virtuosolo/)
    expect(await page.evaluate(() => document.documentElement.lang)).toBe('en')
    await page.goto('/cong-cu/metronome')
    await expect(page.getByRole('heading', { level: 1, name: 'Metronome' })).toBeVisible()
  })
})
