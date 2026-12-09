import { expect, test } from '@playwright/test'

const unlockAll = () => localStorage.setItem('virtuosolo.progress', JSON.stringify({ state: { unlockAll: true }, version: 0 }))

test.describe('bản đồ cần đàn', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('dây buông được chọn có nền đặc (chữ đọc được); nhãn "Ngựa đàn" nằm dưới cần', async ({ page }) => {
    await page.goto('/cong-cu/can-dan')
    await page.locator('.fb-pos').first().click({ force: true })
    const fill = await page.locator('.fb-pos').first().locator('circle').nth(2).getAttribute('fill')
    expect(fill).toBe('var(--c-accent)')
    const labelTop = await page.getByText(/Ngựa đàn/).evaluate((e) => e.getBoundingClientRect().top)
    const linesBottom = await page.locator('svg[role="group"] line').evaluateAll((ls) => Math.max(...ls.map((l) => l.getBoundingClientRect().bottom)))
    expect(labelTop).toBeGreaterThanOrEqual(linesBottom - 1)
  })

  test('chạm một vị trí hiện nốt đã chọn ngay trong màn hình, có nút nghe lại', async ({ page }) => {
    await page.goto('/cong-cu/can-dan')
    await page.getByRole('button', { name: /Dây A, Ngón 3: Rê5/ }).click()
    const summary = page.getByRole('group', { name: 'Nốt đã chọn' })
    await expect(summary).toBeInViewport()
    await expect(summary).toContainText('Rê')
    await expect(summary.getByRole('button', { name: 'Nghe lại' })).toBeEnabled()
  })

  test('một điểm dừng tab; mũi tên di chuyển giữa dây và ngón', async ({ page }) => {
    await page.goto('/cong-cu/can-dan')
    await expect(page.locator('.fb-pos[tabindex="0"]')).toHaveCount(1)
    await page.locator('.fb-pos[tabindex="0"]').focus()
    const label = () => page.evaluate(() => document.activeElement?.getAttribute('aria-label'))
    const first = await label()
    await page.keyboard.press('ArrowRight')
    const right = await label()
    expect(right).not.toBe(first)
    await page.keyboard.press('ArrowDown')
    const down = await label()
    expect(down).not.toBe(right)
    await page.keyboard.press('ArrowLeft')
    await page.keyboard.press('ArrowUp')
    expect(await label()).toBe(first)
    await expect(page.locator('.fb-pos[tabindex="0"]')).toHaveCount(1)
  })
})

test.describe('bản đồ cần đàn — nằm ngang', () => {
  test.use({ viewport: { width: 844, height: 390 } })
  test('cả cần đàn nằm trong màn hình, không cuộn', async ({ page }) => {
    await page.goto('/cong-cu/can-dan')
    const box = await page.locator('svg[role="group"]').boundingBox()
    expect(box).not.toBeNull()
    expect((box?.y ?? 0) + (box?.height ?? 999)).toBeLessThanOrEqual(390)
    expect(box?.y ?? -1).toBeGreaterThanOrEqual(0)
  })
})

test.describe('drone', () => {
  for (const [name, viewport] of [
    ['390×844', { width: 390, height: 844 }],
    ['844×390', { width: 844, height: 390 }],
  ] as const) {
    test(`nút "Bật drone" nhìn thấy không cần cuộn (${name})`, async ({ page }) => {
      await page.setViewportSize(viewport)
      await page.goto('/cong-cu/drone')
      await expect(page.getByRole('button', { name: 'Bật drone' })).toBeInViewport({ ratio: 1 })
    })
  }

  test('chọn nhanh theo dây buông có aria-pressed; có nút quay lại Công cụ; chỉ báo đang phát', async ({ page }) => {
    await page.goto('/cong-cu/drone')
    await expect(page.getByRole('button', { name: 'A (La)' })).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByRole('button', { name: 'D (Rê)' })).toHaveAttribute('aria-pressed', 'false')
    await page.getByRole('button', { name: 'D (Rê)' }).click()
    await expect(page.getByRole('button', { name: 'D (Rê)' })).toHaveAttribute('aria-pressed', 'true')
    await page.getByRole('button', { name: 'Bật drone' }).click()
    await expect(page.locator('[data-playing="true"]')).toBeVisible()
    await page.getByRole('link', { name: /Công cụ/ }).first().click()
    await expect(page.getByRole('heading', { level: 1, name: 'Công cụ' })).toBeVisible()
  })

  test('không dùng biểu tượng loa cho drone ở trang Công cụ', async ({ page }) => {
    await page.goto('/cong-cu')
    const drone = page.getByRole('link', { name: /Drone/ })
    await expect(drone.locator('svg path[d^="M5 9.5"]')).toHaveCount(0)
  })
})

