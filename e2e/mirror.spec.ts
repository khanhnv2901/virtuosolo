import { expect, test, type Page } from '@playwright/test'

/** Theo dõi mọi stream do getUserMedia trả về để kiểm tra track đã dừng chưa. */
async function trackStreams(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __streams: MediaStream[]; __denyVideo?: boolean }
    w.__streams = []
    const md = navigator.mediaDevices
    const orig = md.getUserMedia.bind(md)
    md.getUserMedia = async (c?: MediaStreamConstraints) => {
      if (c?.video && w.__denyVideo) throw new DOMException('denied', 'NotAllowedError')
      const s = await orig(c)
      w.__streams.push(s)
      return s
    }
  })
}

const liveTracks = (page: Page) =>
  page.evaluate(() => (window as unknown as { __streams: MediaStream[] }).__streams.flatMap((s) => s.getTracks()).filter((t) => t.readyState === 'live').length)

async function openMirror(page: Page) {
  await page.goto('/cong-cu/guong')
  await page.getByTestId('camera-start').click()
  const video = page.getByTestId('mirror-video')
  await expect(video).toBeVisible()
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.videoWidth), { timeout: 15_000 }).toBeGreaterThan(0)
  return video
}

test.describe('Gương camera (camera giả của Chromium)', () => {
  test('hiện video đã lật gương, có đường gióng', async ({ page }) => {
    const video = await openMirror(page)
    await expect(video).toHaveAttribute('data-flipped', 'true')
    expect(await video.evaluate((v) => getComputedStyle(v).transform)).toBe('matrix(-1, 0, 0, 1, 0, 0)')
    await expect(page.getByTestId('guide-axis')).toBeVisible()
    await expect(page.getByTestId('guide-shoulders')).toBeVisible()
    // tắt lật → video trở lại bình thường
    await page.getByRole('switch', { name: 'Lật gương' }).click()
    await expect(video).toHaveAttribute('data-flipped', 'false')
  })

  test('kéo đường gióng bằng bàn phím: mũi tên dịch, Shift + mũi tên xoay', async ({ page }) => {
    await openMirror(page)
    const g = page.getByTestId('guide-shoulders')
    await g.focus()
    await expect(g).toHaveAttribute('data-x', '50')
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowDown')
    await expect(g).toHaveAttribute('data-x', '54')
    await expect(g).toHaveAttribute('data-y', '40')
    await page.keyboard.press('Shift+ArrowRight')
    await page.keyboard.press('Shift+ArrowRight')
    await expect(g).toHaveAttribute('data-angle', '4')
    await page.getByTestId('guides-reset').click()
    await expect(page.getByTestId('guide-shoulders')).toHaveAttribute('data-angle', '0')
  })

  test('kéo bằng chuột: núm xoay đổi góc, đường dịch chuyển', async ({ page }) => {
    await openMirror(page)
    const handle = page.getByTestId('rotate-axis')
    const box = await handle.boundingBox()
    if (!box) throw new Error('không thấy núm xoay')
    const cx = box.x + box.width / 2
    const cy = box.y + box.height / 2
    await page.mouse.move(cx, cy)
    await page.mouse.down()
    await page.mouse.move(cx + 80, cy - 10, { steps: 5 })
    await page.mouse.up()
    const angle = Number(await page.getByTestId('guide-axis').getAttribute('data-angle'))
    expect(angle).not.toBe(90)
  })

  test('quay 2 giây → phát lại được → đánh dấu checklist còn sau khi tải lại', async ({ page }) => {
    await openMirror(page)
    await page.getByTestId('record-start').click()
    await expect(page.getByTestId('countdown')).toBeVisible()
    await expect(page.getByTestId('recording-badge')).toBeVisible({ timeout: 10_000 })
    await page.waitForTimeout(2200)
    await page.getByTestId('record-stop').click()

    const clip = page.getByTestId('clip-video')
    await expect(clip).toBeVisible({ timeout: 10_000 })
    await expect(clip).toHaveAttribute('data-mirrored', 'true')
    await expect(page.getByTestId('clip-download').first()).toHaveAttribute('download', /\.(webm|mp4)$/)
    await page.getByTestId('clip-play').click()
    await expect.poll(() => clip.evaluate((v: HTMLVideoElement) => v.currentTime), { timeout: 10_000 }).toBeGreaterThan(0)

    // chọn bài 1.2 để lấy checklist và đánh dấu một mục
    await page.getByLabel('Chọn bài để lấy checklist').selectOption('1.2')
    const checklist = page.getByTestId('mirror-checklist')
    await expect(checklist).toBeVisible()
    await checklist.getByText('Tôi tựa hàm vào đệm cằm, không ép cằm xuống.').click()
    await expect(checklist.getByRole('checkbox', { name: /Tôi tựa hàm/ })).toBeChecked()

    await page.reload()
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('virtuosolo.progress') ?? '{}').state.lessons['1.2'].checks as string[])
    expect(stored).toContain('jaw-not-chin')
    // đoạn quay không được lưu: sau khi tải lại không còn đoạn nào (chỉ ở bộ nhớ)
    await expect(page.getByTestId('clip-video')).toHaveCount(0)
    expect(await page.evaluate(() => Object.keys(localStorage).join(','))).not.toMatch(/clip|video/i)
  })

  test('đoạn quay xem được ngay trong bài học cạnh checklist của bài đó', async ({ page }) => {
    await page.addInitScript(() => {
      if (!localStorage.getItem('virtuosolo.progress')) localStorage.setItem('virtuosolo.progress', JSON.stringify({ state: { unlockAll: true }, version: 0 }))
    })
    await page.goto('/hoc/1.2')
    const section = page.getByRole('region', { name: /^Công cụ: / })
    await section.getByTestId('camera-start').click()
    await expect(section.getByTestId('mirror-video')).toBeVisible()
    await section.getByTestId('record-start').click()
    await expect(section.getByTestId('recording-badge')).toBeVisible({ timeout: 10_000 })
    await page.waitForTimeout(1500)
    await section.getByTestId('record-stop').click()
    await expect(section.getByTestId('clip-video')).toBeVisible({ timeout: 10_000 })
    // bài nhúng sẵn → không có hộp chọn bài, checklist là của 1.2
    await expect(section.getByLabel('Chọn bài để lấy checklist')).toHaveCount(0)
    await expect(section.getByTestId('mirror-checklist')).toContainText('Checklist bài: 1.2 · Đặt đàn lên vai')
  })

  test('rời trang thì track camera (và micro) dừng; tắt camera cũng dừng', async ({ page }) => {
    await trackStreams(page)
    await openMirror(page)
    expect(await liveTracks(page)).toBeGreaterThan(0)
    await page.getByTestId('camera-stop').click()
    await expect.poll(() => liveTracks(page)).toBe(0)

    await page.getByTestId('camera-start').click()
    await expect(page.getByTestId('mirror-video')).toBeVisible()
    expect(await liveTracks(page)).toBeGreaterThan(0)
    await page.getByRole('navigation', { name: 'Điều hướng chính' }).first().getByRole('link', { name: 'Học' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Học violin' })).toBeVisible()
    await expect.poll(() => liveTracks(page)).toBe(0)
  })

  test('quay xong thì micro cũng được trả lại (không còn track live)', async ({ page }) => {
    await trackStreams(page)
    await openMirror(page)
    await page.getByTestId('record-start').click()
    await expect(page.getByTestId('recording-badge')).toBeVisible({ timeout: 10_000 })
    await page.waitForTimeout(1200)
    await page.getByTestId('record-stop').click()
    await expect(page.getByTestId('clip-video')).toBeVisible({ timeout: 10_000 })
    const audioLive = await page.evaluate(() =>
      (window as unknown as { __streams: MediaStream[] }).__streams.flatMap((s) => s.getAudioTracks()).filter((t) => t.readyState === 'live').length,
    )
    expect(audioLive).toBe(0)
  })

  test('từ chối quyền camera hiện hướng dẫn bật lại', async ({ page }) => {
    await trackStreams(page)
    await page.addInitScript(() => {
      ;(window as unknown as { __denyVideo: boolean }).__denyVideo = true
    })
    await page.goto('/cong-cu/guong')
    await page.getByTestId('camera-start').click()
    const alert = page.getByRole('alert')
    await expect(alert).toContainText('Camera đang bị chặn')
    await expect(alert).toContainText('ổ khoá')
    await expect(page.getByRole('button', { name: 'Thử lại' })).toBeVisible()
  })

  test('không có yêu cầu mạng ra ngoài khi dùng gương', async ({ page }) => {
    const external: string[] = []
    page.on('request', (r) => {
      const u = new URL(r.url())
      if (!['localhost', '127.0.0.1'].includes(u.hostname) && u.protocol.startsWith('http')) external.push(r.url())
    })
    await openMirror(page)
    await page.getByTestId('record-start').click()
    await expect(page.getByTestId('recording-badge')).toBeVisible({ timeout: 10_000 })
    await page.waitForTimeout(1000)
    await page.getByTestId('record-stop').click()
    await expect(page.getByTestId('clip-video')).toBeVisible({ timeout: 10_000 })
    expect(external).toEqual([])
  })
})
