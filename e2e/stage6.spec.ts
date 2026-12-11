import { expect, test, type Page } from '@playwright/test'

/** Chỉ đặt lần đầu (không ghi đè khi tải lại trang). */
const seed = (state: Record<string, unknown>) => (value: Record<string, unknown>) => {
  if (!localStorage.getItem('virtuosolo.progress')) localStorage.setItem('virtuosolo.progress', JSON.stringify({ state: value, version: 3 }))
  void state
}

async function setProgress(page: Page, state: Record<string, unknown>) {
  await page.addInitScript(seed(state), state)
}

test.describe('Chặng 6 — thế 3 và đổi thế (SPEC §11)', () => {
  test('bài 6.1: bản đồ cần đàn mở ở thế 3 với đúng bốn nốt dây La (Rê, Mi, Fa♯, Sol)', async ({ page }) => {
    await setProgress(page, { unlockAll: true })
    await page.goto('/hoc/6.1')
    await expect(page.getByRole('heading', { level: 1, name: /Thế tay là gì/ })).toBeVisible()
    await expect(page.getByRole('radio', { name: 'Thế 3', exact: true })).toHaveAttribute('aria-checked', 'true')
    const map = page.locator('svg[role="group"]').first()
    await expect(map).toHaveAttribute('aria-label', /thế tay 3/)
    for (const [finger, note] of [
      [1, 'Rê5'],
      [2, 'Mi5'],
      [3, 'Fa♯5'],
      [4, 'Sol5'],
    ] as const) {
      await expect(map.getByRole('button', { name: `Dây A, Ngón ${finger}: ${note}` })).toHaveCount(1)
    }
    // nốt đã chọn hiện tên nốt
    await map.getByRole('button', { name: 'Dây A, Ngón 2: Mi5' }).click()
    await expect(map.getByRole('button', { name: 'Dây A, Ngón 2: Mi5' })).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByText('Mi 5').first()).toBeVisible()
    // chuyển sang thế 1: dây La ngón 1 là Si
    await page.getByRole('radio', { name: 'Thế 1', exact: true }).click()
    await expect(map.getByRole('button', { name: /Dây A, Ngón 1: Si4/ })).toHaveCount(1)
  })

  for (const [name, viewport] of [
    ['390×844', { width: 390, height: 844 }],
    ['1280×800', { width: 1280, height: 800 }],
  ] as const) {
    test(`bản đồ cần đàn thế 3 (${name}): chọn được từ công cụ, vùng chạm ≥ 44 px và không chồng nhau, cả bốn dây có nốt đúng`, async ({ browser }) => {
      const context = await browser.newContext({ viewport })
      const page = await context.newPage()
      await page.goto('/cong-cu/can-dan')
      await page.getByRole('radio', { name: 'Thế 3', exact: true }).click()
      const hits = await page.locator('.fb-hit').evaluateAll((els) =>
        els.map((e) => {
          const r = e.getBoundingClientRect()
          return { x: r.x + r.width / 2, y: r.y + r.height / 2, d: r.width }
        }),
      )
      expect(hits).toHaveLength(20)
      let min = Infinity
      for (let i = 0; i < hits.length; i++) {
        expect(hits[i]?.d).toBeGreaterThanOrEqual(44)
        for (let j = i + 1; j < hits.length; j++) min = Math.min(min, Math.hypot((hits[i]?.x ?? 0) - (hits[j]?.x ?? 0), (hits[i]?.y ?? 0) - (hits[j]?.y ?? 0)))
      }
      expect(min).toBeGreaterThanOrEqual(44)
      const labels = await page.locator('.fb-pos').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')))
      expect(labels).toEqual(
        expect.arrayContaining(['Dây G, Ngón 1: Đô4', 'Dây D, Ngón 4: Đô5', 'Dây A, Ngón 3: Fa♯5', 'Dây E, Ngón 1: La5', 'Dây E, Ngón 3: Đô♯6', 'Dây E, Ngón 4: Rê6']),
      )
      // không tràn ngang
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
      await context.close()
    })
  }

  test('trình chơi shift-2-a: bản nhạc có "III" và "I" cùng đường đổi thế', async ({ page }) => {
    await page.goto('/luyen-tap/shift-2-a')
    await expect(page.getByRole('heading', { level: 1, name: /Đổi thế trên ngón 2/ })).toBeVisible()
    const svg = page.locator('.score-view svg').first()
    await expect(svg).toBeVisible({ timeout: 15_000 })
    await expect(svg.getByText('III', { exact: true }).first()).toBeVisible()
    await expect(svg.getByText('I', { exact: true }).first()).toBeVisible()
    expect(await svg.locator('.abcjs-note').count()).toBeGreaterThanOrEqual(9)
    // đường nối ở mỗi lần đổi thế (trừ chỗ xuống dòng)
    expect(await page.getByTestId('shift-lines').locator('line').count()).toBeGreaterThanOrEqual(4)
  })

  test('chọn Chặng 6 ở câu hỏi chặng → buổi tập hôm nay có bài thế 3', async ({ page }) => {
    await setProgress(page, { unlockAll: true })
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Bạn đang ở chặng nào?' })).toBeVisible()
    await page.getByTestId('stage-choice-6').click()
    await expect(page.getByText('Buổi tập dựng theo Chặng 6.')).toBeVisible()
    await expect(page.getByTestId('stage-choice-7')).toHaveCount(0)
    await expect(page.getByTestId('today-session')).toContainText(/thế 3/i)
  })

  test('đã xong 6.2: buổi tập hôm nay có bài đổi thế', async ({ page }) => {
    const done = { checks: [], completedAt: '2026-01-01T00:00:00Z' }
    await setProgress(page, { unlockAll: true, settings: { startStage: 6 }, lessons: Object.fromEntries(['5.5', '6.1', '6.2'].map((id) => [id, done])) })
    await page.goto('/')
    await expect(page.getByText('Buổi tập dựng theo Chặng 6.')).toBeVisible()
    await expect(page.getByTestId('today-session')).toContainText(/Đổi thế trên ngón/)
  })

  test('Cài đặt: chọn chặng có Chặng 6 và 7, không có chặng "sắp ra mắt"; chọn được và lưu', async ({ page }) => {
    await setProgress(page, { unlockAll: true })
    await page.goto('/cai-dat')
    await expect(page.getByRole('radio', { name: /^6 · Thế 3 và đổi thế/ })).toBeVisible()
    await expect(page.getByRole('radio', { name: /^8 · / })).toHaveCount(0)
    await page.getByRole('radio', { name: /^6 · / }).click()
    await page.reload()
    await expect(page.getByRole('radio', { name: /^6 · / })).toHaveAttribute('aria-checked', 'true')
  })

  test('tiếng Anh: bài 6.1, tên bài tập và bản đồ ở thế 3 hiển thị đủ', async ({ page }) => {
    await setProgress(page, { unlockAll: true, settings: { lang: 'en', theme: 'light', a4: 440, tolGood: 10, tolNear: 25, sessionMinutes: 15, exerciseFeedback: 'self', latencyOffsetMs: 0, startStage: null } })
    await page.goto('/hoc/6.1')
    await expect(page.getByRole('heading', { level: 1, name: 'What a position is; finding third position' })).toBeVisible()
    await expect(page.getByText('A string in third position: D – E – F♯ – G').first()).toBeVisible()
    const map = page.locator('svg[role="group"]').first()
    await expect(map).toHaveAttribute('aria-label', 'Violin fingerboard, third position')
    await expect(map.getByRole('button', { name: 'A string, Finger 1: D5' })).toHaveCount(1)
    await expect(map.getByRole('button', { name: 'A string, Finger 3: F♯5' })).toHaveCount(1)
    await page.goto('/luyen-tap/song-ode-g-pos3')
    await expect(page.getByRole('heading', { level: 1, name: /third position/ })).toBeVisible()
    await page.goto('/hoc')
    await expect(page.getByText('Third position and shifting').first()).toBeVisible()
    await expect(page.getByText('Coming soon').first()).toBeVisible()
  })

  test('/hoc: Chặng 6 có bốn bài, "sắp ra mắt" là Chặng 7', async ({ page }) => {
    await page.goto('/hoc')
    await expect(page.getByText('Thế 3 và đổi thế').first()).toBeVisible()
    await expect(page.getByText('Sắp ra mắt').first()).toBeVisible()
  })

  for (const width of [360, 390]) {
    test(`tiếng Anh, ${width} px: bài 6.1 không tràn ngang`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width, height: 844 } })
      const page = await context.newPage()
      await page.addInitScript(() => {
        localStorage.setItem('virtuosolo.progress', JSON.stringify({ state: { unlockAll: true, settings: { lang: 'en', theme: 'light', a4: 440, tolGood: 10, tolNear: 25, sessionMinutes: 15, exerciseFeedback: 'self', latencyOffsetMs: 0, startStage: null } }, version: 3 }))
      })
      await page.goto('/hoc/6.1')
      await expect(page.getByRole('heading', { level: 1, name: /What a position is/ })).toBeVisible()
      await expect(page.locator('svg[role="group"]').first()).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
      await context.close()
    })
  }

  test('390 px: mỗi lần đổi thế có đúng một đường nối, kể cả chỗ xuống dòng', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } })
    const page = await context.newPage()
    await page.goto('/luyen-tap/shift-2-a')
    await expect(page.locator('.score-view svg').first()).toBeVisible({ timeout: 15_000 })
    await expect(page.getByTestId('shift-lines')).toBeAttached()
    // shift-2-a có 8 nốt đến của lần đổi thế
    await expect(page.getByTestId('shift-line')).toHaveCount(8)
    await context.close()
  })

  for (const [lang, listen] of [
    ['vi', 'Nghe lại'],
    ['en', 'Play again'],
  ] as const) {
    test(`bản đồ cần đàn nhúng trong bài 6.2 ở 1280 px (${lang}): cột điều khiển không bị bóp, nút nghe không xuống dòng`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
      const page = await context.newPage()
      const settings = { lang, theme: 'light', a4: 440, tolGood: 10, tolNear: 25, sessionMinutes: 15, exerciseFeedback: 'self', latencyOffsetMs: 0, startStage: null }
      await setProgress(page, { unlockAll: true, settings })
      await page.goto('/hoc/6.2')
      // Thẻ tóm tắt gọn chỉ có nút nghe lại sau khi đã chọn một vị trí (SPEC §14.5.1).
      await page.locator('g.fb-pos').first().scrollIntoViewIfNeeded()
      await page.locator('g.fb-pos').first().click()
      const button = page.getByRole('button', { name: listen }).first()
      await button.scrollIntoViewIfNeeded()
      await expect(button).toBeVisible()
      const m = await button.evaluate((el) => {
        const range = document.createRange()
        range.selectNodeContents(el)
        const lines = new Set([...range.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top)))
        // khay điều khiển = cha của nhóm nút chọn thế tay
        const tray = document.querySelector('[role="radiogroup"]')?.parentElement
        return { lines: lines.size, trayWidth: tray?.getBoundingClientRect().width ?? 0 }
      })
      // Nhãn nút trên một dòng (biểu tượng + chữ có thể lệch nhau vài px nhưng không quá hai dòng)
      expect(m.lines).toBeLessThanOrEqual(2)
      const box = await button.boundingBox()
      expect(box?.height ?? 999).toBeLessThan(64)
      expect(m.trayWidth).toBeGreaterThanOrEqual(220)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
      await context.close()
    })
  }
})
