import { expect, test } from './fixtures'
import { micPermissions } from './support'

const unlockAll = () => localStorage.setItem('virtuosolo.progress', JSON.stringify({ state: { unlockAll: true }, version: 0 }))

test.describe('bản đồ cần đàn', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('dây buông được chọn có nền đặc (chữ đọc được); nhãn "Ngựa đàn" nằm dưới cần', async ({ page }) => {
    await page.goto('/cong-cu/can-dan')
    // thanh chọn thế đẩy cần đàn xuống thấp hơn: cuộn dòng dây buông lên giữa màn hình để không bị thanh điều hướng dưới che
    await page.locator('.fb-pos').first().evaluate((e) => e.scrollIntoView({ block: 'center' }))
    await page.locator('.fb-pos').first().click({ force: true })
    const fill = await page.locator('.fb-pos').first().locator('circle').nth(2).getAttribute('fill')
    expect(fill).toBe('var(--c-accent)')
    const labelTop = await page.getByText(/Ngựa đàn/).evaluate((e) => e.getBoundingClientRect().top)
    const linesBottom = await page.locator('svg[role="group"] line').evaluateAll((ls) => Math.max(...ls.map((l) => l.getBoundingClientRect().bottom)))
    expect(labelTop).toBeGreaterThanOrEqual(linesBottom - 1)
  })

  test('chạm một vị trí hiện nốt đã chọn ngay trong màn hình, có nút nghe lại', async ({ page }) => {
    await page.goto('/cong-cu/can-dan')
    await page.getByRole('button', { name: /Dây A, Ngón 3: Rê5/ }).click()
    const summary = page.getByRole('group', { name: 'Nốt đã chọn' })
    await expect(summary).toBeInViewport()
    await expect(summary).toContainText('Rê')
    await expect(summary.getByRole('button', { name: 'Nghe lại' })).toBeEnabled()
  })

  test('một điểm dừng tab; mũi tên di chuyển giữa dây và ngón', async ({ page }) => {
    await page.goto('/cong-cu/can-dan')
    await expect(page.locator('.fb-pos[tabindex="0"]')).toHaveCount(1)
    await page.locator('.fb-pos[tabindex="0"]').focus()
    const label = () => page.evaluate(() => document.activeElement?.getAttribute('aria-label'))
    const first = await label()
    await page.keyboard.press('ArrowRight')
    const right = await label()
    expect(right).not.toBe(first)
    await page.keyboard.press('ArrowDown')
    const down = await label()
    expect(down).not.toBe(right)
    await page.keyboard.press('ArrowLeft')
    await page.keyboard.press('ArrowUp')
    expect(await label()).toBe(first)
    await expect(page.locator('.fb-pos[tabindex="0"]')).toHaveCount(1)
  })
})

test.describe('bản đồ cần đàn — nằm ngang', () => {
  test.use({ viewport: { width: 844, height: 390 } })
  test('cột bản đồ vừa màn hình và tự cuộn dọc (giữ nguyên tỉ lệ để vùng chạm đủ lớn)', async ({ page }) => {
    await page.goto('/cong-cu/can-dan')
    const svg = page.locator('svg[role="group"]')
    const holder = svg.locator('xpath=..')
    const hb = await holder.boundingBox()
    expect(hb).not.toBeNull()
    expect((hb?.y ?? 0) + (hb?.height ?? 999)).toBeLessThanOrEqual(390)
    const scrolls = await holder.evaluate((e) => e.scrollHeight > e.clientHeight + 4 && getComputedStyle(e).overflowY === 'auto')
    expect(scrolls).toBe(true)
    // không cuộn cả trang theo chiều ngang
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
  })
})

