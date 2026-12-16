// @vitest-environment node
import { describe, expect, it } from 'vitest'
import pkg from '../package.json'
import { buildThirdPartyLicenses } from './thirdPartyLicenses'

describe('THIRD-PARTY-LICENSES.txt (SPEC §16.3)', () => {
  const text = buildThirdPartyLicenses(process.cwd())
  it('có mục cho mọi thư viện trong dependencies', () => {
    for (const name of Object.keys(pkg.dependencies)) expect(text, name).toContain(`${name} `)
  })
  it('có toàn văn SIL OFL 1.1 cho cả hai phông chữ và thông báo MIT', () => {
    expect(text.match(/SIL OPEN FONT LICENSE Version 1\.1/g)?.length).toBeGreaterThanOrEqual(2)
    expect(text).toContain('Permission is hereby granted, free of charge')
  })
})
