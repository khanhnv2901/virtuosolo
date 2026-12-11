import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

/** v0.7.0 "Ôn tập" (SPEC §13): bước ôn trong buổi tập, nốt hay lệch, so sánh hai đoạn quay, tiêu đề tab theo ngôn ngữ. */

type Lang = 'vi' | 'en'
const LESSON_IDS = ['0.1', '0.2', '0.3', '1.1', '1.2', '1.3', '1.4', '2.1', '2.2', '2.3', '2.4', '2.5', '3.1', '3.2', '3.3', '3.4', '3.5', '3.6', '4.1', '4.2', '4.3', '4.4', '4.5', '5.1']
const EX = 'a-string-a-b'

/** Đang học Chặng 5 (bài 5.2), bài tập Chặng 3 đến hạn ôn (hộp 3), Si4 ngón 2 thường thấp 14 cent. */
async function seed(page: Page, lang: Lang = 'vi', theme: 'light' | 'dark' = 'light') {
  await page.addInitScript(
    ([l, th, ids, ex]) => {
      if (localStorage.getItem('virtuosolo.progress')) return
      const run = { accuracy: 0.8, bpm: 60, date: '2026-05-01' }
      localStorage.setItem(
        'virtuosolo.progress',
        JSON.stringify({
          state: {
            version: 3,
            lessons: Object.fromEntries((ids as string[]).map((id) => [id, { checks: [], completedAt: '2026-01-01T00:00:00Z' }])),
            sessions: [],
            settings: { theme: th, a4: 440, tolGood: 10, tolNear: 25, lang: l, sessionMinutes: 20, exerciseFeedback: 'self', latencyOffsetMs: 0, startStage: null },
            exercises: {
              [ex as string]: {
                runs: 3,
                best: run,
                last: run,
                tendency: {},
                history: [run],
                review: { box: 3, due: '2026-01-01' },
                tendencyAvg: { '71:A:2': { mean: -14, n: 5 }, '69:A:0': { mean: 3, n: 9 } },
              },
            },
            log: [],
            unlockAll: false,
          },
          version: 3,
        }),
      )
    },
    [lang, theme, LESSON_IDS, EX] as const,
  )
}

/** `scope`: chỉ quét một vùng (Gương đang quay có đường gióng SVG gắn aria-label sẵn từ trước, ngoài phạm vi v0.7). */
async function axe(page: Page, scope?: string) {
  const builder = new AxeBuilder({ page })
  const results = await (scope ? builder.include(scope) : builder).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
  return results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)
}

test.describe('Bước ôn trong buổi tập (SPEC §13.3)', () => {
  test('bài Chặng 3 đến hạn khi đang học Chặng 5 → Hôm nay có bước "Ôn · lần 3" (chữ, không chỉ màu)', async ({ page }) => {
    await seed(page)
    await page.goto('/')
    const badge = page.getByTestId('review-badge')
    await expect(badge).toHaveText('Ôn · lần 3')
    await expect(page.getByTestId('today-session')).toContainText('Ôn lại')
    // bắt đầu buổi tập: bước ôn mở đúng bài tập, kèm ?buoi=
    await page.getByRole('button', { name: 'Bắt đầu buổi tập' }).click()
    await page.goto('/')
    const reviewStep = page.getByTestId('today-session').locator('li', { has: badge })
    await reviewStep.getByRole('link', { name: /Mở/ }).click()
    await expect(page).toHaveURL(new RegExp(`/luyen-tap/${EX}\\?buoi=`))
  })

  test('chưa đến hạn thì không có bước ôn', async ({ page }) => {
    await seed(page)
    await page.addInitScript(() => {
      const raw = JSON.parse(localStorage.getItem('virtuosolo.progress') ?? '{}')
      raw.state.exercises['a-string-a-b'].review.due = '2999-01-01'
      localStorage.setItem('virtuosolo.progress', JSON.stringify(raw))
    })
    await page.goto('/')
    await expect(page.getByTestId('today-session')).toBeVisible()
    await expect(page.getByTestId('review-badge')).toHaveCount(0)
  })

  test('thư viện bài tập có nhãn "Đến hạn ôn"', async ({ page }) => {
    await seed(page)
    await page.goto('/luyen-tap')
    await expect(page.getByTestId('due-badge')).toHaveCount(1)
    await expect(page.getByTestId('due-badge')).toHaveText('Đến hạn ôn')
  })

  test('English: nhãn ôn và đến hạn', async ({ page }) => {
    await seed(page, 'en')
    await page.goto('/')
    await expect(page.getByTestId('review-badge')).toHaveText('Review · round 3')
    await page.goto('/luyen-tap')
    await expect(page.getByTestId('due-badge')).toHaveText('Due for review')
  })
})