test.describe('drone', () => {
  for (const [name, viewport] of [
    ['390×844', { width: 390, height: 844 }],
    ['844×390', { width: 844, height: 390 }],
  ] as const) {
    test(`nút "Bật drone" nhìn thấy không cần cuộn (${name})`, async ({ page }) => {
      await page.setViewportSize(viewport)
      await page.goto('/cong-cu/drone')
      await expect(page.getByRole('button', { name: 'Bật drone' })).toBeInViewport({ ratio: 1 })
    })
  }

  test('chọn nhanh theo dây buông có aria-pressed; có nút quay lại Công cụ; chỉ báo đang phát', async ({ page }) => {
    await page.goto('/cong-cu/drone')
    await expect(page.getByRole('button', { name: 'A (La)' })).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByRole('button', { name: 'D (Rê)' })).toHaveAttribute('aria-pressed', 'false')
    await page.getByRole('button', { name: 'D (Rê)' }).click()
    await expect(page.getByRole('button', { name: 'D (Rê)' })).toHaveAttribute('aria-pressed', 'true')
    await page.getByRole('button', { name: 'Bật drone' }).click()
    await expect(page.locator('[data-playing="true"]')).toBeVisible()
    await page.getByRole('link', { name: /Công cụ/ }).first().click()
    await expect(page.getByRole('heading', { level: 1, name: 'Công cụ' })).toBeVisible()
  })

  test('không dùng biểu tượng loa cho drone ở trang Công cụ', async ({ page }) => {
    await page.goto('/cong-cu')
    const drone = page.getByRole('link', { name: /Drone/ })
    await expect(drone.locator('svg path[d^="M5 9.5"]')).toHaveCount(0)
  })
})

test.describe('tuner', () => {
  test('chế độ Nghe ẩn nút âm mẫu 3 giây; chế độ Nhìn chỉ phát một âm mẫu tại một thời điểm', async ({ page }) => {
    await page.goto('/cong-cu/len-day')
    // Ở chế độ Nhìn: bật âm mẫu dây Rê rồi dây La thì chỉ một âm mẫu đang dừng được
    await page.getByRole('button', { name: /âm mẫu dây Rê/ }).click()
    await expect(page.getByRole('button', { name: 'Dừng âm mẫu' })).toHaveCount(1)
    // Chuyển sang Nghe: dừng âm mẫu 3 giây và ẩn các nút âm mẫu 3 giây
    await page.getByRole('radio', { name: 'Nghe', exact: true }).click()
    await expect(page.getByRole('button', { name: /âm mẫu dây/ })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Dừng âm mẫu' })).toHaveCount(0)
    await page.getByRole('button', { name: 'Bật âm nền' }).click()
    await expect(page.getByRole('button', { name: 'Tắt âm nền' })).toBeVisible()
    await page.getByRole('button', { name: /^D Rê · D4$/ }).click()
    await expect(page.getByRole('button', { name: 'Tắt âm nền' })).toBeVisible()
  })

  test('lời giới thiệu theo từng chế độ', async ({ page }) => {
    await page.goto('/cong-cu/len-day')
    await expect(page.getByText(/Kim sẽ cho biết/)).toBeVisible()
    await page.getByRole('radio', { name: 'Tự nghe', exact: true }).click()
    await expect(page.getByText(/Kim ẩn khi bạn chơi/)).toBeVisible()
    await page.getByRole('radio', { name: 'Nghe', exact: true }).click()
    await expect(page.getByText(/Chọn một dây rồi bật âm nền/)).toBeVisible()
    await expect(page.getByText(/Kim sẽ cho biết/)).toHaveCount(0)
  })

  test('tự nhận dây: chạm thẻ dây chuyển sang chọn tay với dây đó', async ({ page }) => {
    await page.goto('/cong-cu/len-day')
    await expect(page.getByRole('radio', { name: 'Tự nhận dây' })).toHaveAttribute('aria-checked', 'true')
    await page.getByRole('button', { name: /Sol · G3 — chọn dây/ }).click()
    await expect(page.getByRole('radio', { name: 'Chọn dây', exact: true })).toHaveAttribute('aria-checked', 'true')
    await expect(page.getByRole('button', { name: /^G Sol · G3$/ })).toHaveAttribute('aria-pressed', 'true')
  })
})

test.describe('metronome', () => {
  test('chạm lần đầu có phản hồi; có nhịp "Không nhấn"', async ({ page }) => {
    await page.goto('/cong-cu/metronome')
    await page.getByRole('button', { name: 'Chạm theo nhịp' }).click()
    await expect(page.getByText('Chạm tiếp theo nhịp…')).toBeVisible()
    await page.getByRole('button', { name: 'Chạm theo nhịp' }).click()
    await expect(page.getByText('Đã chạm 2 lần')).toBeVisible()
    await page.getByRole('radio', { name: 'Không nhấn' }).click()
    await expect(page.getByRole('radio', { name: 'Không nhấn' })).toHaveAttribute('aria-checked', 'true')
    await page.getByRole('button', { name: 'Bắt đầu' }).click()
    await expect(page.getByRole('img', { name: /Phách \d trên 4/ })).toBeVisible({ timeout: 5000 })
    await page.getByRole('button', { name: 'Dừng' }).click()
  })
})

test.describe('công cụ nhúng trong bài học', () => {
  test('nút "Dừng" nổi khi metronome đang phát mà đã cuộn khỏi màn hình', async ({ page }) => {
    await page.addInitScript(unlockAll)
    await page.goto('/hoc/2.4')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await page.getByRole('button', { name: 'Bắt đầu' }).first().click()
    await expect(page.getByTestId('floating-stop')).toHaveCount(0)
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    const stop = page.getByTestId('floating-stop')
    await expect(stop).toBeVisible()
    await expect(stop).toHaveAccessibleName('Dừng metronome') // nói rõ nó dừng cái gì
    const box = await stop.boundingBox()
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44)
    await stop.click()
    await expect(stop).toHaveCount(0)
    await page.evaluate(() => window.scrollTo(0, 0))
    await expect(page.getByRole('button', { name: 'Bắt đầu' }).first()).toBeVisible()
  })
})

