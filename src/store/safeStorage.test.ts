import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createSafeStorage, useStorageStatus } from './safeStorage'

class Quota extends Error {
  constructor() {
    super('quota')
    this.name = 'QuotaExceededError'
  }
}

const failing = (): Storage => ({ setItem: vi.fn(() => { throw new Quota() }), getItem: vi.fn(() => null), removeItem: vi.fn() }) as unknown as Storage

describe('kho lưu trữ an toàn (SPEC §15.3)', () => {
  beforeEach(() => useStorageStatus.setState({ blocked: false }))
  afterEach(() => vi.restoreAllMocks())

  it('ghi lỗi (đầy/bị chặn) không ném, bật cờ blocked, không vòng lặp lỗi', () => {
    const fake = failing()
    const s = createSafeStorage(() => fake)
    expect(() => s.setItem('k', 'v')).not.toThrow()
    expect(() => s.setItem('k', 'v2')).not.toThrow()
    expect(useStorageStatus.getState().blocked).toBe(true)
    expect(fake.setItem).toHaveBeenCalledTimes(2)
  })
  it('truy cập kho ném SecurityError: đọc trả null, đánh dấu blocked', () => {
    const s = createSafeStorage(() => {
      throw new DOMException('denied', 'SecurityError')
    })
    expect(s.getItem('k')).toBeNull()
    expect(() => s.removeItem('k')).not.toThrow()
    expect(useStorageStatus.getState().blocked).toBe(true)
  })
  it('ghi thành công sau đó thì tắt cờ', () => {
    let fail = true
    const store = new Map<string, string>()
    const fake = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        if (fail) throw new Quota()
        store.set(k, v)
      },
      removeItem: (k: string) => void store.delete(k),
    } as unknown as Storage
    const s = createSafeStorage(() => fake)
    s.setItem('k', '1')
    expect(useStorageStatus.getState().blocked).toBe(true)
    fail = false
    s.setItem('k', '2')
    expect(useStorageStatus.getState().blocked).toBe(false)
    expect(s.getItem('k')).toBe('2')
  })
  it('kho tạm (track=false) không bật cờ', () => {
    createSafeStorage(failing, false).setItem('k', 'v')
    expect(useStorageStatus.getState().blocked).toBe(false)
  })
})