test.describe('tuner', () => {
  test('chỉ một âm mẫu tại một thời điểm: bật âm mẫu thì tắt âm nền và ngược lại', async ({ page }) => {
    await page.goto('/cong-cu/len-day')
    await page.getByRole('radio', { name: 'Nghe', exact: true }).click()
    await page.getByRole('button', { name: 'Bật âm nền' }).click()
    await expect(page.getByRole('button', { name: 'Tắt âm nền' })).toBeVisible()
    await page.getByRole('button', { name: /Âm mẫu dây Rê/ }).click()
    await expect(page.getByRole('button', { name: 'Bật âm nền' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Dừng âm mẫu' })).toBeVisible()
    await page.getByRole('button', { name: 'Bật âm nền' }).click()
    await expect(page.getByRole('button', { name: 'Tắt âm nền' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Dừng âm mẫu' })).toHaveCount(0)
  })

  test('lời giới thiệu theo từng chế độ', async ({ page }) => {
    await page.goto('/cong-cu/len-day')
    await expect(page.getByText(/Kim sẽ cho biết/)).toBeVisible()
    await page.getByRole('radio', { name: 'Tự nghe', exact: true }).click()
    await expect(page.getByText(/Kim ẩn khi bạn chơi/)).toBeVisible()
    await page.getByRole('radio', { name: 'Nghe', exact: true }).click()
    await expect(page.getByText(/Chọn một dây rồi bật âm nền/)).toBeVisible()
    await expect(page.getByText(/Kim sẽ cho biết/)).toHaveCount(0)
  })

  test('tự nhận dây: chạm thẻ dây chuyển sang chọn tay với dây đó', async ({ page }) => {
    await page.goto('/cong-cu/len-day')
    await expect(page.getByRole('radio', { name: 'Tự nhận dây' })).toHaveAttribute('aria-checked', 'true')
    await page.getByRole('button', { name: /Chọn dây Sol/ }).click()
    await expect(page.getByRole('radio', { name: 'Chọn dây', exact: true })).toHaveAttribute('aria-checked', 'true')
    await expect(page.getByRole('button', { name: /Dây Sol, G3/ })).toHaveAttribute('aria-pressed', 'true')
  })
})

test.describe('metronome', () => {
  test('chạm lần đầu có phản hồi; có nhịp "Không nhấn"', async ({ page }) => {
    await page.goto('/cong-cu/metronome')
    await page.getByRole('button', { name: 'Chạm theo nhịp' }).click()
    await expect(page.getByText('Chạm tiếp theo nhịp…')).toBeVisible()
    await page.getByRole('button', { name: 'Chạm theo nhịp' }).click()
    await expect(page.getByText('Đã chạm 2 lần')).toBeVisible()
    await page.getByRole('radio', { name: 'Không nhấn' }).click()
    await expect(page.getByRole('radio', { name: 'Không nhấn' })).toHaveAttribute('aria-checked', 'true')
    await page.getByRole('button', { name: 'Bắt đầu' }).click()
    await expect(page.getByRole('img', { name: /Phách \d trên 4/ })).toBeVisible({ timeout: 5000 })
    await page.getByRole('button', { name: 'Dừng' }).click()
  })
})

test.describe('công cụ nhúng trong bài học', () => {
  test('nút "Dừng" nổi khi metronome đang phát mà đã cuộn khỏi màn hình', async ({ page }) => {
    await page.addInitScript(unlockAll)
    await page.goto('/hoc/2.4')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await page.getByRole('button', { name: 'Bắt đầu' }).first().click()
    await expect(page.getByTestId('floating-stop')).toHaveCount(0)
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    const stop = page.getByTestId('floating-stop')
    await expect(stop).toBeVisible()
    const box = await stop.boundingBox()
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44)
    await stop.click()
    await expect(stop).toHaveCount(0)
    await page.evaluate(() => window.scrollTo(0, 0))
    await expect(page.getByRole('button', { name: 'Bắt đầu' }).first()).toBeVisible()
  })
})
