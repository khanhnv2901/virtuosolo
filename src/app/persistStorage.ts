import { useProgress } from '../store/progress'

export const ASKED_KEY = 'virtuosolo.persistAsked'

/** Có ít nhất một bài đã hoàn thành chưa (SPEC §15.3: chỉ xin lưu bền sau bài đầu tiên). */
export function hasCompletedLesson(lessons: Record<string, { completedAt?: string }>): boolean {
  return Object.values(lessons).some((l) => l.completedAt !== undefined)
}

function alreadyAsked(): boolean {
  try {
    return localStorage.getItem(ASKED_KEY) !== null
  } catch {
    return false
  }
}
function markAsked(): void {
  try {
    localStorage.setItem(ASKED_KEY, '1')
  } catch {
    /* không ghi được: lần sau trong phiên vẫn chỉ hỏi một lần nhờ cờ trong bộ nhớ */
  }
}

/**
 * Xin `navigator.storage.persist()` đúng MỘT lần (cờ `virtuosolo.persistAsked` lưu lại, qua các lần tải), ngay lúc
 * người học bấm hoàn thành bài đầu tiên (đang trong thao tác của người dùng, nên Firefox hiện hỏi được). Không hỏi
 * lúc khởi động. Kết quả không chặn gì. Trả về hàm huỷ theo dõi.
 */
export function watchPersistentStorage(): () => void {
  const storage = typeof navigator === 'undefined' ? undefined : navigator.storage
  if (!storage || typeof storage.persist !== 'function') return () => undefined
  let asked = alreadyAsked()
  if (asked) return () => undefined
  return useProgress.subscribe((s, prev) => {
    if (asked || s.lessons === prev.lessons || !hasCompletedLesson(s.lessons)) return
    asked = true
    markAsked()
    void (async () => {
      try {
        if (typeof storage.persisted === 'function' && (await storage.persisted())) return
        await storage.persist()
      } catch {
        /* không xin được: không ảnh hưởng */
      }
    })()
  })
}
