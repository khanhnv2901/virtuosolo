import { loadContentLanguage } from '../content/violin'
import { getLanguage, loadDictionary, t, type Lang } from '../i18n'

async function load(lang: Lang): Promise<void> {
  await Promise.all([loadDictionary(lang), loadContentLanguage(lang)])
}

/**
 * Áp dụng ngôn ngữ cho toàn app: nạp từ điển + giáo trình (mỗi ngôn ngữ là chunk riêng), rồi cập nhật `<html lang>` và
 * `<title>`. Nếu chunk của ngôn ngữ yêu cầu không nạp được (mạng chập chờn, chunk cũ sau khi triển khai) thì quay về tiếng
 * Việt thay vì để app trắng. Trả về ngôn ngữ thật sự đã áp dụng, hoặc `null` nếu không nạp được ngôn ngữ nào.
 */
export async function applyLanguage(lang: Lang): Promise<Lang | null> {
  let applied: Lang | null = null
  for (const candidate of lang === 'vi' ? (['vi'] as const) : ([lang, 'vi'] as const)) {
    try {
      await load(candidate)
      applied = candidate
      break
    } catch {
      /* thử ngôn ngữ kế */
    }
  }
  if (applied && typeof document !== 'undefined') {
    document.documentElement.lang = getLanguage()
    // Chỉ đặt tiêu đề chung khi trang chưa có tiêu đề riêng (h1); không ghi đè tiêu đề trang đã dựng xong.
    if (!document.querySelector('main h1')) document.title = t.app.documentTitle
  }
  return applied
}
