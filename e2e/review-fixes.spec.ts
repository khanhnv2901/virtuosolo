import { expect, test } from './fixtures'
import { micPermissions } from './support'

test.describe('trình chơi: nút chạy/dừng luôn trong tầm với', () => {
  for (const [name, viewport] of [
    ['390×844', { width: 390, height: 844 }],
    ['844×390', { width: 844, height: 390 }],
  ] as const) {
    test(`bài dài (${name}): nút Bắt đầu thấy được không cần cuộn`, async ({ browser, browserName }) => {
      const context = await browser.newContext({ viewport, permissions: micPermissions(browserName) })
      const page = await context.newPage()
      await page.goto('/luyen-tap/song-ode-g')
      await expect(page.locator('.score-view svg')).toBeVisible({ timeout: 15_000 })
      const start = page.getByRole('button', { name: 'Bắt đầu', exact: true })
      await expect(start).toBeInViewport({ ratio: 1 })
      const box = await start.boundingBox()
      // không bị thanh điều hướng dưới (mobile dọc) che
      const nav = await page.getByRole('navigation', { name: 'Điều hướng chính' }).last().boundingBox()
      if (box && nav && viewport.width < 500) expect(box.y + box.height).toBeLessThanOrEqual(nav.y + 1)
      await context.close()
    })
  }
})

test.describe('trình chơi: trợ năng', () => {
  test('"Nhìn" đọc đúng tên chế độ; xem báo cáo chuyển tiêu điểm vào tiêu đề báo cáo', async ({ page }) => {
    await page.goto('/luyen-tap/open-a-quarters')
    await expect(page.locator('.score-view svg')).toBeVisible({ timeout: 15_000 })
    await page.getByRole('radio', { name: 'Nhìn', exact: true }).click()
    const slider = page.getByLabel('Tốc độ')
    await slider.focus()
    await slider.press('End')
    await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click()
    const live = page.locator('[role="status"][aria-live="polite"]')
    await expect(live).toContainText('Chế độ "Nhìn"', { timeout: 15_000 })
    await expect(live).not.toContainText('Tự nghe')
    await expect(page.getByRole('heading', { name: 'Báo cáo lượt vừa rồi' })).toBeVisible({ timeout: 25_000 })

    // "Tự nghe": đóng thẻ tự đánh giá → tiêu điểm vào tiêu đề báo cáo
    await page.getByRole('radio', { name: 'Tự nghe', exact: true }).click()
    await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Bạn nghe thấy nốt nào chưa chuẩn?' })).toBeVisible({ timeout: 30_000 })
    await page.getByRole('button', { name: 'Bỏ qua, xem báo cáo' }).click()
    await expect(page.getByRole('heading', { name: 'Báo cáo lượt vừa rồi' })).toBeFocused()
  })

  test('bấm Bắt đầu hai lần liên tiếp chỉ tạo một lượt chơi', async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __osc: number }
      w.__osc = 0
      const orig = AudioContext.prototype.createOscillator
      AudioContext.prototype.createOscillator = function (this: AudioContext) {
        w.__osc++
        return orig.call(this)
      }
    })
    await page.goto('/luyen-tap/open-a-quarters')
    await expect(page.locator('.score-view svg')).toBeVisible({ timeout: 15_000 })
    await page.getByRole('radio', { name: 'Nghe', exact: true }).click()
    const start = page.getByRole('button', { name: 'Nghe bài mẫu' })
    await start.evaluate((el) => {
      ;(el as HTMLButtonElement).click()
      ;(el as HTMLButtonElement).click()
    })
    await expect(page.getByRole('button', { name: 'Dừng' })).toBeVisible()
    await page.getByRole('button', { name: 'Dừng' }).click()
    const count = await page.evaluate(() => (window as unknown as { __osc: number }).__osc)
    // một lượt: đếm vào 4 tick + vài tick/nốt; hai lượt sẽ gấp đôi. Giới hạn trên rộng nhưng loại trừ việc nhân đôi.
    await page.waitForTimeout(300)
    const after = await page.evaluate(() => (window as unknown as { __osc: number }).__osc)
    expect(after).toBe(count)
    expect(count).toBeLessThan(20)
  })
})

test.describe('trang Tiến độ', () => {
  test('ghi chú dài không dấu cách không làm trang rộng ra', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } })
    await context.addInitScript(() => {
      localStorage.setItem(
        'virtuosolo.progress',
        JSON.stringify({
          state: { version: 2, lessons: {}, sessions: [], settings: { theme: 'system', a4: 440, tolGood: 10, tolNear: 25, lang: 'vi', sessionMinutes: 15, exerciseFeedback: 'self' }, exercises: {}, log: [{ date: '2026-06-01', minutes: 10, items: [], note: 'x'.repeat(280) }], unlockAll: false },
          version: 2,
        }),
      )
    })
    const page = await context.newPage()
    await page.goto('/tien-do')
    await expect(page.getByText('x'.repeat(50))).toBeVisible()
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(0)
    // đã có nhật ký thì không còn câu "Chưa có buổi tập nào" mâu thuẫn
    await expect(page.getByText(/Chưa có buổi tập nào\. Mở một bài/)).toHaveCount(0)
    await context.close()
  })
})

test.describe('cài đặt: thanh trượt ngưỡng cent lộ đúng giới hạn thật', () => {
  test('"chuẩn" tối đa 30; "gần" không thấp hơn "chuẩn" + 5', async ({ page }) => {
    await page.goto('/cai-dat')
    const good = page.getByLabel('Ngưỡng "chuẩn"')
    const near = page.getByLabel('Ngưỡng "gần"')
    await expect(good).toHaveAttribute('max', '30')
    await good.focus()
    await good.press('End')
    await expect(good).toHaveValue('30')
    await expect(near).toHaveAttribute('min', '35')
    await expect(near).toHaveAttribute('max', '60')
  })
})
