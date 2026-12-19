import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { settle } from '../core/helpers'

const CWE_CASES = [
  {
    id: 287,
    title: 'Improper Authentication',
    description:
      'When an actor claims to have a given identity, the product does not prove or insufficiently proves that the claim is correct.',
    cn: ['身份验证不当', '参与方声称具有某一身份时，产品未证明或未充分证明此声明属实。'],
    tw: ['身分驗證不當', '當參與者聲稱具有某個身分時，產品未證實或未充分證實此聲稱屬實。']
  },
  {
    id: 20,
    title: 'Improper Input Validation',
    description:
      'The product receives input or data, but it does not validate or incorrectly validates that the input has the properties that are required to process the data safely and correctly.',
    cn: ['输入验证不当', '产品接收输入或数据，但未验证或未正确验证输入是否具备安全且正确处理数据所需的属性。'],
    tw: ['輸入驗證不當', '產品接收輸入或資料，但未驗證或未正確驗證輸入是否具備安全且正確處理資料所需的屬性。']
  },
  {
    id: 77,
    title: 'Improper Neutralization of Special Elements used in a Command',
    description:
      'The product constructs all or part of a command using externally-influenced input from an upstream component, but it does not neutralize or incorrectly neutralizes special elements that could modify the intended command when it is sent to a downstream component.',
    cn: [
      '命令中的特殊元素处理不当',
      '产品使用来自上游组件且受外部影响的输入构造命令的全部或部分内容，但未处理或未正确处理可能改变发送给下游组件的预期命令的特殊元素。'
    ],
    tw: [
      '命令中的特殊元素處理不當',
      '產品使用來自上游元件且受外部影響的輸入建構命令的全部或部分內容，但未處理或未正確處理可能改變傳送至下游元件的預期命令的特殊元素。'
    ]
  },
  {
    id: 426,
    title: 'Untrusted Search Path',
    description:
      "The product searches for critical resources using an externally-supplied search path that can point to resources that are not under the product's direct control.",
    cn: ['不可信搜索路径', '产品使用外部提供的搜索路径查找关键资源，而该路径可能指向不受产品直接控制的资源。'],
    tw: ['不受信任的搜尋路徑', '產品使用外部提供的搜尋路徑尋找關鍵資源，而該路徑可能指向不受產品直接控制的資源。']
  }
] as const

const TITLES = [
  ['Replacement of a substring with itself', '将子字符串替换为其自身', '將子字串取代為其本身'],
  ['Incomplete regular expression for hostnames', '主机名正则表达式不完整', '主機名稱正規表示式不完整'],
  ['Incomplete string escaping or encoding', '字符串转义或编码不完整', '字串逸出或編碼不完整']
] as const

