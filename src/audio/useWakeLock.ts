import { useEffect } from 'react'

/**
 * Giữ màn hình sáng (Screen Wake Lock) khi `active`: điện thoại trên giá nhạc không tự tắt.
 * Có kiểm tra hỗ trợ; xin lại khi tab hiện lại; nhả khi rời màn hình.
 */
export function useWakeLock(active: boolean): void {
  useEffect(() => {
    if (!active || typeof navigator === 'undefined' || !('wakeLock' in navigator)) return
    let sentinel: WakeLockSentinel | null = null
    let cancelled = false

    const acquire = async () => {
      try {
        const s = await navigator.wakeLock.request('screen')
        if (cancelled) {
          void s.release()
          return
        }
        sentinel = s
        s.addEventListener('release', () => {
          if (sentinel === s) sentinel = null
        })
      } catch {
        // Bị từ chối (pin yếu, tab nền…): bỏ qua, không ảnh hưởng chức năng.
      }
    }
    const onVisibility = () => {
      if (!document.hidden && !sentinel) void acquire()
    }
    void acquire()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      cancelled = true
      document.removeEventListener('visibilitychange', onVisibility)
      void sentinel?.release()
      sentinel = null
    }
  }, [active])
}
