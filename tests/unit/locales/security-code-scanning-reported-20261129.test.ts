import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN/index'
import { zhTW } from '../../../src/locales/zh-TW/index'
import { settle } from '../core/helpers'

const RULE_TITLE = 'Unpinned tag for a non-immutable Action or reusable workflow'
const RULE_DESCRIPTION =
  'Using a mutable tag or branch for an Action or reusable workflow can lead to executing untrusted code through a supply chain attack.'
const UNSUPPORTED_SUFFIX = 'is not supported by Copilot Autofix for CodeQL'

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    status: '代码扫描：一个或多个分析工具报告了问题',
    warnings: 'CodeQL 报告了警告。查看',
    statusPage: '状态页',
    help: '以获取帮助。',
    title: '非不可变操作或可复用工作流的标签未固定',
    description: '操作或可复用工作流使用可变标签或分支可能导致通过供应链攻击执行不受信任的代码。',
    backup: '允许应用程序备份',
    backupDescription: '此 Android 应用程序允许备份。',
    remote: '远程属性注入',
    remoteDescription: '要写入的属性名称取决于用户提供的值。',
    unsupported: 'CodeQL 的 Copilot 自动修复不支持规则 actions/unpinned-tag',
    rulePrefix: '规则 actions/unpinned-tag',
    unsupportedSuffix: '不受 CodeQL 的 Copilot 自动修复支持',
    stepPrefix: '步骤“构建 Github Pages”使用了未固定的第三方操作',
    stepSuffix: '使用的“pnpm/action-setup”引用为“v4”，而非固定的提交哈希',
    stepMessage: '步骤“构建 Github Pages”使用的第三方操作“pnpm/action-setup”引用为“v4”，而非固定的提交哈希 使用步骤',
    usesStep: '使用步骤',
    warning: '警告',
    note: '注意',
    paths: '有 2 条可用路径',
    steps: '27 个步骤位于 .github/workflows/Build Pages.yml',
    firstStep: '步骤 1',
    showPaths: '显示路径',
    source: '源',
    correctness: '正确性',
    workflowTitle: '工作流未声明权限',
    htmlRuleTitle: 'HTML 过滤正则表达式不当',
    sanitizationRuleTitle: '多字符净化不完整',
    fixedInBranch: '已修复于分支',
    falsePositive: '误报',
    noIssues: '未找到议题',
    tryDifferentSearch: '请尝试更换搜索词或选择其他存储库。',
    openAlerts: '未解决的警报',
    closedAlerts: '已关闭的警报',
    allDismissed: '所有已消除',
    noAssignee: '没有受理人',
    hasAssignee: '有受理人',
    noTrackingLinks: '没有跟踪链接',
    hasTrackingLinks: '有跟踪链接',
    hasDeployment: '有部署'
  },
  {
    name: '繁体',
    bundle: zhTW,
    status: '程式碼掃描：一或多個分析工具回報了問題',
    warnings: 'CodeQL 回報了警告。查看',
    statusPage: '狀態頁面',
    help: '以取得協助。',
    title: '非不可變動作或可重複使用的工作流程的標記未固定',
    description: '動作或可重複使用的工作流程使用可變標記或分支可能導致透過供應鏈攻擊執行不受信任的程式碼。',
    backup: '允許應用程式備份',
    backupDescription: '此 Android 應用程式允許備份。',
    remote: '遠端屬性注入',
    remoteDescription: '要寫入的屬性名稱取決於使用者提供的值。',
    unsupported: '適用於 CodeQL 的 Copilot 自動修正不支援規則 actions/unpinned-tag',
    rulePrefix: '規則 actions/unpinned-tag',
    unsupportedSuffix: '不受適用於 CodeQL 的 Copilot 自動修正支援',
    stepPrefix: '步驟「构建 Github Pages」使用了未固定的第三方動作',
    stepSuffix: '使用的「pnpm/action-setup」參考為「v4」，而非固定的提交雜湊',
    stepMessage: '步驟「构建 Github Pages」使用的第三方動作「pnpm/action-setup」參考為「v4」，而非固定的提交雜湊 使用步驟',
    usesStep: '使用步驟',
    warning: '警告',
    note: '附註',
    paths: '有 2 條可用路徑',
    steps: '27 個步驟位於 .github/workflows/Build Pages.yml',
    firstStep: '步驟 1',
    showPaths: '顯示路徑',
    source: '來源',
    correctness: '正確性',
    workflowTitle: '工作流程未宣告權限',
    htmlRuleTitle: 'HTML 篩選正規表示式不當',
    sanitizationRuleTitle: '多字元淨化不完整',
    fixedInBranch: '已修復於分支',
    falsePositive: '誤報',
    noIssues: '找不到議題',
    tryDifferentSearch: '請嘗試變更搜尋字詞或選擇其他儲存庫。',
    openAlerts: '未解決的警示',
    closedAlerts: '已關閉的警示',
    allDismissed: '所有已消除',
    noAssignee: '沒有負責人',
    hasAssignee: '有負責人',
    noTrackingLinks: '沒有追蹤連結',
    hasTrackingLinks: '有追蹤連結',
    hasDeployment: '有部署'
  }
] as const)('安全概述和 CodeQL 反馈（$name）', expected => {
  const matcher = createMatcher(expected.bundle)
  const pages = detectPages(new URL('https://github.com/octo-org/hello-world/security/code-scanning/4'))
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
    window.history.replaceState({}, '', '/')
  })

  function start(html: string, path = '/octo-org/hello-world/security/code-scanning/4'): void {
    window.history.replaceState({}, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ matcher, host: window, resolvePages: () => pages })
    translator.start()
  }

  function shown(id: string): string {
    return document.getElementById(id)!.textContent!.replace(/\s+/g, ' ').trim()
  }

  it('安全概述的工具警告保留状态页链接', () => {
    start(`<div id="status">Code scanning: one or more analysis tools are reporting problems</div>
      <p id="help">CodeQL is reporting warnings. Check the <a href="/octo-org/hello-world/security/code-scanning/tools/CodeQL/status">status page</a> for help.</p>`)
    expect(shown('status')).toBe(expected.status)
    expect(shown('help')).toBe(`${expected.warnings} ${expected.statusPage} ${expected.help}`)
    expect(document.querySelector('#help a')?.getAttribute('href')).toBe('/octo-org/hello-world/security/code-scanning/tools/CodeQL/status')
  })

  it('安全扫描筛选文案可译，查询语法和动态分支名保持原文', () => {
    const cases = [
      ['correctness', expected.correctness],
      ['Fixed in branch', expected.fixedInBranch],
      ['false positive', expected.falsePositive],
      ['No issues found', expected.noIssues],
      ['Try changing your search term or selecting a different repository.', expected.tryDifferentSearch],
      ['Open alerts', expected.openAlerts],
      ['Closed alerts', expected.closedAlerts],
      ['All dismissed', expected.allDismissed],
      ['has no assignee', expected.noAssignee],
      ['has an assignee', expected.hasAssignee],
      ['no tracking links', expected.noTrackingLinks],
      ['has tracking links', expected.hasTrackingLinks],
      ['has a deployment', expected.hasDeployment]
    ] as const
    for (const [source, translated] of cases) expect(matcher.translate(source, pages)).toBe(translated)
    expect(matcher.translateRaw('Fixed in branch ', pages)).toBe(expected.fixedInBranch + ' ')
    for (const source of [
      'no:assignee',
      'no:tracking',
      'has:assignee',
      'has:tracking',
      'has:deployment',
      'is:open',
      'is:closed',
      'tool:CodeQL',
      'branch:main',
      'sort:created-desc',
      'severity:critical',
      'autofilter:true',
      'resolution:dismissed'
    ]) {
      expect(matcher.translate(source, pages)).toBeUndefined()
    }
  })

  it('只翻译固定 UI 短语，保留分支链接、分支名和用户说明', () => {
    start(
      '<div><span id="correctness">correctness</span><span id="fixed">Fixed in branch </span><a id="branch" href="/octo-org/hello-world/tree/main">MultiPlay</a><span id="false-positive">false positive</span><p id="empty">No issues found</p><p id="search-help">Try changing your search term or selecting a different repository.</p><div class="markdown-body"><p id="user-content">correctness false positive</p></div></div>'
    )
    const branch = document.querySelector('#branch')
    expect(shown('correctness')).toBe(expected.correctness)
    expect(document.querySelector('#fixed')?.textContent).toBe(expected.fixedInBranch + ' ')
    expect(shown('branch')).toBe('MultiPlay')
    expect(document.querySelector('#branch')).toBe(branch)
    expect(shown('false-positive')).toBe(expected.falsePositive)
    expect(shown('empty')).toBe(expected.noIssues)
    expect(shown('search-help')).toBe(expected.tryDifferentSearch)
    expect(shown('user-content')).toBe('correctness false positive')
    translator?.stop()
    expect(document.querySelector('#fixed')?.textContent).toBe('Fixed in branch ')
    expect(shown('branch')).toBe('MultiPlay')
    expect(shown('user-content')).toBe('correctness false positive')
  })

  it('精确匹配已知规则文案，动态规则 ID、步骤名、操作和引用保持原文', () => {
    const cases = [
      [RULE_TITLE, expected.title],
      [RULE_DESCRIPTION, expected.description],
      ['Application backup allowed', expected.backup],
      ['Backups are allowed in this Android application.', expected.backupDescription],
      ['Remote property injection', expected.remote],
      ['A property name to write to depends on a user-provided value.', expected.remoteDescription],
      ['Rule actions/unpinned-tag is not supported by Copilot Autofix for CodeQL', expected.unsupported],
      ['Rule actions/unpinned-tag', expected.rulePrefix],
      [UNSUPPORTED_SUFFIX, expected.unsupportedSuffix],
      ["Unpinned 3rd party Action '构建 Github Pages' step", expected.stepPrefix],
      ["uses 'pnpm/action-setup' with ref 'v4', not a pinned commit hash", expected.stepSuffix],
      ['2 paths available', expected.paths],
      ['Step 1', expected.firstStep],
      ['Show paths', expected.showPaths],
      ['Source', expected.source],
      ['Warning', expected.warning],
      ['Note', expected.note]
    ] as const
    for (const [source, translated] of cases) expect(matcher.translate(source, pages)).toBe(translated)
    for (const source of [
      'Rule custom rule is not supported by Copilot Autofix for CodeQL',
      'many paths available',
      'Step next',
      "uses 'pnpm/action-setup' with ref 'v4', not a pinned commit",
      'Custom scanner rule title',
      'A property name chosen by custom scanner output.'
    ]) {
      expect(matcher.translate(source, pages)).toBeUndefined()
    }
    expect(matcher.translate(RULE_TITLE, ['common', 'repository', 'issues'])).toBeUndefined()
  })

  it('规则提示和路径标题跨链接翻译，保留规则 ID 与带空格的文件名节点', () => {
    start(`<p id="unsupported">Rule actions/unpinned-tag <a href="https://docs.github.com/code-security/code-scanning/managing-your-code-scanning-configuration/codeql-query-suites#query-lists-for-the-default-query-suites">${UNSUPPORTED_SUFFIX}</a></p>
      <p id="steps">27 steps in <a href="/octo-org/hello-world/blob/main/.github/workflows/Build%20Pages.yml">.github/workflows/Build Pages.yml</a></p>`)
    const ruleLink = document.querySelector('#unsupported a')
    const path = document.querySelector('#steps a')
    expect(shown('unsupported')).toBe(`${expected.rulePrefix} ${expected.unsupportedSuffix}`)
    expect(shown('steps')).toBe(expected.steps)
    expect(document.querySelector('#unsupported a')).toBe(ruleLink)
    expect(document.querySelector('#steps a')).toBe(path)
    expect(path?.textContent).toBe('.github/workflows/Build Pages.yml')
    translator?.stop()
    expect(shown('unsupported')).toBe(`Rule actions/unpinned-tag ${UNSUPPORTED_SUFFIX}`)
    expect(shown('steps')).toBe('27 steps in .github/workflows/Build Pages.yml')
  })

  it('相关位置说明保留 details、工具输出预览与自定义结果文本', async () => {
    start(`<div class="js-file-line-container"><table><tbody>
      <tr><td id="source-line" class="blob-code-inner">Warning Source Note Show paths</td></tr>
      <tr><td><div><aside class="code-scanning-alert-warning-message">
      <header><span id="warning">Warning</span><div class="h5 mb-2" id="rule-title">${RULE_TITLE}</div></header>
      <div id="message" class="text-mono code-scanning-font-size-inherit cs-message color-fg-muted">Unpinned 3rd party Action '构建 Github Pages' step <details data-deferred-details-content-url="/octo-org/hello-world/security/code-scanning/related-location?location=1"><summary class="code-scanning-related-location-summary">Uses Step</summary></details> uses 'pnpm/action-setup' with ref 'v4', not a pinned commit hash</div>
      <div id="remote-message" class="text-mono code-scanning-font-size-inherit cs-message color-fg-muted">A property name to write to depends on a <details data-deferred-details-content-url="/octo-org/hello-world/security/code-scanning/related-location?location=2"><summary class="code-scanning-related-location-summary">user-provided value</summary></details>.</div>
      <div id="custom-message" class="text-mono code-scanning-font-size-inherit cs-message">Custom scanner rule title</div>
    </aside></div></td></tr></tbody></table></div>
    <div class="markdown-body"><p id="user-content">${RULE_TITLE}</p></div>
    <pre id="code">Warning Source Note Show paths</pre>`)
    const details = document.querySelector('#message details')!
    const remoteDetails = document.querySelector('#remote-message details')!
    expect(shown('warning')).toBe(expected.warning)
    expect(shown('rule-title')).toBe(expected.title)
    expect(shown('message')).toBe(expected.stepMessage)
    expect(shown('remote-message')).toBe(expected.remoteDescription)
    expect(document.querySelector('#message details')).toBe(details)
    expect(document.querySelector('#remote-message details')).toBe(remoteDetails)
    expect(shown('custom-message')).toBe('Custom scanner rule title')
    expect(shown('source-line')).toBe('Warning Source Note Show paths')
    expect(shown('user-content')).toBe(RULE_TITLE)
    expect(shown('code')).toBe('Warning Source Note Show paths')
    const preview = document.createElement('pre')
    preview.textContent = 'Source Warning user-provided value'
    details.append(preview)
    await settle()
    expect(preview.textContent).toBe('Source Warning user-provided value')
    translator?.stop()
    expect(shown('warning')).toBe('Warning')
    expect(shown('rule-title')).toBe(RULE_TITLE)
    expect(document.querySelector('#message summary')?.textContent).toBe('Uses Step')
    expect(document.querySelector('#remote-message summary')?.textContent).toBe('user-provided value')
  })

  it('代码表格动态追加的警告界面译出，代码行和硬忽略区域保持原文', async () => {
    start(`<div class="js-file-line-container"><table><tbody id="lines"><tr><td id="code-source" class="blob-code-inner">Source Warning Note</td></tr></tbody></table></div>
      <div class="markdown-body"><div class="js-file-line-container"><aside class="code-scanning-alert-warning-message" id="markdown-alert">Warning</aside></div></div>
      <div class="js-file-line-container"><div class="blob-code"><aside class="code-scanning-alert-warning-message" id="code-alert">Warning</aside></div></div>
      <div class="js-file-line-container" translate="no"><aside class="code-scanning-alert-warning-message" id="excluded-alert">Warning</aside></div>`)
    document
      .querySelector('#lines')!
      .insertAdjacentHTML(
        'beforeend',
        '<tr><td><div><aside class="code-scanning-alert-warning-message"><header><span id="dynamic-note">Note</span></header><button id="dynamic-paths">Show paths</button><div id="dynamic-source">Source</div><span id="dynamic-step">Step 1</span><span id="dynamic-count">2 paths available</span></aside></div></td></tr>'
      )
    await settle()
    expect(shown('dynamic-note')).toBe(expected.note)
    expect(shown('dynamic-paths')).toBe(expected.showPaths)
    expect(shown('dynamic-source')).toBe(expected.source)
    expect(shown('dynamic-step')).toBe(expected.firstStep)
    expect(shown('dynamic-count')).toBe(expected.paths)
    expect(shown('code-source')).toBe('Source Warning Note')
    expect(shown('markdown-alert')).toBe('Warning')
    expect(shown('code-alert')).toBe('Warning')
    expect(shown('excluded-alert')).toBe('Warning')
  })

  it.each(['初次加载', '动态追加'])('路径弹窗无警告类名的 aside 在%s时译出，并保留预览代码和停用还原', async mode => {
    const row =
      '<tr><td><div><aside class="color-bg-default p-2 tmp-pl-3 text-small"><div id="variant-message" class="text-mono code-scanning-font-size-inherit cs-message color-fg-muted">A property name to write to depends on a <details data-deferred-details-content-url="/octo-org/hello-world/security/code-scanning/related-location?location=3"><summary class="code-scanning-related-location-summary">user-provided value</summary></details>.</div></aside></div></td></tr>'
    start(`<div class="js-file-line-container"><table><tbody id="variant-lines"><tr><td class="blob-code-inner" id="variant-code">Source Warning Note</td></tr>${mode === '初次加载' ? row : ''}</tbody></table></div>
      <pre><span class="js-file-line-container"><aside class="color-bg-default p-2 tmp-pl-3 text-small"><div id="pre-diagnostic" class="text-mono code-scanning-font-size-inherit cs-message color-fg-muted">A property name to write to depends on a user-provided value.</div></aside></span></pre>`)
    if (mode === '动态追加') document.querySelector('#variant-lines')!.insertAdjacentHTML('beforeend', row)
    await settle()
    const message = document.querySelector('#variant-message')!
    const details = message.querySelector('details')!
    expect(shown('variant-message')).toBe(expected.remoteDescription)
    expect(shown('variant-code')).toBe('Source Warning Note')
    expect(shown('pre-diagnostic')).toBe('A property name to write to depends on a user-provided value.')
    const preview = document.createElement('pre')
    preview.textContent = 'Source Warning user-provided value'
    details.append(preview)
    await settle()
    expect(preview.textContent).toBe('Source Warning user-provided value')
    expect(message.querySelector('details')).toBe(details)
    expect(details.getAttribute('data-deferred-details-content-url')).toBe(
      '/octo-org/hello-world/security/code-scanning/related-location?location=3'
    )
    translator?.stop()
    expect(message.firstChild?.textContent).toBe('A property name to write to depends on a ')
    expect(details.querySelector('summary')?.textContent).toBe('user-provided value')
    expect(message.lastChild?.textContent).toBe('.')
    expect(preview.textContent).toBe('Source Warning user-provided value')
  })

  it('既有 aside 后追加诊断正文取得重入资格后，同步 flush 翻译全部界面', () => {
    start(
      '<div class="js-file-line-container"><table><tbody><tr><td><div><aside id="deferred-aside" class="color-bg-default p-2 tmp-pl-3 text-small"><header><span id="deferred-note">Note</span></header><button id="deferred-paths">Show paths</button></aside></div></td></tr></tbody></table></div>'
    )
    expect(shown('deferred-note')).toBe('Note')
    expect(shown('deferred-paths')).toBe('Show paths')
    const message = document.createElement('div')
    message.id = 'deferred-message'
    message.className = 'text-mono code-scanning-font-size-inherit cs-message color-fg-muted'
    message.innerHTML =
      'A property name to write to depends on a <details data-deferred-details-content-url="/octo-org/hello-world/security/code-scanning/related-location?location=4"><summary class="code-scanning-related-location-summary">user-provided value</summary></details>.'
    document.querySelector('#deferred-aside')!.append(message)
    translator?.flush()
    expect(shown('deferred-note')).toBe(expected.note)
    expect(shown('deferred-paths')).toBe(expected.showPaths)
    expect(shown('deferred-message')).toBe(expected.remoteDescription)
    translator?.stop()
    expect(shown('deferred-note')).toBe('Note')
    expect(shown('deferred-paths')).toBe('Show paths')
    expect(shown('deferred-message')).toBe('A property name to write to depends on a user-provided value.')
  })

  it('仅代码扫描真实页头中的三个完整已知规则标题译出', async () => {
    start(
      `<react-partial partial-name="code-scanning-alert-show-header"><h1 class="h2 text-normal text-wrap-balance"><span id="heading">${RULE_TITLE}</span> <span class="fgColor-muted">#4</span></h1></react-partial>`
    )
    const heading = document.querySelector('#heading')!
    expect(heading.textContent).toBe(expected.title)
    heading.textContent = 'Application backup allowed'
    await settle()
    expect(heading.textContent).toBe(expected.backup)
    heading.textContent = 'Remote property injection'
    await settle()
    expect(heading.textContent).toBe(expected.remote)
    heading.textContent = 'Warning'
    await settle()
    expect(heading.textContent).toBe('Warning')
  })

  it('仅代码扫描 ListView 中完整匹配的已知规则标题译出', () => {
    start(
      '<div data-listview-component="items-list"><div data-listview-item><div data-listview-item-title-container><h4 id="list-title">Workflow does not contain permissions</h4></div></div><div data-listview-item><div data-listview-item-title-container><h4 id="html-rule-title">Bad HTML filtering regexp</h4></div></div><div data-listview-item><div data-listview-item-title-container><h4 id="sanitization-rule-title">Incomplete multi-character sanitization</h4></div></div><div data-listview-item><div data-listview-item-title-container><h4 id="custom-list-title">A custom workflow title</h4></div></div></div>',
      '/octo-org/hello-world/security/code-scanning'
    )
    expect(shown('list-title')).toBe(expected.workflowTitle)
    expect(shown('html-rule-title')).toBe(expected.htmlRuleTitle)
    expect(shown('sanitization-rule-title')).toBe(expected.sanitizationRuleTitle)
    expect(shown('custom-list-title')).toBe('A custom workflow title')
    translator?.stop()
    expect(shown('list-title')).toBe('Workflow does not contain permissions')
  })

  it.each(['textContent', 'replaceChildren', '替换 span'])('规则标题通过%s更新后同步 flush 即刻译出', mode => {
    start(
      `<react-partial partial-name="code-scanning-alert-show-header"><h1 class="text-wrap-balance"><span id="sync-heading">${RULE_TITLE}</span> <span>#4</span></h1></react-partial>`
    )
    let heading = document.querySelector('#sync-heading')!
    expect(heading.textContent).toBe(expected.title)
    if (mode === 'textContent') heading.textContent = 'Remote property injection'
    else if (mode === 'replaceChildren') heading.replaceChildren(document.createTextNode('Remote property injection'))
    else {
      const replacement = document.createElement('span')
      replacement.id = 'sync-heading'
      replacement.textContent = 'Remote property injection'
      heading.replaceWith(replacement)
      heading = replacement
    }
    translator?.flush()
    expect(heading.textContent).toBe(expected.remote)
    translator?.stop()
    expect(heading.textContent).toBe('Remote property injection')
  })

  it.each(['translate="no"', 'class="notranslate"', 'data-gcn-ignore', 'contenteditable=""', 'contenteditable="true"'])(
    '真实规则标题自身的显式退出标记保持原文：%s',
    attributes => {
      start(
        `<react-partial partial-name="code-scanning-alert-show-header"><h1 class="text-wrap-balance"><span id="excluded-heading" ${attributes}>${RULE_TITLE}</span></h1></react-partial>`
      )
      expect(shown('excluded-heading')).toBe(RULE_TITLE)
    }
  )

  it('已翻译规则标题动态退出后还原，移除标记后重新翻译', async () => {
    start(
      `<react-partial partial-name="code-scanning-alert-show-header"><h1 class="text-wrap-balance"><span id="toggled-heading">${RULE_TITLE}</span></h1></react-partial>`
    )
    const heading = document.querySelector('#toggled-heading')!
    expect(heading.textContent).toBe(expected.title)
    heading.setAttribute('translate', 'no')
    await settle()
    expect(heading.textContent).toBe(RULE_TITLE)
    heading.removeAttribute('translate')
    await settle()
    expect(heading.textContent).toBe(expected.title)
    translator?.stop()
    expect(heading.textContent).toBe(RULE_TITLE)
  })

  it('Markdown 与预格式代码中的伪规则页头保持原文', () => {
    start(
      `<div class="markdown-body"><react-partial partial-name="code-scanning-alert-show-header"><h1 class="text-wrap-balance"><span id="markdown-heading">${RULE_TITLE}</span></h1></react-partial></div>
      <pre><react-partial partial-name="code-scanning-alert-show-header"><h1 class="text-wrap-balance"><span id="pre-heading">${RULE_TITLE}</span></h1></react-partial></pre>`
    )
    expect(document.querySelector('#markdown-heading')?.closest('.markdown-body')).not.toBeNull()
    expect(document.querySelector('#pre-heading')?.closest('pre')).not.toBeNull()
    expect(shown('markdown-heading')).toBe(RULE_TITLE)
    expect(shown('pre-heading')).toBe(RULE_TITLE)
  })

  it.each([
    ['/octo-org/hello-world/security/dependabot/4', 'code-scanning-alert-show-header'],
    ['/octo-org/hello-world/security/code-scanning/4', 'other-header']
  ])('同名非 CodeQL 页头不翻译：%s / %s', (path, partialName) => {
    start(
      `<react-partial partial-name="${partialName}"><h1 class="text-wrap-balance"><span id="other-heading">${RULE_TITLE}</span></h1></react-partial>`,
      path
    )
    expect(shown('other-heading')).toBe(RULE_TITLE)
  })
})
