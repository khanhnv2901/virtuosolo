import { useSyncExternalStore } from 'react'

/** Theo dõi một media query (an toàn khi không có `matchMedia`, vd. jsdom). */
export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      if (typeof window === 'undefined' || !window.matchMedia) return () => {}
      const mq = window.matchMedia(query)
      mq.addEventListener('change', cb)
      return () => mq.removeEventListener('change', cb)
    },
    () => (typeof window !== 'undefined' && !!window.matchMedia ? window.matchMedia(query).matches : false),
    () => false,
  )
}

/** Điện thoại nằm ngang (khớp biến thể Tailwind `short:`). */
export const QUERY_SHORT = '(orientation: landscape) and (max-height: 500px)'
