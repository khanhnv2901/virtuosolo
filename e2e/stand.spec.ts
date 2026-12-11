import { expect, test, type Page } from '@playwright/test'

const STORAGE_KEY = 'virtuosolo.progress'

async function maxTempo(page: Page) {
  const slider = page.getByLabel('Tốc độ', { exact: true })
  await slider.focus()
  await slider.press('End')
}

async function ready(page: Page, id: string) {
  await page.goto(`/luyen-tap/${id}`)
  await expect(page.locator('.score-view svg')).toBeVisible({ timeout: 15_000 })
}

const startButton = (page: Page) => page.getByRole('button', { name: /^(Bắt đầu|Chơi lại)$/ })
const stopButton = (page: Page) => page.getByRole('button', { name: 'Dừng', exact: true })

async function history(page: Page, id: string): Promise<number> {
  return page.evaluate(
    ([key, ex]) => {
      const raw = JSON.parse(localStorage.getItem(key as string) ?? '{}') as { state?: { exercises?: Record<string, { history: unknown[] }> } }
      return raw.state?.exercises?.[ex as string]?.history.length ?? 0
    },
    [STORAGE_KEY, id],
  )
}

test.describe('v0.8 — chờ trước khi bắt đầu', () => {
  test('chờ 3 giây: đếm ngược lớn hiện rồi mới đếm vào; lưu vào cài đặt; dừng giữa chừng được', async ({ page }) => {
    await ready(page, 'open-a-quarters')
    await maxTempo(page)
    await page.getByRole('radio', { name: '3 giây', exact: true }).click()
    await expect.poll(() => page.evaluate((k) => (JSON.parse(localStorage.getItem(k) ?? '{}') as { state?: { settings?: { startDelaySec?: number } } }).state?.settings?.startDelaySec, STORAGE_KEY)).toBe(3)

    await startButton(page).click()
    const count = page.getByTestId('start-delay-count')
    await expect(count).toHaveText('3')
    // vùng lịch sự đọc đếm ngược, không ngắt lời
    await expect(page.locator('[role="status"][aria-live="polite"]')).toContainText('Bắt đầu sau')
    // chưa đếm vào trong lúc chờ
    await expect(page.locator('.score-view .abcjs-note.is-current')).toHaveCount(0)
    await expect(count).toHaveText(/^[12]$/, { timeout: 4_000 })
    // hết chờ → đếm vào, con trỏ chạy
    await expect(page.getByTestId('start-delay-overlay')).toHaveCount(0, { timeout: 5_000 })
    await expect(page.locator('.score-view .abcjs-note.is-current')).toHaveCount(1, { timeout: 15_000 })
    await stopButton(page).click()

    // dừng trong lúc chờ → không vào nhịp
    await startButton(page).click()
    await expect(page.getByTestId('start-delay-count')).toBeVisible()
    await stopButton(page).click()
    await expect(page.getByTestId('start-delay-overlay')).toHaveCount(0)
    await page.waitForTimeout(3_500)
    await expect(page.locator('.score-view .abcjs-note.is-current')).toHaveCount(0)
    await expect(stopButton(page)).toHaveCount(0)
  })
})

test.describe('v0.8 — phím tắt', () => {
  test('Space bắt đầu và dừng; PageDown bắt đầu; PageUp dừng; Space không chạy khi tiêu điểm ở ô chọn', async ({ page }) => {
    await ready(page, 'open-a-quarters')
    await maxTempo(page)
    await expect(page.getByTestId('shortcuts')).toContainText('Space')

    await page.locator('body').click({ position: { x: 5, y: 5 } })
    await page.keyboard.press('Space')
    await expect(stopButton(page)).toBeVisible({ timeout: 15_000 })
    await page.keyboard.press('Space')
    await expect(stopButton(page)).toHaveCount(0)

    await page.keyboard.press('PageDown')
    await expect(stopButton(page)).toBeVisible({ timeout: 15_000 })
    await page.keyboard.press('PageUp')
    await expect(stopButton(page)).toHaveCount(0)

    // tiêu điểm ở ô chọn số ngón / ô nhập: phím không bị bắt (Space chỉ bật/tắt ô đánh dấu)
    const fingers = page.getByRole('checkbox', { name: 'Hiện số ngón' })
    await fingers.focus()
    await page.keyboard.press('Space')
    await expect(fingers).not.toBeChecked()
    await page.keyboard.press('ArrowRight')
    await page.waitForTimeout(800)
    await expect(stopButton(page)).toHaveCount(0)
  })
})