test.describe('Nốt hay lệch (SPEC §13.4)', () => {
  test('Tiến độ: thường thấp 14 cent, gợi ý ngựa đàn, nốt dây buông lệch ít không hiện; "Luyện nốt này" mở Âm nền đúng nốt', async ({ page }) => {
    await seed(page)
    await page.goto('/tien-do')
    const section = page.getByTestId('tendency-section')
    await expect(section).toContainText('↑ thường thấp 14 cent')
    await expect(section).toContainText('Dời ngón một chút về phía ngựa đàn.')
    await expect(section).toContainText('ngón 2')
    await expect(section.getByRole('listitem')).toHaveCount(1)
    await section.getByRole('link', { name: /Luyện nốt này/ }).click()
    await expect(page).toHaveURL(/\/cong-cu\/drone\?not=71$/)
    await expect(page.getByText(/Si4 · 493/)).toBeVisible()
    await expect(page.getByTestId('drone-practice-tip')).toContainText('đập')
  })

  test('Âm nền bỏ qua tham số sai', async ({ page }) => {
    await page.goto('/cong-cu/drone?not=abc')
    await expect(page.getByText(/La4 · 440/)).toBeVisible()
    await expect(page.getByTestId('drone-practice-tip')).toHaveCount(0)
    await page.goto('/cong-cu/drone?not=20')
    await expect(page.getByText(/La4 · 440/)).toBeVisible()
    await page.goto('/cong-cu/drone?not=88')
    await expect(page.getByText(/Mi6 · 1318/)).toBeVisible()
  })

  test('báo cáo sau lượt chơi hiện nốt hay lệch qua nhiều lượt', async ({ page }) => {
    await seed(page)
    await page.goto(`/luyen-tap/${EX}`)
    await expect(page.locator('.score-view svg')).toBeVisible({ timeout: 15_000 })
    await page.getByLabel('Tốc độ').focus()
    await page.getByLabel('Tốc độ').press('End')
    await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Bạn nghe thấy nốt nào chưa chuẩn?' })).toBeVisible({ timeout: 30_000 })
    await page.getByRole('button', { name: 'Bỏ qua, xem báo cáo' }).click()
    const section = page.getByTestId('report-tendency')
    await expect(section).toContainText('thường thấp 14 cent')
    await expect(section).toContainText('về phía ngựa đàn')
    expect(await axe(page)).toEqual([])
  })

  test('English: chữ và gợi ý', async ({ page }) => {
    await seed(page, 'en')
    await page.goto('/tien-do')
    const section = page.getByTestId('tendency-section')
    await expect(section).toContainText('↑ usually flat by 14 cents')
    await expect(section).toContainText('Nudge the finger slightly toward the bridge.')
  })

  test('chưa đủ dữ liệu → câu mời chơi thêm', async ({ page }) => {
    await seed(page)
    await page.addInitScript(() => {
      const raw = JSON.parse(localStorage.getItem('virtuosolo.progress') ?? '{}')
      raw.state.exercises['a-string-a-b'].tendencyAvg = { '71:A:2': { mean: -14, n: 2 } }
      localStorage.setItem('virtuosolo.progress', JSON.stringify(raw))
    })
    await page.goto('/tien-do')
    await expect(page.getByTestId('tendency-section')).toContainText('Chơi thêm vài lượt để thấy nốt nào hay lệch')
  })
})

test.describe('axe trên các màn đã đổi (vi/en, sáng/tối, 375/1280)', () => {
  for (const viewport of [
    { width: 375, height: 812 },
    { width: 1280, height: 800 },
  ]) {
    for (const [lang, theme] of [
      ['vi', 'light'],
      ['en', 'dark'],
    ] as const) {
      test(`${viewport.width}px ${lang} ${theme}`, async ({ page }) => {
        await page.setViewportSize(viewport)
        await page.emulateMedia({ colorScheme: theme })
        await seed(page, lang, theme)
        for (const path of ['/', '/luyen-tap', '/tien-do', '/cong-cu/drone?not=71']) {
          await page.goto(path)
          await expect(page.locator('main h1, main h2').first()).toBeVisible()
          expect(await axe(page), path).toEqual([])
        }
      })
    }
  }
})

