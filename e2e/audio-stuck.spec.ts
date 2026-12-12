import { expect, test } from './fixtures'

// Môi trường không có thiết bị âm thanh (vd. Firefox headless trên máy chủ CI): AudioContext.resume() không bao giờ xong.
// App không được treo: sau ~1,5 s giao diện vẫn chạy và hiện thông báo rõ ràng (SPEC §15.1).
test.describe('âm thanh không khởi động được', () => {
  test('drone: bấm Bật vẫn đổi trạng thái, hiện thông báo, không treo', async ({ page }) => {
    await page.addInitScript(() => {
      AudioContext.prototype.resume = () => new Promise(() => undefined)
      Object.defineProperty(AudioContext.prototype, 'state', { get: () => 'suspended', configurable: true })
    })
    await page.goto('/cong-cu/drone')
    test.skip(!(await page.evaluate(() => typeof AudioContext !== 'undefined')), 'trình duyệt không có Web Audio (bản WebKit của Playwright trên Windows)')
    await page.getByRole('button', { name: 'Bật drone' }).click()
    await expect(page.getByText('Đang giữ nốt A4')).toBeVisible({ timeout: 6_000 })
    const notice = page.getByTestId('audio-notice')
    await expect(notice).toBeVisible()
    await expect(page.getByTestId('audio-region')).toHaveAttribute('role', 'status')
    await expect(page.getByRole('button', { name: 'Tắt drone' })).toBeVisible()
    await page.getByRole('button', { name: 'Tắt drone' }).click()
    await expect(page.getByRole('button', { name: 'Bật drone' })).toBeVisible()
  })
})
