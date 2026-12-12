import { create } from 'zustand'

/** Trạng thái "có bản mới" của service worker (SPEC §15.2). Không bao giờ tự tải lại: chỉ người học bấm mới áp dụng. */
interface UpdateState {
  ready: boolean
  dismissed: boolean
  /** Bản mới đã được tab khác kích hoạt (không phải tab này bấm): chỉ nhắc, không tự tải lại. */
  elsewhere: boolean
  apply: (() => void) | null
  markReady: (apply: () => void) => void
  markElsewhere: () => void
  dismiss: () => void
}

export const useUpdate = create<UpdateState>((set) => ({
  ready: false,
  dismissed: false,
  elsewhere: false,
  apply: null,
  markReady: (apply) => set({ ready: true, dismissed: false, apply }),
  markElsewhere: () => set({ ready: true, elsewhere: true, dismissed: false }),
  dismiss: () => set({ dismissed: true }),
}))

/** Đặt khi CHÍNH tab này bấm "Tải lại"; chỉ khi đó mới tự tải lại lúc service worker mới nắm quyền. */
let applying = false

const HOUR_MS = 60 * 60 * 1000

/** Đăng ký service worker; bản mới chỉ được báo qua `useUpdate`. Kiểm tra lại mỗi giờ cho tab mở lâu. */
export async function registerServiceWorker(): Promise<void> {
  if (!('serviceWorker' in navigator)) return
  const { registerSW } = await import('virtual:pwa-register')
  const updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      useUpdate.getState().markReady(() => {
        applying = true
        void updateSW(true)
      })
    },
    // Plugin gọi hàm này ở MỌI tab đã hiện thông báo khi một tab bấm "Tải lại" (controllerchange). Tab khác đang tập
    // (Gương, trình chơi, micro) không được tự tải lại: chỉ báo, người học tự tải khi xong.
    onNeedReload() {
      if (applying) location.reload()
      else useUpdate.getState().markElsewhere()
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
