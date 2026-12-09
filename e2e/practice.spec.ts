import { expect, test, type Page } from '@playwright/test'

/** Đặt tempo cao nhất của bài để lượt chơi ngắn lại. */
async function maxTempo(page: Page) {
  const slider = page.getByLabel('Tốc độ')
  await slider.focus()
  await slider.press('End')
}

async function selectMode(page: Page, name: 'Nghe' | 'Nhìn' | 'Tự nghe') {
  await page.getByRole('radio', { name, exact: true }).click()
}

test.describe('trình chơi bài tập — micro giả 440 Hz', () => {
  test('"Tự nghe": không có dấu hiệu đúng/sai lúc chơi; báo cáo mọi nốt "chuẩn"; kết quả còn sau khi tải lại', async ({ page }) => {
    await page.goto('/luyen-tap/open-a-quarters')
    await expect(page.getByRole('heading', { level: 1, name: 'Dây La buông, nốt đen' })).toBeVisible()
    // bản nhạc (abcjs) đã vẽ
    await expect(page.locator('.score-view svg')).toBeVisible({ timeout: 15_000 })
    await expect(page.getByRole('radio', { name: 'Tự nghe', exact: true })).toHaveAttribute('aria-checked', 'true')
    await maxTempo(page)
    await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click()

    // đang chơi: con trỏ chạy, nhưng không lộ đúng/sai
    const cursorPlaying = page.locator('.score-view .abcjs-note.is-current')
    await expect(cursorPlaying).toHaveCount(1, { timeout: 15_000 })
    const main = page.locator('main')
    await expect(main).not.toContainText('✓')
    await expect(main).not.toContainText('cent')
    await expect(main).not.toContainText('Nốt cần chơi')
    await expect(page.getByText(/Đang nghe\. Chế độ "Tự nghe"/).first()).toBeVisible()

    // hỏi tự đánh giá trước khi xem báo cáo (có nút bỏ qua)
    await expect(page.getByRole('heading', { name: 'Bạn nghe thấy nốt nào chưa chuẩn?' })).toBeVisible({ timeout: 25_000 })
    await page.getByRole('button', { name: 'Bỏ qua, xem báo cáo' }).click()

    await expect(page.getByRole('heading', { name: 'Báo cáo lượt vừa rồi' })).toBeVisible()
    await expect(page.getByText('Trong 8 nốt: 8 chuẩn, 0 gần chuẩn.', { exact: true })).toBeVisible()
    await expect(page.getByText('100% nốt chuẩn hoặc gần chuẩn', { exact: true })).toBeVisible()
    await expect(page.getByText('Kết quả đã được lưu vào tiến độ.')).toBeVisible()

    // kết quả còn sau khi tải lại
    await page.reload()
    await expect(page.getByText(/Tốt nhất 100% ở 90 BPM/)).toBeVisible()
    await page.goto('/luyen-tap')
    await expect(page.getByRole('link', { name: /Dây La buông, nốt đen/ })).toContainText('Tốt nhất 100%')
  })

  test('bài có nốt khác La: báo "sai nốt" đúng các nốt Si, kèm nốt nghe được', async ({ page }) => {
    await page.goto('/luyen-tap/a-string-a-b')
    await expect(page.locator('.score-view svg')).toBeVisible({ timeout: 15_000 })
    await maxTempo(page)
    await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Bạn nghe thấy nốt nào chưa chuẩn?' })).toBeVisible({ timeout: 30_000 })
    // đánh dấu một nốt rồi xem báo cáo
    await page.getByRole('button', { name: /Nốt 2: Si4/ }).click()
    await page.getByRole('button', { name: 'Xem báo cáo', exact: true }).click()

    await expect(page.getByRole('heading', { name: 'Báo cáo lượt vừa rồi' })).toBeVisible()
    await expect(page.getByText('Bạn đánh dấu 1 nốt; 1 nốt trong đó máy cũng thấy cần chú ý')).toBeVisible()
    await page.getByText('Chi tiết từng nốt').click()
    const wrong = page.getByText('Si4: sai nốt (nghe ra La4)')
    await expect(wrong).toHaveCount(4)
    await expect(page.getByText('La4: chuẩn')).toHaveCount(5)
    // lời khuyên hành động duy nhất, nhắc ô nhịp và drone
    await expect(page.getByText(/Tập riêng ô 1 với drone La/)).toBeVisible()
    // ký hiệu bằng hình dạng: ✕ cho sai nốt, ✓ cho chuẩn
    await expect(page.locator('.score-view').getByText('✕').first()).toBeVisible()
    await expect(page.locator('.score-view').getByText('✓').first()).toBeVisible()
  })

  test('"Nhìn": có chỉ báo trực tiếp và nốt được tô kết quả ngay khi xong', async ({ page }) => {
    await page.goto('/luyen-tap/open-a-quarters')
    await expect(page.locator('.score-view svg')).toBeVisible({ timeout: 15_000 })
    await selectMode(page, 'Nhìn')
    await maxTempo(page)
    await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click()
    await expect(page.getByText(/Nốt cần chơi: La4/)).toBeVisible({ timeout: 15_000 })
    await expect(page.getByText('Chuẩn', { exact: true }).first()).toBeVisible({ timeout: 10_000 })
    // nốt đầu đã xong → có ký hiệu ✓ trên bản nhạc trước khi lượt kết thúc
    await expect(page.locator('.score-view').getByText('✓').first()).toBeVisible({ timeout: 10_000 })
    await expect(page.getByRole('heading', { name: 'Báo cáo lượt vừa rồi' })).toBeVisible({ timeout: 25_000 })
  })

  test('"Nghe": không xin quyền micro, phát bài mẫu rồi báo xong', async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __gum: number }
      w.__gum = 0
      const md = navigator.mediaDevices
      const orig = md.getUserMedia.bind(md)
      md.getUserMedia = (...args: Parameters<typeof md.getUserMedia>) => {
        w.__gum++
        return orig(...args)
      }
    })
    await page.goto('/luyen-tap/open-a-quarters')
    await expect(page.locator('.score-view svg')).toBeVisible({ timeout: 15_000 })
    await selectMode(page, 'Nghe')
    await maxTempo(page)
    await page.getByRole('button', { name: 'Nghe bài mẫu' }).click()
    await expect(page.locator('.score-view .abcjs-note.is-current')).toHaveCount(1, { timeout: 15_000 })
    await expect(page.getByText(/Bài mẫu đã phát xong/).first()).toBeVisible({ timeout: 25_000 })
    expect(await page.evaluate(() => (window as unknown as { __gum: number }).__gum)).toBe(0)
    await expect(page.getByRole('heading', { name: 'Báo cáo lượt vừa rồi' })).toHaveCount(0)
  })

  test('Dừng giữa chừng không lưu kết quả', async ({ page }) => {
    await page.goto('/luyen-tap/open-strings-up-down')
    await expect(page.locator('.score-view svg')).toBeVisible({ timeout: 15_000 })
    await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Dừng' })).toBeVisible()
    await page.getByRole('button', { name: 'Dừng' }).click()
    await expect(page.getByText(/Đã dừng\./)).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Báo cáo lượt vừa rồi' })).toHaveCount(0)
    const stored = await page.evaluate(() => localStorage.getItem('virtuosolo.progress'))
    expect(stored === null || !stored.includes('open-strings-up-down')).toBe(true)
  })

  test('bài học nhúng trình chơi (block exercise)', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('virtuosolo.progress', JSON.stringify({ state: { unlockAll: true }, version: 0 })))
    await page.goto('/hoc/3.1')
    await expect(page.getByRole('heading', { level: 1, name: 'Đặt ngón tay đầu tiên' })).toBeVisible()
    await expect(page.getByText('Bài tập có chấm').first()).toBeVisible()
    await expect(page.locator('.score-view svg').first()).toBeVisible({ timeout: 15_000 })
  })
})

