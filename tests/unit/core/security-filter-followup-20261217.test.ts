import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from './helpers'

// 来自原生搜索组件的限定符、说明和枚举；使用固定夹具核对两种语言。
const fixtures = {
  fields: [
    ['severity:', '严重性：', '嚴重性：'],
    ['package:', '软件包：', '套件：'],
    ['ecosystem:', '生态系统：', '生態系統：'],
    ['scope:', '范围：', '範圍：'],
    ['manifest:', '清单：', '資訊清單：'],
    ['cwe:', 'CWE：', 'CWE：'],
    ['cve_id:', 'CVE ID：', 'CVE ID：'],
    ['ghsa_id:', 'GHSA ID：', 'GHSA ID：'],
    ['epss:', 'EPSS：', 'EPSS：'],
    ['malware:', '恶意软件：', '惡意軟體：'],
    ['classification:', '分类：', '分類：']
  ],
  descriptions: [
    ['critical, high, moderate, low', '严重、高、中、低', '嚴重、高、中、低'],
    ['package-name', '软件包名称', '套件名稱'],
    ['ecosystem-name', '生态系统名称', '生態系統名稱'],
    ['runtime, development', '运行时、开发', '執行階段、開發'],
    ['manifest-name', '清单名称', '資訊清單名稱'],
    ['cwe-number', 'CWE 编号', 'CWE 編號'],
    ['cve-id', 'CVE ID', 'CVE ID'],
    ['ghsa-id', 'GHSA ID', 'GHSA ID'],
    [
      'CVE exploitation likelihood. >n, <n, >=n, <=n, where n is a number from 0.0 to 1.0',
      'CVE 被利用的可能性。>n、<n、>=n、<=n，其中 n 为 0.0 到 1.0 之间的数字',
      'CVE 遭利用的可能性。>n、<n、>=n、<=n，其中 n 為 0.0 到 1.0 之間的數字'
    ],
    [
      'CVE exploitation likelihood. `>n`, `<n`, `>=n`, `<=n`, where n is a number from 0.0 to 1.0',
      'CVE 被利用的可能性。`>n`、`<n`、`>=n`、`<=n`，其中 n 为 0.0 到 1.0 之间的数字',
      'CVE 遭利用的可能性。`>n`、`<n`、`>=n`、`<=n`，其中 n 為 0.0 到 1.0 之間的數字'
    ],
    ['package, version', '软件包、版本', '套件、版本'],
    ['malware, vulnerability', '恶意软件、漏洞', '惡意軟體、弱點']
  ],
  values: [
    ['critical', '严重', '嚴重'],
    ['high', '高', '高'],
    ['moderate', '中', '中'],
    ['low', '低', '低'],
    ['runtime', '运行时', '執行階段'],
    ['development', '开发', '開發'],
    ['package', '软件包', '套件'],
    ['version', '版本', '版本'],
    ['malware', '恶意软件', '惡意軟體'],
    ['vulnerability', '漏洞', '弱點']
  ],
  cwe: [
    ['J2EE Misconfiguration: Data Transmission Without Encryption', 'J2EE 配置错误：未加密的数据传输', 'J2EE 設定錯誤：未加密的資料傳輸'],
    ['J2EE Misconfiguration: Insufficient Session-ID Length', 'J2EE 配置错误：会话 ID 长度不足', 'J2EE 設定錯誤：工作階段 ID 長度不足'],
    ['J2EE Misconfiguration: Missing Custom Error Page', 'J2EE 配置错误：缺少自定义错误页面', 'J2EE 設定錯誤：缺少自訂錯誤頁面'],
    [
      'J2EE Misconfiguration: Entity Bean Declared Remote',
      'J2EE 配置错误：将实体 Bean 声明为远程',
      'J2EE 設定錯誤：將實體 Bean 宣告為遠端'
    ],
    [
      'J2EE Misconfiguration: Weak Access Permissions for EJB Methods',
      'J2EE 配置错误：EJB 方法的访问权限过弱',
      'J2EE 設定錯誤：EJB 方法的存取權限過弱'
    ],
    ['ASP.NET Misconfiguration: Creating Debug Binary', 'ASP.NET 配置错误：创建调试二进制文件', 'ASP.NET 設定錯誤：建立偵錯二進位檔案'],
    ['ASP.NET Misconfiguration: Missing Custom Error Page', 'ASP.NET 配置错误：缺少自定义错误页面', 'ASP.NET 設定錯誤：缺少自訂錯誤頁面'],
    [
      'ASP.NET Misconfiguration: Password in Configuration File',
      'ASP.NET 配置错误：配置文件中包含密码',
      'ASP.NET 設定錯誤：設定檔中包含密碼'
    ],
    ['Compiler Removal of Code to Clear Buffers', '编译器移除了清空缓冲区的代码', '編譯器移除了清除緩衝區的程式碼'],
    ['External Control of System or Configuration Setting', '系统或配置设置受外部控制', '系統或組態設定受外部控制']
  ],
  patternFields: [
    ['is:', '状态：', '狀態：'],
    ['sort:', '排序：', '排序：'],
    ['push-protection:', '推送保护：', '推送保護：']
  ],
  patternDescriptions: [
    ['published | unpublished', '已发布 | 未发布', '已發佈 | 未發佈'],
    [
      'created-desc, created-asc, updated-desc, name',
      '创建时间降序、创建时间升序、更新时间降序、名称',
      '建立時間遞減、建立時間遞增、更新時間遞減、名稱'
    ],
    ['include-all, enabled, disabled', '包括全部、已启用、已禁用', '包含全部、已啟用、已停用']
  ],
  patternValues: [
    ['is:published', '状态：已发布', '狀態：已發佈'],
    ['is:unpublished', '状态：未发布', '狀態：未發佈'],
    ['sort:created-desc', '排序：创建时间降序', '排序：建立時間遞減'],
    ['sort:created-asc', '排序：创建时间升序', '排序：建立時間遞增'],
    ['sort:updated-desc', '排序：更新时间降序', '排序：更新時間遞減'],
    ['sort:name', '排序：名称', '排序：名稱'],
    ['push-protection:include-all', '推送保护：包括全部', '推送保護：包含全部'],
    ['push-protection:enabled', '推送保护：已启用', '推送保護：已啟用'],
    ['push-protection:disabled', '推送保护：已禁用', '推送保護：已停用']
  ]
} as const
const escape = (s: string) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const pattern = (source: string, description = '') =>
  `<li role="option" data-value="${escape(source)}" data-action="navigation:focus:custom-patterns-filter#handleSuggestionNavigation" aria-label="${escape(source + (description ? ' ' + description : ' undefined'))}"><span class="text-bold">${escape(source)}</span><span class="autocomplete-text-qualifier">${escape(description)}</span></li>`
