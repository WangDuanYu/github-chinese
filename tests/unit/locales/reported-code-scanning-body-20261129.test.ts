import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { settle } from '../core/helpers'

const PATH = '/octo-org/hello-world/security/code-scanning/29'
const PLACEHOLDER = 'Enter file contents here'
const MISSING_FILE = "Sorry, we couldn't find this file in the repository."
const MEMORY_TITLE = 'Improper Restriction of Operations within the Bounds of a Memory Buffer'
const MEMORY_TRUNCATED = 'Improper Restriction of Operations within the Bounds of a Memory Buffe ...'
const STANDARD_TITLES = [
  {
    source: 'action functionality is already included by the runner: use gh release in a script step',
    cn: '运行器已包含此操作的功能：请在脚本步骤中使用 gh release',
    tw: '執行器已包含此動作的功能：請在指令碼步驟中使用 gh release'
  },
  {
    source: 'glob: glob: Denial of Service (DoS) via incomplete traversal cancellation',
    cn: 'glob: glob: 遍历取消不完整导致拒绝服务 (DoS)',
    tw: 'glob: glob: 遍歷取消不完整導致阻斷服務 (DoS)'
  },
  {
    source: 'minimatch: minimatch: Denial of Service via crafted glob pattern expansion',
    cn: 'minimatch: minimatch: 特制 glob 模式展开导致拒绝服务',
    tw: 'minimatch: minimatch: 特製 glob 模式展開導致阻斷服務'
  }
] as const
const DISMISSAL_REASON =
  'DedicatedWorker false positive: private Worker uses an implicit MessagePort. Native events have empty origin and null source per HTML Standard and Chromium test. No cross-window forwarding or exposed port. Payload validation and 27 worker tests pass.'
const SCANNER_LOG = [
  'Package: glob',
  'Installed Version: 11.0.0',
  'Vulnerability CVE-2026-0001',
  'Fixed Version: 11.0.1',
  'Link: https://example.com/advisory'
].join(String.fromCharCode(10))

function trivyMessage(pkg = 'zlib', installed = '1.3.2-r1', cve = 'CVE-2026-4738', severity = 'MEDIUM', fixed = '1.4-r0'): string {
  return (
    'Package: ' +
    pkg +
    '<br>Installed Version: ' +
    installed +
    '<br>Vulnerability ' +
    cve +
    '<br>Severity: ' +
    severity +
    '<br>Fixed Version: ' +
    fixed +
    '<br>Link: <a id="advisory" href="https://avd.aquasec.com/nvd/' +
    cve.toLowerCase() +
    '" rel="nofollow">' +
    cve +
    '</a>'
  )
}

