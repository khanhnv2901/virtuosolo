import { expect, type Page } from '@playwright/test'

export interface SeedOptions {
  lang?: 'vi' | 'en'
  unlockAll?: boolean
  lessons?: Record<string, { checks: string[]; completedAt?: string }>
}

/** Ghi sẵn dữ liệu tiến độ vào localStorage trước khi trang nạp. */
export async function seedProgress(page: Page, opts: SeedOptions = {}): Promise<void> {
  await page.addInitScript(
    ({ lang, unlockAll, lessons }) => {
      if (localStorage.getItem('virtuosolo.progress')) return
      localStorage.setItem(
        'virtuosolo.progress',
        JSON.stringify({
          state: {
            version: 3,
            lessons,
            sessions: [],
            exercises: {},
            log: [],
            settings: { theme: 'light', a4: 440, tolGood: 10, tolNear: 25, lang, sessionMinutes: 15, exerciseFeedback: 'self', latencyOffsetMs: 0, startStage: null },
            unlockAll,
          },
          version: 3,
        }),
      )
    },
    { lang: opts.lang ?? 'vi', unlockAll: opts.unlockAll ?? true, lessons: opts.lessons ?? {} },
  )
}

/** Các trang chính dùng cho kiểm tra trợ năng/bố cục. */
export const MAIN_PAGES = ['/', '/hoc', '/hoc/0.1', '/hoc/2.2', '/cong-cu', '/cong-cu/len-day', '/cong-cu/metronome', '/cong-cu/drone', '/cong-cu/can-dan', '/luyen-tap', '/luyen-tap/open-a-quarters', '/cong-cu/guong', '/cong-cu/rung-ngon', '/tien-do', '/cai-dat', '/gioi-thieu'] as const

/** Trang đã dựng thật (không phải 404 / "không có bài học|bài tập này"), ở cả hai ngôn ngữ. */
export const NOT_FOUND_TITLE = /Không tìm thấy trang này|Page not found|Không có bài học này|Lesson not found|Không có bài tập này|Exercise not found/

export async function expectRendered(page: Page, path: string): Promise<void> {
  await expect(page.locator('main h1').first(), path).not.toHaveText(NOT_FOUND_TITLE)
}

/** CSS khoảng cách chữ theo WCAG 1.4.12. */
export const TEXT_SPACING_CSS = `
  * { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }
  p { margin-bottom: 2em !important; }
`

/** Cuộn ngang cấp tài liệu: số px tràn (0 = không tràn). */
export function horizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth))
}

/**
 * Phần tử bị cắt chữ: có `overflow` ẩn/cắt mà nội dung vượt hộp (ngang hoặc dọc). Bỏ qua SVG, phần tử ẩn cho trình đọc
 * màn hình (hộp ≤ 1 px) và các hộp cuộn có chủ đích (`overflow: auto|scroll`).
 */
export function clippedElements(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const out: string[] = []
    for (const el of document.querySelectorAll<HTMLElement>('body *')) {
      if (el.closest('svg, .sr-only, .sr-only-focusable, [aria-hidden="true"]')) continue
      const r = el.getBoundingClientRect()
      if (r.width <= 1 || r.height <= 1) continue
      const cs = getComputedStyle(el)
      if (cs.visibility === 'hidden' || cs.display === 'none') continue
      const hidesX = cs.overflowX === 'hidden' || cs.overflowX === 'clip'
      const hidesY = cs.overflowY === 'hidden' || cs.overflowY === 'clip'
      const text = (el.textContent ?? '').trim()
      if (text === '') continue
      if ((hidesX && el.scrollWidth > el.clientWidth + 1) || (hidesY && el.scrollHeight > el.clientHeight + 1)) {
        out.push(`${el.tagName.toLowerCase()}.${el.className.toString().slice(0, 60)} "${text.slice(0, 40)}"`)
      }
    }
    return out
  })
}

/** Firefox không nhận quyền "microphone" khi tạo context (ném "Unknown permission"); micro giả của nó tự được phép. */
export function micPermissions(browserName: string): 'microphone'[] {
  return browserName === 'firefox' ? [] : ['microphone']
}