const rule = (source: string, description: string, provider?: string) =>
  `<li role="option" data-type="${provider ? 'filter-item' : 'filter-result'}" data-value="${escape(source)}" aria-label="${escape(provider ? source + (provider === 'cwe' ? ', ' + description : '') + ', autocomplete this ' + provider : source.replace(/:$/, '') + ', ' + description + ', filter')}"><span class="ActionListItem-label">${escape(source)}</span><span class="ActionListItem-description">${escape(description)}</span></li>`

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    index: 1 as const,
    backlog: '待办池',
    default: '默认',
    tool: '工具：',
    branch: '分支：',
    auto: '自动补全',
    ai: '“AI 扫描”'
  },
  {
    name: '繁体',
    bundle: zhTW,
    index: 2 as const,
    backlog: '待辦清單',
    default: '預設',
    tool: '工具：',
    branch: '分支：',
    auto: '自動完成',
    ai: '「AI 掃描」'
  }
])('原生悬浮卡片与安全筛选补漏（$name）', locale => {
  const matcher = createMatcher(locale.bundle)
  let engine: Translator | undefined
  const start = (path: string, html: string) => {
    engine?.stop()
    history.replaceState({}, '', path)
    document.body.innerHTML = html
    engine = createTranslator({ host: window, matcher, translateTime: false })
    engine.start()
    return engine
  }
  const ruleStart = (html: string) =>
    start(
      '/octocat/example/settings/dependabot_rules/new',
      `<query-builder><input id="rule-criteria-input-combobox" value="severity:high"><ul id="rule-criteria-input-combobox-results">${html}</ul></query-builder>`
    )
  afterEach(() => {
    engine?.stop()
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  it.each([
    ['settings/dependabot_rules/edit_parent/1', 'GitHub Preset rule', 'GitHub 预设规则', 'GitHub 預設集規則'],
    ['settings/dependabot_rules/edit_parent/1', 'Edit preset rule', '编辑预设规则', '編輯預設集規則'],
    ['settings/security_analysis/custom_patterns/1', 'Dry run queued', '试运行已加入队列', '試執行已加入佇列'],
    ['network/updates/12/jobs', 'Update jobs', '更新作业', '更新作業'],
    ['network/updates/12', 'Update details', '更新详情', '更新詳細資料'],
    ['settings/environments/12/edit', 'Update deployment tag rule', '更新部署标签规则', '更新部署標記規則'],
    [
      'settings/environments/12/edit',
      'Deployment branch rule "release/*" saved successfully.',
      '部署分支规则“release/*”已保存。',
      '部署分支規則「release/*」已儲存。'
    ],
    ['settings/environments/12/edit', 'Deployment tag rule "v*" removed.', '部署标签规则“v*”已移除。', '部署標記規則「v*」已移除。']
  ])('补译原生提示 %s %s', (path, source, cn, tw) => {
    const t = start('/octocat/example/' + path, '<p id="ui"></p><div class="markdown-body" id="body"></div>')
    $('#ui').textContent = source
    $('#body').textContent = source
    t.flush()
    expect($('#ui').textContent).toBe(locale.index === 1 ? cn : tw)
    expect($('#body').textContent).toBe(source)
  })

  it('新版悬浮卡片只翻译状态，保留标题和自定义状态；复用后可恢复', async () => {
    const t = start(
      '/octocat/example/issues/12',
      '<div role="region" aria-label="Issue Hovercard"><div class="hovercards-provider-module_ab_contents"><div class="State" data-view-component="true" title="Status: Backlog"><svg></svg><span id="state">Backlog</span></div><h3 class="markdown-title" id="title">Backlog</h3><div class="markdown-body" id="body">Backlog</div></div></div>'
    )
    expect($('#state').textContent).toBe(locale.backlog)
    expect($('#state').parentElement!.getAttribute('title')).toBe((locale.index === 1 ? '状态：' : '狀態：') + locale.backlog)
    expect($('#title').textContent).toBe('Backlog')
    expect($('#body').textContent).toBe('Backlog')
    $('#state').textContent = 'Custom status'
    await settle()
    expect($('#state').textContent).toBe('Custom status')
    $('#state').textContent = 'Backlog'
    await settle()
    expect($('#state').textContent).toBe(locale.backlog)
    t.stop()
    expect($('#state').textContent).toBe('Backlog')
  })

  it.each(fixtures.patternFields)('模式限定符 %s 的显示与读屏同译', (source, cn, tw) => {
    const i = fixtures.patternFields.findIndex(x => x[0] === source)
    const description = fixtures.patternDescriptions[i]!
    start('/octocat/example/settings/security_analysis', '<input id="q" value="is:published">' + pattern(source, description[0]))
    const option = $('li')
    expect($('.text-bold').textContent).toBe(locale.index === 1 ? cn : tw)
    expect($('.autocomplete-text-qualifier').textContent).toBe(description[locale.index])
    expect(option.getAttribute('aria-label')).toBe((locale.index === 1 ? cn : tw) + description[locale.index])
    expect(option.getAttribute('data-value')).toBe(source)
    expect(($('input') as HTMLInputElement).value).toBe('is:published')
  })
  it.each(fixtures.patternValues)('模式完整建议 %s 仅改显示', (source, cn, tw) => {
    const t = start('/octocat/example/settings/security_analysis', pattern(source))
    expect($('.text-bold').textContent).toBe(locale.index === 1 ? cn : tw)
    expect($('li').getAttribute('aria-label')).toBe(locale.index === 1 ? cn : tw)
    expect($('li').getAttribute('data-value')).toBe(source)
    t.stop()
    expect($('.text-bold').textContent).toBe(source)
  })
  it.each(fixtures.fields)('Dependabot 限定符 %s 与说明同译', (source, cn, tw) => {
    const i = fixtures.fields.findIndex(x => x[0] === source)
    // EPSS 的原生描述保留反引号。
    const description = fixtures.descriptions[i >= 9 ? i + 1 : i === 8 ? 9 : i]!
    ruleStart(rule(source, description[0]))
    expect($('.ActionListItem-label').textContent).toBe(locale.index === 1 ? cn : tw)
    expect($('.ActionListItem-description').textContent).toBe(description[locale.index])
    expect($('li').getAttribute('aria-label')).toBe((locale.index === 1 ? cn : tw) + description[locale.index])
    expect($('li').getAttribute('data-value')).toBe(source)
  })
  it.each(fixtures.values)('Dependabot 内置值 %s 只在相应提供程序中翻译', (source, cn, tw) => {
    const provider = ['critical', 'high', 'moderate', 'low'].includes(source)
      ? 'severity'
      : ['runtime', 'development'].includes(source)
        ? 'scope'
        : ['package', 'version'].includes(source)
          ? 'malware'
          : 'classification'
    ruleStart(rule(source, '', provider))
    const text = locale.index === 1 ? cn : tw
    expect($('.ActionListItem-label').textContent).toBe(text)
    expect($('li').getAttribute('aria-label')).toBe(locale.auto + fixtures.fields.find(x => x[0] === provider + ':')![locale.index] + text)
    expect($('li').getAttribute('data-value')).toBe(source)
  })
  it.each(fixtures.cwe)('CWE 名称 %s 翻译但编号保持原文', (source, cn, tw) => {
    ruleStart(rule('CWE-5', source, 'cwe'))
    const text = locale.index === 1 ? cn : tw
    expect($('.ActionListItem-description').textContent).toBe(text)
    expect($('.ActionListItem-label').textContent).toBe('CWE-5')
    expect($('li').getAttribute('aria-label')).toBe('CWE-5，' + text + '，' + locale.auto + ' CWE')
    expect($('li').getAttribute('data-value')).toBe('CWE-5')
  })
  it('EPSS 比较符、未知软件包和自定义弱点不误译', () => {
    ruleStart(
      '<h3 class="QueryBuilder-sectionTitle" id="epss">EPSS values</h3>' +
        rule('>=', '', 'epss') +
        rule('high', '', 'package') +
        rule('CWE-999', 'Custom weakness', 'cwe')
    )
    expect($('#epss').textContent).toBe('EPSS 值')
    expect(document.querySelector('li')!.getAttribute('aria-label')).toBe(locale.auto + ' EPSS：>=')
    expect([...document.querySelectorAll('.ActionListItem-label')].map(x => x.textContent)).toEqual(['>=', 'high', 'CWE-999'])
    expect(document.querySelectorAll('li')[1]!.getAttribute('aria-label')).toBe('high, autocomplete this package')
    expect(document.querySelectorAll('li')[2]!.getAttribute('aria-label')).toBe('CWE-999, Custom weakness, autocomplete this cwe')
  })
  it('限定符与值规则有白名单，其他搜索框不受影响', () => {
    ruleStart(rule('custom:', 'Custom description') + rule('unknown', '', 'severity'))
    expect($('.ActionListItem-label').textContent).toBe('custom:')
    expect($('li').getAttribute('aria-label')).toBe('custom, Custom description, filter')
    start('/octocat/example/settings/dependabot_rules/new', rule('high', '', 'severity'))
    expect($('.ActionListItem-label').textContent).toBe('high')
    expect($('li').getAttribute('aria-label')).toBe('high, autocomplete this severity')
  })

  it('固定 Dependabot 侧栏名称与原生默认分支后缀可译，用户工作流和分支名保留', async () => {
    const t = start(
      '/octocat/example/actions',
      '<a href="/octocat/example/actions/workflows/dependabot/dependabot-updates"><span data-sidebar-collapse-content="true" id="system">Dependabot Updates</span></a><a href="/octocat/example/actions/workflows/custom.yml"><span data-sidebar-collapse-content="true" id="custom">Dependabot Updates</span></a><ul><li role="option" data-telemetry-action="shared.filter.select_suggestion" aria-label="push (default), Branch"><span class="displayName__ab" id="branch">push (default)</span></li><li role="option" data-telemetry-action="shared.filter.select_suggestion" aria-label="push (default), Workflow"><span class="displayName__ab" id="workflow">push (default)</span></li></ul><div class="markdown-body" id="body">main (default)</div>'
    )
    expect($('#system').textContent).toBe('Dependabot 更新')
    expect($('#custom').textContent).toBe('Dependabot Updates')
    expect($('#branch').textContent).toBe('push（' + locale.default + '）')
    expect($('#workflow').textContent).toBe('push (default)')
    expect($('#body').textContent).toBe('main (default)')
    $('#branch').textContent = 'Feature/123 (default)'
    $('#branch').parentElement!.setAttribute('aria-label', 'Feature/123 (default), Branch')
    await settle()
    expect($('#branch').textContent).toBe('Feature/123（' + locale.default + '）')
    t.stop()
    expect($('#system').textContent).toBe('Dependabot Updates')
    expect($('#branch').textContent).toBe('Feature/123 (default)')
  })
  it.each(['tool:"AI Scan"', 'tool:"Al Scan"', 'tool:CodeQL', 'tool:"Custom scanner"', 'branch:main', 'branch:push'])(
    '安全动态建议 %s 只翻译界面部分',
    source => {
      const t = start(
        '/octocat/example/security/code-scanning',
        `<input id="query" value="${escape(source)}"><li class="js-navigation-item" role="option" data-value="${escape(source)}" data-action="code-scanning-alert-filter#handleSuggestionNavigation" aria-label="${escape(source)} undefined"><span class="text-bold" id="label">${escape(source)}</span></li><pre id="code">${escape(source)}</pre>`
      )
      const [field, ...parts] = source.split(':')
      const text = (field === 'tool' ? locale.tool : locale.branch) + (/^tool:"A[Il] Scan"$/.test(source) ? locale.ai : parts.join(':'))
      expect($('#label').textContent).toBe(text)
      expect($('li').getAttribute('aria-label')).toBe(text)
      expect($('li').getAttribute('data-value')).toBe(source)
      expect(($('input') as HTMLInputElement).value).toBe(source)
      expect($('#code').textContent).toBe(source)
      t.stop()
      expect($('#label').textContent).toBe(source)
    }
  )
  it.each([
    ['tool:', 'filter by tool', '按工具筛选', '依工具篩選'],
    ['branch:', 'filter by branch name', '按分支名称筛选', '依分支名稱篩選']
  ])('限定符 %s 的说明不按动态名称处理', (field, description, cn, tw) => {
    start(
      '/octocat/example/security/code-scanning',
      `<li class="js-navigation-item" role="option" data-value="${field}" data-action="code-scanning-alert-filter#handleSuggestionNavigation" aria-label="${field} ${description}"><span class="text-bold">${field}</span><span class="autocomplete-text-qualifier">${description}</span></li>`
    )
    expect($('li').getAttribute('aria-label')).toBe((field === 'tool:' ? locale.tool : locale.branch) + (locale.index === 1 ? cn : tw))
    expect($('li').getAttribute('data-value')).toBe(field)
  })
  it('企业筛选器只翻译原生 GitHub default 名称', () => {
    start(
      '/enterprises/example/settings/security_analysis/pattern_configurations',
      '<ul id="pattern-configs-filter-results"><li role="option" aria-label="GitHub default, Filter"><span data-component="ActionList.Item.Label"><span id="label">GitHub default</span></span></li></ul><h3 class="markdown-title" id="custom">GitHub default</h3>'
    )
    expect($('#label').textContent).toBe('GitHub ' + locale.default)
    expect($('li').getAttribute('aria-label')).toBe('GitHub ' + locale.default + (locale.index === 1 ? '，筛选器' : '，篩選器'))
    expect($('#custom').textContent).toBe('GitHub default')
  })
  it.each([
    ['private_internal', '专用和内部', '私人和內部'],
    ['public_internal', '公共和内部', '公開和內部'],
    ['public_private', '公共和专用', '公開和私人'],
    ['all', '全部', '全部'],
    ['none', '无', '無']
  ])('审核 visibility 值 %s 按事件与值匹配翻译', async (source, cn, tw) => {
    const t = start(
      '/enterprises/example/settings/audit-log',
      `<table class="entry-details-table"><tbody><tr><th>action</th><td id="action">business.update_member_repository_creation_permission</td></tr><tr><th>visibility</th><td id="value">${source}</td></tr><tr><th>title</th><td id="title">${source}</td></tr></tbody></table>`
    )
    expect($('#value').textContent).toBe(locale.index === 1 ? cn : tw)
    expect($('#title').textContent).toBe(source === 'none' ? (locale.index === 1 ? '无' : '無') : source)
    $('#action').textContent = 'custom_property_value.create'
    await settle()
    expect($('#value').textContent).toBe(source === 'none' ? (locale.index === 1 ? cn : tw) : source)
    t.stop()
    expect($('#title').textContent).toBe(source)
  })
})
