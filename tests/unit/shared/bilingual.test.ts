import { describe, expect, it } from 'vitest'
import {
  BILINGUAL_SCOPES,
  BILINGUAL_STYLES,
  bilingualScopeOf,
  DEFAULT_BILINGUAL_SCOPES,
  isBilingualStyle,
  sanitizeBilingualScopes,
  toggleBilingualScope
} from '../../../src/shared/bilingual'

describe('双语对照的展示方式', () => {
  it('支持并排、括号与悬停，拒绝未知值', () => {
    expect(BILINGUAL_STYLES).toEqual(['inline', 'brackets', 'hover'])
    for (const style of BILINGUAL_STYLES) expect(isBilingualStyle(style)).toBe(true)
    for (const value of [undefined, null, 'stacked', 'INLINE', 1, ['inline']]) expect(isBilingualStyle(value)).toBe(false)
  })
})

describe('双语对照的范围', () => {
  it('默认全部开启', () => {
    expect(DEFAULT_BILINGUAL_SCOPES).toEqual(BILINGUAL_SCOPES)
    expect(BILINGUAL_SCOPES).toEqual(['repository', 'issues', 'pulls', 'security', 'settings', 'profile', 'search', 'other'])
  })

  it('读取：不是数组时用默认值；丢弃未知项、去重并按固定顺序；空数组保持为空', () => {
    expect(sanitizeBilingualScopes(undefined)).toEqual(DEFAULT_BILINGUAL_SCOPES)
    expect(sanitizeBilingualScopes('issues')).toEqual(DEFAULT_BILINGUAL_SCOPES)
    expect(sanitizeBilingualScopes(['other', 'pulls', 'repository', 'unknown', 'pulls', 3])).toEqual(['repository', 'pulls', 'other'])
    expect(sanitizeBilingualScopes([])).toEqual([])
  })

  it('开关一项：返回新列表，按固定顺序，不改原列表', () => {
    const scopes = ['pulls', 'other'] as const
    expect(toggleBilingualScope(scopes, 'repository', true)).toEqual(['repository', 'pulls', 'other'])
    expect(toggleBilingualScope(scopes, 'other', false)).toEqual(['pulls'])
    expect(toggleBilingualScope(scopes, 'pulls', true)).toEqual(['pulls', 'other'])
    expect(scopes).toEqual(['pulls', 'other'])
  })
})

describe('bilingualScopeOf', () => {
  it.each(['issues', 'pulls', 'security'] as const)('%s 独立于存储库范围，不受页面类型顺序影响', page => {
    expect(bilingualScopeOf(['common', 'repository', page])).toBe(page)
    expect(bilingualScopeOf([page, 'repository', 'common'])).toBe(page)
  })

  it.each(['settings', 'repo-settings', 'org-settings', 'org-apps', 'org-policies'] as const)('%s 归设置', page => {
    expect(bilingualScopeOf(['common', 'repository', page])).toBe('settings')
  })

  it.each(['profile', 'organization'] as const)('%s 归个人与组织主页', page => {
    expect(bilingualScopeOf(['common', page])).toBe('profile')
  })

  it('搜索页面独立于存储库范围', () => {
    expect(bilingualScopeOf(['common', 'repository', 'search'])).toBe('search')
  })

  it.each(['repository', 'code', 'commits', 'actions', 'projects', 'releases', 'packages', 'wiki', 'discussions', 'insights'] as const)(
    '%s 归存储库页面',
    page => {
      expect(bilingualScopeOf(['common', page])).toBe('repository')
    }
  )

  it.each(['common', 'dashboard', 'notifications', 'gist', 'marketplace', 'payment-form'] as const)('%s 归其他页面', page => {
    expect(bilingualScopeOf([page])).toBe('other')
  })

  it('没有页面类型时归其他页面', () => {
    expect(bilingualScopeOf([])).toBe('other')
  })
})
