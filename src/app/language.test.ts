// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'

const state = { failEnglish: true }

vi.mock('../i18n', async (orig) => {
  const mod = await orig<typeof import('../i18n')>()
  return {
    ...mod,
    loadDictionary: async (lang: 'vi' | 'en') => {
      if (lang === 'en' && state.failEnglish) throw new Error('chunk failed')
      mod.setDictionary(lang)
    },
  }
})

import { applyLanguage } from './language'
import { getLanguage, registerDictionary } from '../i18n'
import { en } from '../i18n/en'

beforeEach(() => {
  registerDictionary('en', en)
  document.documentElement.lang = ''
})

describe('applyLanguage', () => {
  it('nạp tiếng Anh thành công → áp dụng và cập nhật <html lang>', async () => {
    state.failEnglish = false
    expect(await applyLanguage('en')).toBe('en')
    expect(getLanguage()).toBe('en')
    expect(document.documentElement.lang).toBe('en')
  })
  it('chunk tiếng Anh không nạp được → quay về tiếng Việt và vẫn dựng được app', async () => {
    state.failEnglish = true
    expect(await applyLanguage('en')).toBe('vi')
    expect(getLanguage()).toBe('vi')
    expect(document.documentElement.lang).toBe('vi')
  })
  it('tiếng Việt luôn nạp được', async () => {
    expect(await applyLanguage('vi')).toBe('vi')
  })
})