test.describe('v0.8 — lặp một đoạn', () => {
  test('"Luyện ô này" từ báo cáo lặp đúng ô ở tempo chậm hơn; hai vòng rồi dừng không thêm history', async ({ page }) => {
    await ready(page, 'a-string-a-b')
    await maxTempo(page)
    await startButton(page).click()
    await expect(page.getByRole('heading', { name: 'Bạn nghe thấy nốt nào chưa chuẩn?' })).toBeVisible({ timeout: 40_000 })
    await page.getByRole('button', { name: 'Bỏ qua, xem báo cáo' }).click()
    await expect(page.getByText(/Tập riêng ô 1 với drone La/)).toBeVisible()
    expect(await history(page, 'a-string-a-b')).toBe(1)

    await page.getByRole('button', { name: 'Luyện ô này', exact: true }).click()
    const status = page.getByTestId('loop-status')
    await expect(status).toContainText('Vòng 1 · ô 1 ·')
    const bpm = Number(/(\d+) BPM/.exec((await status.textContent()) ?? '')?.[1])
    // tempo gợi ý = tempo lúc chơi (đã đặt cao nhất) − 10, đúng như câu gợi ý
    const max = Number(await page.getByLabel('Tốc độ', { exact: true }).getAttribute('max'))
    expect(bpm).toBe(max - 10)

    // chỉ các nốt trong ô 1 được chơi; ngoài đoạn mờ đi
    await expect(page.locator('.score-view .abcjs-note.is-current')).toHaveCount(1, { timeout: 15_000 })
    await expect.poll(() => page.locator('.score-view .abcjs-note').evaluateAll((els) => els.filter((e) => (e as SVGElement).style.opacity === '0.3').length)).toBeGreaterThan(0)

    // sang vòng 2 (không đóng micro), báo cáo ngắn của vòng 1
    await expect(status).toContainText('Vòng 2', { timeout: 30_000 })
    await expect(page.getByTestId('loop-report')).toContainText('Vòng 1 (ô 1)')
    await stopButton(page).click()
    await expect(stopButton(page)).toHaveCount(0)

    expect(await history(page, 'a-string-a-b')).toBe(1)
    const stored = await page.evaluate(
      (k) => (JSON.parse(localStorage.getItem(k) ?? '{}') as { state?: { exercises?: Record<string, { runs: number; tendencyAvg?: Record<string, { n: number }> }> } }).state?.exercises?.['a-string-a-b'],
      STORAGE_KEY,
    )
    expect(stored?.runs).toBe(1)
    // vòng lặp vẫn góp vào độ lệch (nốt La4 trên dây La, ngón 0 ở ô 1)
    const total = Object.values(stored?.tendencyAvg ?? {}).reduce((s, v) => s + v.n, 0)
    expect(total).toBeGreaterThan(1)
  })

  test('chọn ô tự do rồi "Lặp đoạn này"', async ({ page }) => {
    await ready(page, 'a-string-a-b')
    await maxTempo(page)
    await page.getByTestId('loop-from').selectOption('2')
    await page.getByTestId('loop-to').selectOption('3')
    await expect(page.getByTestId('loop-to')).toHaveValue('3')
    await page.getByTestId('loop-start').click()
    await expect(page.getByTestId('loop-status')).toContainText('ô 2–3', { timeout: 15_000 })
    await stopButton(page).click()
  })
})
