// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { STORAGE_KEYS } from '../features/about/data'
import { QUICKSTEPS_KEY } from '../features/learn/QuickSteps'
import { STORAGE_KEY } from '../store/progress'
import { TODAY_KEY } from '../store/todaySession'
import { ASKED_KEY } from './persistStorage'

/** Khoá lưu trữ là hợp đồng công khai (SPEC §16.1.3): đổi tên một hằng số phải làm test này đỏ. */
describe('khoá lưu trữ khoá cứng bằng chữ', () => {
  it('đúng từng chuỗi', () => {
    expect(STORAGE_KEY).toBe('virtuosolo.progress')
    expect(TODAY_KEY).toBe('virtuosolo.today')
    expect(ASKED_KEY).toBe('virtuosolo.persistAsked')
    expect(QUICKSTEPS_KEY).toBe('virtuosolo.quicksteps.collapsed')
  })
  it('trang Giới thiệu liệt kê đúng các khoá này', () => {
    expect([...STORAGE_KEYS].sort()).toEqual([STORAGE_KEY, TODAY_KEY, ASKED_KEY, QUICKSTEPS_KEY].sort())
  })
})
