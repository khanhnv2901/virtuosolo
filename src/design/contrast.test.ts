import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync('src/design/tokens.css', 'utf8')

/** Lấy các khai báo --c-* trong khối bắt đầu bằng `selector {`. */
function block(selector: string): Record<string, string> {
  const start = css.indexOf(selector)
  if (start < 0) throw new Error(`Không thấy khối ${selector}`)
  const open = css.indexOf('{', start)
  const close = css.indexOf('}', open)
  const out: Record<string, string> = {}
  for (const m of css.slice(open + 1, close).matchAll(/--(c-[a-z0-9-]+):\s*(#[0-9a-fA-F]{6});/g)) out[m[1] as string] = m[2] as string
  return out
}

const light = block(':root {')
const dark = block(":root[data-theme='dark'] {")
const media = block(":root:not([data-theme='light']):not([data-theme='dark']) {")

function lum(hex: string): number {
  const ch = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)))
  return 0.2126 * (ch[0] as number) + 0.7152 * (ch[1] as number) + 0.0722 * (ch[2] as number)
}
export function contrast(a: string, b: string): number {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p) as [number, number]
  return (x + 0.05) / (y + 0.05)
}

/** [chữ, nền, ngưỡng] */
const TEXT_PAIRS: [string, string, number][] = [
  ...(['c-bg', 'c-surface', 'c-surface-2'] as const).flatMap((bg): [string, string, number][] => [
    ['c-ink', bg, 4.5],
    ['c-ink-soft', bg, 4.5],
    ['c-ink-faint', bg, 4.5],
    ['c-accent', bg, 4.5],
    ['c-rosin-ink', bg, 4.5],
    ['c-good', bg, 4.5],
    ['c-near', bg, 4.5],
    ['c-bad', bg, 4.5],
  ]),
  ['c-accent-ink', 'c-accent', 4.5],
  ['c-accent-ink', 'c-accent-hover', 4.5],
  ['c-accent', 'c-accent-soft', 4.5],
  ['c-ink', 'c-accent-soft', 4.5],
  ['c-rosin-ink', 'c-rosin-soft', 4.5],
  ['c-ink', 'c-rosin-soft', 4.5],
  ['c-good', 'c-good-soft', 4.5],
  ['c-near', 'c-near-soft', 4.5],
  ['c-bad', 'c-bad-soft', 4.5],
  ['c-wood-ink', 'c-wood', 4.5],
  ['c-ebony', 'c-rosin', 4.5],
  ['c-focus', 'c-bg', 3],
  ['c-focus', 'c-surface', 3],
]

for (const [name, theme] of [['sáng', light], ['tối', dark], ['tối theo hệ thống', media]] as const) {
  describe(`tương phản WCAG AA — giao diện ${name}`, () => {
    for (const [fg, bg, min] of TEXT_PAIRS) {
      it(`${fg} trên ${bg} ≥ ${min}:1`, () => {
        const f = theme[fg]
        const b = theme[bg]
        expect(f, `thiếu --${fg}`).toBeDefined()
        expect(b, `thiếu --${bg}`).toBeDefined()
        expect(contrast(f as string, b as string)).toBeGreaterThanOrEqual(min)
      })
    }
  })
}

describe('giao diện tối theo hệ thống khớp với data-theme="dark"', () => {
  it('cùng giá trị token', () => {
    for (const k of Object.keys(dark)) expect(media[k], k).toBe(dark[k])
  })
})

const MATERIALS = ['c-mat-ebony', 'c-mat-stick', 'c-mat-hair', 'c-mat-varnish'] as const

for (const [name, theme] of [['sáng', light], ['tối', dark], ['tối theo hệ thống', media]] as const) {
  describe(`vật liệu trong sơ đồ — giao diện ${name}`, () => {
    for (const bg of ['c-bg', 'c-surface', 'c-surface-2'] as const) {
      it(`viền vật liệu trên ${bg} ≥ 3:1 (đồ hoạ không phải chữ)`, () => {
        expect(contrast(theme['c-mat-edge'] as string, theme[bg] as string)).toBeGreaterThanOrEqual(3)
      })
    }
    for (const m of MATERIALS) {
      it(`${m} giữ đúng màu vật thật (cùng giá trị ở giao diện sáng) và có viền nhìn thấy`, () => {
        expect(theme[m], m).toBe(light[m])
        // vật liệu + viền phải tách khỏi nền: hoặc bản thân đủ tương phản, hoặc viền đủ tương phản.
        const best = Math.max(contrast(theme[m] as string, theme['c-surface'] as string), contrast(theme['c-mat-edge'] as string, theme['c-surface'] as string))
        expect(best).toBeGreaterThanOrEqual(3)
      })
    }
    it('khối đen (ebony) trong sơ đồ vẫn tối: độ sáng < 0,05', () => {
      expect(lum(theme['c-mat-ebony'] as string)).toBeLessThan(0.05)
    })
    it('lông vĩ vẫn sáng: độ sáng > 0,7', () => {
      expect(lum(theme['c-mat-hair'] as string)).toBeGreaterThan(0.7)
    })
  })
}
