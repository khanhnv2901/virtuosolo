import { create } from 'zustand'

/** Trạng thái "có bản mới" của service worker (SPEC §15.2). Không bao giờ tự tải lại: chỉ người học bấm mới áp dụng. */
interface UpdateState {
  ready: boolean
  dismissed: boolean
  apply: (() => void) | null
  markReady: (apply: () => void) => void
  dismiss: () => void
}

export const useUpdate = create<UpdateState>((set) => ({
  ready: false,
  dismissed: false,
  apply: null,
  markReady: (apply) => set({ ready: true, dismissed: false, apply }),
  dismiss: () => set({ dismissed: true }),
}))

const HOUR_MS = 60 * 60 * 1000

/** Đăng ký service worker; bản mới chỉ được báo qua `useUpdate`. Kiểm tra lại mỗi giờ cho tab mở lâu. */
export async function registerServiceWorker(): Promise<void> {
  if (!('serviceWorker' in navigator)) return
  const { registerSW } = await import('virtual:pwa-register')
  const updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      useUpdate.getState().markReady(() => void updateSW(true))
    },
    onRegisteredSW(_url, registration) {
      if (registration) window.setInterval(() => void registration.update().catch(() => undefined), HOUR_MS)
    },
  })
}

/** Màn hình đang dùng micro/camera hoặc đang chơi bài: thông báo bản mới nhắc đừng tải lại lúc này. */
const BUSY_ROUTES = [/^\/luyen-tap\/[^/]+/, /^\/cong-cu\/(guong|rung-ngon|len-day)/, /^\/hoc\/[^/]+/]

export function isBusyPath(pathname: string): boolean {
  return BUSY_ROUTES.some((re) => re.test(pathname))
}
