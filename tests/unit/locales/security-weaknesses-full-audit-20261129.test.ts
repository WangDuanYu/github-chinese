import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import cnWeaknesses from '../../../src/locales/zh-CN/security/weaknesses'
import { zhTW } from '../../../src/locales/zh-TW'
import twWeaknesses from '../../../src/locales/zh-TW/security/weaknesses'
import { CWE_FIXTURE } from '../../fixtures/security-cwe-audit-20261129'

type Weakness = (typeof CWE_FIXTURE)[number]

/** 后续报告的名称变体及公告中的新增 CWE，原采集夹具仍保留 72 项。 */
const REPORTED_TITLE_VARIANTS = [
  'Improper Restriction of Operations within the Bounds of a Memory Buffer',
  'Improper Restriction of Operations within the Bounds of a Memory Buffe ...',
  'Improper Authentication',
  'Improper Neutralization of Special Elements used in a Command',
  'Untrusted Search Path',
  'Relative Path Traversal',
  'Improper Neutralization of Script-Related HTML Tags in a Web Page'
]

const REPORTED_DESCRIPTIONS = [
  'When an actor claims to have a given identity, the product does not prove or insufficiently proves that the claim is correct.',
  'The product constructs all or part of a command using externally-influenced input from an upstream component, but it does not neutralize or incorrectly neutralizes special elements that could modify the intended command when it is sent to a downstream component.',
  "The product searches for critical resources using an externally-supplied search path that can point to resources that are not under the product's direct control.",
  'The product uses external input to construct a pathname that should be within a restricted directory, but it does not properly neutralize sequences such as .. that can resolve to a location that is outside of that directory.',
  'The product receives input from an upstream component, but it does not neutralize or incorrectly neutralizes special characters such as <, >, and & that could be interpreted as web-scripting elements when they are sent to a downstream component that processes web pages.'
]

