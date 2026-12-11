import { useProgress } from '../store/progress'

/** Có ít nhất một bài đã hoàn thành chưa (SPEC §15.3: chỉ xin lưu bền sau bài đầu tiên). */
export function hasCompletedLesson(lessons: Record<string, { completedAt?: string }>): boolean {
  return Object.values(lessons).some((l) => l.completedAt !== undefined)
}

/**
 * Xin `navigator.storage.persist()` đúng một lần khi người học hoàn thành bài đầu tiên. Kết quả không chặn gì
 * (trình duyệt từ chối hay không hỗ trợ thì bỏ qua). Trả về hàm huỷ theo dõi.
 */
export function watchPersistentStorage(): () => void {
  const storage = typeof navigator === 'undefined' ? undefined : navigator.storage
  if (!storage || typeof storage.persist !== 'function') return () => undefined
  let asked = false
  const maybeAsk = (lessons: Record<string, { completedAt?: string }>): void => {
    if (asked || !hasCompletedLesson(lessons)) return
    asked = true
    void (async () => {
      try {
        if (typeof storage.persisted === 'function' && (await storage.persisted())) return
        await storage.persist()
      } catch {
        /* không xin được: không ảnh hưởng */
      }
    })()
  }
  maybeAsk(useProgress.getState().lessons)
  return useProgress.subscribe((s, prev) => {
    if (s.lessons !== prev.lessons) maybeAsk(s.lessons)
  })
}