describe.each([
  {
    name: '简体',
    key: 'cn' as const,
    bundle: zhCN,
    placeholder: '在此输入文件内容',
    missingFile: '抱歉，在此存储库中找不到此文件。',
    configuration: '位于配置',
    branch: '位于分支',
    memory: '内存缓冲区边界内操作限制不当',
    fields: ['软件包：', '已安装版本：', '漏洞 ', '严重性：', '已修复版本：', '链接：'],
    medium: '中',
    high: '高',
    sinceInteracted: '自你上次交互以来',
    toolStatus: '代码扫描工具状态',
    alert: '代码扫描警报 #29'
  },
  {
    name: '繁体',
    key: 'tw' as const,
    bundle: zhTW,
    placeholder: '在此輸入檔案內容',
    missingFile: '抱歉，在此儲存庫中找不到此檔案。',
    configuration: '位於設定',
    branch: '位於分支',
    memory: '記憶體緩衝區邊界內操作限制不當',
    fields: ['套件：', '已安裝版本：', '漏洞 ', '嚴重性：', '已修正版本：', '連結：'],
    medium: '中',
    high: '高',
    sinceInteracted: '自你上次互動以來',
    toolStatus: '程式碼掃描工具狀態',
    alert: '程式碼掃描警示 #29'
  }
])('文件编辑器和代码扫描正文补充（$name）', locale => {
  const matcher = createMatcher(locale.bundle)
  let translator: Translator | undefined
  const text = (id: string): string => document.getElementById(id)!.textContent!
  const shownSource = (): string | null | undefined =>
    document.querySelector('[data-gcn-bilingual-tooltip]')?.shadowRoot?.querySelector('[role="tooltip"]')?.textContent

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  function start(html: string, path = PATH): Translator {
    history.replaceState({}, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ matcher, host: window })
    translator.start()
    return translator
  }

  it('新建文件的输入占位属性译出，实际文件内容与工作流代码保持原文', () => {
    const t = start(
      '<textarea id="editor" placeholder="' + PLACEHOLDER + '">' + PLACEHOLDER + '</textarea><pre id="workflow">' + PLACEHOLDER + '</pre>',
      '/octo-org/hello-world/new/main?filename=.github%2Fworkflows%2Fmain.yml&workflow_template=blank'
    )
    const editor = document.getElementById('editor') as HTMLTextAreaElement
    expect(editor.placeholder).toBe(locale.placeholder)
    expect(editor.value).toBe(PLACEHOLDER)
    expect(text('workflow')).toBe(PLACEHOLDER)
    t.stop()
    expect(editor.placeholder).toBe(PLACEHOLDER)
  })

  it('真实 CodeMirror 只读占位节点初始和动态插入都译出，无关更新与同文代码受保护', async () => {
    const t = start(
      '<div class="cm-editor" data-testid="codemirror-editor"><div class="cm-scroller"><div class="cm-content" translate="no" contenteditable="true" role="textbox" aria-placeholder="Enter file contents here" id="content"><div class="cm-line"><img class="cm-widgetBuffer" aria-hidden="true"><span id="placeholder" class="cm-placeholder" aria-hidden="true" contenteditable="false" style="pointer-events: none;">' +
        PLACEHOLDER +
        '</span><br></div><div class="cm-line" id="file-line">' +
        PLACEHOLDER +
        '</div></div></div></div><div contenteditable="true" id="unrelated-editor"><span class="cm-placeholder" contenteditable="false" aria-hidden="true">' +
        PLACEHOLDER +
        '</span></div><p id="unrelated-ui">Other interface</p>',
      '/octo-org/hello-world/new/main?filename=.github%2Fworkflows%2Fmain.yml&workflow_template=blank'
    )
    const placeholder = document.getElementById('placeholder')!
    expect(text('placeholder')).toBe(locale.placeholder)
    expect(text('file-line')).toBe(PLACEHOLDER)
    expect(text('unrelated-editor')).toBe(PLACEHOLDER)
    const line = document.createElement('div')
    line.className = 'cm-line'
    line.innerHTML =
      '<img class="cm-widgetBuffer" aria-hidden="true"><span id="dynamic-placeholder" class="cm-placeholder" aria-hidden="true" contenteditable="false">' +
      PLACEHOLDER +
      '</span><br>'
    document.getElementById('content')!.append(line)
    await settle()
    expect(text('dynamic-placeholder')).toBe(locale.placeholder)
    document.getElementById('unrelated-ui')!.textContent = 'Another interface'
    document.getElementById('content')!.setAttribute('aria-describedby', 'editor-help')
    await settle()
    expect(text('placeholder')).toBe(locale.placeholder)
    expect(text('dynamic-placeholder')).toBe(locale.placeholder)
    expect(document.getElementById('placeholder')).toBe(placeholder)
    expect(text('file-line')).toBe(PLACEHOLDER)
    t.stop()
    expect(text('placeholder')).toBe(PLACEHOLDER)
    expect(text('dynamic-placeholder')).toBe(PLACEHOLDER)
  })

  it('已移除的 CodeMirror 占位节点未经观察器处理便停用时仍还原原文', () => {
    const t = start(
      '<div class="cm-editor" data-testid="codemirror-editor"><div class="cm-scroller"><div class="cm-content" translate="no" contenteditable="true" role="textbox" aria-placeholder="Enter file contents here"><div class="cm-line"><img class="cm-widgetBuffer" aria-hidden="true"><span id="placeholder" class="cm-placeholder" aria-hidden="true" contenteditable="false">' +
        PLACEHOLDER +
        '</span><br></div></div></div></div>',
      '/octo-org/hello-world/edit/main/example.yml'
    )
    const placeholder = document.getElementById('placeholder')!
    expect(placeholder.textContent).toBe(locale.placeholder)
    placeholder.remove()
    t.stop()
    expect(placeholder.textContent).toBe(PLACEHOLDER)
  })

  it.each([
    ['editor', 'translate', 'no'],
    ['scroller', 'translate', 'no'],
    ['scroller', 'data-gcn-ignore', ''],
    ['scroller', 'class', 'cm-scroller notranslate'],
    ['content', 'data-gcn-ignore', ''],
    ['content', 'class', 'cm-content notranslate']
  ])('真实 CodeMirror 默认 translate=no 不越过 %s 的 %s 退出标记', (id, name, value) => {
    const t = start(
      '<div class="cm-editor" data-testid="codemirror-editor" id="editor"><div class="cm-scroller" id="scroller"><div class="cm-content" translate="no" contenteditable="true" role="textbox" aria-placeholder="Enter file contents here" id="content"><div class="cm-line"><img class="cm-widgetBuffer" aria-hidden="true"><span id="placeholder" class="cm-placeholder" aria-hidden="true" contenteditable="false">' +
        PLACEHOLDER +
        '</span><br></div><div class="cm-line" id="file-line">' +
        PLACEHOLDER +
        '</div></div></div></div>',
      '/octo-org/hello-world/new/main?filename=.github%2Fworkflows%2Fmain.yml&workflow_template=blank'
    )
    expect(text('placeholder')).toBe(locale.placeholder)
    document.getElementById(id)!.setAttribute(name, value)
    t.flush()
    expect(text('placeholder')).toBe(PLACEHOLDER)
    document.body.append(document.createElement('aside'))
    t.flush()
    expect(text('placeholder')).toBe(PLACEHOLDER)
    expect(text('file-line')).toBe(PLACEHOLDER)
    t.stop()
    expect(text('placeholder')).toBe(PLACEHOLDER)
  })

  it('PR 活动查询的 last-interacted 机器值保留，可读的上次交互说明仍译出', () => {
    const t = start(
      '<query-builder><input id="activity-query" value="since:last-interacted"><div class="QueryBuilder-Sizer" id="query-sizer" aria-hidden="true">since:last-interacted</div><div class="QueryBuilder-StyledInputContent" aria-hidden="true"><span data-type="filter-expression"><span data-type="filter">since</span><span>:</span><span id="query-mirror" data-type="filter-value">last-interacted</span></span></div></query-builder>' +
        '<ul class="QueryBuilder-ListWrap" role="listbox"><li role="option" data-type="filter-result" data-value="last-interacted"><span id="query-suggestion" class="ActionListItem-label" data-type="filter-value">last-interacted</span></li><li role="option" data-type="url-result"><span class="ActionListItem-label" id="query-submit">since:last-interacted</span></li></ul>' +
        '<p id="readable-since">Since you last interacted</p>',
      '/octo-org/hello-world/pull/65?panel=timeline'
    )
    const input = document.getElementById('activity-query') as HTMLInputElement
    expect(input.value).toBe('since:last-interacted')
    expect(input.getAttribute('value')).toBe('since:last-interacted')
    expect(text('query-sizer')).toBe('since:last-interacted')
    expect(text('query-mirror')).toBe('last-interacted')
    expect(text('query-suggestion')).toBe('last-interacted')
    expect(text('query-submit')).toBe('since:last-interacted')
    expect(text('readable-since')).toBe(locale.sinceInteracted)
    expect(matcher.translate('last-interacted', ['common', 'repository', 'pulls'])).toBeUndefined()
    t.stop()
    expect(input.value).toBe('since:last-interacted')
    expect(text('query-mirror')).toBe('last-interacted')
    expect(text('query-suggestion')).toBe('last-interacted')
    expect(text('readable-since')).toBe('Since you last interacted')
  })

  it('配置和分支连接词不改变配置标识、原始分支及链接节点', async () => {
    const t = start(
      '<p id="metadata"> in configuration <code id="configuration">/language:java-kotlin</code> on branch <a id="branch" class="branch-name" href="/octo-org/hello-world/tree/main">main</a></p>'
    )
    const code = document.getElementById('configuration')!
    const branch = document.getElementById('branch')!
    expect(text('metadata')).toBe(' ' + locale.configuration + ' /language:java-kotlin ' + locale.branch + ' main')
    expect(text('configuration')).toBe('/language:java-kotlin')
    expect(text('branch')).toBe('main')
    expect(branch.getAttribute('href')).toBe('/octo-org/hello-world/tree/main')
    code.textContent = 'actions:unquoted@main'
    branch.textContent = 'on branch'
    await settle()
    expect(text('branch')).toBe('on branch')
    expect(document.getElementById('configuration')).toBe(code)
    expect(document.getElementById('branch')).toBe(branch)
    t.stop()
    expect(text('metadata')).toBe(' in configuration actions:unquoted@main on branch on branch')
  })

  it('缺失文件提示译出并可恢复，代码和用户正文中的同名文字不译', () => {
    const t = start(
      '<p id="missing">' +
        MISSING_FILE +
        '</p><pre id="raw">' +
        MISSING_FILE +
        '</pre><div class="markdown-body" id="body">' +
        MISSING_FILE +
        '</div>'
    )
    expect(text('missing')).toBe(locale.missingFile)
    expect(text('raw')).toBe(MISSING_FILE)
    expect(text('body')).toBe(MISSING_FILE)
    t.stop()
    expect(text('missing')).toBe(MISSING_FILE)
  })

  it('用户填写的消除理由、第三方工具与规则标签保持原文', () => {
    start(
      '<div class="markdown-body" id="reason"><p>' +
        DISMISSAL_REASON +
        '</p></div>' +
        '<p id="scanner">Trivy</p><span class="IssueLabel" id="security-label">security</span><span class="IssueLabel" id="vulnerability-label">vulnerability</span>' +
        '<pre id="scanner-output">' +
        SCANNER_LOG +
        '</pre>'
    )
    expect(text('reason')).toBe(DISMISSAL_REASON)
    expect(text('scanner')).toBe('Trivy')
    expect(text('security-label')).toBe('security')
    expect(text('vulnerability-label')).toBe('vulnerability')
    expect(text('scanner-output')).toBe(SCANNER_LOG)
  })

  it.each([MEMORY_TITLE, MEMORY_TRUNCATED])('官方 CWE 元数据卡片的完整或截断名称译出：%s', source => {
    const href = 'https://cwe.mitre.org/data/definitions/119.html'
    const t = start(
      '<details data-component="AlertMetadataDetails"><summary>CWE-119</summary><h4><a id="weakness" href="' +
        href +
        '">' +
        source +
        '</a></h4></details><div class="markdown-body" id="user-weakness">' +
        source +
        '</div>'
    )
    const link = document.getElementById('weakness')!
    expect(text('weakness')).toBe(locale.memory)
    expect(link.getAttribute('href')).toBe(href)
    expect(text('user-weakness')).toBe(source)
    expect(document.getElementById('weakness')).toBe(link)
    t.stop()
    expect(text('weakness')).toBe(source)
  })

  it.each(STANDARD_TITLES)('已收录标准扫描标题精确匹配，不对任意包名与诊断泛化：$source', title => {
    const pages = ['common', 'repository', 'security'] as const
    expect(matcher.translate(title.source, pages)).toBe(title[locale.key])
    expect(matcher.translate(title.source + ' (custom scanner)', pages)).toBeUndefined()
    expect(matcher.translate(title.source, ['common', 'repository', 'issues'])).toBeUndefined()
    if (title.source.startsWith('glob:') || title.source.startsWith('minimatch:')) {
      expect(matcher.translate(title.source.replace(/^[^:]+:/, 'my-package:'), pages)).toBeUndefined()
    }
  })

  it.each([...STANDARD_TITLES, { source: MEMORY_TRUNCATED, cn: '内存缓冲区边界内操作限制不当', tw: '記憶體緩衝區邊界內操作限制不當' }])(
    '标准扫描 header 与行内告警标题在双语和动态变化中保持节点：$source',
    async title => {
      const t = start(
        '<react-partial partial-name="code-scanning-alert-show-header"><h1 class="h2 text-normal text-wrap-balance"><span id="alert-title">' +
          title.source +
          '</span> <span class="fgColor-muted">#29</span></h1></react-partial><div class="js-file-line-container"><table><tbody><tr><td><aside class="code-scanning-alert-warning-message"><header><span>Warning</span><div class="h5 mb-2" id="inline-title">' +
          title.source +
          '</div></header></aside></td></tr></tbody></table></div><pre id="raw-title">' +
          title.source +
          '</pre><div class="markdown-body" id="body-title">' +
          title.source +
          '</div>'
      )
      const heading = document.getElementById('alert-title')!
      const inline = document.getElementById('inline-title')!
      expect(text('alert-title')).toBe(title[locale.key])
      expect(text('inline-title')).toBe(title[locale.key])
      expect(text('raw-title')).toBe(title.source)
      expect(text('body-title')).toBe(title.source)
      t.setFeatures({ bilingual: true, bilingualStyle: 'inline' })
      expect(text('alert-title')).toBe(title[locale.key])
      heading.dispatchEvent(new MouseEvent('pointerover', { bubbles: true }))
      expect(shownSource()).toBe(title.source)
      expect(document.getElementById('alert-title')).toBe(heading)
      expect(document.getElementById('inline-title')).toBe(inline)
      t.setFeatures({ bilingual: false })
      heading.textContent = title.source + ' (custom scanner)'
      inline.textContent = title.source + ' (custom scanner)'
      await settle()
      expect(text('alert-title')).toBe(title.source + ' (custom scanner)')
      expect(text('inline-title')).toBe(title.source + ' (custom scanner)')
      t.stop()
      expect(text('alert-title')).toBe(title.source + ' (custom scanner)')
    }
  )

  it('Trivy 完整标准结果只译字段和严重性，保留包版本编号、br与链接，动态变化和停用可恢复', async () => {
    const original = trivyMessage()
    const t = start(
      '<div class="js-file-line-container"><table><tbody><tr><td><aside class="code-scanning-alert-warning-message"><div class="text-mono code-scanning-font-size-inherit cs-message color-fg-muted" id="trivy">' +
        original +
        '</div><div class="mt-2"><span class="text-bold color-fg-muted d-inline-block tmp-mr-3" id="trivy-tool">Trivy</span></div></aside></td></tr></tbody></table></div><div class="markdown-body" id="raw-description">' +
        original.replace('id="advisory"', 'id="body-advisory"') +
        '</div>'
    )
    const message = document.getElementById('trivy')!
    const link = message.querySelector('a')!
    const breaks = [...message.querySelectorAll('br')]
    const [pkg, installed, vulnerability, severity, fixed, url] = locale.fields
    expect(text('trivy')).toBe(
      pkg +
        'zlib' +
        installed +
        '1.3.2-r1' +
        vulnerability +
        'CVE-2026-4738' +
        severity +
        locale.medium +
        fixed +
        '1.4-r0' +
        url +
        'CVE-2026-4738'
    )
    expect(link.getAttribute('href')).toBe('https://avd.aquasec.com/nvd/cve-2026-4738')
    expect(message.querySelector('a')).toBe(link)
    expect([...message.querySelectorAll('br')]).toEqual(breaks)
    expect(text('trivy-tool')).toBe('Trivy')
    expect(text('raw-description')).toBe(
      'Package: zlibInstalled Version: 1.3.2-r1Vulnerability CVE-2026-4738Severity: MEDIUMFixed Version: 1.4-r0Link: CVE-2026-4738'
    )
    t.setFeatures({ bilingual: true, bilingualStyle: 'inline' })
    expect(text('trivy')).toContain(pkg + 'zlib')
    message.dispatchEvent(new MouseEvent('pointerover', { bubbles: true }))
    expect(shownSource()).toBe(
      'Package: zlibInstalled Version: 1.3.2-r1Vulnerability CVE-2026-4738Severity: MEDIUMFixed Version: 1.4-r0Link: CVE-2026-4738'
    )
    expect(message.querySelector('a')).toBe(link)
    t.setFeatures({ bilingual: false })
    const next = trivyMessage('@scope/test-package', '2.0.0-beta.1', 'CVE-2026-99999', 'HIGH', '2.0.0')
    message.innerHTML = next
    await settle()
    expect(text('trivy')).toBe(
      pkg +
        '@scope/test-package' +
        installed +
        '2.0.0-beta.1' +
        vulnerability +
        'CVE-2026-99999' +
        severity +
        locale.high +
        fixed +
        '2.0.0' +
        url +
        'CVE-2026-99999'
    )
    t.stop()
    expect(message.innerHTML).toBe(next)
  })

  it('不完整或自定义扫描器输出不匹配 Trivy 完整字段模板', () => {
    const custom = trivyMessage('zlib', '1.3.2-r1', 'CUSTOM-123', 'NOTICE', '1.4-r0')
    start(
      '<aside class="code-scanning-alert-warning-message"><div class="cs-message" id="custom-output">' +
        custom +
        '</div><div class="cs-message" id="partial-output">Package: zlib</div></aside>'
    )
    expect(text('custom-output')).toBe(
      'Package: zlibInstalled Version: 1.3.2-r1Vulnerability CUSTOM-123Severity: NOTICEFixed Version: 1.4-r0Link: CUSTOM-123'
    )
    expect(text('partial-output')).toBe('Package: zlib')
  })

  it('工具状态和警报编号的标题词条精确匹配，编号保留', () => {
    expect(matcher.translate('Code scanning tool status', ['common', 'repository', 'security'])).toBe(locale.toolStatus)
    expect(matcher.translate('Code scanning alert #29', ['common', 'repository', 'security'])).toBe(locale.alert)
    expect(matcher.translate('Code scanning alert #custom', ['common', 'repository', 'security'])).toBeUndefined()
  })
})
