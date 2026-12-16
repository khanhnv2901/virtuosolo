import { expect, test } from './fixtures'
import { horizontalOverflow, seedProgress } from './support'

// Trang Giới thiệu (SPEC §16.2): không cần thiết bị → chạy ở cả ba trình duyệt.
const COPY = {
  vi: { h1: 'Giới thiệu', sections: ['Virtuosolo là gì', 'An toàn khi tập', 'Quyền riêng tư', 'Nguồn và giấy phép', 'Góp ý', 'Phiên bản'], settingsLink: 'Về Virtuosolo', homeLink: 'Giới thiệu', teacher: /chưa được giáo viên violin nào duyệt/ },
  en: { h1: 'About', sections: ['What Virtuosolo is', 'Practising safely', 'Privacy', 'Sources and licences', 'Feedback', 'Version'], settingsLink: 'About Virtuosolo', homeLink: 'About', teacher: /not yet been reviewed by a violin teacher/ },
} as const

test.describe('trang Giới thiệu (SPEC §16.2)', () => {
  for (const lang of ['vi', 'en'] as const) {
    const c = COPY[lang]

    test(`${lang}: sáu mục có neo, mục lục nhảy tới mục, nói thẳng chưa có giáo viên duyệt`, async ({ page }) => {
      await seedProgress(page, { lang })
      await page.goto('/gioi-thieu')
      await expect(page.getByRole('heading', { level: 1, name: c.h1 })).toBeVisible()
      await expect(page.locator('main h2')).toHaveText([...c.sections])
      const ids = ['what', 'safety', 'privacy', 'sources', 'feedback', 'version']
      for (const id of ids) await expect(page.locator(`main #${id}`)).toHaveCount(1)
      await page.locator('main nav a').nth(4).click()
      await expect(page).toHaveURL(/#feedback$/)
      await expect(page.locator('main').getByText(c.teacher)).toHaveCount(1)
      await expect(page.getByTestId('about-version')).toContainText(/\d+\.\d+\.\d+/)
    })

    test(`${lang}: liên kết góp ý là trang Issues của repo; liên kết ngoài mở tab mới`, async ({ page }) => {
      await seedProgress(page, { lang })
      await page.goto('/gioi-thieu')
      const issues = page.locator('main a[href$="/issues"]')
      await expect(issues).toHaveCount(1)
      await expect(issues).toHaveAttribute('href', /^https:\/\/github\.com\/[^/]+\/virtuosolo\/issues$/)
      await expect(issues).toHaveAttribute('rel', /noopener/)
      await expect(page.getByTestId('about-libraries').locator('li')).toHaveCount(9)
    })

    test(`${lang}: mở được từ Cài đặt và từ cuối trang chủ`, async ({ page }) => {
      await seedProgress(page, { lang })
      await page.goto('/cai-dat')
      await page.locator('main').getByRole('link', { name: c.settingsLink }).click()
      await expect(page).toHaveURL(/\/gioi-thieu$/)
      await expect(page.getByRole('heading', { level: 1, name: c.h1 })).toBeVisible()
      await page.goto('/')
      await page.getByTestId('home-about-link').click()
      await expect(page).toHaveURL(/\/gioi-thieu$/)
      await expect(page.getByRole('heading', { level: 1, name: c.h1 })).toBeVisible()
    })

    test(`${lang}: 320 px không cuộn ngang`, async ({ page }) => {
      await seedProgress(page, { lang })
      await page.setViewportSize({ width: 320, height: 640 })
      await page.goto('/gioi-thieu')
      await expect(page.getByRole('heading', { level: 1, name: c.h1 })).toBeVisible()
      expect(await horizontalOverflow(page)).toBe(0)
    })
  }
})
