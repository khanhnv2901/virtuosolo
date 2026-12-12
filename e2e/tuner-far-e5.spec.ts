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
      `--use-file-for-fake-audio-capture=${resolve('e2e/.generated', 'e5-plus150.wav')}`,
    ],
  },
})

test('E5 cao 150 cent: cảnh báo mạnh cho dây Mi', async ({ page }) => {
  await page.goto('/cong-cu/len-day')
  await page.getByRole('button', { name: 'Bật micro' }).click()
  await expect(page.getByText(/dây Mi rất dễ đứt — nới xuống ngay/)).toBeVisible({ timeout: 15_000 })
})
