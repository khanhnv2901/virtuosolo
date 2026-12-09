import { afterEach } from 'vitest'
import { registerContentPack, setContentLanguage } from './src/content/violin'
import { exerciseTextVi } from './src/content/violin/vi/exercises'
import { lessonsVi, stagesVi } from './src/content/violin/vi'
import { registerDictionary, setDictionary } from './src/i18n'
import { vi } from './src/i18n/vi'

// Trong test, ngôn ngữ mặc định là tiếng Việt và được đăng ký sẵn (app thật nạp bằng import động).
registerDictionary('vi', vi)
setDictionary('vi')
registerContentPack('vi', { lessons: lessonsVi, stages: stagesVi, exerciseText: exerciseTextVi })
setContentLanguage('vi')

// Chỉ nạp công cụ DOM khi môi trường test có DOM (các test component dùng `// @vitest-environment jsdom`).
if (typeof document !== 'undefined') {
  await import('@testing-library/jest-dom/vitest')
  const { cleanup } = await import('@testing-library/react')
  afterEach(() => cleanup())
}
