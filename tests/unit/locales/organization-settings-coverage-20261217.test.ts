import { ORGANIZATION_SETTINGS_EXAMPLES } from './organization-settings-coverage-20261217-cases'
import { describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { patternKey } from '../../../src/core/inline-key'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

describe.each([
  { name: '简体', bundle: zhCN },
  { name: '繁体', bundle: zhTW }
])('组织设置动态词条（$name）', locale => {
  const matcher = createMatcher(locale.bundle)
  it('团队归属说明保留组织名且兼容文本节点中的换行', () => {
    const source = '.\n Added to octocat by an enterprise administrator.'
    const translated = matcher.translateRaw(source, ['organization'])
    expect(translated).toContain('octocat')
    expect(translated).not.toContain('Added')
    expect(matcher.translateRaw('. Added to sample organization by an enterprise administrator.', ['organization'])).toBeUndefined()
  })
  it.each(ORGANIZATION_SETTINGS_EXAMPLES)('动态原文 %s', (source, preserved) => {
    const translated = matcher.translateRaw(source, ['common', 'org-settings', 'org-policies'])
    expect(translated).toBeDefined()
    expect(translated).not.toBe(source)
    if (preserved) expect(translated).toContain(preserved)
    if (!source.endsWith('will not be moved.'))
      expect(matcher.translateRaw('Prefix ' + source, ['org-settings', 'org-policies'])).toBeUndefined()
    if (!source.startsWith('Delete filter'))
      expect(matcher.translateRaw(source + ' trailing text', ['org-settings', 'org-policies'])).toBeUndefined()
  })
  it.each(['Read', 'Triage', 'Moderate', 'Write', 'Maintain', 'Admin'])('团队通知保留动态团队与仓库名 %s', role => {
    const source = `Sample team now has ${role.toLowerCase()} permissions to octocat/example`
    const translated = matcher.translateRaw(source, ['organization'])
    expect(translated).toContain('Sample team')
    expect(translated).toContain('octocat/example')
    expect(translated).not.toContain('now has')
    expect(matcher.translateRaw(source.replace('permissions', 'custom permissions'), ['organization'])).toBeUndefined()
  })
  it('异常权限说明只在规范化后精确命中内置描述时翻译', () => {
    expect(
      matcher.translateRaw(
        'Can read, clone, and push to this repository.Can also manage issues, pull requests, andrepository settings, including addingcollaborators.',
        ['organization']
      )
    ).toBeDefined()
    expect(matcher.translateRaw('Can read and clone this repository. Sample custom explanation.', ['organization'])).toBeUndefined()
  })
  it('复刻说明的企业名必须前后一致', () => {
    expect(
      matcher.translateRaw(
        'Members can fork a repository to their user account or an organization, either inside or outside of alpha. Internal repositories can only be forked inside of beta.',
        ['org-settings']
      )
    ).toBeUndefined()
  })
  it.each(['Created', 'Removed'])('运行器日志 %s 保留组号与自定义名称', action => {
    const source = `${action} runner group 42 for {}. Name is "Sample group". Visibility is "selected". Allow public is "false". Restricted to workflows is "true".`
    const translated = matcher.translateInline(patternKey(source), ['org-settings'])
    expect(translated).toContain('42')
    expect(translated).toContain('Sample group')
    expect(translated).toContain('{}')
    expect(translated).not.toContain('Visibility')
    expect(matcher.translateInline(patternKey(source.replace('selected', 'custom')), ['org-settings'])).toBeUndefined()
  })
})