describe.each([
  { name: '简体', bundle: zhCN, key: 'cn' as const, titleIndex: 1 as const },
  { name: '繁体', bundle: zhTW, key: 'tw' as const, titleIndex: 2 as const }
])('12 月安全页面补译（$name）', locale => {
  const matcher = createMatcher(locale.bundle)
  let translator: Translator | undefined

  function start(html: string, route = '/octo-org/hello-world/security/code-scanning/1') {
    window.history.replaceState({}, '', route)
    document.body.innerHTML = html
    const pages = detectPages(new URL(window.location.href))
    translator = createTranslator({ matcher, host: window, resolvePages: () => pages })
    translator.start()
    return translator
  }

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
    window.history.replaceState({}, '', '/')
  })

  it.each(CWE_CASES)('仓库公告的标准 CWE 卡片保留链接、编号与正文：$title', weakness => {
    const title = weakness.title
    const description = weakness.description
    const card = `<div class="discussion-sidebar-item js-repository-advisory-details"><details name="cwe_summary"><summary>CWE-${weakness.id}</summary><div data-view-component="true"><h4><a id="cwe-title" href="/advisories?query=cwe%3A${weakness.id}">${title}</a></h4><span id="cwe-description" data-view-component="true">${description}</span></div></details></div>`
    const t = start(
      card + `<div class="markdown-body" id="advisory-body">${card}</div><p id="plain-text">${description}</p>`,
      '/octo-org/hello-world/security/advisories/GHSA-abcd-1234-wxyz'
    )
    const link = document.getElementById('cwe-title')!
    expect(link.textContent).toBe(weakness[locale.key][0])
    expect(document.getElementById('cwe-description')?.textContent).toBe(weakness[locale.key][1])
    expect(link.getAttribute('href')).toBe(`/advisories?query=cwe%3A${weakness.id}`)
    expect(document.querySelector('summary')?.textContent).toBe(`CWE-${weakness.id}`)
    expect(document.querySelector('#advisory-body #cwe-title')?.textContent).toBe(title)
    expect(document.querySelector('#advisory-body #cwe-description')?.textContent).toBe(description)
    expect(document.getElementById('plain-text')?.textContent).toBe(description)
    t.stop()
    expect(link.textContent).toBe(title)
  })

  it('全局公告的 CWE 弱点与异步插入的内容使用同一元数据限定', async () => {
    start(
      '<div class="discussion-sidebar-item js-repository-advisory-details"><details name="cwe_summary"><summary>CWE-269</summary><div id="cwe-container" data-view-component="true"></div></details></div>',
      '/advisories/GHSA-abcd-1234-wxyz'
    )
    const title = 'Improper Privilege Management'
    const source =
      'The product does not properly assign, modify, track, or check privileges for an actor, creating an unintended sphere of control for that actor.'
    document.getElementById('cwe-container')!.innerHTML =
      `<h4><a id="title" href="/advisories?query=cwe%3A269">${title}</a></h4><span id="description" data-view-component="true">${source}</span>`
    await settle()
    expect(document.getElementById('title')?.textContent).toBe(locale.key === 'cn' ? '权限管理不当' : '權限管理不當')
    expect(document.getElementById('description')?.textContent).not.toBe(source)
    translator?.stop()
    expect(document.getElementById('title')?.textContent).toBe(title)
    expect(document.getElementById('description')?.textContent).toBe(source)
  })

  it('改进表单的已选 CWE 仅翻译显示名称，保留提交值及原始元数据', () => {
    const title = 'Improper Privilege Management'
    const t = start(
      `<div class="js-cwe-link" data-cwe-id="CWE-269" data-cwe-name="${title}"><input type="hidden" name="vulnerability[cwes][]" value="CWE-269"><span class="color-fg-default" id="selected-cwe">${title}</span><span class="color-fg-muted">(CWE-269)</span><button aria-label="Remove CWE-269">×</button></div><div class="markdown-body" id="body">${title}</div>`,
      '/advisories/GHSA-abcd-1234-wxyz/improve'
    )
    expect(document.getElementById('selected-cwe')?.textContent).toBe(locale.key === 'cn' ? '权限管理不当' : '權限管理不當')
    expect(document.querySelector('[data-cwe-name]')?.getAttribute('data-cwe-name')).toBe(title)
    expect((document.querySelector('input') as HTMLInputElement).value).toBe('CWE-269')
    expect(document.getElementById('body')?.textContent).toBe(title)
    t.stop()
    expect(document.getElementById('selected-cwe')?.textContent).toBe(title)
  })

  it.each(TITLES)('受保护的标准诊断标题可以翻译，用户正文和自定义标题仍保持原文：%s', (source, cn, tw) => {
    const t = start(
      `<react-partial partial-name="code-scanning-alert-show-header"><h1 class="text-wrap-balance"><span id="title">${source}</span><span>#1</span></h1></react-partial><div class="markdown-body" id="user-title">${source}</div>`
    )
    expect(document.getElementById('title')?.textContent).toBe(locale.key === 'cn' ? cn : tw)
    expect(document.getElementById('user-title')?.textContent).toBe(source)
    document.getElementById('title')!.textContent = source + ' (custom rule)'
    t.flush()
    expect(document.getElementById('title')?.textContent).toBe(source + ' (custom rule)')
  })

  it('诊断消息保留代码槽位、链接节点与原始代码行', () => {
    const source = 'This replaces only the first occurrence of'
    const t = start(
      `<div class="js-file-line-container"><table><tbody><tr><td><div class="blob-code-inner" id="code">This replaces '-' with itself.</div><aside class="code-scanning-alert-warning-message"><div class="cs-message" id="message">${source} <code id="token">"'"</code>.</div></aside></td></tr></tbody></table></div>`
    )
    const token = document.getElementById('token')!
    expect(token.textContent).toBe(`"'"`)
    expect(document.getElementById('message')?.textContent).toBe(
      locale.key === 'cn' ? `这仅替换 "'" 的首次出现。` : `這僅取代 "'" 第一次出現的位置。`
    )
    expect(document.getElementById('token')).toBe(token)
    expect(document.getElementById('code')?.textContent).toBe("This replaces '-' with itself.")
    t.stop()
    expect(document.getElementById('message')?.textContent).toBe(source + ` "'".`)
  })

  it('诊断的相关位置弹出内容作为完整槽位保留，首次和异步加载均能翻译', async () => {
    const source =
      '<div class="js-file-line-container"><table><tbody><tr><td><div class="blob-code-inner" id="raw-code">Sample text</div><aside class="code-scanning-alert-warning-message"><div class="text-mono code-scanning-font-size-inherit cs-message color-fg-muted" id="message"> This string may still contain <details id="location" class="d-inline-block details-overlay mb-0" data-deferred-details-content-url="/octo-org/hello-world/security/code-scanning/related-location?location=1"><summary class="code-scanning-related-location-summary btn-link">&lt;script</summary><div class="dropdown-menu"><include-fragment id="fragment"><p>Sample text</p></include-fragment></div></details>, which may cause an HTML element injection vulnerability. </div></aside></td></tr></tbody></table></div>'
    const t = start(source)
    const location = document.getElementById('location')!
    const fragment = document.getElementById('fragment')!
    const message = document.getElementById('message')!
    const parts = () =>
      Array.from(message.childNodes)
        .filter(node => node.nodeType === Node.TEXT_NODE)
        .map(node => node.textContent)
    expect(parts()).toEqual(
      locale.key === 'cn'
        ? [' 此字符串可能仍包含 ', '，这可能导致 HTML 元素注入漏洞。']
        : [' 此字串可能仍包含 ', '，這可能導致 HTML 元素注入弱點。']
    )
    expect(location.querySelector('summary')?.textContent).toBe('<script')
    expect(location.getAttribute('data-deferred-details-content-url')).toBe(
      '/octo-org/hello-world/security/code-scanning/related-location?location=1'
    )
    fragment.innerHTML =
      '<p class="markdown-body">This string may still contain &lt;script, which may cause an HTML element injection vulnerability.</p>'
    await settle()
    expect(document.getElementById('location')).toBe(location)
    expect(document.getElementById('fragment')).toBe(fragment)
    expect(location.querySelector('summary')?.textContent).toBe('<script')
    expect(fragment.textContent).toBe('This string may still contain <script, which may cause an HTML element injection vulnerability.')
    expect(document.getElementById('raw-code')?.textContent).toBe('Sample text')
    t.stop()
    expect(parts()).toEqual([' This string may still contain ', ', which may cause an HTML element injection vulnerability. '])
  })

  it('标准诊断正则支持不同的符号及主机字符串，不改动参数', () => {
    const pages = ['common', 'repository', 'security'] as const
    expect(matcher.translate("This replaces '-' with itself.", pages)).toBe(
      locale.key === 'cn' ? '这会将“-”替换为其自身。' : '這會將「-」取代為其本身。'
    )
    expect(matcher.translate("This replaces 'xyz' with itself.", pages)).toBe(
      locale.key === 'cn' ? '这会将“xyz”替换为其自身。' : '這會將「xyz」取代為其本身。'
    )
    expect(matcher.translate(`This replaces only the first occurrence of "'".`, pages)).toBe(
      locale.key === 'cn' ? `这仅替换“'”的首次出现。` : `這僅取代「'」第一次出現的位置。`
    )
    const source =
      "This string, which is used as a regular expression here, has an unescaped '.' before 'w3.org/1999/xlink', so it might match more hosts than expected."
    expect(matcher.translate(source, pages)).toBe(
      locale.key === 'cn'
        ? '此字符串在这里用作正则表达式，其中“w3.org/1999/xlink”前的“.”未经转义，因此可能匹配比预期更多的主机。'
        : '此字串在此用作正規表示式，其中「w3.org/1999/xlink」前的「.」未經逸出，因此可能比預期匹配更多主機。'
    )
    expect(matcher.translate(source.replace('w3.org/1999/xlink', 'example.org/path'), pages)).toContain('example.org/path')
    expect(matcher.translate(source, ['common', 'repository', 'issues'])).toBeUndefined()
  })

  it('actions 标准规则标签译出，查询参数、代码及自定义议题标签保留', () => {
    const t = start(
      '<div data-component="LabelGroup"><a id="tag" data-component="Label" href="/octo-org/hello-world/security/code-scanning?query=tag%3Aactions">actions</a></div><span id="issue-label" class="IssueLabel">actions</span><code id="code-tag">actions</code>'
    )
    const tag = document.getElementById('tag')!
    expect(tag.textContent).toBe(locale.key === 'cn' ? '操作' : '動作')
    expect(tag.getAttribute('href')).toBe('/octo-org/hello-world/security/code-scanning?query=tag%3Aactions')
    expect(document.getElementById('issue-label')?.textContent).toBe('actions')
    expect(document.getElementById('code-tag')?.textContent).toBe('actions')
    t.stop()
    expect(tag.textContent).toBe('actions')
  })

  it('公告临时复刻的删除确认与时间线译出，存储库名称保留', () => {
    const t = start(
      '<button id="delete">Delete</button><label id="confirm">I want to delete this temporary private fork</label><p id="success">The temporary fork was deleted!</p><div class="TimelineItem-body" id="created"><a class="author">octocat</a> created the temporary private fork <a class="repository-name">octo-org/hello-world-ghsa-abcd</a></div><div class="TimelineItem-body" id="deleted"><a class="author">octocat</a> deleted the temporary private fork <a class="repository-name">octo-org/hello-world-ghsa-abcd</a></div>',
      '/octo-org/hello-world/security/advisories/GHSA-abcd-1234-wxyz'
    )
    expect(document.getElementById('delete')?.textContent).toBe(locale.key === 'cn' ? '删除' : '刪除')
    expect(document.getElementById('confirm')?.textContent).toBe(locale.key === 'cn' ? '我要删除此临时专用复刻' : '我要刪除此臨時私人分叉')
    expect(document.getElementById('success')?.textContent).toBe(locale.key === 'cn' ? '临时复刻已删除！' : '臨時分叉已刪除！')
    expect(document.getElementById('created')?.textContent).toBe(
      locale.key === 'cn'
        ? 'octocat 创建了临时专用复刻 octo-org/hello-world-ghsa-abcd'
        : 'octocat 建立了臨時私人分叉 octo-org/hello-world-ghsa-abcd'
    )
    expect(document.getElementById('deleted')?.textContent).toBe(
      locale.key === 'cn'
        ? 'octocat 删除了临时专用复刻 octo-org/hello-world-ghsa-abcd'
        : 'octocat 刪除了臨時私人分叉 octo-org/hello-world-ghsa-abcd'
    )
    t.stop()
    expect(document.getElementById('deleted')?.textContent).toBe(
      'octocat deleted the temporary private fork octo-org/hello-world-ghsa-abcd'
    )
  })

  it('Dependabot 和恶意软件的关闭空状态译出，输入查询原样保留', () => {
    start(
      '<input id="query" value="is:closed"><h2 id="empty">No closed alerts</h2><p id="description">There are no closed Dependabot alerts for this repository.</p>',
      '/octo-org/hello-world/security/dependabot?q=is%3Aclosed'
    )
    expect(document.getElementById('empty')?.textContent).toBe(locale.key === 'cn' ? '没有已关闭的警报' : '沒有已關閉的警示')
    expect(document.getElementById('description')?.textContent).toBe(
      locale.key === 'cn' ? '此存储库没有已关闭的 Dependabot 警报。' : '此儲存庫沒有已關閉的 Dependabot 警示。'
    )
    expect((document.getElementById('query') as HTMLInputElement).value).toBe('is:closed')
  })

  it('公告建议表单的 http 代码标记与语法值保持原文', () => {
    const t = start(
      '<p id="reference-help">Separate multiple references on different lines. Each must match the pattern of a URL starting with <code id="http">http</code>.</p><input id="reference" value="https://example.com">',
      '/advisories/GHSA-abcd-1234-wxyz/improve'
    )
    expect(document.getElementById('reference-help')?.textContent).toBe(
      locale.key === 'cn'
        ? '请将多条参考资料分行填写。每条均须为以 http 开头的 URL。'
        : '請將多筆參考資料分行填寫。每筆都須為以 http 開頭的 URL。'
    )
    expect(document.getElementById('http')?.textContent).toBe('http')
    expect((document.getElementById('reference') as HTMLInputElement).value).toBe('https://example.com')
    t.stop()
    expect(document.getElementById('reference-help')?.textContent).toBe(
      'Separate multiple references on different lines. Each must match the pattern of a URL starting with http.'
    )
  })

  it.each([
    [
      'Submitting improvements to this security advisory will create a pull request for the GitHub curation team to review and track.',
      '为此安全公告提交改进建议会创建拉取请求，供 GitHub 整理团队审查和跟踪。',
      '為此安全性公告送出改善建議會建立拉取請求，供 GitHub 整理團隊審查及追蹤。'
    ],
    [
      'Improvement suggestions will be submitted as a pull request to be reviewed by the GitHub Security Curators team.',
      '改进建议将以拉取请求形式提交，由 GitHub 安全整理团队审查。',
      '改善建議將以拉取請求形式送出，由 GitHub 安全性整理團隊審查。'
    ],
    [
      'Suggestions are submitted as a pull request to be reviewed by the GitHub Security Curators team.',
      '建议会以拉取请求形式提交，由 GitHub 安全整理团队审查。',
      '建議會以拉取請求形式送出，由 GitHub 安全性整理團隊審查。'
    ],
    ['Submit improvements', '提交改进建议', '送出改善建議']
  ])('公告改善表单的 submit 术语与当前语言保持一致：%s', (source, cn, tw) => {
    expect(matcher.translate(source, ['common', 'security'])).toBe(locale.key === 'cn' ? cn : tw)
  })
})