function escapeHtml(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

/** 真实懒加载 CWE 元数据的结构，省略产品页面特有的名称与哈希类名。 */
function body(weakness: Weakness): string {
  return `<div data-component="Stack"><h4><a href="https://cwe.mitre.org/data/definitions/${weakness.id}.html">${escapeHtml(weakness.title)}</a></h4>
    <span data-view-component="true">${escapeHtml(weakness.description)}</span></div>`
}

function card(weakness: Weakness): string {
  return `<details data-component="AlertMetadataDetails" data-cwe="${weakness.id}" open><summary>CWE-${weakness.id}</summary>${body(weakness)}</details>`
}

const SELECTED = {
  20: ['输入验证不当', '輸入驗證不當'],
  122: ['堆缓冲区溢出', '堆積緩衝區溢位'],
  180: ['操作顺序错误：先验证后规范化', '作業順序錯誤：先驗證後正規化'],
  248: ['未捕获异常', '未攔截的例外狀況'],
  416: ['释放后使用', '釋放後使用'],
  704: ['类型转换错误', '型別轉換錯誤'],
  1321: ['对象原型属性修改控制不当', '物件原型屬性修改控制不當'],
  1333: ['正则表达式复杂度低效', '規則運算式複雜度效率不佳']
} as const

describe('全量 CWE 采集夹具', () => {
  it('保留全部 72 个成功响应的完整公开字段，不保存源警报或 HTML', () => {
    expect(CWE_FIXTURE).toHaveLength(72)
    expect(new Set(CWE_FIXTURE.map(entry => entry.id)).size).toBe(72)
    for (const entry of CWE_FIXTURE) {
      expect(Object.keys(entry).sort()).toEqual(['description', 'id', 'title'])
      expect(entry.title).not.toBe('')
      expect(entry.description).not.toBe('')
    }
    expect(CWE_FIXTURE.some(entry => Number(entry.id) === 275)).toBe(false)
  })
})

describe.each([
  { name: '简体', bundle: zhCN, dictionary: cnWeaknesses, offset: 0, error: '获取 CWE-275 详细信息时出错。' },
  { name: '繁体', bundle: zhTW, dictionary: twWeaknesses, offset: 1, error: '擷取 CWE-275 詳細資料時發生錯誤。' }
] as const)('全量安全警报 CWE 元数据：$name', locale => {
  const matcher = createMatcher(locale.bundle)
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
  })

  function start(html: string, path = 'security/dependabot/1'): Translator {
    document.body.innerHTML = html
    const pages = detectPages(new URL(`https://github.com/octo-org/hello-world/${path}`))
    translator = createTranslator({ matcher, host: window, resolvePages: () => pages })
    translator.start()
    return translator
  }

  function shown(weakness: Weakness): readonly [string, string] {
    const element = document.querySelector(`[data-cwe="${weakness.id}"]`)!
    return [element.querySelector('h4 a')!.textContent!, element.querySelector('div > span')!.textContent!]
  }

  function expectTranslated(weakness: Weakness): void {
    const [name, description] = shown(weakness)
    expect(name).not.toBe(weakness.title)
    expect(description).not.toBe(weakness.description)
    expect(name).toMatch(/[一-鿿]/)
    expect(description).toMatch(/[一-鿿]/)
    expect(name).not.toMatch(/The product|Improper |Uncontrolled /)
    expect(description).not.toMatch(/The product|The web|A product|An exception|An algorithm|If a web/)
  }

  it('词典覆盖全量夹具及后续报告的名称变体，没有将其提升为全局词条', () => {
    expect(Object.keys(locale.dictionary.contextual[0]![1]).sort()).toEqual(
      [...CWE_FIXTURE.map(entry => entry.title), ...REPORTED_TITLE_VARIANTS].sort()
    )
    expect(Object.keys(locale.dictionary.contextual[1]![1]).sort()).toEqual(
      [...CWE_FIXTURE.map(entry => entry.description), ...REPORTED_DESCRIPTIONS].sort()
    )
    const pages = detectPages(new URL('https://github.com/octo-org/hello-world/security/dependabot/1'))
    for (const title of REPORTED_TITLE_VARIANTS) expect(matcher.translate(title, ['common', 'repository', 'issues'])).toBeUndefined()
    for (const weakness of CWE_FIXTURE) {
      expect(matcher.translate(weakness.title, pages)).toBeUndefined()
      expect(matcher.translate(weakness.description, pages)).toBeUndefined()
    }
  })

  it.each(CWE_FIXTURE)('CWE-$id 的完整名称和说明在真实卡片内译出，编号与链接保留', weakness => {
    const t = start(card(weakness))
    expectTranslated(weakness)
    const anchor = document.querySelector('h4 a')!
    expect(anchor.getAttribute('href')).toBe(`https://cwe.mitre.org/data/definitions/${weakness.id}.html`)
    expect(document.querySelector('summary')!.textContent).toBe(`CWE-${weakness.id}`)
    const selected = SELECTED[weakness.id as keyof typeof SELECTED]
    if (selected) expect(anchor.textContent).toBe(selected[locale.offset])
    t.stop()
    expect(shown(weakness)).toEqual([weakness.title, weakness.description])
  })

  it('Code scanning 同样覆盖全部 72 个已取得的标准说明', () => {
    start(CWE_FIXTURE.map(card).join(''), 'security/code-scanning/1')
    CWE_FIXTURE.forEach(expectTranslated)
  })

  it('动态展开的 include-fragment 同步译出全量说明，停用后还原', () => {
    const t = start(
      CWE_FIXTURE.map(
        entry =>
          `<details data-component="AlertMetadataDetails" data-cwe="${entry.id}"><summary>CWE-${entry.id}</summary><include-fragment>Loading CWE…</include-fragment></details>`
      ).join('')
    )
    for (const weakness of CWE_FIXTURE) {
      const fragment = document.querySelector(`[data-cwe="${weakness.id}"] include-fragment`)!
      fragment.insertAdjacentHTML('afterend', body(weakness))
      fragment.remove()
    }
    t.flush()
    CWE_FIXTURE.forEach(expectTranslated)
    t.stop()
    for (const weakness of CWE_FIXTURE) expect(shown(weakness)).toEqual([weakness.title, weakness.description])
  })

  it('全量卡片简繁切换基于英文原文重译，停用后恢复完整原文', () => {
    const t = start(CWE_FIXTURE.map(card).join(''))
    const other = locale.offset === 0 ? zhTW : zhCN
    t.setLocale(createMatcher(other), locale.offset === 0 ? 'zh-TW' : 'zh-CN')
    CWE_FIXTURE.forEach(expectTranslated)
    for (const [id, expected] of Object.entries(SELECTED)) {
      expect(document.querySelector(`[data-cwe="${id}"] h4 a`)!.textContent).toBe(expected[locale.offset === 0 ? 1 : 0])
    }
    t.stop()
    for (const weakness of CWE_FIXTURE) expect(shown(weakness)).toEqual([weakness.title, weakness.description])
  })

  it.each(['markdown-body', 'comment-body', 'blob-code-inner', 'notranslate'])(
    '即使复制真实卡片，.%s 内的全部标准文本也保持原文',
    className => {
      const content = CWE_FIXTURE.map(card).join('')
      document.body.innerHTML = `<div class="${className}">${content}</div>`
      const original = document.body.innerHTML
      start(original)
      expect(document.body.innerHTML).toBe(original)
    }
  )

  it.each(['pre', 'code'])('即使复制真实卡片，%s 内的全部标准文本也保持原文', tag => {
    document.body.innerHTML = `<${tag}>${CWE_FIXTURE.map(card).join('')}</${tag}>`
    const original = document.body.innerHTML
    start(original)
    expect(document.body.innerHTML).toBe(original)
  })

  it('显式退出区域和其他页面保持全量原文', () => {
    const content = `<div translate="no">${CWE_FIXTURE.map(card).join('')}</div>`
    start(content)
    for (const weakness of CWE_FIXTURE) expect(shown(weakness)).toEqual([weakness.title, weakness.description])
    translator!.stop()
    start(CWE_FIXTURE.map(card).join(''), 'issues/1')
    for (const weakness of CWE_FIXTURE) expect(shown(weakness)).toEqual([weakness.title, weakness.description])
  })

  it('元数据卡片外的全量名称、说明和非 MITRE 链接保持原文', () => {
    start(
      CWE_FIXTURE.map(
        entry =>
          `<section data-cwe="${entry.id}"><h4><a href="https://example.com/cwes/${entry.id}">${escapeHtml(entry.title)}</a></h4><div><span>${escapeHtml(entry.description)}</span></div></section>`
      ).join('')
    )
    for (const weakness of CWE_FIXTURE) expect(shown(weakness)).toEqual([weakness.title, weakness.description])
  })

  it('CWE-275 返回 404 时只翻译真实错误提示，不虚构标准名称和说明', () => {
    const t = start(
      '<details data-component="AlertMetadataDetails"><summary>CWE-275</summary><include-fragment><p id="cwe-error">Error fetching details for CWE-275.</p></include-fragment></details>',
      'security/code-scanning/1'
    )
    expect(document.getElementById('cwe-error')!.textContent).toBe(locale.error)
    expect(document.querySelector('h4 a')).toBeNull()
    t.stop()
    expect(document.getElementById('cwe-error')!.textContent).toBe('Error fetching details for CWE-275.')
  })
})
