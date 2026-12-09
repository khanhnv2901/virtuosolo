import { expect, test } from '@playwright/test'
import { resolve } from 'node:path'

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
