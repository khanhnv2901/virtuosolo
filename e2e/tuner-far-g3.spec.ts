import { expect, test } from './fixtures'
import { resolve } from 'node:path'

// Cờ khởi chạy riêng của Chromium (tệp WAV làm micro giả): Firefox/WebKit không có cờ này nên bỏ qua có lý do (không để
// trình duyệt khác khởi chạy với các cờ này).
test.skip(({ browserName }) => browserName !== 'chromium', 'micro giả đọc tệp WAV chỉ có ở Chromium (--use-file-for-fake-audio-capture)')

test.use({
  launchOptions: {
    args: [
      '--use-fake-ui-for-media-stream',
      '--use-fake-device-for-media-stream',
      `--use-file-for-fake-audio-capture=${resolve('e2e/.generated', 'g3-minus150.wav')}`,
    ],
  },
})

test('G3 chùng 150 cent: hiện nốt, khoảng cách và lời khuyên có điều kiện', async ({ page }) => {
  await page.goto('/cong-cu/len-day')
  await page.getByRole('button', { name: 'Bật micro' }).click()
  await expect(page.getByText(/Nếu bạn đang gảy dây Sol buông: dây đang chùng nhiều, vặn lên từng chút/)).toBeVisible({ timeout: 15_000 })
  await expect(page.getByText(/Cách dây Sol -1[45][0-9] cent/)).toBeVisible()
})
