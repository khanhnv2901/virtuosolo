import { expect, test } from './fixtures'
import { seedProgress } from './support'
import { buildVariant, serveSwitchable } from './support/twoBuilds'

// Hai lần build khác nội dung (SPEC §15.2). Dựng hai bản production nên chỉ chạy ở Chromium (tiết kiệm thời gian CI;
// cơ chế service worker giống nhau ở mọi trình duyệt).
test.describe('cập nhật phiên bản (SPEC §15.2)', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'dựng hai bản build; SW update chỉ kiểm ở Chromium')
  test.describe.configure({ mode: 'serial' })
  test.setTimeout(240_000)

  const PORT = 4174
  const ORIGIN = `http://127.0.0.1:${PORT}`
  let dirA = ''
  let dirB = ''
  let host!: ReturnType<typeof serveSwitchable>
  let built = false

  test.beforeAll(({ browserName }) => {
    if (browserName !== 'chromium') return // các test bên dưới bị bỏ qua
    built = true
    dirA = buildVariant('e2e-A')
    dirB = buildVariant('e2e-B')
    host = serveSwitchable(dirA, PORT)
  })
  test.afterAll(async () => {
    if (built) await host.close()
  })

  test('bản mới hiện thông báo không chặn, không tự tải lại; bấm Tải lại thì chạy bản mới và còn nguyên tiến độ', async ({ page }) => {
    await seedProgress(page, { unlockAll: true, lessons: { '0.1': { checks: ['a'], completedAt: '2026-01-02T08:00:00.000Z' } } })
    await page.goto(`${ORIGIN}/cai-dat`)
    await expect(page.getByText('Ngày build e2e-A')).toBeVisible()
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready
    })
    await page.reload()
    await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true)
    await expect(page.getByTestId('update-notice')).toHaveCount(0)

    // Phát hành bản B rồi để trình duyệt kiểm tra cập nhật.
    host.setRoot(dirB)
    await page.evaluate(() => {
      ;(window as unknown as { __alive: number }).__alive = 1
    })
    await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.getRegistration()
      await reg?.update()
    })
    const notice = page.getByTestId('update-notice')
    await expect(notice).toBeVisible({ timeout: 30_000 })
    await expect(page.getByTestId('update-region')).toHaveAttribute('role', 'status')
    await expect(notice.getByRole('button', { name: /Tải lại/ })).toBeVisible()
    // Không tự tải lại: dấu trong trang vẫn còn, và vẫn là bản A.
    await page.waitForTimeout(1500)
    expect(await page.evaluate(() => (window as unknown as { __alive?: number }).__alive)).toBe(1)
    await expect(page.getByText('Ngày build e2e-A')).toBeVisible()

    // Ở màn hình đang tập: thông báo vẫn hiện, nhắc đừng tải lại lúc này, và vẫn không tự tải.
    await page.evaluate(() => {
      history.pushState({}, '', '/luyen-tap/open-a-quarters')
      dispatchEvent(new PopStateEvent('popstate'))
    })
    await expect(page.getByRole('heading', { level: 1, name: 'Dây La buông, nốt đen' })).toBeVisible()
    await expect(notice).toContainText('chỉ tải lại khi tập xong')
    await page.waitForTimeout(1000)
    expect(await page.evaluate(() => (window as unknown as { __alive?: number }).__alive)).toBe(1)

    // Đóng được.
    await notice.getByRole('button', { name: /Để sau/ }).click()
    await expect(notice).toHaveCount(0)
  })

  test('bấm Tải lại chạy bản mới, dữ liệu còn nguyên', async ({ page }) => {
    await seedProgress(page, { unlockAll: true, lessons: { '0.1': { checks: ['a'], completedAt: '2026-01-02T08:00:00.000Z' } } })
    host.setRoot(dirA)
    // Hồ sơ mới = service worker mới, bắt đầu lại từ bản A.
    await page.goto(`${ORIGIN}/cai-dat`)
    await expect(page.getByText('Ngày build e2e-A')).toBeVisible()
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready
    })
    await page.reload()
    await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true)
    host.setRoot(dirB)
    await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.getRegistration()
      await reg?.update()
    })
    const notice = page.getByTestId('update-notice')
    await expect(notice).toBeVisible({ timeout: 30_000 })
    await notice.getByRole('button', { name: /Tải lại/ }).click()
    await expect(page.getByText('Ngày build e2e-B')).toBeVisible({ timeout: 30_000 })
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('virtuosolo.progress') ?? '{}').state.lessons['0.1'].completedAt as string)
    expect(stored).toBe('2026-01-02T08:00:00.000Z')
  })

  test('hai tab: tab A bấm Tải lại thì tab B (đang tập) KHÔNG tự tải lại, chỉ hiện nhắc', async ({ page, context }) => {
    const seed = { unlockAll: true, lessons: { '0.1': { checks: ['a'], completedAt: '2026-01-02T08:00:00.000Z' } } }
    await seedProgress(page, seed)
    host.setRoot(dirA)
    const a = page
    await a.goto(`${ORIGIN}/cai-dat`)
    await expect(a.getByText('Ngày build e2e-A')).toBeVisible()
    await a.evaluate(async () => {
      await navigator.serviceWorker.ready
    })
    await a.reload()
    await expect.poll(() => a.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true)
    const b = await context.newPage()
    await seedProgress(b, seed)
    await b.goto(`${ORIGIN}/luyen-tap/open-a-quarters`)
    await expect(b.getByRole('heading', { level: 1, name: 'Dây La buông, nốt đen' })).toBeVisible()
    await expect.poll(() => b.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true)
    await b.evaluate(() => {
      ;(window as unknown as { __alive: number }).__alive = 1
    })

    host.setRoot(dirB)
    await a.evaluate(async () => {
      const reg = await navigator.serviceWorker.getRegistration()
      await reg?.update()
    })
    await expect(a.getByTestId('update-notice')).toBeVisible({ timeout: 30_000 })
    await expect(b.getByTestId('update-notice')).toBeVisible({ timeout: 30_000 })

    await a.getByTestId('update-notice').getByRole('button', { name: /Tải lại/ }).click()
    await expect(a.getByText('Ngày build e2e-B')).toBeVisible({ timeout: 30_000 })
    // Tab B không bị tải lại: dấu còn, thông báo đổi sang "đã chạy ở tab khác".
    await expect(b.getByTestId('update-notice')).toContainText('đã chạy ở tab khác', { timeout: 15_000 })
    await b.waitForTimeout(1500)
    expect(await b.evaluate(() => (window as unknown as { __alive?: number }).__alive)).toBe(1)
    // Nút Tải lại của tab B chỉ tải lại trang, và chạy bản mới.
    await b.getByTestId('update-notice').getByRole('button', { name: /Tải lại/ }).click()
    await expect(b.getByTestId('update-notice')).toHaveCount(0)
    await b.goto(`${ORIGIN}/cai-dat`)
    await expect(b.getByText('Ngày build e2e-B')).toBeVisible()
  })
})
