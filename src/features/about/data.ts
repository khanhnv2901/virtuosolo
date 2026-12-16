/** Dữ liệu không dịch của trang Giới thiệu (SPEC §16.2): tên riêng, đường dẫn, khoá lưu trữ. */

export const REPO_URL = 'https://github.com/khanhnv2901/virtuosolo'
export const ISSUES_URL = `${REPO_URL}/issues`
export const LICENSE_URL = `${REPO_URL}/blob/main/LICENSE`
export const LICENSE_CONTENT_URL = `${REPO_URL}/blob/main/LICENSE-CONTENT.md`
/** Văn bản giấy phép đầy đủ của thư viện, sinh lúc build vào gốc `dist/` (precache → dùng được offline). */
export const THIRD_PARTY_PATH = 'THIRD-PARTY-LICENSES.txt'
export const CC_BY_SA_LEGAL_URL = 'https://creativecommons.org/licenses/by-sa/4.0/legalcode'

export interface Library {
  /** Tên gói trong `package.json` → `dependencies` (test so khớp, không để lệch). */
  pkg: string
  name: string
  license: string
}

export const LIBRARIES: readonly Library[] = [
  { pkg: 'react', name: 'React', license: 'MIT' },
  { pkg: 'react-dom', name: 'React DOM', license: 'MIT' },
  { pkg: 'react-router', name: 'React Router', license: 'MIT' },
  { pkg: 'zustand', name: 'Zustand', license: 'MIT' },
  { pkg: 'abcjs', name: 'abcjs', license: 'MIT' },
  { pkg: 'pitchy', name: 'Pitchy', license: 'MIT' },
  { pkg: 'workbox-window', name: 'Workbox', license: 'MIT' },
  { pkg: '@fontsource-variable/fraunces', name: 'Fraunces (font)', license: 'OFL-1.1' },
  { pkg: '@fontsource/be-vietnam-pro', name: 'Be Vietnam Pro (font)', license: 'OFL-1.1' },
]

/** Khoá lưu trữ của trình duyệt — phần của hợp đồng công khai (SPEC §16.1). */
export const STORAGE_KEYS: readonly string[] = ['virtuosolo.progress', 'virtuosolo.today', 'virtuosolo.persistAsked', 'virtuosolo.quicksteps.collapsed']

export const SECTION_IDS = ['what', 'safety', 'privacy', 'sources', 'feedback', 'version'] as const
export type SectionId = (typeof SECTION_IDS)[number]
