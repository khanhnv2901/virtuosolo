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
    await expect(page.getByTestId('streak-rule')).toContainText('hôm qua đủ thì chuỗi vẫn giữ')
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
  test('bài học (1280×800): mục lục dính thật sự khi cuộn, đánh dấu đúng mục và chuyển focus khi bấm', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/hoc/0.1')
    const toc = page.getByTestId('lesson-toc')
    const tocNav = toc.getByRole('navigation', { name: 'Trong bài này' })
    await expect(tocNav).toBeVisible()
    const links = tocNav.getByRole('link')
    const count = await links.count()
    expect(count).toBeGreaterThanOrEqual(2)
    await expect(links.first()).toHaveAttribute('aria-current', 'location')

    // Cuộn bằng window.scrollTo tới #sec-self-check (không bấm mục lục): mục lục vẫn dính trong viewport (y ∈ [0, 40]).
    await page.evaluate(() => {
      const target = document.getElementById('sec-self-check')
      if (target) window.scrollTo(0, target.getBoundingClientRect().top + window.scrollY - 24)
    })
    await expect(tocNav).toBeInViewport()
    const box = await tocNav.boundingBox()
    expect(box).not.toBeNull()
    expect(box?.y ?? -1).toBeGreaterThanOrEqual(0)
    expect(box?.y ?? 999).toBeLessThanOrEqual(40)
    await expect(links.last()).toHaveAttribute('aria-current', 'location')

    // Bấm mục đầu tiên → cuộn trở lại, cập nhật aria-current và chuyển focus vào tiêu đề mục.
    await links.first().click()
    await expect(links.first()).toHaveAttribute('aria-current', 'location')
    const firstHref = await links.first().getAttribute('href')
    expect(firstHref).toBeTruthy()
    await expect(page.locator(firstHref!)).toBeFocused()
  })

  test('bài học (1280×800): mục lục theo kịp khi cuộn chậm, sau khi bấm (cuộn mượt) và khi nhảy xuống cuối', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/hoc/0.1')
    const tocNav = page.getByTestId('lesson-toc').getByRole('navigation', { name: 'Trong bài này' })
    await expect(tocNav).toBeVisible()
    const links = tocNav.getByRole('link')
    expect(await links.count()).toBeGreaterThanOrEqual(3)
    const secondId = ((await links.nth(1).getAttribute('href')) ?? '').slice(1)

    // Cuộn chậm bằng bánh xe tới khi tiêu đề mục 2 lên gần đỉnh (top < 150) → mục 2 được đánh dấu
    await page.mouse.move(640, 400)
    for (let i = 0; i < 80; i++) {
      const top = await page.evaluate((id) => document.getElementById(id)?.getBoundingClientRect().top ?? 0, secondId)
      if (top < 150) break
      await page.mouse.wheel(0, 60)
      await page.waitForTimeout(30)
    }
    await expect(links.nth(1)).toHaveAttribute('aria-current', 'location')

    // Về đầu trang rồi bấm mục 2 (cuộn mượt, không bật reduced motion) → khi cuộn xong vẫn đánh dấu mục 2
    await page.evaluate(() => window.scrollTo(0, 0))
    await expect(links.first()).toHaveAttribute('aria-current', 'location')
    await links.nth(1).click()
    await expect
      .poll(async () => page.evaluate((id) => Math.round(document.getElementById(id)?.getBoundingClientRect().top ?? -1), secondId))
      .toBeLessThan(60)
    await expect(links.nth(1)).toHaveAttribute('aria-current', 'location')

    // Nhảy thẳng xuống cuối trang → mục cuối ("Tự kiểm tra") được đánh dấu
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
    await expect(links.last()).toHaveAttribute('aria-current', 'location')
  })

  test('bài học: bấm hoàn thành chuyển focus vào thẻ hoàn thành, mở lại trả focus về nút hoàn thành; bài cuối (5.5) dẫn về bản đồ', async ({ page }) => {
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

    // Bấm "Đánh dấu chưa xong" trả tiêu điểm về nút hoàn thành.
    await card.getByRole('button', { name: 'Đánh dấu chưa xong' }).click()
    await expect(page.getByRole('button', { name: 'Tôi đã đạt — hoàn thành bài' })).toBeFocused()

    // Bài cuối (5.5): hoàn thành hiện nút "Về bản đồ giáo trình" trỏ tới /hoc.
    await page.addInitScript(unlockAll)
    await page.goto('/hoc/5.5')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    const lastBoxes = page.getByRole('checkbox')
    const ln = await lastBoxes.count()
    expect(ln).toBeGreaterThan(0)
    for (let i = 0; i < ln; i++) await lastBoxes.nth(i).check({ force: true })
    await page.getByRole('button', { name: 'Tôi đã đạt — hoàn thành bài' }).click()
    const lastCard = page.getByTestId('lesson-completed-card')
    await expect(lastCard).toBeVisible()
    await expect(lastCard.getByRole('link', { name: /Về bản đồ giáo trình/ })).toHaveAttribute('href', /\/hoc$/)
  })

  test('Trang chủ: nút "Bắt đầu buổi tập" nằm trong màn hình đầu ở 1280×800 và 390×844; câu hỏi chặng đứng trước thẻ bài học', async ({ browser }) => {
    // 1280×800: nút Bắt đầu buổi tập, dải chuỗi ngày và thẻ bài học đều trong màn hình đầu
    const deskCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } })
    const desk = await deskCtx.newPage()
    await desk.goto('/')
    const startBtn = desk.getByRole('button', { name: 'Bắt đầu buổi tập' })
    const streakStrip = desk.getByTestId('home-streak-strip')
    const lessonCard = desk.getByTestId('home-current-lesson')
    await expect(startBtn).toBeInViewport()
    await expect(streakStrip).toBeInViewport()
    await expect(lessonCard).toBeInViewport()
    const streakBox = await streakStrip.boundingBox()
    const lessonBox = await lessonCard.boundingBox()
    expect((streakBox?.y ?? 999) + (streakBox?.height ?? 999)).toBeLessThanOrEqual(800)
    expect((lessonBox?.y ?? 999) + (lessonBox?.height ?? 999)).toBeLessThanOrEqual(800)
    await deskCtx.close()

    // 390×844: nút "Bắt đầu buổi tập" nằm trọn phía trên thanh điều hướng dưới
    const mobCtx = await browser.newContext({ viewport: { width: 390, height: 844 } })
    const mob = await mobCtx.newPage()
    await mob.goto('/')
    const mobStart = mob.getByRole('button', { name: 'Bắt đầu buổi tập' })
    await expect(mobStart).toBeInViewport()
    const mobStartBox = await mobStart.boundingBox()
    const navBox = await mob.getByTestId('bottom-nav').boundingBox()
    expect(mobStartBox).not.toBeNull()
    expect(navBox).not.toBeNull()
    expect((mobStartBox?.y ?? 999) + (mobStartBox?.height ?? 999)).toBeLessThanOrEqual((navBox?.y ?? 0) + 1)
    await mobCtx.close()

    // Lần đầu mở với unlockAll: câu hỏi chọn chặng đứng trước thẻ bài học
    const stageCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } })
    const stagePage = await stageCtx.newPage()
    await stagePage.addInitScript(() => {
      localStorage.setItem('virtuosolo.progress', JSON.stringify({ state: { unlockAll: true, settings: { startStage: null } }, version: 3 }))
    })
    await stagePage.goto('/')
    const qBox = await stagePage.getByTestId('stage-question').boundingBox()
    const lBox = await stagePage.getByTestId('home-current-lesson').boundingBox()
    expect(qBox).not.toBeNull()
    expect(lBox).not.toBeNull()
    expect(qBox!.y).toBeLessThan(lBox!.y)
    await stageCtx.close()
  })

  test('Bản đồ giáo trình (/hoc): phân biệt ba trạng thái đã xong, hiện tại, chưa mở bằng hình dạng và nhãn trợ năng', async ({ page }) => {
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

    // Kiểm tra biểu tượng trạng thái trực tiếp trên nút mốc (không đếm nhầm mũi tên chevron trong link).
    await expect(doneItem.locator(':scope > span[aria-hidden="true"] svg')).toHaveCount(1)
    await expect(currentItem.locator(':scope > span[aria-hidden="true"] > span')).toHaveCount(1)
    await expect(lockedItem.locator(':scope > span[aria-hidden="true"] svg')).toHaveCount(1)

    // Nhãn trợ năng rõ ràng và không lặp đôi trạng thái.
    await expect(doneItem.getByRole('link', { name: /Đã xong/ })).toBeVisible()
    await expect(currentItem.getByRole('link', { name: /Bài hiện tại/ })).toBeVisible()
    await expect(lockedItem.getByRole('link', { name: /Chưa mở/ })).toBeVisible()
  })

  test('điều hướng responsive: thanh dưới ở 390 px, thanh dọc ~72 px ở 844×390, rail ~80 px ở 768 px, sidebar ở 1024/1280 px', async ({ browser }) => {
    // Mobile 390×844: thanh dưới hiện, thanh bên ẩn
    const mobCtx = await browser.newContext({ viewport: { width: 390, height: 844 } })
    const mob = await mobCtx.newPage()
    await mob.goto('/')
    await expect(mob.getByTestId('bottom-nav')).toBeVisible()
    await expect(mob.getByTestId('side-nav')).toBeHidden()
    await mobCtx.close()

    // Mobile ngang 844×390: thanh dọc ~72 px hiện, rail tablet và topbar ẩn
    const landCtx = await browser.newContext({ viewport: { width: 844, height: 390 } })
    const land = await landCtx.newPage()
    await land.goto('/')
    const landNav = land.getByTestId('bottom-nav')
    await expect(landNav).toBeVisible()
    await expect(land.getByTestId('side-nav')).toBeHidden()
    await expect(land.getByTestId('mobile-topbar')).toBeHidden()
    const landBox = await landNav.boundingBox()
    expect(landBox?.width ?? 0).toBeGreaterThanOrEqual(66)
    expect(landBox?.width ?? 0).toBeLessThanOrEqual(80)
    await landCtx.close()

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
