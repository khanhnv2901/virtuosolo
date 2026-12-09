import { useEffect, useRef } from 'react'

/** Công cụ nhúng báo cho trang cha biết mình đang phát tiếng (kèm hàm dừng), hoặc null khi im. */
export type OnSounding = (stop: (() => void) | null) => void

export interface SoundingProps {
  onSounding?: OnSounding
}

/** Báo trạng thái đang phát; tự báo "im" khi rời màn hình. `stop` luôn là phiên bản mới nhất. */
export function useReportSounding(onSounding: OnSounding | undefined, active: boolean, stop: () => void): void {
  const stopRef = useRef(stop)
  useEffect(() => {
    stopRef.current = stop
  })
  useEffect(() => {
    if (!onSounding) return
    onSounding(active ? () => stopRef.current() : null)
    return () => onSounding(null)
  }, [onSounding, active])
}
