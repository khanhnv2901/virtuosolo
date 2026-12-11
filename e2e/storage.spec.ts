import { expect, test } from './fixtures'

// Chạy ở cả ba trình duyệt: không cần thiết bị.
test.describe('lưu trữ bị chặn hoặc đầy (SPEC §15.3)', () => {
  test('setItem ném QuotaExceededError: app vẫn chạy, dải thông báo bền hiện ra và không vòng lặp lỗi', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.addInitScript(() => {
      const w = window as unknown as { __setItemCalls: number }
      w.__setItemCalls = 0
      Storage.prototype.setItem = function () {
        w.__setItemCalls++
        throw new DOMException('The quota has been exceeded.', 'QuotaExceededError')
      }
    })
    await page.goto('/hoc/0.1')
    await expect(page.getByRole('heading', { level: 1, name: 'Các bộ phận của đàn và vĩ' })).toBeVisible()
    await page.locator('main label').first().click()
    const banner = page.getByTestId('storage-banner')
    await expect(banner).toBeVisible()
    await expect(banner).toContainText('Không lưu được tiến độ trên trình duyệt này')
    await expect(banner.getByRole('link', { name: /Xuất dữ liệu/ })).toBeVisible()

    // Bền: vẫn còn sau khi chuyển trang; trang vẫn dùng được.
    await page.getByRole('navigation', { name: 'Điều hướng chính' }).first().getByRole('link', { name: 'Công cụ' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Công cụ' })).toBeVisible()
    await expect(banner).toBeVisible()
    const calls = await page.evaluate(() => (window as unknown as { __setItemCalls: number }).__setItemCalls)
    expect(calls).toBeLessThan(20)
    expect(errors).toEqual([])
  })

  test('đọc localStorage bị chặn (SecurityError): app vẫn mở được', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.addInitScript(() => {
      const deny = () => {
        throw new DOMException('denied', 'SecurityError')
      }
      Storage.prototype.getItem = deny
      Storage.prototype.setItem = deny
      Storage.prototype.removeItem = deny
    })
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1, name: 'Hôm nay' })).toBeVisible()
    await expect(page.getByTestId('storage-banner')).toBeVisible()
    expect(errors).toEqual([])
  })

  test('bình thường: không có dải thông báo', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1, name: 'Hôm nay' })).toBeVisible()
    await expect(page.getByTestId('storage-banner')).toHaveCount(0)
  })
})
