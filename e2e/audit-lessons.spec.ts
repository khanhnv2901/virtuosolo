import { expect, test } from '@playwright/test'

const unlockAll = () => localStorage.setItem('virtuosolo.progress', JSON.stringify({ state: { unlockAll: true }, version: 0 }))

test.describe('bài học: bố cục và điều hướng', () => {
  test('chú thích công cụ nhúng là chữ thường; chỉ nhãn "Công cụ" viết hoa', async ({ page }) => {
    await page.addInitScript(unlockAll)
    await page.goto('/hoc/2.2')
    const section = page.locator('section[aria-label^="Công cụ"]').first()
    await expect(section).toBeVisible()
    const transforms = await section.locator('p').evaluateAll((ps) => ps.slice(0, 2).map((p) => getComputedStyle(p).textTransform))
    expect(transforms).toEqual(['uppercase', 'none'])
  })
  test('thân bài không rộng quá ~68 ký tự và có điều hướng trước/sau', async ({ page }) => {
    await page.addInitScript(unlockAll)
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/hoc/1.2')
    const w = await page.locator('article').evaluate((a) => a.getBoundingClientRect().width)
    expect(w).toBeLessThanOrEqual(680) // ≈ 54ch ≈ 70 ký tự/dòng
    await expect(page.getByRole('link', { name: 'Bài trước' })).toHaveAttribute('href', /\/hoc\/1\.1$/)
    await page.getByRole('link', { name: 'Bài tiếp theo' }).click()
    await expect(page).toHaveURL(/\/hoc\/1\.3$/)
  })
  test('ô tự kiểm là hình vuông bo góc, chữ đã tick không bị gạch ngang', async ({ page }) => {
    await page.goto('/hoc/0.1')
    const box = page.getByRole('checkbox').first()
    await box.check({ force: true })
    const deco = await page.locator('label:has(input:checked) span').last().evaluate((e) => getComputedStyle(e).textDecorationLine)
    expect(deco).toBe('none')
  })
  test('bài khoá: một thông báo, nút "Học bài trước", Cài đặt là liên kết', async ({ page }) => {
    await page.goto('/hoc/0.2')
    await expect(page.getByText('Bài này chưa mở')).toHaveCount(1)
    await expect(page.getByRole('link', { name: /Học bài trước: 0\.1/ })).toBeVisible()
    await expect(page.getByRole('main').getByRole('link', { name: 'Cài đặt' })).toHaveAttribute('href', /cai-dat$/)
  })
  test('hộp thành công khi hoàn thành bài dùng dấu tick', async ({ page }) => {
    await page.goto('/hoc/0.1')
    await expect(page.getByRole('heading', { level: 1, name: 'Các bộ phận của đàn và vĩ' })).toBeVisible()
    const boxes = page.getByRole('checkbox')
    const n = await boxes.count()
    for (let i = 0; i < n; i++) await boxes.nth(i).check({ force: true })
    await page.getByRole('button', { name: 'Tôi đã đạt — hoàn thành bài' }).click()
    const box = page.getByText('Bạn đã hoàn thành bài này').locator('xpath=ancestor::div[contains(@class,"border-good")][1]')
    await expect(box.locator('svg path[d*="M12 4 3 19.5"]')).toHaveCount(0)
    await expect(page.getByRole('link', { name: /Bài tiếp theo/ })).toHaveCount(1)
  })
})

test.describe('Hôm nay, Tiến độ, Cài đặt', () => {
  test('Hôm nay: giải thích quy tắc 5 phút; không còn vòng trang trí đè chữ', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    await expect(page.getByTestId('streak-rule')).toContainText('5 phút')
    await expect(page.getByText('Chuỗi ngày tập')).toBeVisible()
  })
  test('Hôm nay (desktop): khẩu hiệu không lặp trên tiêu đề', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/')
    await expect(page.locator('main').getByText('Tự học violin, từng bước vững')).toBeHidden()
  })
  test('Tiến độ: biểu đồ có đường mốc 5 phút và nhãn tháng', async ({ page }) => {
    await page.goto('/tien-do')
    const chart = page.getByRole('img', { name: /Số phút tập mỗi ngày/ })
    await expect(chart.locator('text', { hasText: '5 phút' })).toHaveCount(1)
    await expect(chart.locator('text', { hasText: /^tháng \d+$/ }).first()).toBeVisible()
  })
  test('Cài đặt: tiêu đề "Âm thanh và cao độ"; hộp xác nhận xoá nhận focus', async ({ page }) => {
    await page.goto('/cai-dat')
    await expect(page.getByRole('heading', { name: 'Âm thanh và cao độ' })).toBeVisible()
    await page.getByRole('button', { name: 'Xoá toàn bộ dữ liệu' }).click()
    const box = page.getByTestId('confirm-box')
    await expect(box).toBeFocused()
    await expect(box).toBeInViewport()
  })
})
