import { expect, test } from './fixtures'
import { seedProgress } from './support'

// Chặn service worker để page.route thấy mọi yêu cầu chunk.
test.use({ serviceWorkers: 'block' })

test.describe('trang 404 và lỗi nạp chunk (SPEC §15.5)', () => {
  for (const [lang, title, home] of [
    ['vi', 'Không tìm thấy trang này', 'Về trang Hôm nay'],
    ['en', 'Page not found', 'Back to Today'],
  ] as const) {
    test(`404 (${lang}): có tiêu đề h1, nút về trang chủ, tiêu đề tab`, async ({ page }) => {
      await seedProgress(page, { lang })
      await page.goto('/khong-co-trang-nay')
      await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
      await expect(page).toHaveTitle(new RegExp(`${title} — Virtuosolo`))
      await page.getByRole('link', { name: home }).click()
      await expect(page).toHaveURL(/\/$/)
    })
  }

  test('chunk của trang không nạp được: hiện thông báo thử lại, hết lỗi mạng thì thử lại thành công', async ({ page }) => {
    await seedProgress(page, { unlockAll: true })
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1, name: 'Hôm nay' })).toBeVisible()
    await page.route('**/assets/ProgressPage-*.js', (route) => route.abort('failed'))
    await page.getByRole('navigation', { name: 'Điều hướng chính' }).first().getByRole('link', { name: 'Tiến độ' }).click()
    const alert = page.getByTestId('route-error')
    await expect(alert).toBeVisible()
    await expect(alert).toHaveAttribute('role', 'alert')
    await expect(alert.getByRole('heading', { level: 1, name: 'Không mở được trang này' })).toBeVisible()
    await expect(alert.getByRole('link', { name: 'Về trang Hôm nay' })).toBeVisible()

    await page.unroute('**/assets/ProgressPage-*.js')
    await alert.getByRole('button', { name: 'Thử lại' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Tiến độ' })).toBeVisible()
    await expect(page.getByTestId('route-error')).toHaveCount(0)
  })

  test('chunk vẫn lỗi sau khi thử lại (bản cũ đã bị xoá): đổi sang "Tải lại trang" và tải lại cả trang', async ({ page }) => {
    await seedProgress(page, { unlockAll: true })
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1, name: 'Hôm nay' })).toBeVisible()
    await page.evaluate(() => {
      ;(window as unknown as { __alive: number }).__alive = 1
    })
    await page.route('**/assets/ProgressPage-*.js', (route) => route.abort('failed'))
    await page.getByRole('navigation', { name: 'Điều hướng chính' }).first().getByRole('link', { name: 'Tiến độ' }).click()
    const alert = page.getByTestId('route-error')
    await expect(alert).toBeVisible()
    await alert.getByRole('button', { name: 'Thử lại' }).click()
    // Vẫn lỗi: nút thử lại biến thành tải lại trang.
    const reload = alert.getByRole('button', { name: 'Tải lại trang' })
    await expect(reload).toBeVisible()
    await page.unroute('**/assets/ProgressPage-*.js')
    await reload.click()
    await expect(page.getByRole('heading', { level: 1, name: 'Tiến độ' })).toBeVisible()
    expect(await page.evaluate(() => (window as unknown as { __alive?: number }).__alive)).toBeUndefined()
  })

  test('chunk lỗi, đổi trang khác thì thông báo lỗi biến mất', async ({ page }) => {
    await page.goto('/')
    await page.route('**/assets/ProgressPage-*.js', (route) => route.abort('failed'))
    await page.getByRole('navigation', { name: 'Điều hướng chính' }).first().getByRole('link', { name: 'Tiến độ' }).click()
    await expect(page.getByTestId('route-error')).toBeVisible()
    await page.getByRole('navigation', { name: 'Điều hướng chính' }).first().getByRole('link', { name: 'Học' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Học violin' })).toBeVisible()
    await expect(page.getByTestId('route-error')).toHaveCount(0)
  })
})
