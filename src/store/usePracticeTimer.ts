import { useEffect } from 'react'
import { useProgress } from './progress'

/**
 * Tính thời gian tập: số giây có mặt trên màn hình này khi tab đang hiển thị, làm tròn phút.
 * Gọi ở màn bài học và các màn công cụ.
 */
export function usePracticeTimer(): void {
  useEffect(() => {
    let seconds = 0
    const id = window.setInterval(() => {
      if (document.hidden) return
      seconds++
      if (seconds >= 60) {
        seconds -= 60
        useProgress.getState().addPractice(1)
      }
    }, 1000)
    return () => {
      window.clearInterval(id)
      if (seconds >= 30) useProgress.getState().addPractice(1)
    }
  }, [])
}
