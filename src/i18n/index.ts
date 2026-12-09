import type { Dictionary } from './vi'

export type Lang = 'vi' | 'en'
export const LANGS: readonly Lang[] = ['vi', 'en']

/** Từ điển đã nạp. Mỗi ngôn ngữ là một chunk riêng nên không bản nào kéo theo bản kia. */
const loaded: Partial<Record<Lang, Dictionary>> = {}
let current: Dictionary = {} as Dictionary
let currentLang: Lang = 'vi'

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
  if (!loaded[lang]) loaded[lang] = lang === 'en' ? (await import('./en')).en : (await import('./vi')).vi
  setDictionary(lang)
}

/** Đặt từ điển đã nạp/đăng ký; chưa có thì giữ nguyên. */
export function setDictionary(lang: Lang): void {
  const d = loaded[lang]
  if (!d) return
  current = d
  currentLang = lang
}

/** Đăng ký sẵn một từ điển (dùng cho test, nơi không nạp động). */
export function registerDictionary(lang: Lang, d: Dictionary): void {
  loaded[lang] = d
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
