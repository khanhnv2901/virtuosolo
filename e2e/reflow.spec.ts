import { expect, test } from './fixtures'
import { clippedElements, expectRendered, horizontalOverflow, MAIN_PAGES, seedProgress, TEXT_SPACING_CSS } from './support'

// WCAG 1.4.10 (320 px, tương đương phóng 400 %), 1.4.4 (phóng 200 % ≈ khung 640 px) và 1.4.12 (khoảng cách chữ).
// Không cần thiết bị → chạy ở cả ba trình duyệt.
test.describe('trợ năng: reflow và khoảng cách chữ (SPEC §15.4)', () => {
  for (const lang of ['vi', 'en'] as const) {
    test(`320×640 (${lang}): không cuộn ngang trên mọi trang chính`, async ({ page }) => {
      await seedProgress(page, { lang })
      await page.setViewportSize({ width: 320, height: 640 })
      for (const path of MAIN_PAGES) {
        await page.goto(path)
        await expect(page.locator('main h1').first()).toBeVisible()
        await expectRendered(page, path)
        expect(await horizontalOverflow(page), `${lang} ${path}`).toBe(0)
      }
    })
  }

  test('phóng 200 % (khung 640×400): không cuộn ngang, điều hướng vẫn dùng được', async ({ page }) => {
    await seedProgress(page)
    await page.setViewportSize({ width: 640, height: 400 })
    for (const path of MAIN_PAGES) {
      await page.goto(path)
      // Khung thấp (≤ 400 px cao) dùng bố cục gọn của điện thoại nằm ngang: h1 của vài trang được ẩn có chủ đích.
      await expect(page.locator('main h1').first()).toBeAttached()
      await expectRendered(page, path)
      expect(await horizontalOverflow(page), path).toBe(0)
    }
    await page.goto('/')
    await expect(page.getByRole('link', { name: 'Cài đặt' }).first()).toBeVisible()
  })

  for (const [w, h] of [
    [375, 740],
    [1280, 800],
  ] as const) {
    test(`khoảng cách chữ WCAG 1.4.12 (${w}px): không tràn ngang, không bị cắt chữ`, async ({ page }) => {
      await seedProgress(page)
      await page.setViewportSize({ width: w, height: h })
      for (const path of MAIN_PAGES) {
        await page.goto(path)
        await expect(page.locator('main h1').first()).toBeVisible()
        await expectRendered(page, path)
        await page.addStyleTag({ content: TEXT_SPACING_CSS })
        expect(await horizontalOverflow(page), `${path} tràn ngang`).toBe(0)
        expect(await clippedElements(page), `${path} bị cắt chữ`).toEqual([])
      }
    })
  }
})
