import { describe, expect, it } from 'vitest'
import { patternKey } from '../../../src/core/inline-key'
import { applyRule, createMatcher } from '../../../src/core/matcher'
import type { LocaleBundle } from '../../../src/core/types'

const bundle: LocaleBundle = [
  [
    'common',
    {
      regexp: [
        [/^Value: (.+)$/, (_, value) => (value === 'valid' ? '有效值' : undefined)],
        [/^Value: fallback$/, '备用值']
      ],
      inline: [
        ['Exact {}', () => undefined],
        [/^Exact \{\}$/, '后续精确 {}'],
        [/^Value: (.+) \{\}$/, (_, value) => (value === 'valid' ? '有效 {}' : undefined)],
        [/^Value: fallback \{\}$/, '备用 {}']
      ],
      labelRegexp: [
        [/^Value: (.+)$/, (_, value) => (value === 'valid' ? '有效说明' : undefined)],
        [/^Value: fallback$/, '备用说明']
      ]
    }
  ]
]

describe('替换回调可以用线性校验拒绝正则路由', () => {
  it('直接应用返回真正的未命中，保留合法空译文', () => {
    expect(applyRule('value', [/^(.+)$/, () => undefined])).toBeUndefined()
    expect(applyRule('value', [/^(.+)$/, () => ''])).toBe('')
  })

  it('正文和标签说明拒绝后继续尝试，未知内容不会缓存成字符串undefined', () => {
    const matcher = createMatcher(bundle)
    for (let i = 0; i < 2; i++) {
      expect(matcher.translate('Value: valid', ['common'])).toBe('有效值')
      expect(matcher.translate('Value: fallback', ['common'])).toBe('备用值')
      expect(matcher.translate('Value: invalid', ['common'])).toBeUndefined()
      expect(matcher.translateLabel('Value: valid', 'description')).toBe('有效说明')
      expect(matcher.translateLabel('Value: fallback', 'description')).toBe('备用说明')
      expect(matcher.translateLabel('Value: invalid', 'description')).toBeUndefined()
    }
  })

  it('字符串和正则行内规则拒绝后继续尝试，未匹配的槽位内容不被改写', () => {
    const matcher = createMatcher(bundle)
    expect(matcher.translateInline(patternKey('Exact {}'), ['common'])).toBe('后续精确 {}')
    expect(matcher.translateInline(patternKey('Value: valid {}'), ['common'])).toBe('有效 {}')
    expect(matcher.translateInline(patternKey('Value: fallback {}'), ['common'])).toBe('备用 {}')
    expect(matcher.translateInline(patternKey('Value: invalid {}'), ['common'])).toBeUndefined()
  })
})
