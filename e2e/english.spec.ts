import { expect, test } from '@playwright/test'

/** Chỉ đặt lần đầu (không ghi đè khi tải lại trang), để kiểm tra được dữ liệu được giữ qua các lần tải. */
const unlockAll = () => {
  if (!localStorage.getItem('virtuosolo.progress')) localStorage.setItem('virtuosolo.progress', JSON.stringify({ state: { unlockAll: true }, version: 0 }))
}

test.describe('English (SPEC §10.3)', () => {
  test('đổi sang English trong Cài đặt: điều hướng, bài học, trình chơi; tải lại vẫn giữ', async ({ page }) => {
    await page.addInitScript(unlockAll)
    await page.goto('/cai-dat')
    await expect(page.getByRole('heading', { level: 1, name: 'Cài đặt' })).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('lang', 'vi')
    await page.getByRole('radio', { name: 'English' }).click()

    // áp dụng ngay
    await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page).toHaveTitle(/Settings — Virtuosolo/)
    const nav = page.getByRole('navigation', { name: 'Main navigation' }).first()
    await expect(nav.getByRole('link', { name: 'Today' })).toBeVisible()
    await expect(nav.getByRole('link', { name: 'Learn' })).toBeVisible()

    // đường dẫn giữ nguyên (không dịch URL)
    await nav.getByRole('link', { name: 'Learn' }).click()
    await expect(page).toHaveURL(/\/hoc$/)
    await page.goto('/hoc/1.2')
    await expect(page.getByRole('heading', { level: 1, name: 'Placing the violin on your shoulder' })).toBeVisible()
    await expect(page.getByText('Self-check').first()).toBeVisible()

    // trình chơi
    await page.goto('/luyen-tap/open-a-quarters')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Open A string')
    await expect(page.getByRole('button', { name: 'Start', exact: true })).toBeVisible()
    await expect(page.getByRole('radio', { name: 'By ear' })).toBeVisible()

    // tải lại: vẫn English
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.getByRole('button', { name: 'Start', exact: true })).toBeVisible()
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('virtuosolo.progress') ?? '{}').state.settings.lang)
    expect(stored).toBe('en')

    // đổi lại tiếng Việt
    await page.goto('/cai-dat')
    await page.getByRole('radio', { name: 'Tiếng Việt' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Cài đặt' })).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('lang', 'vi')
  })

  test('sơ đồ lấy nhãn từ từ điển: bài 0.1 tiếng Anh không còn chữ Việt trong SVG', async ({ page }) => {
    await page.addInitScript(unlockAll)
    await page.goto('/cai-dat')
    await page.getByRole('radio', { name: 'English' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible()
    for (const id of ['0.1', '1.2', '2.2', '3.1', '4.1']) {
      await page.goto('/hoc/' + id)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      const figures = page.locator('figure svg')
      const count = await figures.count()
      for (let i = 0; i < count; i++) {
        const svg = figures.nth(i)
        const text = await svg.evaluate((el) => el.textContent ?? '')
        expect(text, 'bài ' + id).not.toMatch(/[ạảãâầấậẩẫăằắặẳẵềếệểễịỉĩọỏõôồốộổỗơờớợởỡụủũưừứựửữỳýỵỷỹđ]/i)
      }
    }
  })

  test('lần đầu mở: trình duyệt tiếng Anh → English; tiếng Việt → Tiếng Việt', async ({ browser }) => {
    const en = await browser.newContext({ locale: 'en-US' })
    const pageEn = await en.newPage()
    await pageEn.goto('http://localhost:4173/')
    await expect(pageEn.locator('html')).toHaveAttribute('lang', 'en')
    await expect(pageEn.getByRole('heading', { level: 1, name: 'Today' })).toBeVisible()
    await en.close()

    const vi = await browser.newContext({ locale: 'vi-VN' })
    const pageVi = await vi.newPage()
    await pageVi.goto('http://localhost:4173/')
    await expect(pageVi.locator('html')).toHaveAttribute('lang', 'vi')
    await expect(pageVi.getByRole('heading', { level: 1, name: 'Hôm nay' })).toBeVisible()
    await vi.close()
  })

  test('không có yêu cầu mạng ra ngoài khi đổi ngôn ngữ và duyệt', async ({ page }) => {
    const external: string[] = []
    page.on('request', (r) => {
      const u = new URL(r.url())
      if (!['localhost', '127.0.0.1'].includes(u.hostname) && u.protocol.startsWith('http')) external.push(r.url())
    })
    await page.goto('/cai-dat')
    await page.getByRole('radio', { name: 'English' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible()
    await page.goto('/cong-cu')
    await page.goto('/hoc')
    await page.goto('/luyen-tap')
    await expect(page.getByRole('heading', { level: 1, name: 'Exercise library' })).toBeVisible()
    expect(external).toEqual([])
  })
})

test.describe('Chặng 5, thư viện bài tập và câu hỏi chặng', () => {
  test('thư viện lọc theo loại, có hợp âm rải', async ({ page }) => {
    await page.goto('/luyen-tap')
    await page.getByRole('radio', { name: 'Hợp âm rải' }).click()
    await expect(page.getByRole('link', { name: /Hợp âm rải La trưởng/ })).toBeVisible()
    await expect(page.getByRole('link', { name: /Âm giai La trưởng/ })).toHaveCount(0)
    await page.getByRole('radio', { name: 'Giai điệu' }).click()
    await expect(page.getByRole('link', { name: /Ode an die Freude — chủ đề \(Sol trưởng\) / })).toBeVisible()
    await expect(page.getByRole('link', { name: /Hợp âm rải/ })).toHaveCount(0)
    await page.getByRole('radio', { name: 'Tất cả' }).click()
    await expect(page.getByRole('link', { name: /Hợp âm rải Đô trưởng/ })).toBeVisible()
  })

  test('bài 5.1 mở được khi mở khoá hết và có bài tập hợp âm rải nhúng', async ({ page }) => {
    await page.addInitScript(unlockAll)
    await page.goto('/hoc/5.1')
    await expect(page.getByRole('heading', { level: 1, name: /Hợp âm rải là gì/ })).toBeVisible()
    await expect(page.getByText('Hợp âm rải La trưởng (một quãng tám)').first()).toBeVisible()
  })

  test('đề mục Chặng 7 hiện "sắp ra mắt"', async ({ page }) => {
    await page.goto('/hoc')
    await expect(page.getByText('Sắp ra mắt').first()).toBeVisible()
  })

  test('mở khoá hết mà chưa học bài nào: hỏi chặng một lần ở màn Hôm nay', async ({ page }) => {
    await page.addInitScript(unlockAll)
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Bạn đang ở chặng nào?' })).toBeVisible()
    await page.getByTestId('stage-choice-5').click()
    await expect(page.getByText('Buổi tập dựng theo Chặng 5.')).toBeVisible()
    await page.reload()
    await expect(page.getByRole('heading', { name: 'Bạn đang ở chặng nào?' })).toHaveCount(0)
    await expect(page.getByText('Buổi tập dựng theo Chặng 5.')).toBeVisible()
  })
})

test.describe('Bù trễ micro', () => {
  test('thanh trượt trong Cài đặt lưu giá trị', async ({ page }) => {
    await page.goto('/cai-dat')
    const slider = page.getByLabel('Bù trễ micro')
    await slider.fill('120')
    await expect(page.getByText('+120 ms')).toBeVisible()
    await page.reload()
    await expect(page.getByLabel('Bù trễ micro')).toHaveValue('120')
  })
})

test.describe('Cài đặt: chặng và tiêu điểm', () => {
  test('câu hỏi chặng trong Cài đặt có tên chặng và chưa chọn mục nào khi chưa trả lời', async ({ page }) => {
    await page.addInitScript(unlockAll)
    await page.goto('/cai-dat')
    const group = page.getByRole('radiogroup', { name: 'Bạn đang ở chặng nào?' })
    await expect(group.getByRole('radio', { name: /^4 · Mẫu ngón "2 thấp" và luyến/ })).toBeVisible()
    await expect(group.locator('[aria-checked="true"]')).toHaveCount(0)
    await group.getByRole('radio', { name: /^3 · / }).click()
    await expect(group.locator('[aria-checked="true"]')).toHaveCount(1)
  })

  test('đổi ngôn ngữ trả tiêu điểm về ô chọn ngôn ngữ', async ({ page }) => {
    await page.goto('/cai-dat')
    await page.getByRole('radio', { name: 'English' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible()
    await expect(page.getByRole('radio', { name: 'English' })).toBeFocused()
  })
})
