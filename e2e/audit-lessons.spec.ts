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

test.describe('PR B: trang học, Trang chủ, bản đồ giáo trình và thanh rail tablet', () => {
  test('bài học (1280×800): mục lục dính đánh dấu đúng mục khi cuộn và cuộn tới khi bấm', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/hoc/0.1')
    const toc = page.getByTestId('lesson-toc')
    await expect(toc).toBeVisible()
    const links = toc.getByRole('link')
    const count = await links.count()
    expect(count).toBeGreaterThanOrEqual(2)
    await expect(links.first()).toHaveAttribute('aria-current', 'location')

    // Cuộn xuống phần Tự kiểm tra → mục cuối trong mục lục được đánh dấu.
    await page.locator('#sec-self-check').evaluate((el) => el.scrollIntoView({ block: 'start' }))
    await expect(links.last()).toHaveAttribute('aria-current', 'location')

    // Bấm mục đầu tiên → cuộn trở lại và cập nhật mục đang đọc.
    await links.first().click()
    await expect(links.first()).toHaveAttribute('aria-current', 'location')
  })

  test('bài học: bấm hoàn thành chuyển tiêu điểm vào thẻ hoàn thành và hiện nút sang bài tiếp theo', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/hoc/0.1')
    await expect(page.getByRole('heading', { level: 1, name: 'Các bộ phận của đàn và vĩ' })).toBeVisible()
    const boxes = page.getByRole('checkbox')
    const n = await boxes.count()
    expect(n).toBeGreaterThan(0)
    for (let i = 0; i < n; i++) await boxes.nth(i).check({ force: true })
    await page.getByRole('button', { name: 'Tôi đã đạt — hoàn thành bài' }).click()
    const card = page.getByTestId('lesson-completed-card')
    await expect(card).toBeVisible()
    await expect(card).toBeFocused()
    await expect(card.getByRole('link', { name: /Sang bài tiếp theo/ })).toHaveAttribute('href', /\/hoc\/0\.2$/)
  })

  test('Trang chủ (1280×800): thẻ bài học hiện tại và dải chuỗi ngày nằm trọn trong màn hình đầu', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/')
    const lessonCard = page.getByTestId('home-current-lesson')
    const streakStrip = page.getByTestId('home-streak-strip')
    await expect(lessonCard).toBeVisible()
    await expect(streakStrip).toBeVisible()
    await expect(page.getByTestId('streak-rule')).toContainText('0 / 5 phút')
    const lessonBox = await lessonCard.boundingBox()
    const streakBox = await streakStrip.boundingBox()
    expect(lessonBox).not.toBeNull()
    expect(streakBox).not.toBeNull()
    expect((lessonBox?.y ?? 999) + (lessonBox?.height ?? 999)).toBeLessThanOrEqual(800)
    expect((streakBox?.y ?? 999) + (streakBox?.height ?? 999)).toBeLessThanOrEqual(800)
  })

  test('Bản đồ giáo trình (/hoc): phân biệt ba trạng thái đã xong, hiện tại, chưa mở bằng hình dạng', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem(
        'virtuosolo.progress',
        JSON.stringify({
          state: { lessons: { '0.1': { checks: ['c1'], completedAt: '2026-12-09' } } },
          version: 3,
        }),
      )
    })
    await page.goto('/hoc')
    const doneItem = page.locator('li[data-lesson-state="done"]').first()
    const currentItem = page.locator('li[data-lesson-state="current"]').first()
    const lockedItem = page.locator('li[data-lesson-state="locked"]').first()
    await expect(doneItem).toBeVisible()
    await expect(currentItem).toBeVisible()
    await expect(lockedItem).toBeVisible()
    // Đã xong: có SVG dấu tick; hiện tại: vòng đôi (lồng 2 span rounded-full); chưa mở: có SVG ổ khoá + viền nét đứt.
    await expect(doneItem.locator('svg').first()).toBeVisible()
    await expect(currentItem.locator('span.rounded-full > span.rounded-full')).toHaveCount(1)
    await expect(lockedItem.locator('span.border-dashed svg')).toBeVisible()
  })

  test('điều hướng responsive: thanh dưới ở 390 px, rail ~80 px ở 768 px, sidebar ở 1280 px', async ({ browser }) => {
    // Mobile 390×844: thanh dưới hiện, thanh bên ẩn
    const mobCtx = await browser.newContext({ viewport: { width: 390, height: 844 } })
    const mob = await mobCtx.newPage()
    await mob.goto('/')
    await expect(mob.getByTestId('bottom-nav')).toBeVisible()
    await expect(mob.getByTestId('side-nav')).toBeHidden()
    await mobCtx.close()

    // Tablet 768×1024: rail ~80 px hiện, thanh dưới ẩn, không tràn ngang trên các trang chính
    const tabCtx = await browser.newContext({ viewport: { width: 768, height: 1024 } })
    const tab = await tabCtx.newPage()
    for (const route of ['/', '/hoc', '/hoc/0.1', '/cong-cu', '/tien-do', '/cai-dat']) {
      await tab.goto(route)
      const rail = tab.getByTestId('side-nav')
      await expect(rail).toBeVisible()
      await expect(tab.getByTestId('bottom-nav')).toBeHidden()
      const railBox = await rail.boundingBox()
      expect(railBox?.width ?? 0).toBeGreaterThanOrEqual(72)
      expect(railBox?.width ?? 0).toBeLessThanOrEqual(92)
      const overflow = await tab.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      expect(overflow).toBeLessThanOrEqual(1)
      const mainLeft = await tab.locator('main').evaluate((m) => m.getBoundingClientRect().left)
      expect(mainLeft).toBeGreaterThanOrEqual((railBox?.width ?? 80) - 1)
    }
    await tabCtx.close()

    // Desktop 1024×768 & 1280×800: sidebar đầy đủ hiện, không tràn ngang
    for (const viewport of [
      { width: 1024, height: 768 },
      { width: 1280, height: 800 },
    ]) {
      const deskCtx = await browser.newContext({ viewport })
      const desk = await deskCtx.newPage()
      for (const route of ['/', '/hoc/0.1']) {
        await desk.goto(route)
        const side = desk.getByTestId('side-nav')
        await expect(side).toBeVisible()
        await expect(desk.getByTestId('bottom-nav')).toBeHidden()
        const sideBox = await side.boundingBox()
        expect(sideBox?.width ?? 0).toBeGreaterThanOrEqual(240)
        const overflow = await desk.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
        expect(overflow).toBeLessThanOrEqual(1)
      }
      await deskCtx.close()
    }
  })
})
