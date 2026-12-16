import { expect, test } from './fixtures'

// "Xoá toàn bộ dữ liệu" phải xoá MỌI khoá virtuosolo.* và đặt lại buổi tập hôm nay (không chỉ tiến độ).
test('xoá toàn bộ dữ liệu: bài, buổi tập hôm nay và mọi khoá virtuosolo.* đều về mặc định', async ({ page }) => {
  await page.goto('/hoc/0.1')
  await expect(page.getByRole('heading', { level: 1, name: 'Các bộ phận của đàn và vĩ' })).toBeVisible()
  const boxes = page.getByRole('checkbox')
  const n = await boxes.count()
  for (let i = 0; i < n; i++) await boxes.nth(i).check({ force: true })
  await page.getByRole('button', { name: 'Tôi đã đạt — hoàn thành bài' }).click()
  await expect(page.getByText('Bạn đã hoàn thành bài này')).toBeVisible()

  await page.goto('/')
  const start = page.getByRole('button', { name: 'Bắt đầu buổi tập' })
  await start.click()
  await expect(start).toHaveCount(0)
  const before = await page.evaluate(() => ({ local: Object.keys(localStorage).filter((k) => k.startsWith('virtuosolo.')), session: Object.keys(sessionStorage).filter((k) => k.startsWith('virtuosolo.')) }))
  expect(before.session).toContain('virtuosolo.today')
  expect(before.local).toEqual(expect.arrayContaining(['virtuosolo.progress']))

  await page.goto('/cai-dat')
  await page.getByRole('button', { name: 'Xoá toàn bộ dữ liệu' }).click()
  await page.getByRole('button', { name: 'Xoá tất cả' }).click()
  await expect(page.getByText('Đã xoá dữ liệu.')).toBeVisible()

  const after = await page.evaluate(() => ({
    local: Object.keys(localStorage).filter((k) => k.startsWith('virtuosolo.')),
    session: Object.keys(sessionStorage).filter((k) => k.startsWith('virtuosolo.')),
  }))
  // Chỉ được còn tiến độ mặc định vừa ghi lại.
  expect(after.local.filter((k) => k !== 'virtuosolo.progress')).toEqual([])
  expect(after.session).toEqual([])

  // Về trang chủ bằng điều hướng trong app (không tải lại): trạng thái bộ nhớ cũng phải sạch.
  await page.getByRole('navigation', { name: 'Điều hướng chính' }).first().getByRole('link', { name: 'Hôm nay' }).click()
  await expect(page.getByRole('button', { name: 'Bắt đầu buổi tập' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Bắt đầu buổi tập' })).toBeVisible()
  await page.goto('/hoc/0.1')
  await expect(page.getByText('Bạn đã hoàn thành bài này')).toHaveCount(0)
})
