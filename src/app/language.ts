import { loadContentLanguage } from '../content/violin'
import { getLanguage, loadDictionary, t, type Lang } from '../i18n'

/**
 * Áp dụng ngôn ngữ cho toàn app: nạp từ điển + giáo trình (tiếng Anh nằm ở chunk riêng, chỉ nạp khi cần),
 * rồi cập nhật `<html lang>` và `<title>`.
 */
export async function applyLanguage(lang: Lang): Promise<void> {
  await Promise.all([loadDictionary(lang), loadContentLanguage(lang)])
  if (typeof document !== 'undefined') {
    document.documentElement.lang = getLanguage()
    document.title = t.app.documentTitle
  }
}
