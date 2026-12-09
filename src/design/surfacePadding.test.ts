import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

// Bề mặt (InstrumentFaceplate, ControlTray) có padding đặt sẵn qua prop `padding`. Nếu className cũng đặt padding
// thì kết quả phụ thuộc thứ tự luật CSS — khi cần padding riêng, dùng padding="none" và ghi đủ trong className.
function tsxFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) return tsxFiles(p)
    return p.endsWith('.tsx') && !p.endsWith('.test.tsx') ? [p] : []
  })
}

const SURFACE_TAG = /<(InstrumentFaceplate|ControlTray)\b[^>]*>/gs
const PADDING_CLASS = /(?:^|\s)(?:[a-z-]+:)*!?p[xytrbl]?-[\d.[]/

describe('padding của bề mặt không bị chồng lớp', () => {
  it('className không đặt padding khi prop padding khác "none"', () => {
    const offenders: string[] = []
    for (const file of tsxFiles('src')) {
      const src = readFileSync(file, 'utf8')
      for (const m of src.matchAll(SURFACE_TAG)) {
        const tag = m[0]
        const pad = /padding="(\w+)"/.exec(tag)?.[1] ?? 'md'
        const cls = /className=(?:"([^"]*)"|\{`([^`]*)`\})/.exec(tag)
        const classes = cls ? (cls[1] ?? cls[2] ?? '') : ''
        if (pad !== 'none' && PADDING_CLASS.test(classes)) offenders.push(`${file}: ${tag.slice(0, 90)}`)
      }
    }
    expect(offenders).toEqual([])
  })
})
