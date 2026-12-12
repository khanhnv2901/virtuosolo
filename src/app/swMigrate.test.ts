import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'

type Listener = (e: { waitUntil: (p: Promise<unknown>) => void }) => void

/** Chạy `public/sw-migrate.js` với một `self`/`caches` giả, trả về các listener đã đăng ký. */
function load(opts: { hasFlag: boolean; active: boolean }) {
  const listeners: Record<string, Listener> = {}
  const skipWaiting = vi.fn(async () => undefined)
  const open = vi.fn(async () => ({}))
  const self = {
    addEventListener: (type: string, fn: Listener) => void (listeners[type] = fn),
    registration: { active: opts.active ? {} : null },
    skipWaiting,
  }
  const caches = { has: async () => opts.hasFlag, open }
  new Function('self', 'caches', readFileSync('public/sw-migrate.js', 'utf8'))(self, caches)
  const fire = async (type: string) => {
    const waits: Promise<unknown>[] = []
    listeners[type]?.({ waitUntil: (p) => void waits.push(p) })
    await Promise.all(waits)
  }
  return { fire, skipWaiting, open }
}

describe('di trú một lần từ bản tự cập nhật (sw-migrate.js)', () => {
  it('nâng cấp từ bản cũ (chưa có cờ, đã có SW đang chạy): bỏ qua hàng đợi một lần', async () => {
    const m = load({ hasFlag: false, active: true })
    await m.fire('install')
    expect(m.skipWaiting).toHaveBeenCalledTimes(1)
    await m.fire('activate')
    expect(m.open).toHaveBeenCalledWith('vs-prompt-v1')
  })
  it('đã ở chế độ nhắc (có cờ): KHÔNG skipWaiting, bản mới chờ người học bấm Tải lại', async () => {
    const m = load({ hasFlag: true, active: true })
    await m.fire('install')
    expect(m.skipWaiting).not.toHaveBeenCalled()
  })
  it('cài lần đầu (chưa có SW đang chạy): không skipWaiting', async () => {
    const m = load({ hasFlag: false, active: false })
    await m.fire('install')
    expect(m.skipWaiting).not.toHaveBeenCalled()
  })
})
