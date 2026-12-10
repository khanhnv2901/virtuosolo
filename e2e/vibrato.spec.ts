import { expect, test } from '@playwright/test'

test.describe('Máy đo rung ngón — nốt đứng yên và chế độ theo nhịp', () => {
  test('nốt đứng yên (A4 440 Hz) → "Chưa thấy rung"', async ({ page }) => {
    await page.goto('/cong-cu/rung-ngon')
    await page.getByRole('button', { name: 'Bật micro' }).click()
    await expect(page.getByTestId('vibrato-note')).toContainText('La4', { timeout: 15_000 })
    await page.waitForTimeout(3500)
    await expect(page.getByTestId('vibrato-status')).toHaveText('Chưa thấy rung')
    await expect(page.getByTestId('vibrato-rate')).toHaveText('–')
  })

  test('theo nhịp: tần số mong muốn = BPM × nhịp / 60', async ({ page }) => {
    await page.goto('/cong-cu/rung-ngon')
    await expect(page.getByTestId('vibrato-target')).toHaveCount(0)
    await page.getByRole('radio', { name: 'Theo nhịp' }).click()
    await expect(page.getByTestId('vibrato-target')).toHaveText('2.0 Hz') // 60 BPM × 2 nhịp
    await page.getByRole('radio', { name: '4 nhịp' }).click()
    await expect(page.getByTestId('vibrato-target')).toHaveText('4.0 Hz')
    await page.getByRole('radio', { name: '3 nhịp' }).click()
    await expect(page.getByTestId('vibrato-target')).toHaveText('3.0 Hz')
  })
})

test('tiếng Anh: Vibrato Meter đủ chữ, không còn chữ Việt', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'virtuosolo.progress',
      JSON.stringify({
        state: { version: 3, lessons: {}, sessions: [], exercises: {}, log: [], settings: { theme: 'light', a4: 440, tolGood: 10, tolNear: 25, lang: 'en', sessionMinutes: 15, exerciseFeedback: 'self', latencyOffsetMs: 0, startStage: null }, unlockAll: false },
        version: 3,
      }),
    )
  })
  await page.goto('/cong-cu/rung-ngon')
  await expect(page.getByRole('heading', { level: 1, name: 'Vibrato Meter' })).toBeVisible()
  await page.getByRole('radio', { name: 'With the beat' }).click()
  await expect(page.getByTestId('vibrato-target')).toHaveText('2.0 Hz')
  const body = (await page.locator('main').innerText()) ?? ''
  expect(body).not.toMatch(/[ăâđêôơưĂÂĐÊÔƠƯàáảãạèéẻẽẹìíỉĩịòóỏõọùúủũụỳýỷỹỵ]/)
})
