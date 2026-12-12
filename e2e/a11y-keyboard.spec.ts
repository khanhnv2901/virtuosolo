import { expect, test } from './fixtures'

test.describe('bàn phím và tiêu điểm', () => {
  test('liên kết "Bỏ qua" là điểm dừng Tab đầu tiên và chuyển tiêu điểm vào nội dung chính', async ({ page }) => {
    await page.goto('/cong-cu/metronome')
    // React dựng sau sự kiện load: chờ trang dựng xong (có h1) rồi mới bấm Tab, nếu không Tab rơi vào khoảng trống.
    await expect(page.locator('main h1')).toBeVisible()
    await page.keyboard.press('Tab')
    const skip = page.getByRole('link', { name: 'Bỏ qua điều hướng, đến nội dung' })
    await expect(skip).toBeFocused()
    await expect(skip).toBeInViewport()
    await page.keyboard.press('Enter')
    await expect(page.locator('main#main')).toBeFocused()
  })

  test('đổi trang bằng điều hướng: tiêu đề tab theo trang, tiêu điểm về h1', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/')
    await page.getByRole('navigation', { name: /Điều hướng chính/ }).getByRole('link', { name: 'Công cụ' }).click()
    const h1 = page.getByRole('heading', { level: 1 })
    await expect(h1).toBeFocused()
    const title = await page.title()
    expect(title).toContain((await h1.textContent()) ?? '???')
    await page.goto('/cong-cu/can-dan')
    await expect(page).toHaveTitle(/Bản đồ cần đàn/)
  })

  test('tiếng Anh: html lang và tiêu đề trang đổi theo ngôn ngữ', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('virtuosolo.progress', JSON.stringify({ state: { version: 3, lessons: {}, sessions: [], settings: { theme: 'system', a4: 440, tolGood: 10, tolNear: 25, lang: 'en', sessionMinutes: 20, exerciseFeedback: 'self', latencyOffsetMs: 0, startStage: null }, exercises: {}, log: [], unlockAll: false }, version: 3 }))
    })
    await page.goto('/cong-cu/metronome')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page).toHaveTitle(/Metronome — Virtuosolo/)
  })

  test('hộp xác nhận xoá dữ liệu: Esc đóng và trả tiêu điểm về nút mở', async ({ page }) => {
    await page.goto('/cai-dat')
    await page.getByRole('button', { name: 'Xoá toàn bộ dữ liệu' }).click()
    const box = page.getByTestId('confirm-box')
    await expect(box).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(box).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Xoá toàn bộ dữ liệu' })).toBeFocused()
  })

  test('metronome: nút bắt đầu/dừng dùng được bằng Space, tên nút đổi theo trạng thái', async ({ page }) => {
    await page.goto('/cong-cu/metronome')
    const start = page.getByRole('button', { name: 'Bắt đầu' })
    await start.focus()
    await page.keyboard.press('Space')
    await expect(page.getByRole('button', { name: 'Dừng' })).toBeFocused()
    await page.keyboard.press('Space')
    await expect(page.getByRole('button', { name: 'Bắt đầu' })).toBeFocused()
  })

  test('mọi điểm dừng Tab trong Cài đặt có vòng focus nhìn thấy', async ({ page }) => {
    await page.goto('/cai-dat')
    await page.keyboard.press('Tab')
    for (let i = 0; i < 25; i++) {
      await page.keyboard.press('Tab')
      const ok = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null
        if (!el || el === document.body) return true
        const cs = getComputedStyle(el)
        return cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2
      })
      expect(ok).toBe(true)
    }
  })
})

test.describe('vùng đọc trực tiếp có tiết lưu', () => {
  /** Đếm số lần nội dung vùng aria-live thay đổi trong `ms` mili giây. */
  async function countChanges(page: import('@playwright/test').Page, selector: string, ms: number): Promise<number> {
    return page.evaluate(
      ([sel, dur]) =>
        new Promise<number>((resolve) => {
          const el = document.querySelector(sel as string)
          if (!el) return resolve(-1)
          let n = 0
          const mo = new MutationObserver(() => n++)
          mo.observe(el, { childList: true, characterData: true, subtree: true })
          setTimeout(() => {
            mo.disconnect()
            resolve(n)
          }, dur as number)
        }),
      [selector, ms] as const,
    )
  }

  test('tuner: vùng aria-live đổi tối đa ~1 lần mỗi 1,5 giây', async ({ page }) => {
    await page.goto('/cong-cu/len-day')
    await page.getByRole('button', { name: 'Bật micro' }).click()
    await expect(page.getByRole('button', { name: /La · A4 — chọn dây để lên dây — đang nhận/ })).toBeVisible({ timeout: 15_000 })
    await page.evaluate(() => {
      document.querySelectorAll('[aria-live="polite"]').forEach((e, i) => e.setAttribute('data-live-probe', String(i)))
    })
    const changes = await countChanges(page, '[data-live-probe="0"]', 6000)
    expect(changes).toBeGreaterThanOrEqual(0)
    expect(changes).toBeLessThanOrEqual(5)
  })

  test('máy đo rung ngón: vùng aria-live không bị cập nhật dồn dập', async ({ page }) => {
    await page.goto('/cong-cu/rung-ngon')
    await page.getByRole('button', { name: 'Bật micro' }).click()
    await expect(page.getByTestId('vibrato-note')).toContainText('La4', { timeout: 15_000 })
    await page.evaluate(() => {
      document.querySelector('main [aria-live="polite"]')?.setAttribute('data-live-probe', '1')
    })
    const changes = await countChanges(page, '[data-live-probe="1"]', 6000)
    expect(changes).toBeGreaterThanOrEqual(0)
    expect(changes).toBeLessThanOrEqual(5)
  })

  // Hai vùng thông báo của app (cập nhật, âm thanh) luôn có sẵn nhưng rỗng; chỉ cần số phách không nằm trong vùng nào khác.
  test('metronome: số phách không nằm trong vùng đọc trực tiếp', async ({ page }) => {
    await page.goto('/cong-cu/metronome')
    await expect(page.locator('main :is([aria-live="polite"], [aria-live="assertive"], [role="status"]):not([data-testid="update-region"], [data-testid="audio-region"])')).toHaveCount(0)
  })
})
