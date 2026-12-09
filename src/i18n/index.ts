import { vi, type Dictionary } from './vi'

export type Lang = 'vi' | 'en'
export const LANGS: readonly Lang[] = ['vi', 'en']

let current: Dictionary = vi
let currentLang: Lang = 'vi'
let english: Dictionary | null = null

/**
 * Từ điển đang dùng. Đây là proxy tới từ điển của ngôn ngữ hiện tại, nên mọi chỗ `t.x.y` đọc đúng ngôn ngữ ở thời điểm
 * dựng giao diện. Ứng dụng dựng lại toàn bộ cây khi đổi ngôn ngữ (xem `App`). Tiếng Anh nằm ở chunk riêng, chỉ nạp khi cần.
 */
export const t: Dictionary = new Proxy({} as Dictionary, {
  get: (_target, key) => Reflect.get(current, key),
  has: (_target, key) => Reflect.has(current, key),
  ownKeys: () => Reflect.ownKeys(current),
  getOwnPropertyDescriptor: (_target, key) => {
    const d = Reflect.getOwnPropertyDescriptor(current, key)
    return d ? { ...d, configurable: true } : undefined
  },
})

export function getLanguage(): Lang {
  return currentLang
}

/** Nạp (nếu cần) và đặt từ điển cho `lang`. */
export async function loadDictionary(lang: Lang): Promise<void> {
  if (lang === 'en' && !english) english = (await import('./en')).en
  setDictionary(lang)
}

export function setDictionary(lang: Lang): void {
  if (lang === 'en' && english) {
    current = english
    currentLang = 'en'
  } else {
    current = vi
    currentLang = 'vi'
  }
}

/** Dùng cho test: gắn từ điển tiếng Anh có sẵn. */
export function registerEnglishDictionary(d: Dictionary): void {
  english = d
}

// ---------- Tên nốt theo ngôn ngữ ----------

const SOLFEGE_VI: Record<string, string> = { C: 'Đô', D: 'Rê', E: 'Mi', F: 'Fa', G: 'Sol', A: 'La', B: 'Si' }

/** Tên lớp cao độ: 'C♯' → 'Đô♯' (vi) hoặc 'C♯' (en). Nhận chữ cái kèm dấu hoá. */
export function pitchClassName(letter: string): string {
  if (currentLang === 'en') return letter
  const base = SOLFEGE_VI[letter.charAt(0)]
  return base ? base + letter.slice(1) : letter
}

/** Nốt kèm quãng tám: 'A', 4 → 'La4' (vi) hoặc 'A4' (en). */
export function noteName(info: { letter: string; octave: number }): string {
  return `${pitchClassName(info.letter)}${info.octave}`
}

/** Tên dây: 'A' → 'La' (vi) hoặc 'A' (en). */
export function stringName(id: 'G' | 'D' | 'A' | 'E'): string {
  return pitchClassName(id)
}

export type { Dictionary }