test.describe('So sánh hai đoạn tự quay (SPEC §13.5)', () => {
  async function record(page: Page, seconds = 1.6) {
    await page.getByTestId('record-start').click()
    await expect(page.getByTestId('recording-badge')).toBeVisible({ timeout: 10_000 })
    await page.waitForTimeout(seconds * 1000)
    await page.getByTestId('record-stop').click()
  }

  test('hai đoạn: phát song song, một đoạn có tiếng tại một lúc, trên/dưới ở 375 px và cạnh nhau ở 1280 px', async ({ page }) => {
    test.setTimeout(90_000)
    await page.goto('/cong-cu/guong')
    await expect(page.getByTestId('compare-open')).toHaveCount(0)
    await page.getByTestId('camera-start').click()
    await expect(page.getByTestId('mirror-video')).toBeVisible()
    await record(page)
    await expect(page.getByTestId('clip-video')).toBeVisible({ timeout: 10_000 })
    await expect(page.getByTestId('compare-open')).toHaveCount(0) // mới có một đoạn
    await record(page, 2.2)
    await expect(page.getByTestId('compare-open')).toBeVisible({ timeout: 10_000 })
    await expect(page.getByTestId('compare-memory-note')).toHaveText('Đoạn quay chỉ nằm trên máy, mất khi rời trang.')

    // đang phát một đoạn ở trình phát đơn → mở so sánh phải dừng/gỡ nó (không có hai nguồn tiếng cùng lúc)
    await page.getByTestId('clip-play').click()
    await expect.poll(() => page.getByTestId('clip-video').evaluate((v: HTMLVideoElement) => v.currentTime), { timeout: 10_000 }).toBeGreaterThan(0)
    await page.getByTestId('compare-open').click()
    await expect(page.getByTestId('compare')).toBeVisible()
    const v0 = page.getByTestId('compare-video-0')
    const v1 = page.getByTestId('compare-video-1')
    await expect(v0).toBeVisible()
    await expect(v1).toBeVisible()
    await expect(page.getByTestId('compare-caption-0')).toHaveText(/^Đoạn \d · \d{2}:\d{2}$/)
    await expect(page.getByTestId('compare-caption-1')).toHaveText(/^Đoạn \d · \d{2}:\d{2}$/)
    await expect(page.getByTestId('clip-video')).toHaveCount(0) // trình phát đơn đã gỡ: không có tiếng thứ ba

    // bố cục
    for (const [width, side] of [
      [1280, true],
      [375, false],
    ] as const) {
      await page.setViewportSize({ width, height: 900 })
      const a = (await v0.boundingBox())!
      const b = (await v1.boundingBox())!
      if (side) expect(Math.abs(a.y - b.y)).toBeLessThan(4)
      else expect(b.y).toBeGreaterThan(a.y + a.height - 4)
    }
    await page.setViewportSize({ width: 1280, height: 900 })

    // phát cả hai
    await page.getByTestId('compare-play').click()
    await expect.poll(() => v0.evaluate((v: HTMLVideoElement) => v.currentTime), { timeout: 10_000 }).toBeGreaterThan(0.2)
    await expect.poll(() => v1.evaluate((v: HTMLVideoElement) => v.currentTime), { timeout: 10_000 }).toBeGreaterThan(0.2)
    // một đoạn có tiếng, đoạn kia tắt
    expect(await v0.evaluate((v: HTMLVideoElement) => v.muted)).toBe(false)
    expect(await v1.evaluate((v: HTMLVideoElement) => v.muted)).toBe(true)
    await page.getByRole('radio', { name: /^Đoạn \d · \d{2}:\d{2}$/ }).nth(1).click()
    expect(await v0.evaluate((v: HTMLVideoElement) => v.muted)).toBe(true)
    expect(await v1.evaluate((v: HTMLVideoElement) => v.muted)).toBe(false)

    // tốc độ chung
    await page.getByRole('radio', { name: '0,5×' }).click()
    expect(await v0.evaluate((v: HTMLVideoElement) => v.playbackRate)).toBe(0.5)
    expect(await v1.evaluate((v: HTMLVideoElement) => v.playbackRate)).toBe(0.5)

    // dừng chung
    await page.getByTestId('compare-play').click()
    await expect(v0).toHaveJSProperty('paused', true)
    await expect(v1).toHaveJSProperty('paused', true)
    // tua chung 5 giây: đoạn ngắn hơn dừng ở cuối
    await page.getByRole('button', { name: 'Tới 5 giây' }).click()
    const t0 = await v0.evaluate((v: HTMLVideoElement) => v.currentTime)
    const t1 = await v1.evaluate((v: HTMLVideoElement) => v.currentTime)
    expect(t0).toBeGreaterThan(0.5)
    expect(t1).toBeGreaterThan(0.5)

    expect(await axe(page, '[data-testid="compare"]')).toEqual([])

    // đóng so sánh: các video so sánh biến mất
    await page.getByTestId('compare-close').click()
    await expect(page.getByTestId('compare')).toHaveCount(0)
    await expect(page.getByTestId('clip-video')).toBeVisible()
  })

  test('rời Gương thì mọi track dừng (quy ước cũ vẫn giữ khi có so sánh)', async ({ page }) => {
    test.setTimeout(90_000)
    await page.addInitScript(() => {
      const w = window as unknown as { __streams: MediaStream[] }
      w.__streams = []
      const md = navigator.mediaDevices
      const orig = md.getUserMedia.bind(md)
      md.getUserMedia = async (c?: MediaStreamConstraints) => {
        const s = await orig(c)
        w.__streams.push(s)
        return s
      }
    })
    await page.goto('/cong-cu/guong')
    await page.getByTestId('camera-start').click()
    await expect(page.getByTestId('mirror-video')).toBeVisible()
    await record(page)
    await record(page)
    await page.getByTestId('compare-open').click()
    await expect(page.getByTestId('compare')).toBeVisible()
    await page.getByRole('link', { name: /Cài đặt/ }).first().click()
    await expect(page).toHaveURL(/\/cai-dat$/)
    // Dừng track diễn ra trong bước dọn dẹp khi rời trang (bất đồng bộ), nên chờ như các test Gương khác.
    await expect
      .poll(() => page.evaluate(() => (window as unknown as { __streams: MediaStream[] }).__streams.flatMap((s) => s.getTracks()).filter((t) => t.readyState === 'live').length), { timeout: 5_000 })
      .toBe(0)
  })
})

