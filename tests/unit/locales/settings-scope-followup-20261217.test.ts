import { describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { SETTINGS_SCOPE_CASES } from './settings-scope-followup-20261217-cases'

describe.each([
  { name: '简体', bundle: zhCN },
  { name: '繁体', bundle: zhTW }
])('共用设置的实际页面作用域（$name）', locale => {
  const matcher = createMatcher(locale.bundle)
  it.each(SETTINGS_SCOPE_CASES)('%s：%s', (path, source) => {
    const translated = matcher.translateRaw(source, detectPages(new URL(path, 'https://github.com')))
    expect(translated).toBeDefined()
    expect(translated).not.toBe(source)
    expect(translated).not.toContain('undefined')
  })
  it.each([
    ['Invite Sample Person to octo-org', 'Sample Person'],
    ["You've successfully updated Sample Person's invitation.", 'Sample Person'],
    ["You've canceled Sample Person's invitation to octo-org.", 'octo-org'],
    ['There are 2,345 licenses remaining. You can invite an existing member of your enterprise without using a seat .', '2,345'],
    ['Membership via 12 sources:', '12'],
    ['Posted to octo-org on Jan 5, 2028', '2028'],
    ['Once active after 2028-02-03, they will have 14 days to enable two-factor authentication before', '14']
  ])('保留变量：%s', (source, preserved) => {
    expect(matcher.translateRaw(source, ['organization'])).toContain(preserved)
  })
  it.each([
    'Membership via many sources:',
    'There are many licenses remaining. You can invite an existing member of your enterprise without using a seat .',
    'Invite Sample Person to sample organization',
    'Posted to octo-org on someday',
    "You've successfully updated " + 'x '.repeat(51) + "'s invitation.",
    'Once active after someday, they will have 7 days to enable two-factor authentication before'
  ])('拒绝不符合句型的原文：%s', source => {
    expect(matcher.translateRaw(source, ['organization'])).toBeUndefined()
  })
  it('组织设置共用词条不进入存储库正文的作用域', () => {
    expect(matcher.translateRaw('Automatically enroll pull requests in Copilot Agent Merge', ['code'])).toBeUndefined()
    expect(detectPages(new URL('https://github.com/octocat/example/security/code-scanning'))).not.toContain('org-security')
  })
})
