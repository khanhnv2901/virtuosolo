import { afterEach } from 'vitest'

// Chỉ nạp công cụ DOM khi môi trường test có DOM (các test component dùng `// @vitest-environment jsdom`).
if (typeof document !== 'undefined') {
  await import('@testing-library/jest-dom/vitest')
  const { cleanup } = await import('@testing-library/react')
  afterEach(() => cleanup())
}