test.describe('Tiêu đề tab theo ngôn ngữ (SPEC §13.6)', () => {
  test('tải lại trang sâu: tiêu đề tab là tiêu đề của trang, không bị tiêu đề chung ghi đè', async ({ page }) => {
    for (const [path, title] of [
      ['/tien-do', 'Tiến độ — Virtuosolo'],
      ['/cai-dat', 'Cài đặt — Virtuosolo'],
      ['/luyen-tap', 'Thư viện bài tập — Virtuosolo'],
    ] as const) {
      for (let i = 0; i < 3; i++) {
        await page.goto(path)
        await expect(page.locator('main h1')).toBeVisible()
        await page.waitForTimeout(600) // đủ lâu để lượt nạp ngôn ngữ (nếu có) kịp ghi đè
        await expect(page).toHaveTitle(title)
      }
    }
    await page.addInitScript(() => localStorage.setItem('virtuosolo.progress', JSON.stringify({ state: { version: 3, lessons: {}, sessions: [], settings: { lang: 'en' }, exercises: {}, log: [] }, version: 3 })))
    await page.goto('/tien-do')
    await page.waitForTimeout(600)
    await expect(page).toHaveTitle('Progress — Virtuosolo')
  })

  test('đổi ngôn ngữ → tiêu đề tab đổi ngay, không cần chuyển trang', async ({ page }) => {
    await page.goto('/cai-dat')
    await expect(page).toHaveTitle('Cài đặt — Virtuosolo')
    await page.getByRole('radio', { name: 'English' }).click()
    await expect(page).toHaveTitle('Settings — Virtuosolo')
    await page.getByRole('radio', { name: 'Tiếng Việt' }).click()
    await expect(page).toHaveTitle('Cài đặt — Virtuosolo')
  })
})
