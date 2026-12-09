import { expect, test } from '@playwright/test'

test.describe('điều hướng và deep link', () => {
  test('các màn chính mở được qua thanh điều hướng', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1, name: 'Hôm nay' })).toBeVisible()
    const nav = page.getByRole('navigation', { name: 'Điều hướng chính' }).first()
    await nav.getByRole('link', { name: 'Học' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Học violin' })).toBeVisible()
    await nav.getByRole('link', { name: 'Công cụ' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Công cụ' })).toBeVisible()
    await nav.getByRole('link', { name: 'Tiến độ' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Tiến độ' })).toBeVisible()
    await page.getByRole('link', { name: 'Cài đặt' }).first().click()
    await expect(page.getByRole('heading', { level: 1, name: 'Cài đặt' })).toBeVisible()
  })

  for (const [path, heading] of [
    ['/hoc/0.1', 'Các bộ phận của đàn và vĩ'],
    ['/cong-cu/len-day', 'Lên dây'],
    ['/cong-cu/metronome', 'Metronome'],
    ['/cong-cu/drone', 'Drone'],
    ['/cong-cu/can-dan', 'Bản đồ cần đàn'],
  ] as const) {
    test(`deep link ${path}`, async ({ page }) => {
      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
    })
  }

  test('đường dẫn lạ hiện trang không tìm thấy', async ({ page }) => {
    await page.goto('/khong-co-trang-nay')
    await expect(page.getByRole('heading', { name: 'Không tìm thấy trang này' })).toBeVisible()
  })

  test('bài chưa mở hiện thông báo khoá', async ({ page }) => {
    await page.goto('/hoc/2.1')
    await expect(page.getByText('Bài này chưa mở').first()).toBeVisible()
  })
})

test.describe('tuner với micro giả 440 Hz', () => {
  test('nhận ra A4 và ~0 cent, dây A sáng lên', async ({ page }) => {
    await page.goto('/cong-cu/len-day')
    await page.getByRole('button', { name: 'Bật micro' }).click()
    await expect(page.getByRole('img', { name: /Dây La, A4 — đang nhận/ })).toBeVisible({ timeout: 15_000 })
    await expect(page.locator('p.font-display', { hasText: 'La · A4' })).toBeVisible()
    await expect(page.getByText('Chuẩn rồi').first()).toBeVisible()
    const pill = page.locator('span.font-num', { hasText: 'cent' })
    await expect(pill).toBeVisible()
    const text = (await pill.textContent()) ?? ''
    const cents = Number(text.replace(/[^\d+-]/g, ''))
    expect(Math.abs(cents)).toBeLessThanOrEqual(5)
  })
})

test.describe('công cụ âm thanh', () => {
  test('metronome bắt đầu và dừng, đổi BPM', async ({ page }) => {
    await page.goto('/cong-cu/metronome')
    await page.getByRole('button', { name: 'Nhanh hơn 1 BPM' }).click()
    await expect(page.locator('p.font-num', { hasText: /^61$/ })).toBeVisible()
    const start = page.getByRole('button', { name: 'Bắt đầu' })
    await start.click()
    await expect(page.getByRole('button', { name: 'Dừng' })).toBeVisible()
    await expect(page.getByRole('img', { name: /Phách \d trên 4/ })).toBeVisible({ timeout: 5_000 })
    await page.getByRole('button', { name: 'Dừng' }).click()
    await expect(page.getByRole('button', { name: 'Bắt đầu' })).toBeVisible()
  })

  test('drone bật và tắt', async ({ page }) => {
    await page.goto('/cong-cu/drone')
    await page.getByRole('button', { name: 'Bật drone' }).click()
    await expect(page.getByText('Đang giữ nốt A4')).toBeVisible()
    await page.getByRole('button', { name: 'Tắt drone' }).click()
    await expect(page.getByRole('button', { name: 'Bật drone' })).toBeVisible()
  })

  test('bản đồ cần đàn: bấm ngón 3 dây La (mẫu 2 cao) ra Rê', async ({ page }) => {
    await page.goto('/cong-cu/can-dan')
    await page.getByRole('button', { name: /Dây A, Ngón 3: Rê5/ }).click()
    await expect(page.getByText('Rê 5', { exact: true })).toBeVisible()
    await page.getByRole('radio', { name: '2 thấp' }).click()
    await expect(page.getByRole('button', { name: /Dây A, Ngón 2: Đô5/ })).toBeVisible()
  })
})

test.describe('tiến độ được lưu', () => {
  test('hoàn thành bài 0.1, tải lại vẫn giữ và mở khoá bài 0.2', async ({ page }) => {
    await page.goto('/hoc/0.1')
    await expect(page.getByRole('heading', { level: 1, name: 'Các bộ phận của đàn và vĩ' })).toBeVisible()
    const boxes = page.getByRole('checkbox')
    const n = await boxes.count()
    expect(n).toBeGreaterThan(2)
    const done = page.getByRole('button', { name: 'Tôi đã đạt — hoàn thành bài' })
    await expect(done).toBeDisabled()
    for (let i = 0; i < n; i++) await boxes.nth(i).check({ force: true })
    await expect(done).toBeEnabled()
    await done.click()
    await expect(page.getByText('Bạn đã hoàn thành bài này')).toBeVisible()

    await page.reload()
    await expect(page.getByText('Bạn đã hoàn thành bài này')).toBeVisible()
    await page.goto('/hoc/0.2')
    await expect(page.getByRole('heading', { level: 1, name: 'Chuẩn bị trước khi tập' })).toBeVisible()
  })

  test('cài đặt: đổi giao diện tối được áp dụng và nhớ sau khi tải lại', async ({ page }) => {
    await page.goto('/cai-dat')
    await page.getByRole('radio', { name: 'Tối' }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  })

  test('mở khoá tất cả bài trong cài đặt', async ({ page }) => {
    await page.goto('/cai-dat')
    await page.getByRole('switch', { name: 'Mở khoá tất cả bài' }).click()
    await page.goto('/hoc/2.5')
    await expect(page.getByText('Bài này chưa mở')).toHaveCount(0)
  })
})

test.describe('PWA', () => {
  test('chạy offline sau lần tải đầu', async ({ page, context }) => {
    await page.goto('/')
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready
    })
    await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller), { timeout: 15_000 }).toBe(true)
    await context.setOffline(true)
    await page.goto('/hoc')
    await expect(page.getByRole('heading', { level: 1, name: 'Học violin' })).toBeVisible()
    await context.setOffline(false)
  })
})
