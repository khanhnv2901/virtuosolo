// @vitest-environment node
import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import pkg from '../../../package.json'
import { en } from '../../i18n/en'
import { vi } from '../../i18n/vi'
import { ISSUES_URL, LIBRARIES, SECTION_IDS, STORAGE_KEYS } from './data'

describe('trang Giới thiệu (SPEC §16.2)', () => {
  it('danh sách thư viện khớp đúng `dependencies` trong package.json', () => {
    expect(LIBRARIES.map((l) => l.pkg).sort()).toEqual(Object.keys(pkg.dependencies).sort())
  })
  it('giấy phép từng thư viện khớp với package.json của gói đã cài', () => {
    for (const l of LIBRARIES) {
      const dep = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../../node_modules', l.pkg, 'package.json'), 'utf8')) as { license?: string }
      expect(dep.license, l.pkg).toBe(l.license)
    }
  })
  it('sáu mục, mỗi mục có tiêu đề ở cả vi và en', () => {
    expect(SECTION_IDS).toHaveLength(6)
    for (const d of [vi, en]) for (const id of SECTION_IDS) expect(d.about.sections[id].title.length).toBeGreaterThan(0)
  })
  it('mục "Chưa được giáo viên duyệt" có mặt ở cả hai ngôn ngữ', () => {
    expect(vi.about.sections.what.paragraphs.join(' ')).toMatch(/chưa được giáo viên violin nào duyệt/)
    expect(en.about.sections.what.paragraphs.join(' ')).toMatch(/not yet been reviewed by a violin teacher/)
  })
  it('liên kết góp ý là trang Issues của repo (origin)', () => {
    expect(ISSUES_URL).toBe('https://github.com/khanhnv2901/virtuosolo/issues')
  })
  it('khoá lưu trữ liệt kê gồm ba khoá của hợp đồng công khai', () => {
    expect(STORAGE_KEYS).toEqual(expect.arrayContaining(['virtuosolo.progress', 'virtuosolo.today', 'virtuosolo.persistAsked']))
  })
  it('không nhắc cách làm ra các hình do dự án vẽ', () => {
    const text = JSON.stringify([vi.about, en.about]).toLowerCase()
    for (const w of ['generated', 'midjourney', 'dall', 'stable diffusion', 'trí tuệ nhân tạo']) expect(text).not.toContain(w)
  })
})
