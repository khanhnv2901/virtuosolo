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

/** Hạt giống tiến độ: mở khoá hết, chọn ngôn ngữ. */
async function seed(page: import('@playwright/test').Page, lang: 'vi' | 'en') {
  await page.addInitScript((l) => {
    localStorage.setItem(
      'virtuosolo.progress',
      JSON.stringify({
        state: { version: 3, lessons: {}, sessions: [], exercises: {}, log: [], settings: { theme: 'light', a4: 440, tolGood: 10, tolNear: 25, lang: l, sessionMinutes: 15, exerciseFeedback: 'self', latencyOffsetMs: 0, startStage: null }, unlockAll: true },
        version: 3,
      }),
    )
  }, lang)
}

test.describe('Chặng 7 trong giáo trình (SPEC §12.6, §12.8)', () => {
  test('trang Công cụ có thẻ Máy đo rung ngón dẫn tới /cong-cu/rung-ngon', async ({ page }) => {
    await page.goto('/cong-cu')
    await page.getByRole('link', { name: /Máy đo rung ngón/ }).click()
    await expect(page).toHaveURL(/\/cong-cu\/rung-ngon$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Máy đo rung ngón' })).toBeVisible()
  })

  test('bài 7.1: có sơ đồ vibrato-motion, gương góc nghiêng và cảnh báo 5 phút', async ({ page }) => {
    await seed(page, 'vi')
    await page.goto('/hoc/7.1')
    await expect(page.getByRole('heading', { level: 1, name: /Rung ngón là gì/ })).toBeVisible()
    await expect(page.locator('main svg[role=img]:has(desc)').first()).toBeVisible()
    await expect(page.getByText(/tối đa 5 phút mỗi lượt/).first()).toBeVisible()
    await expect(page.getByTestId('camera-start').first()).toBeVisible()
  })

  test('bài 7.3 nhúng Máy đo rung ngón ở chế độ theo nhịp (60 BPM, 2 nhịp → 2.0 Hz)', async ({ page }) => {
    await seed(page, 'vi')
    await page.goto('/hoc/7.3')
    await expect(page.getByRole('radio', { name: 'Theo nhịp' })).toHaveAttribute('aria-checked', 'true')
    await expect(page.getByTestId('vibrato-target')).toHaveText('2.0 Hz')
    await page.getByRole('radio', { name: '4 nhịp' }).click()
    await expect(page.getByTestId('vibrato-target')).toHaveText('4.0 Hz')
  })

  test('bài 7.4 nhúng máy đo ở chế độ tự do', async ({ page }) => {
    await seed(page, 'vi')
    await page.goto('/hoc/7.4')
    await expect(page.getByRole('radio', { name: 'Tự do' })).toHaveAttribute('aria-checked', 'true')
    await expect(page.getByTestId('vibrato-target')).toHaveCount(0)
  })

  for (const [name, viewport] of [
    ['375×812', { width: 375, height: 812 }],
    ['1280×800', { width: 1280, height: 800 }],
  ] as const) {
    for (const lang of ['vi', 'en'] as const) {
      test(`${lang} ${name}: máy đo và bài 7.3 không làm trang cuộn ngang`, async ({ page }) => {
        await seed(page, lang)
        await page.setViewportSize(viewport)
        for (const url of ['/cong-cu/rung-ngon', '/hoc/7.3', '/hoc/7.1']) {
          await page.goto(url)
          await page.waitForTimeout(400)
          const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
          expect(over, url).toBeLessThanOrEqual(0)
        }
      })
    }
  }

  test('tiếng Anh: bài 7.1–7.5 có đủ và không còn chữ Việt', async ({ page }) => {
    await seed(page, 'en')
    for (const [id, title] of [
      ['7.1', /What vibrato is/],
      ['7.2', /without the bow/],
      ['7.3', /even pulse/],
      ['7.4', /Continuous vibrato/],
      ['7.5', /Vibrato in a melody/],
    ] as const) {
      await page.goto(`/hoc/${id}`)
      await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
      const body = await page.locator('main').innerText()
      expect(body, id).not.toMatch(/[ăâđêôơưĂÂĐÊÔƠƯàáảãạèéẻẽẹìíỉĩịòóỏõọùúủũụỳýỷỹỵ]/)
    }
    await page.goto('/hoc/7.3')
    await expect(page.getByRole('radio', { name: 'With the beat' })).toHaveAttribute('aria-checked', 'true')
    await expect(page.getByTestId('vibrato-target')).toHaveText('2.0 Hz')
  })
})
