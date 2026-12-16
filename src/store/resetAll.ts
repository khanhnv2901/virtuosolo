import { useProgress } from './progress'
import { useTodaySession } from './todaySession'

const PREFIX = 'virtuosolo.'

function clearPrefixed(storage: () => Storage): void {
  try {
    const s = storage()
    const keys: string[] = []
    for (let i = 0; i < s.length; i++) {
      const k = s.key(i)
      if (k?.startsWith(PREFIX)) keys.push(k)
    }
    for (const k of keys) s.removeItem(k)
  } catch {
    /* lưu trữ bị chặn: không có gì để xoá */
  }
}

/**
 * "Xoá toàn bộ dữ liệu": đặt lại tiến độ và buổi tập hôm nay trong bộ nhớ, rồi xoá MỌI khoá `virtuosolo.*`
 * (localStorage lẫn sessionStorage: tiến độ, buổi tập, cờ đã xin lưu bền, thu gọn "Các bước nhanh").
 */
export function resetEverything(): void {
  useProgress.getState().resetAll()
  useTodaySession.getState().reset()
  clearPrefixed(() => localStorage)
  clearPrefixed(() => sessionStorage)
}
