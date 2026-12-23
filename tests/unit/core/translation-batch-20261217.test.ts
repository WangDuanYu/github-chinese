import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { patternKey } from '../../../src/core/inline-key'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from './helpers'

const UI = [
  ['/octocat/example/settings/pages', 'GitHub Page visibility is private', 'GitHub 页面可见性为私有', 'GitHub 頁面可見性為私人'],
  ['/octocat/example/settings/security', 'Edit pattern', '编辑模式', '編輯模式'],
  ['/octocat/example/settings/security', 'Delete pattern', '删除模式', '刪除模式'],
  ['/octocat/example/settings/security_analysis/custom_patterns/1', 'Update pattern', '更新模式', '更新模式'],
  ['/octocat/example/settings/security_analysis/custom_patterns/1', 'No dry runs queued', '没有排队中的试运行', '沒有排隊中的試執行'],
  [
    '/octocat/example/settings/security_analysis/custom_patterns/1',
    'Nothing to display yet. Queue a dry run to see results',
    '暂无内容可显示。将试运行加入队列以查看结果',
    '目前沒有內容可顯示。將試執行加入佇列以檢視結果'
  ],
  ['/octocat/example/settings/security_analysis/custom_patterns/1', 'Delete this pattern', '删除此模式', '刪除此模式'],
  [
    '/octocat/example/settings/security_analysis/custom_patterns/1',
    'Once you delete this pattern, it will stop scanning repositories.',
    '删除此模式后，将停止使用它扫描存储库。',
    '刪除此模式後，將停止使用它掃描儲存庫。'
  ],
  ['/octocat/example/settings/security_analysis/custom_patterns/1', 'Unpublish this pattern?', '取消发布此模式？', '取消發佈此模式？'],
  [
    '/octocat/example/settings/security_analysis/custom_patterns/1',
    "A dry run unpublishes this pattern. Until you publish it again, push protection won't block its matches and secret scanning won't surface its alerts.",
    '试运行会取消发布此模式。重新发布前，推送保护不会阻止匹配项，机密扫描也不会显示相关警报。',
    '試執行會取消發佈此模式。重新發佈前，推送保護不會封鎖符合項目，機密掃描也不會顯示相關警示。'
  ],
  ['/octocat/example/settings/security_analysis/custom_patterns/1', 'Unpublish and dry run', '取消发布并试运行', '取消發佈並試執行'],
  [
    '/octocat/example/settings/security_analysis/custom_patterns/1',
    "Pattern saved. The dry run is in progress, you'll get an email when results are available.",
    '模式已保存。试运行正在进行，结果可用时会通过电子邮件通知你。',
    '模式已儲存。試執行正在進行，結果可供檢視時會以電子郵件通知你。'
  ],
  ['/octocat/example/settings/security_analysis/custom_patterns/1', 'Cancel dry run', '取消试运行', '取消試執行'],
  ['/octocat/example/settings/security_analysis/custom_patterns/1', 'Cancelling...', '正在取消...', '正在取消...'],
  [
    '/octocat/example/settings/webhooks',
    'Reference prefix must not end with a number and Reference prefix must only contain letters, numbers, or .-_+=:/#',
    '引用前缀不得以数字结尾，且只能包含字母、数字或 .-_+=:/#',
    '參考前綴不得以數字結尾，且只能包含字母、數字或 .-_+=:/#'
  ],
  [
    '/octocat/example/network/updates/12',
    'Dependabot will open new pull requests once you merge or close the already open pull requests. You can also update this limit in the config file.',
    '合并或关闭现有拉取请求后，Dependabot 将创建新的拉取请求。也可以在配置文件中修改此上限。',
    '合併或關閉現有拉取請求後，Dependabot 將建立新的拉取請求。也可以在設定檔中修改此上限。'
  ],
  ['/octocat/example/network/updates/12', 'Troubleshoot Dependabot errors', '排查 Dependabot 错误', '排解 Dependabot 錯誤'],
  ['/octocat/example/actions/metrics/usage', 'Has workflow', '有工作流', '有工作流程'],
  ['/octocat/example/actions/metrics/usage', 'Has runtime os', '有运行时操作系统', '有執行階段作業系統'],
  ['/octocat/example/actions/metrics/usage', 'Has job', '有作业', '有作業'],
  ['/octocat/example/actions/metrics/usage', 'Exclude workflow_file_name', '排除工作流', '排除工作流程'],
  ['/octocat/example/actions/metrics/usage', 'Exclude runner_runtime', '排除运行时操作系统', '排除執行階段作業系統'],
  ['/octocat/example/actions/metrics/usage', 'Exclude job_name', '排除作业', '排除作業'],
  ['/octocat/example/settings/pull-policies', 'New pull request policy', '新建拉取请求策略', '新增拉取請求原則'],
  ['/octocat/example/settings/pull-policies', '/ New pull request policy', '/ 新建拉取请求策略', '/ 新增拉取請求原則'],
  ['/octocat/example/settings/pull-policies', 'Policy status', '策略状态', '原則狀態'],
  ['/octocat/example/settings/pull-policies', 'Delete policy?', '删除策略？', '刪除原則？'],
  [
    '/octocat/example/settings/pull-policies',
    'Are you sure you want to delete this policy? This action cannot be undone.',
    '确定要删除此策略吗？此操作无法撤销。',
    '確定要刪除此原則嗎？此動作無法復原。'
  ],
  [
    '/octocat/example/settings/pull-policies',
    'Your account does not have an eligible Copilot license. You can still manage enrollment policies for eligible pull request authors.',
    '你的账户没有符合条件的 Copilot 许可证。仍可为符合条件的拉取请求作者管理自动加入策略。',
    '你的帳號沒有符合資格的 Copilot 授權。仍可為符合資格的拉取請求作者管理自動加入原則。'
  ],
  [
    '/octocat/example/settings/pull-policies',
    'Automatically enroll pull requests in Copilot Agent Merge',
    '自动将拉取请求加入 Copilot 智能体合并',
    '自動將拉取請求加入 Copilot 代理合併'
  ],
  [
    '/octocat/example/settings/pull-policies',
    'Start Agent merge with the selected actions on eligible pull requests.',
    '对符合条件的拉取请求启动智能体合并，执行选定操作。',
    '對符合資格的拉取請求啟動代理合併，執行所選動作。'
  ],
  ['/octocat/example/settings/pull-policies', 'Include drafts', '包括草稿', '包含草稿'],
  [
    '/octocat/example/settings/pull-policies',
    'Enroll draft pull requests before they are marked ready for review.',
    '在草稿拉取请求标记为可供审查前将其加入。',
    '在草稿拉取請求標示為可供審查前將其加入。'
  ],
  ['/octocat/example/settings/pull-policies', 'Initial actions', '初始操作', '初始動作'],
  ['/octocat/example/settings/pull-policies', 'Fix failing checks', '修复失败的检查', '修正失敗的檢查'],
  ['/octocat/example/settings/pull-policies', 'Resolve merge conflicts', '解决合并冲突', '解決合併衝突'],
  ['/octocat/example/settings/pull-policies', 'Respond to reviewers', '回应审查者', '回應審查者'],
  ['/octocat/example/settings/pull-policies', 'Respond to Copilot code reviews', '回应 Copilot 代码审查', '回應 Copilot 程式碼審查'],
  ['/octocat/example/settings/pull-policies', 'Respond to Copilot codereviews', '回应 Copilot 代码审查', '回應 Copilot 程式碼審查'],
  ['/octocat/example/settings/pull-policies', 'Address security review comments', '处理安全审查评论', '處理安全性審查留言'],
  ['/octocat/example/settings/pull-policies', 'Address security reviewcomments', '处理安全审查评论', '處理安全性審查留言'],
  [
    '/octocat/example/settings/pull-policies',
    'Apply this policy to matching pull requests',
    '将此策略应用于匹配的拉取请求',
    '將此原則套用至符合條件的拉取請求'
  ],
  [
    '/octocat/example/settings/pull-policies',
    'Do not apply this policy to pull requests',
    '不将此策略应用于拉取请求',
    '不將此原則套用至拉取請求'
  ],
  ['/enterprises/example-enterprise/settings/security_analysis/pattern_configurations', 'Advanced security', '高级安全', '進階安全性'],
  [
    '/enterprises/example-enterprise/settings/security_analysis/pattern_configurations',
    'Configure push protection enablement by pattern. Passwords detected with AI are not supported.',
    '按模式配置推送保护的启用状态。不支持 AI 检测到的密码。',
    '依模式設定推送保護的啟用狀態。不支援 AI 偵測到的密碼。'
  ],
  ['/enterprises/example-enterprise/settings/security_analysis/pattern_configurations', 'Alert total', '警报总数', '警示總數'],
  ['/enterprises/example-enterprise/settings/security_analysis/pattern_configurations', 'False positives', '误报', '誤判'],
  ['/enterprises/example-enterprise/settings/security_analysis/pattern_configurations', 'Bypass rate', '绕过率', '略過率'],
  [
    '/enterprises/example-enterprise/settings/security_analysis/pattern_configurations',
    "This state may changebased on GitHub's recommendations",
    '此状态可能会根据 GitHub 的建议更改',
    '此狀態可能會依據 GitHub 的建議變更'
  ],
  [
    '/enterprises/example-enterprise/settings/security_analysis/pattern_configurations',
    "This state may change based on GitHub's recommendations",
    '此状态可能会根据 GitHub 的建议更改',
    '此狀態可能會依據 GitHub 的建議變更'
  ],
  ['/enterprises/example-enterprise/settings/security_analysis/pattern_configurations', 'Apply changes', '应用更改', '套用變更']
] as const
const dynamic = [
  ['/octocat/example/network/updates/12', 'Version update 987654321', '版本更新 987654321', '版本更新 987654321'],
  [
    '/octocat/example/network/updates/12',
    'The open pull request limit has been exceeded. The current limit is: 17.',
    '已超出打开的拉取请求上限。当前上限为 17。',
    '已超過開啟的拉取請求上限。目前上限為 17。'
  ],
  [
    '/octocat/example/network/updates/12',
    'Errored with the message "Dependabot cannot open any more pull requests" and 2 other errors',
    '出错并显示消息“Dependabot 无法再创建更多拉取请求”，另有 2 个错误',
    '錯誤訊息為「Dependabot 無法再建立更多拉取請求」，另有 2 個錯誤'
  ],
  [
    '/octocat/example/settings/environments/12/edit',
    '0 branches and 7 tags allowed',
    '允许 0 个分支和 7 个标签',
    '允許 0 個分支和 7 個標記'
  ],
  ['/octocat/example/settings/environments/12/edit', 'Currently applies to 9 tags', '当前适用于 9 个标签', '目前套用至 9 個標記'],
  ['/octocat/example/settings/environments/12/edit', 'Copy value of EXAMPLE_17', '复制 EXAMPLE_17 的值', '複製 EXAMPLE_17 的值'],
  ['/octocat/example/settings/pull-requests', '17 pull request policies', '17 条拉取请求策略', '17 個拉取請求原則'],
  ['/octocat/example/settings/pull-requests', 'Policy menu for Sample Policy', 'Sample Policy 的策略菜单', 'Sample Policy 的原則選單'],
  ['/octocat/example/settings/pull-requests', 'Delete Fix failing checks', '删除修复失败的检查', '刪除修正失敗的檢查']
] as const

