import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const SCOPE = ['common', 'repository', 'repo-settings'] as const
const ROOT = '/octo-org/hello-world/settings/'
const STRINGS = [
  [
    'Receive alerts when malware is detected in your dependencies.',
    '依赖项中检测到恶意软件时接收警报。',
    '在相依項目中偵測到惡意軟體時接收警示。'
  ],
  ['Dependabot auto-triage rules', 'Dependabot 自动分类规则', 'Dependabot 自動分類規則'],
  [
    'Define rules for security updates and auto-dismissals on Dependabot alerts.',
    '为 Dependabot 警报的安全更新和自动消除定义规则。',
    '為 Dependabot 警示的安全性更新和自動解除定義規則。'
  ],
  ['Edit dependabot.yml', '编辑 dependabot.yml', '編輯 dependabot.yml'],
  ['Enter rule name', '输入规则名称', '輸入規則名稱'],
  ['Enter alert metadata', '输入警报元数据', '輸入警示中繼資料'],
  ['Advanced setup', '高级设置', '進階設定'],
  ['View CodeQL workflow', '查看 CodeQL 工作流', '查看 CodeQL 工作流程'],
  ['Switch to default', '切换到默认设置', '切換到預設設定'],
  ['Overriding an existing advanced setup', '覆盖现有高级设置', '覆寫現有進階設定'],
  ['advanced setup', '高级设置', '進階設定'],
  [
    'Dependabot will always try to open a pull request to resolve open alerts when security updates are enabled.',
    '启用安全更新后，Dependabot 将始终尝试创建拉取请求以解决未处理的警报。',
    '啟用安全性更新後，Dependabot 會始終嘗試建立拉取請求以解決未解決的警示。'
  ],
  [
    'Select one or more languages detected on the default branch for CodeQL to scan.',
    '选择默认分支上检测到的一种或多种语言，供 CodeQL 扫描。',
    '選取預設分支上偵測到的一或多種語言，供 CodeQL 掃描。'
  ],
  [
    '* These languages may require a custom build configuration for a successful setup.',
    '* 这些语言可能需要自定义构建配置才能成功设置。',
    '* 這些語言可能需要自訂建置組態才能成功設定。'
  ],
  ['Scan settings', '扫描设置', '掃描設定'],
  [
    'Adjust the CodeQL scanning strategy to suit the needs of this application',
    '调整 CodeQL 扫描策略以满足此应用程序的需求',
    '調整 CodeQL 掃描策略以滿足此應用程式的需求'
  ],
  ['Select the runner used for default setup.', '选择默认设置使用的运行器。', '選取預設設定使用的執行器。'],
  [
    'Select the group of CodeQL queries to run against your code',
    '选择要对你的代码运行的 CodeQL 查询组',
    '選取要對你的程式碼執行的 CodeQL 查詢群組'
  ],
  ['Threat model', '威胁模型', '威脅模型'],
  [
    'Select the sources of tainted data that may pose a risk to this application.',
    '选择可能对此应用程序构成风险的污点数据来源。',
    '選取可能對此應用程式構成風險的污點資料來源。'
  ],
  ['Remote and local sources', '远程和本地来源', '遠端與本機來源'],
  ['Remote sources', '远程来源', '遠端來源'],
  [
    'For applications that do not trust data from remote sources such as the network',
    '适用于不信任网络等远程来源数据的应用程序',
    '適用於不信任網路等遠端來源資料的應用程式'
  ],
  [
    'For applications that do not trust data from local sources such as files or CLI commands',
    '适用于不信任文件或 CLI 命令等本地来源数据的应用程序',
    '適用於不信任檔案或 CLI 命令等本機來源資料的應用程式'
  ],
  ['Submission requirements', '提交要求', '提交要求'],
  ['Require a CWE assignment', '要求分配 CWE', '要求指派 CWE'],
  ['Require at least one CWE before submission.', '提交前至少需要分配一个 CWE。', '提交前至少需要指派一個 CWE。'],
  ['Daily advisory limit', '每日公告数量上限', '每日公告數量上限'],
  [
    'Limit how many private vulnerability reports this repository can receive per day.',
    '限制此存储库每天可接收的专用漏洞报告数量。',
    '限制此儲存庫每天可接收的私下漏洞回報數量。'
  ],
  ['Trusted reporters', '受信任的报告者', '受信任的回報者'],
  ['Find a trusted reporter...', '查找受信任的报告者...', '尋找受信任的回報者...'],
  ['Find a trusted reporter', '查找受信任的报告者', '尋找受信任的回報者'],
  ['Add trusted reporter', '添加受信任的报告者', '新增受信任的回報者'],
  ['Trusted reporter added.', '已添加受信任的报告者。', '已新增受信任的回報者。'],
  ['Trusted reporter removed.', '已移除受信任的报告者。', '已移除受信任的回報者。']
] as const

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    index: 1 as const,
    matches: '匹配',
    autoDismiss: '此规则会自动消除私有软件包误报的警报以及所有版本都被标记为恶意的公共软件包的警报。',
    count: '1 个受信任的报告者（已选择 0 个）',
    changed: '1,234 个受信任的报告者（已选择 2 个）',
    remove: '将 octo-user 从受信任的报告者中移除',
    updatePrefix: '自动为有可用补丁的警报创建拉取请求。如需高级配置，请禁用此设置并使用'
  },
  {
    name: '繁体',
    bundle: zhTW,
    index: 2 as const,
    matches: '符合',
    autoDismiss: '此規則會自動解除私人套件誤判的警示以及所有版本都被標示為惡意的公開套件的警示。',
    count: '1 個受信任的回報者（已選取 0 個）',
    changed: '1,234 個受信任的回報者（已選取 2 個）',
    remove: '將 octo-user 從受信任的回報者中移除',
    updatePrefix: '自動為有修補程式的警示建立拉取請求。如需進階設定，請停用此設定並使用'
  }
])('仓库安全设置补充（$name）', locale => {
  const matcher = createMatcher(locale.bundle)
  let translator: Translator | undefined
  const originalUrl = location.href

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
    history.replaceState({}, '', originalUrl)
  })

  function start(html: string, path = 'security_analysis'): Translator {
    history.replaceState({}, '', ROOT + path)
    document.body.innerHTML = html
    translator = createTranslator({ matcher, host: window, timeLang: locale.index === 1 ? 'zh-CN' : 'zh-TW' })
    translator.start()
    return translator
  }

  it.each(STRINGS)('精确译出界面文案：%s', (source, cn, tw) => {
    expect(matcher.translate(source, SCOPE)).toBe(locale.index === 1 ? cn : tw)
  })

  it('安全分析页的高级设置状态、工作流链接和切换按钮译出且保留结构', () => {
    const source = `<span id="codeql-mode">Advanced<!-- --> setup</span>
      <a id="codeql-workflow" href="/octo-org/hello-world/actions/workflows/codeql.yml"><svg aria-hidden="true"></svg><span>View CodeQL workflow</span></a>
      <button id="codeql-default" type="button"><span>Switch to default</span></button>`
    const t = start(source + `<div class="markdown-body" id="user-labels">${source.replace(/ id="[^"]+"/g, '')}</div>`)
    const mode = document.getElementById('codeql-mode')!
    const workflow = document.getElementById('codeql-workflow')!
    const button = document.getElementById('codeql-default')!
    const icon = workflow.querySelector('svg')!
    const workflowLabel = workflow.querySelector('span')!
    const buttonLabel = button.querySelector('span')!
    expect(mode.textContent).toBe(locale.index === 1 ? '高级设置' : '進階設定')
    expect(workflow.textContent).toBe(locale.index === 1 ? '查看 CodeQL 工作流' : '查看 CodeQL 工作流程')
    expect(button.textContent).toBe(locale.index === 1 ? '切换到默认设置' : '切換到預設設定')
    expect(workflow.getAttribute('href')).toBe('/octo-org/hello-world/actions/workflows/codeql.yml')
    expect(button.getAttribute('type')).toBe('button')
    expect(document.getElementById('user-labels')!.textContent).toContain('Advanced setup')
    expect(document.getElementById('user-labels')!.textContent).toContain('View CodeQL workflow')
    expect(document.getElementById('user-labels')!.textContent).toContain('Switch to default')

    t.stop()
    expect(mode.textContent).toBe('Advanced setup')
    expect(workflow.textContent).toBe('View CodeQL workflow')
    expect(button.textContent).toBe('Switch to default')
    expect(workflow.querySelector('svg')).toBe(icon)
    expect(workflow.querySelector('span')).toBe(workflowLabel)
    expect(button.querySelector('span')).toBe(buttonLabel)
  })

  it('覆盖高级设置警告按实际三个槽位翻译并保留动态时间、链接及斜体节点', () => {
    const nativeTime = locale.index === 1 ? '9小时前' : '9 小時前'
    const nextTime = locale.index === 1 ? '2天前' : '2 天前'
    const datetime = new Date(Date.now() - 9 * 60 * 60 * 1000).toISOString()
    const href = '/octo-org/hello-world/security/code-scanning/tools/CodeQL/status'
    // 原生时间组件已按语言完成本地化；正文只翻译三个槽位周围的固定界面文字。
    const source = `<p class="text-bold m-0">Overriding an existing advanced setup</p><p class="m-0">The last CodeQL analysis was <b><relative-time datetime="${datetime}" class="no-wrap">${nativeTime}</relative-time></b> via an <a class="Link--inTextBlock" href="${href}">advanced setup</a>.
 If you continue, <i>default</i> setup will disable the advanced setup.</p>`
    const t = start(`<div id="override-warning">${source}</div><div class="markdown-body" id="user-warning">${source}</div>`)
    const warning = document.getElementById('override-warning')!
    const title = warning.querySelector('p')!
    const description = warning.querySelector('p.m-0:not(.text-bold)')!
    const bold = description.querySelector('b')!
    const time = bold.querySelector('relative-time')!
    const timeText = time.firstChild
    const link = description.querySelector('a')!
    const italic = description.querySelector('i')!
    const expected = (value: string) =>
      locale.index === 1
        ? `上次 CodeQL 分析于${value}通过高级设置运行。如果继续，默认设置将禁用高级设置。`
        : `上次 CodeQL 分析於${value}透過進階設定執行。如果繼續，預設設定將停用進階設定。`
    expect(title.textContent).toBe(locale.index === 1 ? '覆盖现有高级设置' : '覆寫現有進階設定')
    expect(description.textContent).toBe(expected(nativeTime))
    expect(time.textContent).toBe(nativeTime)
    expect(time.getAttribute('datetime')).toBe(datetime)
    expect(time.getAttribute('lang')).toBe(locale.index === 1 ? 'zh-CN' : 'zh-TW')
    expect(time.className).toBe('no-wrap')
    expect(link.textContent).toBe(locale.index === 1 ? '高级设置' : '進階設定')
    expect(link.getAttribute('href')).toBe(href)
    expect(italic.textContent).toBe(locale.index === 1 ? '默认' : '預設')
    expect(document.getElementById('user-warning')!.innerHTML).toBe(source)

    const nextDatetime = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    time.firstChild!.textContent = nextTime
    time.setAttribute('datetime', nextDatetime)
    t.flush()
    expect(description.textContent).toBe(expected(nextTime))
    expect(time.firstChild).toBe(timeText)
    expect(description.querySelector('b')).toBe(bold)
    expect(description.querySelector('relative-time')).toBe(time)
    expect(description.querySelector('a')).toBe(link)
    expect(description.querySelector('i')).toBe(italic)

    t.stop()
    expect(title.textContent).toBe('Overriding an existing advanced setup')
    expect(description.textContent).toBe(
      `The last CodeQL analysis was ${nextTime} via an advanced setup.\n If you continue, default setup will disable the advanced setup.`
    )
    expect(time.textContent).toBe(nextTime)
    expect(time.getAttribute('datetime')).toBe(nextDatetime)
    expect(time.getAttribute('lang')).toBeNull()
    expect(link.textContent).toBe('advanced setup')
    expect(link.getAttribute('href')).toBe(href)
    expect(italic.textContent).toBe('default')
    expect(description.querySelector('b')).toBe(bold)
    expect(description.querySelector('relative-time')).toBe(time)
    expect(description.querySelector('a')).toBe(link)
    expect(description.querySelector('i')).toBe(italic)
  })

  it('安全更新说明保留 Dependabot 规则链接与配置文件代码', () => {
    const t = start(
      `<p id="description" class="ControlGroup-item-description">Automatically open pull requests for alerts with a patch. For advanced configuration, disable this setting and use <a id="rules" href="${ROOT}dependabot_rules">Dependabot rules</a>.</p><code id="file">dependabot.yml</code>`
    )
    const link = document.getElementById('rules')!
    expect(document.getElementById('description')!.textContent).toContain(locale.updatePrefix)
    expect(document.getElementById('description')!.textContent).not.toContain('For advanced configuration')
    expect(link.textContent).toBe(locale.index === 1 ? 'Dependabot 规则' : 'Dependabot 規則')
    expect(link.getAttribute('href')).toBe(ROOT + 'dependabot_rules')
    expect(document.getElementById('file')!.textContent).toBe('dependabot.yml')
    t.stop()
    expect(document.getElementById('rules')).toBe(link)
    expect(link.textContent).toBe('Dependabot rules')
    expect(document.getElementById('description')!.textContent).toContain('For advanced configuration')
  })

  it('预设规则的高亮查询值和说明链接拆分后仍翻译', () => {
    const t = start(
      '<span id="note" class="note">Matches\n malware:<span id="package" class="color-fg-accent color-bg-accent">package</span><br>This rule auto-dismisses alerts for <a id="false-positives" href="https://gh.io/dependabot-malware">false positives from private packages</a> as well as public packages where all versions are flagged as malicious.</span><input id="metadata" placeholder="Enter alert metadata" value="malware:package"><input id="name" placeholder="Enter rule name" value="Threat model">',
      'dependabot_rules'
    )
    const value = document.getElementById('package')!
    const link = document.getElementById('false-positives')!
    const note = document.getElementById('note')!.textContent!
    expect(note).toContain(locale.matches + ' malware:package')
    expect(note.replace(/\s+/g, '')).toContain(locale.autoDismiss.replace(/\s+/g, ''))
    expect(value.textContent).toBe('package')
    expect(link.getAttribute('href')).toBe('https://gh.io/dependabot-malware')
    expect(document.getElementById('metadata')!.getAttribute('placeholder')).toBe(
      locale.index === 1 ? '输入警报元数据' : '輸入警示中繼資料'
    )
    expect((document.getElementById('metadata') as HTMLInputElement).value).toBe('malware:package')
    expect((document.getElementById('name') as HTMLInputElement).value).toBe('Threat model')
    t.stop()
    expect(document.getElementById('package')).toBe(value)
    expect(document.getElementById('false-positives')).toBe(link)
    expect(link.textContent).toBe('false positives from private packages')
    expect(document.getElementById('name')!.getAttribute('placeholder')).toBe('Enter rule name')
  })

  it('CodeQL 默认设置真实 span 说明的文档链接完整译出并保留节点和目标', () => {
    const descriptions = [
      {
        id: 'custom-build',
        className: 'sectionFieldDescription__UGN4E5',
        testId: 'custom-build-configuration-info',
        before: '* These languages may ',
        label: 'require a custom build configuration',
        after: ' for a successful setup.',
        href: 'https://docs.github.com/code-security/code-scanning/creating-an-advanced-setup-for-code-scanning/codeql-code-scanning-for-compiled-languages',
        cn: '* 这些语言可能需要自定义构建配置才能成功设置。',
        tw: '* 這些語言可能需要自訂建置組態才能成功設定。'
      },
      {
        id: 'query-suite',
        className: 'sectionFieldDescription__UiFW57',
        before: 'Select the ',
        label: 'group of CodeQL queries',
        after: ' to run against your code',
        href: 'https://docs.github.com/code-security/code-scanning/managing-your-code-scanning-configuration/codeql-query-suites',
        cn: '选择要对你的代码运行的 CodeQL 查询组',
        tw: '選取要對你的程式碼執行的 CodeQL 查詢群組'
      },
      {
        id: 'tainted-data',
        className: 'threatModelDescription__Md6CEE',
        before: 'Select the sources of ',
        label: 'tainted data',
        after: ' that may pose a risk to this application.',
        href: 'https://docs.github.com/code-security/code-scanning/managing-your-code-scanning-configuration/editing-your-configuration-of-default-setup#including-local-sources-of-tainted-data-in-default-setup',
        cn: '选择可能对此应用程序构成风险的污点数据来源。',
        tw: '選取可能對此應用程式構成風險的污點資料來源。'
      }
    ]
    const html = descriptions
      .map(
        item =>
          `<span id="${item.id}" class="${item.className}"${item.testId ? ` data-testid="${item.testId}"` : ''}>${item.before}<a data-component="Link" data-inline="true" href="${item.href}" target="_blank">${item.label}</a>${item.after}</span>`
      )
      .join('')
    const t = start(
      html +
        `<div class="markdown-body" id="user-descriptions">${html.replace(/ id="[^"]+"/g, '')}</div><code id="raw-label">tainted data</code>`,
      'code-scanning/default-setup'
    )
    const nodes = descriptions.map(item => {
      const host = document.getElementById(item.id)!
      const link = host.querySelector('a')!
      expect(host.textContent).toBe(locale.index === 1 ? item.cn : item.tw)
      expect(host.className).toBe(item.className)
      expect(link.getAttribute('href')).toBe(item.href)
      expect(link.getAttribute('target')).toBe('_blank')
      expect(link.getAttribute('data-component')).toBe('Link')
      expect(link.getAttribute('data-inline')).toBe('true')
      return { host, link }
    })
    descriptions.forEach((item, index) => {
      const { host, link } = nodes[index]!
      host.firstChild!.textContent = item.before
      link.firstChild!.textContent = item.label
      host.lastChild!.textContent = item.after
    })
    t.flush()
    descriptions.forEach((item, index) => {
      const { host, link } = nodes[index]!
      expect(host.textContent).toBe(locale.index === 1 ? item.cn : item.tw)
      expect(host.querySelector('a')).toBe(link)
    })
    expect(document.getElementById('raw-label')!.textContent).toBe('tainted data')
    const user = document.getElementById('user-descriptions')!
    descriptions.forEach(item => expect(user.textContent).toContain(item.before + item.label + item.after))
    t.stop()
    descriptions.forEach((item, index) => {
      const { host, link } = nodes[index]!
      expect(host.textContent).toBe(item.before + item.label + item.after)
      expect(host.querySelector('a')).toBe(link)
      expect(link.textContent).toBe(item.label)
      expect(link.getAttribute('href')).toBe(item.href)
    })
  })

  it('受信任报告者动态计数及移除按钮保留用户名，停用后还原最新原文', () => {
    const t = start(
      '<p id="count">1 trusted reporter (0 selected)</p><button id="remove" aria-label="Remove octo-user from trusted reporters">Remove</button><input id="search" placeholder="Find a trusted reporter..." value="octo-user"><div class="markdown-body" id="user">1 trusted reporter (0 selected)</div><pre id="log">Remove octo-user from trusted reporters</pre>',
      'security_analysis/private_vulnerability_reporting'
    )
    const count = document.getElementById('count')!
    const countNode = count.firstChild
    expect(count.textContent).toBe(locale.count)
    expect(document.getElementById('remove')!.getAttribute('aria-label')).toBe(locale.remove)
    expect((document.getElementById('search') as HTMLInputElement).value).toBe('octo-user')
    expect(document.getElementById('user')!.textContent).toBe('1 trusted reporter (0 selected)')
    expect(document.getElementById('log')!.textContent).toBe('Remove octo-user from trusted reporters')
    count.firstChild!.textContent = '1,234 trusted reporters (2 selected)'
    t.flush()
    expect(count.textContent).toBe(locale.changed)
    expect(count.firstChild).toBe(countNode)
    t.stop()
    expect(count.textContent).toBe('1,234 trusted reporters (2 selected)')
    expect(document.getElementById('remove')!.getAttribute('aria-label')).toBe('Remove octo-user from trusted reporters')
  })

  it('近似句型和不属于报告者管理的移除操作不误匹配', () => {
    for (const source of [
      'trusted reporters selected',
      '1 trusted reporter (two selected)',
      'Remove from trusted reporters',
      'Remove octo-user from trusted reporters now',
      'malware:package',
      'dependabot.yml'
    ]) {
      expect(matcher.translate(source, SCOPE)).toBeUndefined()
    }
  })

  it('报告者添加时间覆盖纯文本与时间元素两种边界，沿用时间工具格式', () => {
    const expected = locale.index === 1 ? '于不到 1分钟前添加' : '於不到 1 分鐘前新增'
    const expectedLater = locale.index === 1 ? '于 3小时前添加' : '於 3 小時前新增'
    const t = start(
      '<p id="added">Added less than a minute ago</p><p id="split">Added <relative-time id="time" datetime="2026-11-29T00:00:00Z">3 hours ago</relative-time></p>',
      'security_analysis/private_vulnerability_reporting'
    )
    const added = document.getElementById('added')!
    const time = document.getElementById('time')!
    expect(added.textContent).toBe(expected)
    expect(document.getElementById('split')!.textContent).not.toContain('Added')
    expect(document.getElementById('time')).toBe(time)
    expect(matcher.translate('0 trusted reporters', SCOPE)).toBe(locale.index === 1 ? '0 个受信任的报告者' : '0 個受信任的回報者')
    added.firstChild!.textContent = 'Added 3 hours ago'
    t.flush()
    expect(added.textContent).toBe(expectedLater)
    t.stop()
    expect(added.textContent).toBe('Added 3 hours ago')
    expect(document.getElementById('time')).toBe(time)
    expect(document.getElementById('split')!.textContent).toBe('Added 3 hours ago')
  })
})