test.describe('vòng rà soát cuối: bản đồ cần đàn ngang, metronome, tuner ổn định', () => {
  for (const [name, viewport] of [
    ['844×390', { width: 844, height: 390 }],
    ['768×1024', { width: 768, height: 1024 }],
    ['1280×800', { width: 1280, height: 800 }],
  ] as const) {
  test(`bản đồ cần đàn ${name}: vùng chạm ≥ 44 px, không chồng nhau, số ngón ≥ 12 px`, async ({ browser }) => {
    const context = await browser.newContext({ viewport })
    const page = await context.newPage()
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
      // chữ số ngón: cỡ chữ thật (px) = fontSize viewBox × tỉ lệ
      const digit = await page.locator('.fb-pos + g text').first().evaluate((e) => {
        const svg = (e as SVGTextElement).ownerSVGElement as SVGSVGElement
        const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width
        return Number(e.getAttribute('font-size')) * scale
      })
      expect(digit).toBeGreaterThanOrEqual(12)
    }
    await context.close()
  })
  }

  for (const [name, viewport] of [
    ['390×844', { width: 390, height: 844 }],
    ['844×390', { width: 844, height: 390 }],
  ] as const) {
    test(`metronome ${name}: nút Bắt đầu thấy ngay khi mở trang, không bị thanh điều hướng che`, async ({ browser }) => {
      const context = await browser.newContext({ viewport })
      const page = await context.newPage()
      await page.goto('/cong-cu/metronome')
      const start = page.getByRole('button', { name: 'Bắt đầu', exact: true })
      await expect(start).toBeInViewport({ ratio: 1 })
      const box = await start.boundingBox()
      const nav = await page.getByRole('navigation', { name: 'Điều hướng chính' }).last().boundingBox()
      if (box && nav && viewport.width < 500) expect(box.y + box.height).toBeLessThanOrEqual(nav.y + 1)
      await context.close()
    })
  }

  for (const [name, viewport] of [
    ['390×844', { width: 390, height: 844 }],
    ['844×390', { width: 844, height: 390 }],
    ['1280×800', { width: 1280, height: 800 }],
  ] as const) {
    test(`tuner ${name}: khối bốn dây không nhảy khi đổi chế độ`, async ({ browser }) => {
      const context = await browser.newContext({ viewport })
      const page = await context.newPage()
      await page.goto('/cong-cu/len-day')
      const tops: number[] = []
      for (const m of ['Nhìn', 'Tự nghe', 'Nghe']) {
        await page.getByRole('radio', { name: m, exact: true }).click()
        await page.waitForTimeout(100)
        tops.push(await page.getByRole('region', { name: /Bốn dây/ }).evaluate((e) => e.getBoundingClientRect().top + window.scrollY))
      }
      expect(Math.max(...tops) - Math.min(...tops)).toBeLessThanOrEqual(2)
      await context.close()
    })
  }

  for (const [lang, label] of [
    ['vi', 'Bật micro'],
    ['en', 'Turn on microphone'],
  ] as const) {
    test(`tuner 390×844 (${lang}): nút "${label}" nằm trọn phía trên thanh điều hướng dưới`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: lang === 'vi' ? 'vi-VN' : 'en-US' })
      const page = await context.newPage()
      await page.goto('/cong-cu/len-day')
      const btn = page.getByRole('button', { name: label })
      await expect(btn).toBeVisible()
      const box = await btn.boundingBox()
      const nav = await page.getByRole('navigation', { name: lang === 'vi' ? 'Điều hướng chính' : 'Main navigation' }).last().boundingBox()
      expect(box).not.toBeNull()
      expect(nav).not.toBeNull()
      expect((box?.y ?? 999) + (box?.height ?? 999)).toBeLessThanOrEqual((nav?.y ?? 0) + 1)
      await context.close()
    })
  }

  const TUNER_LIVE = {
    vi: { on: 'Bật micro', off: 'Tắt micro', strings: /Bốn dây/, look: 'Nhìn', self: 'Tự nghe' },
    en: { on: 'Turn on microphone', off: 'Turn off microphone', strings: /strings/i, look: 'Look', self: 'By ear' },
  } as const
  for (const lang of ['vi', 'en'] as const) {
    for (const [name, viewport] of [
      ['1280×800', { width: 1280, height: 800 }],
      ['844×390', { width: 844, height: 390 }],
      ['390×844', { width: 390, height: 844 }],
    ] as const) {
      test(`tuner ${name} (${lang}) sau khi bật micro: bốn dây ổn định khi đổi Nhìn ↔ Tự nghe${name === '390×844' ? '' : ', nằm trọn trong màn hình'}`, async ({ browser, browserName }) => {
        const L = TUNER_LIVE[lang]
        const context = await browser.newContext({ viewport, locale: lang === 'vi' ? 'vi-VN' : 'en-US', permissions: micPermissions(browserName) })
        const page = await context.newPage()
        await page.goto('/cong-cu/len-day')
        await page.getByRole('button', { name: L.on }).click()
        await expect(page.getByRole('button', { name: L.off })).toBeVisible()
        await page.waitForTimeout(600)
        const strings = page.getByRole('region', { name: L.strings })
        const tops: number[] = []
        for (const m of [L.look, L.self, L.look]) {
          await page.getByRole('radio', { name: m, exact: true }).click()
          await page.waitForTimeout(300)
          const box = await strings.boundingBox()
          expect(box).not.toBeNull()
          tops.push((box?.y ?? 0) + (await page.evaluate(() => window.scrollY)))
          if (name !== '390×844') expect((box?.y ?? 999) + (box?.height ?? 999)).toBeLessThanOrEqual(viewport.height)
        }
        expect(Math.max(...tops) - Math.min(...tops)).toBeLessThanOrEqual(1)
        await context.close()
      })
    }
  }
})