describe.each([
  { name: '简体', bundle: zhCN, index: 2, states: ['待办', '审查中'], backlog: '待办池' },
  { name: '繁体', bundle: zhTW, index: 3, states: ['待辦', '審查中'], backlog: '待辦清單' }
])('12月17日新版控件与审核日志（$name）', locale => {
  let engine: Translator | undefined
  const matcher = createMatcher(locale.bundle)
  const start = (path: string, html: string) => {
    engine?.stop()
    history.replaceState({}, '', path)
    document.body.innerHTML = html
    engine = createTranslator({ host: window, matcher, translateTime: false })
    engine.start()
    return engine
  }
  afterEach(() => {
    engine?.stop()
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })
  it.each([...UI, ...dynamic])('补译 %s %s', (path, source, cn, tw) => {
    start(path, '<p id="ui"></p><div class="markdown-body" id="body"></div>')
    $('#ui').textContent = source
    $('#body').textContent = source
    engine!.flush()
    expect($('#ui').textContent).toBe(locale.index === 2 ? cn : tw)
    expect($('#body').textContent).toBe(source)
    engine!.stop()
    expect($('#ui').textContent).toBe(source)
  })
  it('只有状态摘要中的新版图标允许预设名称翻译，复用同一节点仍会更新', async () => {
    const t = start(
      '/octocat/example/issues',
      '<div role="dialog"><div class="SharedPicker-module_ab_pickerContentContainer"><div class="SharedPicker-module_ab_leadingIconContainer"><svg class="octicon IssueStatusIcon-module_ab_open"></svg></div><div class="SharedPicker-module_ab_title"><div class="prc-Truncate-Truncate-ab" title="Todo" id="state">Todo</div></div></div></div><div class="markdown-title" id="title">Todo</div>'
    )
    expect($('#state').textContent).toBe(locale.states[0])
    expect($('#state').getAttribute('title')).toBe(locale.states[0])
    $('#state').textContent = 'In review'
    $('#state').setAttribute('title', 'In review')
    await settle()
    expect($('#state').textContent).toBe(locale.states[1])
    expect($('#state').getAttribute('title')).toBe(locale.states[1])
    expect($('#title').textContent).toBe('Todo')
    $('#state').textContent = 'Custom status'
    $('#state').setAttribute('title', 'Custom status')
    await settle()
    expect($('#state').textContent).toBe('Custom status')
    t.stop()
    expect($('#title').textContent).toBe('Todo')
  })
  it('Markdown 内只放行关联原生清单按钮的固定提示', async () => {
    start(
      '/octocat/example/issues/12',
      '<div class="markdown-body" data-testid="markdown-body"><div class="markdown-body"><p id="body">Checklist item options</p><div class="TaskListItem-module_ab_TaskListItemActionsContainer"><button data-telemetry-action="shared.task_list.open_options_menu" aria-describedby="tip"></button><span data-component="Tooltip" popover="auto" id="tip">Checklist item options</span></div></div></div>'
    )
    expect($('#tip').textContent).toBe(locale.index === 2 ? '清单项选项' : '核取清單項目選項')
    expect($('#body').textContent).toBe('Checklist item options')
    $('#tip').previousElementSibling!.removeAttribute('data-telemetry-action')
    await settle()
    expect($('#tip').textContent).toBe('Checklist item options')
  })
  it('新版子议题树只放行状态图标和操作栏提示', () => {
    start(
      '/octocat/example/issues/12',
      '<div role="tree"><div role="treeitem"><span class="PRIVATE_TreeView-item-content-text"><a class="markdown-title" id="title">Backlog</a><div data-testid="nested-list-item-state-icon"><div class="LeadingVisual-module_ab_visualContainer"><svg class="octicon"></svg><span class="sr-only" id="state">Backlog</span></div></div><div class="SubIssuesActionBar-module_ab_actionBar"><button data-component="IconButton" aria-haspopup="true" aria-labelledby="tip"></button><span data-component="Tooltip" popover="auto" id="tip">More list item action bar</span></div></span></div></div><div class="js-hovercard-content"><span class="State" data-view-component="true" id="card">Backlog</span><h3 class="markdown-title">Backlog</h3></div>'
    )
    expect($('#state').textContent).toBe(locale.backlog)
    expect($('#card').textContent).toBe(locale.backlog)
    expect($('#title').textContent).toBe('Backlog')
    expect($('#tip').textContent).toBe(locale.index === 2 ? '更多操作' : '更多動作')
  })
  it('事件选项翻译显示和读屏标签，工作流名及 data-id 保持原文', () => {
    const t = start(
      '/octocat/example/actions',
      '<div data-component="SelectPanel"><input aria-label="Filter event options"><ul><li role="option" data-id="pull_request"><span data-component="ActionList.Item.Label" id="event">pull_request</span></li></ul></div><ul><li role="option" aria-label="dynamic, Event" id="row"><span class="displayName__ab" id="dynamic">dynamic</span></li><li role="option" aria-label="push, Workflow"><span class="displayName__ab" id="name">push</span></li></ul>'
    )
    expect($('#event').textContent).toBe(locale.index === 2 ? '拉取请求' : '拉取請求')
    expect($('#event').parentElement!.getAttribute('data-id')).toBe('pull_request')
    expect($('#dynamic').textContent).toBe(locale.index === 2 ? '动态工作流' : '動態工作流程')
    expect($('#name').textContent).toBe('push')
    expect($('#row').getAttribute('aria-label')).not.toBe('dynamic, Event')
    t.stop()
    expect($('#event').textContent).toBe('pull_request')
  })
  it('关联议题选择器只翻译状态图标和读屏前缀，标题与选择值不变', async () => {
    start(
      '/octocat/example/issues/12',
      '<div role="dialog"><li role="option" data-id="I_example" class="IssuePicker-module_ab_issueItem"><span data-component="ActionList.LeadingVisual"><svg class="octicon IssueStatusIcon-module_ab_open" aria-label="Backlog" id="icon"></svg></span><span data-component="ActionList.Item.Label"><span class="prc-VisuallyHidden-VisuallyHidden-ab" id="state">Backlog: </span><span id="title">Backlog</span></span></li></div>'
    )
    expect($('#state').textContent).toBe(locale.backlog + '：')
    expect($('#icon').getAttribute('aria-label')).toBe(locale.backlog)
    expect($('#title').textContent).toBe('Backlog')
    expect(document.querySelector('li')!.getAttribute('data-id')).toBe('I_example')
    $('#state').textContent = 'Custom status: '
    $('#icon').setAttribute('aria-label', 'Custom status')
    await settle()
    expect($('#state').textContent).toBe('Custom status: ')
    expect($('#icon').getAttribute('aria-label')).toBe('Custom status')
  })
  it('存储库操作提示中的内置事件可译，源码仍受保护', () => {
    start(
      '/octocat/example/settings/actions/rules',
      '<div data-component="Flash"><code id="event">pull_request_target</code></div><pre><code id="code">pull_request_target</code></pre><div class="markdown-body"><div data-component="Flash"><code id="body">pull_request_target</code></div></div>'
    )
    expect($('#event').textContent).toBe(locale.index === 2 ? '拉取请求目标' : '拉取請求目標')
    expect($('#code').textContent).toBe('pull_request_target')
    expect($('#body').textContent).toBe('pull_request_target')
  })
  it('原生筛选运算符翻译显示文字但输入中的语法保持原文', () => {
    start(
      '/octocat/example/pulls',
      '<input id="query" value="is:pr AND is:open"><ul role="listbox"><li role="option" data-telemetry-action="shared.filter.select_suggestion"><span data-component="ActionList.Item.Label"><span class="displayName__ab" id="and">AND</span></span></li><li role="option"><span data-component="ActionList.Item.Label"><span class="displayName__ab" id="or">OR</span></span></li></ul><div class="markdown-title" id="title">AND</div>'
    )
    expect($('#and').textContent).toBe('且')
    expect($('#or').textContent).toBe('或')
    expect(($('#query') as HTMLInputElement).value).toBe('is:pr AND is:open')
    expect($('#title').textContent).toBe('AND')
  })
  it('操作指标建议的组合读屏名称按字段白名单翻译', async () => {
    start(
      '/octocat/example/actions/metrics/usage',
      '<ul id="metrics-filter-results"><li role="option" id="field" aria-label="Workflow, Has">Workflow</li><li role="option" id="custom" aria-label="Custom field, Has">Custom field</li></ul><button id="outside" aria-label="Workflow, Has"></button>'
    )
    expect($('#field').getAttribute('aria-label')).toBe(locale.index === 2 ? '有工作流' : '有工作流程')
    expect($('#custom').getAttribute('aria-label')).toBe('Custom field, Has')
    expect($('#outside').getAttribute('aria-label')).toBe('Workflow, Has')
    $('#field').setAttribute('aria-label', 'Runtime OS, Filter')
    await settle()
    expect($('#field').getAttribute('aria-label')).toBe(locale.index === 2 ? '运行时操作系统，筛选器' : '執行階段作業系統，篩選器')
    $('#field').setAttribute('aria-label', 'Job, No')
    await settle()
    expect($('#field').getAttribute('aria-label')).toBe(locale.index === 2 ? '无作业' : '無作業')
  })
  it('审核动态参与者正则仅匹配既定事件句型', () => {
    const scope = ['enterprise'] as const
    const inline = (source: string) => matcher.translateInline(patternKey(source), scope)
    expect(inline('octo-bot enabled App-delegated credential authorization for the {} enterprise')).toBe(
      locale.index === 2 ? 'octo-bot 已启用企业 {} 的应用委派凭据授权' : 'octo-bot 已啟用企業 {} 的應用程式委派認證授權'
    )
    expect(inline('octo-bot disabled App-delegated credential authorization for the {} enterprise')).toBe(
      locale.index === 2 ? 'octo-bot 已禁用企业 {} 的应用委派凭据授权' : 'octo-bot 已停用企業 {} 的應用程式委派認證授權'
    )
    expect(inline('octo-bot updated the unaffiliated users policy for the {} enterprise from {} to {}')).toBe(
      locale.index === 2
        ? 'octo-bot 已更新企业 {} 的未关联用户策略 从 {} 改为 {}'
        : 'octo-bot 已更新企業 {} 的未關聯使用者原則 從 {} 改為 {}'
    )
    for (const source of [
      'octo-bot allowed App-delegated credential authorization for the {} enterprise',
      'octo-bot enabled App-delegated credential authorization for the {} repository',
      'octo-bot updated the unaffiliated users policy for the {} enterprise from {}',
      'octo-bot updated the custom users policy for the {} enterprise from {} to {}'
    ])
      expect(inline(source)).toBeUndefined()
  })
  it('审核合并设置和允许列表状态按事件定位，链接与其他代码保持原文', () => {
    const event = (action: string, body: string) =>
      '<div class="audit-log-details-cont"><div class="actor-and-action"><span class="audit-type"><a href="?q=action%3A' +
      action +
      '">' +
      action +
      '</a></span></div><div>' +
      body +
      '</div></div>'
    start(
      '/enterprises/example-enterprise/settings/audit-log',
      event(
        'repo.change_merge_setting',
        'Blocked <span class="context" id="setting">a merge setting</span> on the <a href="/octocat/write" id="repo">octocat/write</a> repository'
      ) +
        event(
          'ip_allow_list_entry.create',
          'Created an IP allow list entry for the <a href="/enterprises/example">example</a> with value <span class="context">192.0.2.0/24</span> and state <span class="context"><code id="active">active</code></span>'
        ) +
        event('public_key.verification_failure', '<p><strong id="fingerprint">Fingerprint</strong> <code id="value">active</code></p>')
    )
    expect($('#setting').textContent).toBe(locale.index === 2 ? '一项合并设置' : '一項合併設定')
    expect($('#repo').textContent).toBe('octocat/write')
    expect($('#active').textContent).toBe(locale.index === 2 ? '已启用' : '已啟用')
    expect($('#fingerprint').textContent).toBe(locale.index === 2 ? '指纹' : '指紋')
    expect($('#value').textContent).toBe('active')
  })
  it.each(['/octocat/example/security/code-scanning', '/octocat/example/security/advisories'])(
    '安全建议显示译文而选择值仍为语法 %s',
    path => {
      const action = path.endsWith('advisories') ? 'repository-advisories-filter' : 'code-scanning-alert-filter'
      start(
        path,
        '<input id="query" value="severity:high"><div class="js-navigation-item" role="option" data-value="severity:high" data-action="navigation:focus:' +
          action +
          '#handleSuggestionNavigation" aria-label="severity:high undefined" id="option"><span class="text-bold" id="label">severity:high</span></div><pre>severity:high</pre>'
      )
      expect($('#label').textContent).toBe(locale.index === 2 ? '严重性：高' : '嚴重性：高')
      expect($('#option').getAttribute('data-value')).toBe('severity:high')
      $('#option').addEventListener('click', () => {
        ;($('#query') as HTMLInputElement).value = $('#option').getAttribute('data-value')!
      })
      ;($('#option') as HTMLElement).click()
      expect(($('#query') as HTMLInputElement).value).toBe('severity:high')
    }
  )
  it('审核详情只翻译字段与白名单，任意同名值、事件代码和嵌套模式数据不译', async () => {
    const table = (action: string) =>
      '<table class="entry-details-table"><tbody><tr><th>action</th><td>' +
      action +
      '</td></tr><tr><th>new_value</th><td id="value">stay_in_enterprise</td></tr><tr><th>public_project</th><td id="bool">false</td></tr><tr><th>title</th><td id="title">write</td></tr><tr><th>custom_pattern</th><td id="pattern">id: 17 name: write</td></tr><tr><th>query_suite</th><td id="query">extended</td></tr><tr><th>old_repo_permission</th><td id="permission">write</td></tr><tr><th>users_removed_count</th><td><em id="nil">nil</em></td></tr></tbody></table>'
    const t = start('/enterprises/example-enterprise/settings/audit-log', table('business.update_unaffiliated_users_policy'))
    expect($('#value').textContent).toBe(locale.index === 2 ? '保留在企业中' : '保留在企業中')
    expect($('#bool').textContent).toBe('否')
    expect($('#permission').textContent).toBe(locale.index === 2 ? '写入' : '寫入')
    expect($('#query').textContent).toBe(locale.index === 2 ? '扩展' : '延伸')
    expect($('#nil').textContent).toBe(locale.index === 2 ? '无' : '無')
    expect($('#title').textContent).toBe('write')
    expect($('#pattern').textContent).toBe('id: 17 name: write')
    document.querySelector('tr td')!.textContent = 'custom_property_value.create'
    await settle()
    expect($('#value').textContent).toBe('stay_in_enterprise')
    t.stop()
    expect($('#bool').textContent).toBe('false')
    expect($('#query').textContent).toBe('extended')
  })
  it('权限事件保留链接和节点，角色译出且动态名称不译', () => {
    const html =
      '<div class="audit-log-details-cont"><div class="actor-and-action"><span class="audit-type"><a href="?q=action%3Ateam.update_repository_permission">team.update_repository_permission</a></span></div><div id="summary">Updated <a href="/orgs/example/teams/write">write</a> permission for <a href="/example/extended">example/extended</a> from <span class="context">write</span> to <span class="context">maintain</span></div></div>'
    const t = start('/enterprises/example-enterprise/settings/audit-log', html)
    const links = [...document.querySelectorAll('#summary a')]
    expect($('#summary').textContent).toBe(
      locale.index === 2
        ? '已更新 write 在 example/extended 的权限 从 写入 改为 维护'
        : '已更新 write 在 example/extended 的權限 從 寫入 改為 維護'
    )
    expect(links.map(x => x.textContent)).toEqual(['write', 'example/extended'])
    t.stop()
    expect($('#summary').textContent).toBe('Updated write permission for example/extended from write to maintain')
    expect([...document.querySelectorAll('#summary a')]).toEqual(links)
  })
})
