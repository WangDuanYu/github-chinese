import { describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

describe.each([
  { name: '简体', bundle: zhCN, assignee: '受理人：octocat', property: '属性 1：123', last: '待办将成为列表中的最后一项。' },
  { name: '繁体', bundle: zhTW, assignee: '負責人：octocat', property: '屬性 1：123', last: '待辦將成為清單中的最後一項。' }
])('后续动态词条与搜索边界（$name）', locale => {
  const matcher = createMatcher(locale.bundle)
  it('受理人前缀只改语法说明，保留用户名', () => {
    expect(matcher.translate('assignee:octocat', ['security'])).toBe(locale.assignee)
    for (const source of ['assignee:', 'assignee:two words', 'unrelated:octocat']) {
      expect(matcher.translate(source, ['security'])).toBeUndefined()
    }
  })
  it('自定义属性名称和值保持原文，空名称和换行不匹配', () => {
    expect(matcher.translate('props.1:123', ['security'])).toBe(locale.property)
    expect(matcher.translate('props.team-name:Custom Value', ['security'])).toContain('team-name：Custom Value')
    for (const source of ['props.:123', 'props.two words:123']) {
      expect(matcher.translate(source, ['security'])).toBeUndefined()
    }
  })
  it('许可证比例及模式数量使用动态数字', () => {
    for (const percent of ['0%', '17.5%', '100%']) {
      expect(matcher.translate('Unknown ' + percent, ['dependency-insights'])).toBe('未知 ' + percent)
    }
    expect(matcher.translate('Unknown many%', ['dependency-insights'])).toBeUndefined()
    for (const count of ['1', '17', '1,024']) {
      expect(matcher.translate(count + (count === '1' ? ' pattern' : ' patterns'), ['repo-settings'])).toContain(count)
    }
    expect(matcher.translate('many patterns', ['repo-settings'])).toBeUndefined()
  })
  it('项目排序提示按预设选项表翻译，自定义名称保持原样', () => {
    expect(matcher.translate('Todo will be last item in the list.', ['projects'])).toBe(locale.last)
    expect(matcher.translate('Custom status will be last item in the list.', ['projects'])).toContain('Custom status ')
    expect(matcher.translate('will be last item in the list.', ['projects'])).toBeUndefined()
  })
  it('项目查询字段别名可译，自定义字段不套用内置译名', () => {
    for (const source of [
      'No assignee',
      'No label',
      'No blocked by',
      'No blocking',
      'No relates to',
      'No status',
      'No milestone',
      'No type',
      'No reviewers',
      'No parent issue',
      'No sub-issues progress',
      'No effort',
      'No priority',
      'Has assignee',
      'Has label',
      'Has blocked by',
      'Has blocking',
      'Has relates to',
      'Has effort',
      'Exclude is',
      'Exclude assignee',
      'Exclude label',
      'Exclude repo',
      'Exclude blocked-by',
      'Exclude blocking',
      'Exclude relates-to',
      'Exclude linked-pull-requests',
      'Exclude parent-issue',
      'Exclude sub-issues-progress',
      'Exclude effort'
    ]) {
      expect(matcher.translate(source, ['projects'])).not.toBeUndefined()
      expect(matcher.translate(source, ['projects'])).not.toMatch(/[A-Za-z]/)
    }
    expect(matcher.translate('Has custom field', ['projects'])).toContain('custom field')
    expect(matcher.translate('Exclude custom-field', ['projects'])).toContain('custom-field')
  })
})
