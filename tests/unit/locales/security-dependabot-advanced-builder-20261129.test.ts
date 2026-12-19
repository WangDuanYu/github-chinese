import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const SECURITY_SCOPE = ['common', 'repository', 'security'] as const
const SETTINGS_SCOPE = ['common', 'repository', 'repo-settings'] as const
const SECURITY_PATH = '/octo-org/hello-world/security/dependabot?q=is%3Aclosed'
const EPS_DESCRIPTION = 'CVE exploitation likelihood. >n, <n, >=n, <=n, where n is a number from 0.0 to 1.0'

describe.each([
  { name: '简体', bundle: zhCN, index: 1 },
  { name: '繁体', bundle: zhTW, index: 2 }
] as const)('Dependabot 高级筛选器和规则语法（$name）', locale => {
  const matcher = createMatcher(locale.bundle)
  const originalUrl = location.href
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
    history.replaceState({}, '', originalUrl)
  })

  it('只在高级筛选器对话框中翻译字段、运算符和选项', () => {
    history.replaceState({}, '', SECURITY_PATH)
    document.body.innerHTML =
      '<main><div role="dialog" id="filter-dialog">' +
      '<span id="text">Text</span><button id="filter-values">Filter values</button>' +
      '<span id="one-of">is one of</span><span id="not-one-of">is not one of</span>' +
      '<span id="is">is</span><span id="is-not">is not</span><span id="equal">equal to</span>' +
      '<span id="greater">greater than</span><span id="greater-equal">greater than or equal to</span>' +
      '<span id="less">less than</span><span id="less-equal">less than or equal to</span>' +
      '<span id="between">between</span><span id="patch">Patch</span>' +
      '<span id="no-assignee">No assignee</span><span id="has-assignee">Has assignee</span>' +
      '<button id="delete">Delete filter 1: Relationship, IsOneOf,</button></div>' +
      '<span id="outside">Patch</span><input id="query" value="is:closed severity:critical"></main>'
    translator = createTranslator({ matcher, host: window, resolvePages: () => SECURITY_SCOPE })
    translator.start()

    const expected = [
      ['text', '文本', '文字'],
      ['filter-values', '筛选值', '篩選值'],
      ['one-of', '属于其中之一', '是下列其中之一'],
      ['not-one-of', '不是以下之一', '不是下列其中之一'],
      ['is', '是', '是'],
      ['is-not', '不是', '不是'],
      ['equal', '等于', '等於'],
      ['greater', '大于', '大於'],
      ['greater-equal', '大于或等于', '大於或等於'],
      ['less', '小于', '小於'],
      ['less-equal', '小于或等于', '小於或等於'],
      ['between', '介于', '介於'],
      ['patch', '补丁', '修補程式'],
      ['no-assignee', '无受理人', '無負責人'],
      ['has-assignee', '有受理人', '有負責人'],
      ['delete', '删除筛选器 1：关系，属于其中之一，', '刪除篩選器 1：關係，是下列其中之一，']
    ] as const
    for (const [id, cn, tw] of expected) {
      expect(document.getElementById(id)?.textContent, id).toBe(locale.index === 1 ? cn : tw)
    }
    expect(document.getElementById('outside')?.textContent).toBe('Patch')
    expect((document.getElementById('query') as HTMLInputElement).value).toBe('is:closed severity:critical')

    translator.stop()
    translator = undefined
    expect(document.getElementById('patch')?.textContent).toBe('Patch')
    expect(document.getElementById('delete')?.textContent).toBe('Delete filter 1: Relationship, IsOneOf,')
  })

  it('翻译 EPSS 帮助说明，但保留筛选语法、严重性和范围值', () => {
    const translated =
      locale.index === 1
        ? 'CVE 被利用的可能性。>n、<n、>=n、<=n，其中 n 是 0.0 到 1.0 之间的数字'
        : 'CVE 遭利用的可能性。>n、<n、>=n、<=n，其中 n 是 0.0 到 1.0 之間的數字'
    expect(matcher.translate(EPS_DESCRIPTION, SETTINGS_SCOPE)).toBe(translated)
    for (const token of [
      'severity:',
      'critical',
      'high',
      'moderate',
      'low',
      'package:',
      'package-name',
      'ecosystem:',
      'ecosystem-name',
      'scope:',
      'runtime',
      'development',
      'manifest:',
      'manifest-name',
      'cwe:',
      'cwe-number',
      'epss:',
      'malware:',
      'package',
      'version',
      'classification:',
      'malware',
      'vulnerability'
    ]) {
      expect(matcher.translate(token, SETTINGS_SCOPE), token).toBeUndefined()
    }
    expect(matcher.translate(EPS_DESCRIPTION, SECURITY_SCOPE)).toBeUndefined()
  })
})
