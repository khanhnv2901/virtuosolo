import { expect, test, type Page } from './fixtures'
import { resolve } from 'node:path'

/** Theo dõi mọi stream do getUserMedia trả về để kiểm tra track đã dừng chưa. */
async function trackStreams(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __streams: MediaStream[] }
    w.__streams = []
    const md = navigator.mediaDevices
    const orig = md.getUserMedia.bind(md)
    md.getUserMedia = async (c?: MediaStreamConstraints) => {
      const s = await orig(c)
      w.__streams.push(s)
      return s
    }
  })
}
const liveTracks = (page: Page) =>
  page.evaluate(() => (window as unknown as { __streams: MediaStream[] }).__streams.flatMap((s) => s.getTracks()).filter((t) => t.readyState === 'live').length)

const num = async (page: Page, testId: string) => parseFloat(((await page.getByTestId(testId).textContent()) ?? '').replace(/[^\d.]/g, ''))

// Cờ khởi chạy riêng của Chromium (tệp WAV làm micro giả): Firefox/WebKit không có cờ này nên bỏ qua có lý do (không để
// trình duyệt khác khởi chạy với các cờ này).
test.skip(({ browserName }) => browserName !== 'chromium', 'micro giả đọc tệp WAV chỉ có ở Chromium (--use-file-for-fake-audio-capture)')

test.use({
  launchOptions: {
    args: [
      '--use-fake-ui-for-media-stream',
      '--use-fake-device-for-media-stream',
      `--use-file-for-fake-audio-capture=${resolve('e2e/.generated', 'a4-vibrato-5hz.wav')}`,
      '--autoplay-policy=no-user-gesture-required',
    ],
  },
})

test.describe('Máy đo rung ngón — tín hiệu có rung 5 Hz ±15 cent (SPEC §12.8)', () => {
  test('hiện tần số trong 4–6 Hz, độ rộng 20–40 cent và "đều"; rời trang thì micro dừng', async ({ page }) => {
    await trackStreams(page)
    await page.goto('/cong-cu/rung-ngon')
    await expect(page.getByRole('heading', { level: 1, name: 'Máy đo rung ngón' })).toBeVisible()
    await page.getByRole('button', { name: 'Bật micro' }).click()
    await expect(page.getByTestId('vibrato-chart')).toBeVisible()
    await expect.poll(() => num(page, 'vibrato-rate'), { timeout: 20_000 }).toBeGreaterThan(4)
    const rate = await num(page, 'vibrato-rate')
    expect(rate).toBeLessThan(6)
    await expect.poll(() => num(page, 'vibrato-width'), { timeout: 10_000 }).toBeGreaterThan(20)
    expect(await num(page, 'vibrato-width')).toBeLessThan(40)
    await expect(page.getByTestId('vibrato-regularity')).toHaveText('Đều')
    await expect(page.getByTestId('vibrato-note')).toContainText('La4')

    expect(await liveTracks(page)).toBeGreaterThan(0)
    await page.getByRole('navigation', { name: 'Điều hướng chính' }).first().getByRole('link', { name: 'Học' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Học violin' })).toBeVisible()
    await expect.poll(() => liveTracks(page)).toBe(0)
  })

  test('nút "Tắt micro" dừng mọi track', async ({ page }) => {
    await trackStreams(page)
    await page.goto('/cong-cu/rung-ngon')
    await page.getByRole('button', { name: 'Bật micro' }).click()
    await expect(page.getByTestId('vibrato-chart')).toBeVisible()
    expect(await liveTracks(page)).toBeGreaterThan(0)
    await page.getByRole('button', { name: 'Tắt micro' }).click()
    await expect.poll(() => liveTracks(page)).toBe(0)
  })
})