test.describe('buổi tập hôm nay và nhật ký', () => {
  test('chạy hết một lượt và sinh một mục nhật ký', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Buổi tập hôm nay' })).toBeVisible()
    await page.getByRole('button', { name: 'Bắt đầu buổi tập' }).click()
    // bước 1: lên dây
    await expect(page).toHaveURL(/\/cong-cu\/len-day\?buoi=/)
    await expect(page.getByText('Đang trong buổi tập hôm nay').first()).toBeVisible()
    await page.getByRole('button', { name: 'Xong bước này, về buổi tập' }).click()
    // bước 2: bài học đang dở
    await expect(page.getByTestId('today-session')).toContainText('Xong')
    await page.getByRole('link', { name: /^Mở/ }).first().click()
    await expect(page).toHaveURL(/\/hoc\/0\.1\?buoi=/)
    await page.getByRole('button', { name: 'Xong bước này, về buổi tập' }).click()
    // kết thúc: cảm nhận + ghi chú
    await page.getByRole('button', { name: 'Kết thúc buổi tập' }).click()
    await page.getByRole('radio', { name: 'Vừa' }).click()
    await page.getByLabel('Ghi chú (tuỳ chọn)').fill('Vai hơi căng, mai thả lỏng hơn.')
    await page.getByRole('button', { name: 'Lưu vào nhật ký' }).click()
    await expect(page.getByTestId('today-finished')).toContainText('Đã ghi vào nhật ký')

    await page.goto('/tien-do')
    const log = page.getByRole('heading', { name: 'Nhật ký buổi tập' }).locator('..')
    await expect(log).toContainText('Cảm nhận: Vừa')
    await expect(log).toContainText('Vai hơi căng, mai thả lỏng hơn.')
    await expect(log).toContainText('Lên dây')
    await expect(log).toContainText('0.1 · Các bộ phận của đàn và vĩ')
    // vẫn còn sau khi tải lại (localStorage)
    await page.reload()
    await expect(page.getByText('Vai hơi căng, mai thả lỏng hơn.')).toBeVisible()
  })

  test('từ Chặng 3: khởi động → kỹ thuật → bài, có lời nhắc thả lỏng giữa các khối', async ({ page }) => {
    const done = ['0.1', '0.2', '0.3', '1.1', '1.2', '1.3', '1.4', '2.1', '2.2', '2.3', '2.4', '2.5']
    await page.addInitScript((ids) => {
      if (localStorage.getItem('virtuosolo.progress')) return
      const lessons = Object.fromEntries(ids.map((id) => [id, { checks: [], completedAt: '2026-01-01T00:00:00Z' }]))
      localStorage.setItem('virtuosolo.progress', JSON.stringify({ state: { version: 2, lessons, sessions: [], settings: { theme: 'system', a4: 440, tolGood: 10, tolNear: 25, lang: 'vi', sessionMinutes: 20, exerciseFeedback: 'self' }, exercises: {}, log: [], unlockAll: false }, version: 2 }))
    }, done)
    await page.goto('/')
    const session = page.getByTestId('today-session')
    await expect(session).toContainText('Khoảng 20 phút')
    for (const block of ['Khởi động', 'Kỹ thuật', 'Bài']) await expect(session.getByText(block, { exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Bắt đầu buổi tập' }).click()
    await expect(page).toHaveURL(/\/cong-cu\/len-day\?buoi=/)
    await page.getByRole('button', { name: 'Xong bước này, về buổi tập' }).click()
    await expect(page.getByText('Thả lỏng 30 giây').first()).toBeVisible()
  })
})

test.describe('dữ liệu V1 và cài đặt mới', () => {
  test('dữ liệu V1 trong localStorage được nâng cấp lên V2, không mất gì', async ({ page }) => {
    await page.addInitScript(() => {
      if (localStorage.getItem('virtuosolo.progress')) return
      localStorage.setItem(
        'virtuosolo.progress',
        JSON.stringify({
          state: {
            version: 1,
            lessons: { '0.1': { checks: ['a'], completedAt: '2026-01-01T00:00:00Z' } },
            sessions: [{ date: '2026-01-01', minutes: 25 }],
            settings: { theme: 'dark', a4: 442, tolGood: 8, tolNear: 20, lang: 'vi' },
            unlockAll: true,
          },
          version: 1,
        }),
      )
    })
    await page.goto('/cai-dat')
    await expect(page.getByRole('heading', { level: 1, name: 'Cài đặt' })).toBeVisible()
    await expect(page.getByText('442 Hz')).toBeVisible()
    await expect(page.getByRole('switch', { name: 'Mở khoá tất cả bài' })).toHaveAttribute('aria-checked', 'true')
    // cài đặt mới có giá trị mặc định
    await expect(page.getByRole('radio', { name: '15 phút' })).toHaveAttribute('aria-checked', 'true')
    await expect(page.getByRole('radio', { name: 'Tự nghe' })).toHaveAttribute('aria-checked', 'true')
    await page.getByRole('radio', { name: '20 phút' }).click()
    await page.goto('/tien-do')
    await expect(page.getByText('1/23')).toBeVisible()
    await expect(page.getByText(/25\s*(ph|phút)/).first()).toBeVisible()
    const stored = JSON.parse((await page.evaluate(() => localStorage.getItem('virtuosolo.progress'))) ?? '{}') as { version: number; state: { version: number; settings: { sessionMinutes: number; a4: number }; exercises: unknown; log: unknown[] } }
    expect(stored.version).toBe(2)
    expect(stored.state.version).toBe(2)
    expect(stored.state.settings).toMatchObject({ a4: 442, sessionMinutes: 20 })
    expect(stored.state.log).toEqual([])
  })

  test('xuất dữ liệu là V2 và nhập lại được cả V1 lẫn V2', async ({ page }) => {
    await page.goto('/cai-dat')
    const v1 = { version: 1, lessons: { '0.1': { checks: [], completedAt: '2026-01-01T00:00:00Z' } }, sessions: [{ date: '2026-01-01', minutes: 10 }], settings: { theme: 'light', a4: 441, tolGood: 10, tolNear: 25, lang: 'vi' } }
    await page.getByTestId('import-file').setInputFiles({ name: 'v1.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(v1)) })
    await expect(page.getByText('Đã nhập dữ liệu.')).toBeVisible()
    const downloadPromise = page.waitForEvent('download')
    await page.getByRole('button', { name: 'Xuất dữ liệu' }).click()
    const download = await downloadPromise
    const path = await download.path()
    const { readFileSync } = await import('node:fs')
    const exported = JSON.parse(readFileSync(path, 'utf8')) as { version: number; settings: { a4: number; sessionMinutes: number }; exercises: unknown; log: unknown }
    expect(exported.version).toBe(2)
    expect(exported.settings).toMatchObject({ a4: 441, sessionMinutes: 15 })
    expect(exported.exercises).toEqual({})
    expect(exported.log).toEqual([])
    // nhập lại bản V2 vừa xuất (ghi đè, có hỏi xác nhận)
    await page.getByTestId('import-file').setInputFiles({ name: 'v2.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(exported)) })
    await page.getByRole('button', { name: 'Thay thế bằng dữ liệu trong tệp' }).click()
    await expect(page.getByText('Đã nhập dữ liệu.')).toBeVisible()
  })
})

test.describe('bản đồ cần đàn ở màn 390 px', () => {
  test.use({ viewport: { width: 390, height: 844 } })
  test('vùng chạm các vị trí không chồng nhau và ≥ 44 px', async ({ page }) => {
    await page.goto('/cong-cu/can-dan')
    for (const pattern of ['2 cao', '2 thấp']) {
      await page.getByRole('radio', { name: pattern, exact: true }).click()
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
    }
  })
})

test.describe('giáo trình và thư viện', () => {
  test('Chặng 3–4 hết "sắp ra mắt"; có đề mục Chặng 5', async ({ page }) => {
    await page.goto('/hoc')
    await expect(page.getByText('3.1 · Đặt ngón tay đầu tiên')).toBeVisible()
    await expect(page.getByText('4.5 · Giai điệu tổng hợp')).toBeVisible()
    await expect(page.getByText('Chặng 5')).toBeVisible()
    await expect(page.getByText('Sắp ra mắt')).toHaveCount(1)
  })
  test('thư viện bài tập liệt kê theo chặng', async ({ page }) => {
    await page.goto('/luyen-tap')
    await expect(page.getByRole('heading', { level: 1, name: 'Thư viện bài tập' })).toBeVisible()
    await expect(page.getByRole('link', { name: /Ode an die Freude/ })).toBeVisible()
    await expect(page.getByRole('link', { name: /Frère Jacques/ })).toBeVisible()
    await page.goto('/luyen-tap/khong-co')
    await expect(page.getByRole('heading', { name: 'Không có bài tập này' })).toBeVisible()
  })
})
