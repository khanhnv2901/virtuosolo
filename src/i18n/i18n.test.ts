// @vitest-environment node
import fs from 'node:fs'
import path from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { en } from './en'
import { noteName, pitchClassName, registerDictionary, setDictionary, stringName, t } from '.'
import { vi } from './vi'

const VI_CHARS = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i

/** Danh sách đường dẫn khoá (lá) của một từ điển. */
function keyPaths(value: unknown, prefix = ''): string[] {
  if (typeof value === 'string' || typeof value === 'function') return [prefix]
  if (Array.isArray(value)) return value.flatMap((v, i) => keyPaths(v, `${prefix}[${i}]`))
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([k, v]) => keyPaths(v, prefix ? `${prefix}.${k}` : k))
  return [prefix]
}

function leaves(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value)
  else if (Array.isArray(value)) for (const v of value) leaves(v, out)
  else if (value && typeof value === 'object') for (const v of Object.values(value)) leaves(v, out)
  return out
}

describe('từ điển vi / en', () => {
  it('cùng tập khoá (kể cả mảng và hàm)', () => {
    expect(keyPaths(en).sort()).toEqual(keyPaths(vi).sort())
  })
  it('không có chuỗi rỗng ở cả hai bản', () => {
    // Nhãn thuật ngữ của sơ đồ (`*Term`) được phép rỗng ở tiếng Anh (chỉ có một dòng nhãn).
    for (const s of [...leaves({ ...vi, diagrams: {} }), ...leaves({ ...en, diagrams: {} })]) expect(s.trim().length).toBeGreaterThan(0)
    expect(leaves(en.diagrams).some((s) => s.trim().length > 0)).toBe(true)
  })
  it('bản tiếng Anh không lẫn dấu tiếng Việt (trừ tên ngôn ngữ)', () => {
    const offenders = leaves(en).filter((s) => VI_CHARS.test(s.replaceAll('Frère', 'Frere')) && s !== 'Tiếng Việt')
    expect(offenders).toEqual([])
  })
  it('hàm trả về chuỗi không còn tiếng Việt khi ở tiếng Anh', () => {
    expect(en.learn.stage(3)).toMatch(/Stage 3/)
    expect(en.tuner.farFromString('A', 'E', 120)).not.toMatch(VI_CHARS)
    expect(en.progress.streakDays(1)).toMatch(/1 day\b/)
    expect(en.progress.streakDays(2)).toMatch(/2 days/)
  })
  it('đơn vị "ngày" theo số đếm: tiếng Anh số ít ở 1, số nhiều ở 0 và ≥2; tiếng Việt luôn "ngày"', () => {
    expect(en.common.daysUnit(1)).toBe('day')
    expect(en.common.daysUnit(0)).toBe('days')
    expect(en.common.daysUnit(2)).toBe('days')
    for (const n of [0, 1, 5]) expect(vi.common.daysUnit(n)).toBe('ngày')
  })
  it('hai bản có cùng số phần tử ở các mảng (nhắc thả lỏng, nhắc nhở)', () => {
    expect(en.today.relax).toHaveLength(vi.today.relax.length)
    expect(en.home.reminders.length).toBeGreaterThan(0)
  })
})

describe('chuyển ngôn ngữ và tên nốt', () => {
  registerDictionary('vi', vi)
  registerDictionary('en', en)
  afterEach(() => setDictionary('vi'))

  it('proxy t đọc từ điển của ngôn ngữ hiện tại', () => {
    setDictionary('vi')
    expect(t.nav.home).toBe(vi.nav.home)
    setDictionary('en')
    expect(t.nav.home).toBe(en.nav.home)
    expect(t.nav.home).not.toBe(vi.nav.home)
  })
  it('tiếng Việt: Do-Re-Mi; tiếng Anh: chữ cái', () => {
    setDictionary('vi')
    expect(noteName({ letter: 'A', octave: 4 })).toBe('La4')
    expect(noteName({ letter: 'C♯', octave: 5 })).toBe('Đô♯5')
    expect(pitchClassName('B♭')).toBe('Si♭')
    expect(stringName('G')).toBe('Sol')
    setDictionary('en')
    expect(noteName({ letter: 'A', octave: 4 })).toBe('A4')
    expect(noteName({ letter: 'C♯', octave: 5 })).toBe('C♯5')
    expect(stringName('E')).toBe('E')
  })
})

/** Quét mã nguồn: không còn chuỗi tiếng Việt cứng ngoài src/i18n và src/content (SPEC §10.8). */
describe('không có chữ tiếng Việt cứng trong mã nguồn', () => {
  const root = path.resolve(__dirname, '..')
  function walk(dir: string): string[] {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
      const p = path.join(dir, e.name)
      return e.isDirectory() ? walk(p) : [p]
    })
  }
  /** Bỏ chú thích dòng và chú thích khối nhưng giữ nguyên chuỗi ký tự. */
  function stripComments(src: string): string {
    let out = ''
    let i = 0
    let quote: string | null = null
    while (i < src.length) {
      const c = src[i] as string
      const n = src[i + 1]
      if (quote) {
        out += c
        if (c === '\\') {
          out += n ?? ''
          i += 2
          continue
        }
        if (c === quote) quote = null
        i++
        continue
      }
      if (c === '/' && n === '/') {
        while (i < src.length && src[i] !== '\n') i++
        continue
      }
      if (c === '/' && n === '*') {
        i += 2
        while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) i++
        i += 2
        continue
      }
      if (c === '"' || c === "'" || c === '`') quote = c
      out += c
      i++
    }
    return out
  }

  it('mọi tệp .ts/.tsx (trừ i18n, content và test) sạch dấu tiếng Việt', () => {
    const offenders: string[] = []
    for (const file of walk(root)) {
      const rel = path.relative(root, file).split(path.sep).join('/')
      if (!/\.(ts|tsx)$/.test(rel) || /\.test\.(ts|tsx)$/.test(rel) || rel.startsWith('i18n/') || rel.startsWith('content/')) continue
      const lines = stripComments(fs.readFileSync(file, 'utf8')).split('\n')
      lines.forEach((l, i) => {
        if (VI_CHARS.test(l)) offenders.push(`${rel}:${i + 1}: ${l.trim().slice(0, 80)}`)
      })
    }
    expect(offenders).toEqual([])
  })
})
