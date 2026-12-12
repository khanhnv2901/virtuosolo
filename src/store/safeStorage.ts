import { create } from 'zustand'
import type { StateStorage } from 'zustand/middleware'

/**
 * Trạng thái ghi bộ nhớ trình duyệt (SPEC §15.3). `blocked` bật khi đọc/ghi `localStorage` ném lỗi
 * (chế độ riêng tư, bị chặn, đầy dung lượng) và tắt lại khi một lần ghi sau đó thành công.
 */
export const useStorageStatus = create<{ blocked: boolean }>(() => ({ blocked: false }))

function setBlocked(blocked: boolean): void {
  if (useStorageStatus.getState().blocked !== blocked) useStorageStatus.setState({ blocked })
}

/**
 * Bọc kho lưu trữ để mọi lỗi bị nuốt (app vẫn chạy bằng bộ nhớ trong trang) và chỉ báo qua `useStorageStatus`.
 * `track = false` cho kho tạm (sessionStorage) không đáng làm hiện dải thông báo.
 */
export function createSafeStorage(getStore: () => Storage, track = true): StateStorage {
  return {
    getItem: (name) => {
      try {
        return getStore().getItem(name)
      } catch {
        if (track) setBlocked(true)
        return null
      }
    },
    setItem: (name, value) => {
      try {
        getStore().setItem(name, value)
        if (track) setBlocked(false)
      } catch {
        if (track) setBlocked(true)
      }
    },
    removeItem: (name) => {
      try {
        getStore().removeItem(name)
      } catch {
        if (track) setBlocked(true)
      }
    },
  }
}
