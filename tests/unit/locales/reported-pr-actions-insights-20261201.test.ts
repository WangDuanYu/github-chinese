import { afterEach, describe, expect, it } from 'vitest'
import { patternKey } from '../../../src/core/inline-key'
import { createMatcher, normalizeText } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const ROUTES: Readonly<Record<string, string>> = {
  pulls: '/octo-org/hello-world/pull/1',
  actions: '/octo-org/hello-world/actions',
  dashboard: '/dashboard',
  discussions: '/octo-org/hello-world/discussions/1',
  insights: '/octo-org/hello-world/insights'
}

const CASES = [
  ['pulls', 'In progress', '正在进行', '進行中'],
  ['pulls', 'GitHub Advanced Security / zizmor', 'GitHub 高级安全 / zizmor', 'GitHub 進階安全性 / zizmor'],
  ['pulls', 'View all branch alerts.', '查看所有分支警报。', '查看所有分支警示。'],
  ['pulls', 'View all branch alerts', '查看所有分支警报', '查看所有分支警示'],
  ['pulls', 'since your last review', '自你上次审查以来', '自你上次審查以來'],
  ['pulls', 'Activity (since your last review)', '活动（自你上次审查以来）', '活動（自你上次審查以來）'],
  ['pulls', 'Searching for the missing semicolon...', '正在寻找丢失的分号...', '正在尋找遺失的分號...'],
  ['pulls', 'Searching for the missing semicolon…', '正在寻找丢失的分号…', '正在尋找遺失的分號…'],
  ['pulls', "These are not the commits you're looking for...", '这些不是你要找的提交...', '這些不是你要找的提交...'],
  ['pulls', 'These are not the commits you’re looking for...', '这些不是你要找的提交...', '這些不是你要找的提交...'],
  ['pulls', "These are not the commits you're looking for…", '这些不是你要找的提交…', '這些不是你要找的提交…'],
  ['pulls', 'These are not the commits you’re looking for…', '这些不是你要找的提交…', '這些不是你要找的提交…'],
  ['pulls', 'Reading between the diffs...', '正在细读差异...', '正在細讀差異...'],
  ['pulls', 'Reading between the diffs…', '正在细读差异…', '正在細讀差異…'],
  [
    'pulls',
    'Asking git log --oneline for the meaning of life...',
    '正在向 git log --oneline 询问生命的意义...',
    '正在向 git log --oneline 詢問生命的意義...'
  ],
  [
    'pulls',
    'Asking git log --oneline for the meaning of life…',
    '正在向 git log --oneline 询问生命的意义…',
    '正在向 git log --oneline 詢問生命的意義…'
  ],
  ['pulls', '(actions)', '（操作）', '（動作）'],
  ['pulls', '(pull_request)', '（拉取请求）', '（拉取請求）'],
  ['pulls', 'No findings', '未发现问题', '未發現問題'],
  ['pulls', 'There are no findings for this pull request', '此拉取请求未发现问题', '此拉取請求未發現問題'],
  ['pulls', 'Block author', '阻止作者', '封鎖作者'],
  ['pulls', 'Resolve conflicts to update branch', '解决冲突以更新分支', '解決衝突以更新分支'],
  ['pulls', 'You approved this pull request', '你已批准此拉取请求', '你已核准此拉取請求'],
  [
    'actions',
    'Showing all updates from Dependabot. Learn about Dependabot updates.',
    '显示 Dependabot 的所有更新。了解 Dependabot 更新。',
    '顯示 Dependabot 的所有更新。瞭解 Dependabot 更新。'
  ],
  ['actions', 'Showing all updates from Dependabot.', '显示 Dependabot 的所有更新。', '顯示 Dependabot 的所有更新。'],
  ['actions', 'Learn about Dependabot updates.', '了解 Dependabot 更新。', '瞭解 Dependabot 更新。'],
  [
    'dashboard',
    'Deprecating redirect URI fragments for OAuth and GitHub Apps',
    '弃用 OAuth 与 GitHub 应用的重定向 URI 片段',
    '淘汰 OAuth 與 GitHub 應用程式的重新導向 URI 片段'
  ],
  [
    'dashboard',
    'Automation and more in GitHub Copilot for JetBrains',
    '适用于 JetBrains 的 GitHub Copilot 新增自动化等功能',
    '適用於 JetBrains 的 GitHub Copilot 新增自動化等功能'
  ],
  [
    'dashboard',
    'GitHub Code Quality enablement and disablement fixes',
    'GitHub 代码质量启用与禁用问题修复',
    'GitHub 程式碼品質啟用與停用問題修正'
  ],
  ['discussions', "Check out the repository's", '请查看此存储库的', '請查看此儲存庫的'],
  ['discussions', 'Check out the repository’s', '请查看此存储库的', '請查看此儲存庫的'],
  ['discussions', 'Marked an', '标记了一个', '標記了一個'],
  ['discussions', 'created', '创建了', '建立了'],
  [
    'actions',
    'Text will be ignored since it is not supported in this tab:',
    '因当前标签页不支持而忽略以下文本：',
    '此分頁不支援文字，因此將忽略以下文字：'
  ],
  [
    'actions',
    'You could clear your search or try a different time period.',
    '你可以清除搜索或尝试其他时段。',
    '你可以清除搜尋或嘗試其他時段。'
  ],
  [
    'insights',
    'Share of Copilot review comments that developers acted on.',
    '开发者已处理的 Copilot 审查评论占比。',
    '開發人員已處理的 Copilot 審查留言比例。'
  ],
  [
    'insights',
    'Share of high-severity comments that developers acted on.',
    '开发者已处理的高严重性评论占比。',
    '開發人員已處理的高嚴重性留言比例。'
  ],
  [
    'insights',
    'Copilot-reviewed PRs with no later human request for changes.',
    '经 Copilot 审查后没有收到人工更改请求的 PR。',
    '經 Copilot 審查後沒有收到人工變更要求的 PR。'
  ],
  [
    'insights',
    'PRs that merged without receiving feedback from Copilot.',
    '未经 Copilot 提供反馈就已合并的 PR。',
    '未收到 Copilot 意見反應就已合併的 PR。'
  ],
  [
    'insights',
    'Change in address rate by review effort, over the last six months.',
    '过去六个月按审查强度划分的处理率变化。',
    '過去六個月依審查強度區分的處理率變化。'
  ],
  [
    'insights',
    'Top categories of addressed comments for the selected period.',
    '所选时段内已处理评论的主要类别。',
    '所選時段內已處理留言的主要類別。'
  ],
  [
    'insights',
    'No data is available for this metric in the selected period.',
    '所选时段内没有此指标的数据。',
    '所選時段內沒有此指標的資料。'
  ],
  ['insights', 'Address rate across severity levels.', '不同严重级别的处理率。', '不同嚴重性等級的處理率。'],
  ['insights', 'Address rate by depth of review effort.', '按审查深度划分的处理率。', '依審查深度區分的處理率。'],
  ['insights', 'Address rate by customization type.', '按自定义类型划分的处理率。', '依自訂類型區分的處理率。'],
  ['insights', 'Overall address rate', '总体处理率', '整體處理率'],
  ['insights', 'Not enough data', '数据不足', '資料不足'],
  ['insights', 'High-severity address rate', '高严重性处理率', '高嚴重性處理率'],
  ['insights', 'No human follow-up request', '无后续人工更改请求', '無後續人工變更要求'],
  ['insights', 'PRs', 'PR', 'PR'],
  ['insights', 'No Copilot-reviewed PRs', '没有经 Copilot 审查的 PR', '沒有經 Copilot 審查的 PR'],
  ['insights', 'Merged without Copilot review', '未经 Copilot 审查即合并', '未經 Copilot 審查即合併'],
  ['insights', 'Automatic review is off', '自动审查已关闭', '自動審查已關閉'],
  ['insights', 'Address rate over time', '处理率趋势', '處理率趨勢'],
  ['insights', 'Max review', '最高强度审查', '最高強度審查'],
  ['insights', 'Balanced review', '均衡审查', '平衡審查'],
  ['insights', 'Lite review', '轻量审查', '輕量審查'],
  ['insights', 'Address rate', '处理率', '處理率'],
  ['insights', 'Addressed comments by category', '按类别划分的已处理评论', '依類別區分的已處理留言'],
  ['insights', 'Error message', '错误消息', '錯誤訊息'],
  ['insights', 'Operational implications', '运行影响', '運作影響'],
  ['insights', 'Api design', 'API 设计', 'API 設計'],
  ['insights', 'Best practices', '最佳实践', '最佳做法'],
  ['insights', 'All other categories', '所有其他类别', '所有其他類別'],
  ['insights', 'Addressed comments', '已处理的评论', '已處理的留言'],
  ['insights', 'No data available', '暂无数据', '沒有可用資料'],
  ['insights', 'Feedback severity', '反馈严重性', '意見反應嚴重性'],
  ['insights', 'Review effort', '审查强度', '審查強度'],
  ['insights', 'Customization', '自定义', '自訂'],
  ['insights', 'Max', '最高', '最高'],
  ['insights', 'Balanced', '均衡', '平衡'],
  ['insights', 'Lite', '轻量', '輕量'],
  ['insights', 'Agent skills', '智能体技能', '代理技能'],
  ['insights', 'No customization', '无自定义', '無自訂']
] as const

const LOCALES = [
  {
    name: '简体',
    bundle: zhCN,
    column: 2,
    success: '已成功',
    errors: '0 个错误 / 0 个警告',
    event: '针对：拉取请求',
    dynamic: '针对：动态工作流',
    adaptive: '正在以自适应强度审查',
    comments: '33 条评论中的 30 条',
    dependency: 'Dependabot 于 2026年11月25日检测到',
    answered: '已在此存储库回答 1 个讨论',
    clean: '— 此拉取请求更改的代码中没有新警报',
    deprecated: 'Claude Example (fast) 已于 2026年11月30日弃用'
  },
  {
    name: '繁体',
    bundle: zhTW,
    column: 3,
    success: '已成功',
    errors: '0 個錯誤 / 0 個警告',
    event: '針對：拉取請求',
    dynamic: '針對：動態工作流程',
    adaptive: '正在以自適應強度審查',
    comments: '33 則留言中的 30 則',
    dependency: 'Dependabot 於 2026年11月25日偵測到',
    answered: '已在此儲存庫回答 1 個討論',
    clean: '— 此拉取請求變更的程式碼中沒有新警示',
    deprecated: 'Claude Example (fast) 已於 2026年11月30日淘汰'
  }
] as const

describe.each(LOCALES)('2026-12-01 PR、Actions、讨论与洞察补译（$name）', locale => {
  const matcher = createMatcher(locale.bundle)
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
    history.replaceState({}, '', '/')
  })

  function start(route: string): void {
    history.replaceState({}, '', route)
    const pages = detectPages(new URL('https://github.com' + route))
    translator = createTranslator({ matcher, host: window, resolvePages: () => pages })
    translator.start()
  }

  it.each(CASES)('%s：%s', (scope, source, cn, tw) => {
    const pages = detectPages(new URL('https://github.com' + ROUTES[scope]))
    expect(matcher.translate(source, pages)).toBe(locale.column === 2 ? cn : tw)
  })

  it.each(Object.keys(ROUTES))('%s 界面节点译出，Markdown 用户内容保持原文并可恢复', scope => {
    const rows = CASES.filter(row => row[0] === scope)
    const main = document.createElement('main')
    const user = document.createElement('div')
    user.className = 'markdown-body'
    for (const [, source] of rows) {
      const span = document.createElement('span')
      span.textContent = source
      main.appendChild(span)
      user.appendChild(span.cloneNode(true))
    }
    document.body.append(main, user)
    const original = document.body.innerHTML
    start(ROUTES[scope]!)
    expect([...main.children].map(node => node.textContent)).toEqual(rows.map(row => row[locale.column]))
    expect([...user.children].map(node => node.textContent)).toEqual(rows.map(row => row[1]))
    translator?.stop()
    expect(document.body.innerHTML).toBe(original)
  })

  it('只翻译 CI 状态后缀，保留任意用户作业名和未知事件标识', () => {
    const pages = detectPages(new URL('https://github.com' + ROUTES.pulls))
    for (const name of ['Build #42', 'Build Agent Image - Windows 2022', 'Run E2E Tests']) {
      expect(matcher.translate(name + ' succeeded', pages)).toBe(name + ' ' + locale.success)
      expect(matcher.translate(name, pages)).toBeUndefined()
    }
    expect(matcher.translate('0 errors / 0 warnings', pages)).toBe(locale.errors)
    expect(matcher.translate('on: pull_request', pages)).toBe(locale.event)
    expect(matcher.translate('on: repository_custom', pages)).toBeUndefined()
    expect(matcher.translate('Reviewing at adaptive effort', pages)).toBe(locale.adaptive)
  })

  it('触发事件在 Actions 与 PR 检查页一致，任意日期用共用日期格式化', () => {
    const pages = detectPages(new URL('https://github.com' + ROUTES.actions))
    expect(matcher.translate('on: dynamic', pages)).toBe(locale.dynamic)
    expect(matcher.translate('on: pull_request', pages)).toBe(locale.event)
    expect(matcher.translate('Dec 1, 2026 -', pages)).toBe('2026年12月1日 -')
    expect(matcher.translate('Nov 25, 2026 - Dec 1, 2026', pages)).toBe('2026年11月25日 - 2026年12月1日')
    expect(['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(source => matcher.translate(source, pages))).toEqual([
      '日',
      '一',
      '二',
      '三',
      '四',
      '五',
      '六'
    ])
  })

  it('洞察计数和依赖项日期不写死数字或日期', () => {
    const pages = detectPages(new URL('https://github.com' + ROUTES.insights))
    expect(matcher.translate('30 of 33 comments', pages)).toBe(locale.comments)
    expect(matcher.translate('Detected by dependabot on Nov 25, 2026', pages)).toBe(locale.dependency)
    expect(matcher.translate('Detected by dependabot on arbitrary-text', pages)).toBeUndefined()
  })

  it('讨论回答数量和更新日志里的模型日期可变化', () => {
    expect(
      matcher.translate('Answered 1 discussion in this repository', detectPages(new URL('https://github.com' + ROUTES.discussions)))
    ).toBe(locale.answered)
    expect(
      matcher.translate(
        'Claude Example (fast) deprecated on November 30, 2026',
        detectPages(new URL('https://github.com' + ROUTES.dashboard))
      )
    ).toBe(locale.deprecated)
  })

  it('带前导破折号的代码扫描检查描述按实际节点翻译', () => {
    document.body.innerHTML =
      '<main><span class="titleDescription__example" id="clean">— No new alerts in code changed by this pull request</span><div class="markdown-body"><p>No new alerts in code changed by this pull request</p></div></main>'
    start(ROUTES.pulls!)
    expect(document.getElementById('clean')?.textContent).toBe(locale.clean)
    expect(document.querySelector('.markdown-body')?.textContent).toBe('No new alerts in code changed by this pull request')
  })

  it('未找到配置的单数与复数摘要支持独立文本节点和前导状态槽位', () => {
    document.body.innerHTML = `<main>
      <span class="titleDescription__example" id="plain">1 configuration not found</span>
      <span class="titleDescription__example" id="dash">— 3 configurations not found</span>
      <span class="titleDescription__example" id="slot"><span></span> — 1 configuration not found</span>
      <div class="markdown-body" id="user">1 configuration not found</div>
    </main>`
    start(ROUTES.pulls!)
    const one = locale.column === 2 ? '未找到 1 个配置' : '找不到 1 個組態'
    const three = locale.column === 2 ? '未找到 3 个配置' : '找不到 3 個組態'
    expect(document.getElementById('plain')?.textContent).toBe(one)
    expect(document.getElementById('dash')?.textContent).toBe('— ' + three)
    expect(document.getElementById('slot')?.textContent).toBe(' — ' + one)
    expect(document.getElementById('user')?.textContent).toBe('1 configuration not found')
  })

  it('配置缺失警告整句保留槽位并覆盖单数、复数和未知说明反例', () => {
    const pages = detectPages(new URL('https://github.com' + ROUTES.pulls))
    for (const [count, suffix] of [
      [1, 'configuration present on {} was'],
      [3, 'configurations present on {} were']
    ] as const) {
      const source =
        '{}: Code scanning cannot determine the alerts introduced by this pull request, because ' + count + ' ' + suffix + ' not found:'
      expect(matcher.translateInline(patternKey(source), pages)).toBe(
        locale.column === 2
          ? '{}：代码扫描无法确定此拉取请求引入的警报，因为未找到 {} 上存在的 ' + count + ' 个配置：'
          : '{}：程式碼掃描無法判定此拉取請求引入的警示，因為找不到 {} 上存在的 ' + count + ' 個組態：'
      )
    }
    expect(matcher.translateInline(patternKey('{}: Custom security warning on {}'), pages)).toBeUndefined()
    expect(matcher.translateInline(patternKey('Actions workflow ({})'), pages)).toBe(
      locale.column === 2 ? '操作工作流（{}）' : '動作工作流程（{}）'
    )
  })

  it('GitHub 代码扫描检查的实际 Markdown 摘要可翻译，用户 Markdown 和代码保持原文', () => {
    const warning = `<strong>Warning</strong>: Code scanning cannot determine the alerts introduced by this pull request, because 1 configuration present on <code class="notranslate">refs/heads/main</code> was not found:`
    document.body.innerHTML = `<main>
      <section class="js-selected-check-run" aria-label="Check run summary">
        <div class="flex-auto min-width-0"><div id="check_run_123" class="js-socket-channel js-updatable-content">
          <div class="f5 tmp-mx-4 tmp-mb-4 tmp-py-3 border-bottom"><span class="text-bold" id="security-title">GitHub Advanced Security / zizmor</span></div>
          <div class="markdown-body f5 tmp-mb-4 tmp-mx-4">
            <h2 class="f3" id="summary-title">1 configuration not found</h2>
            <div class="ml-0"><p dir="auto" id="warning">${warning}</p>
              <h3 dir="auto" id="workflow">Actions workflow (<code class="notranslate">scan.yml</code>)</h3>
              <ul dir="auto"><li>❓<code class="notranslate" id="tool">sample-scan</code></li></ul>
              <p dir="auto"><a id="all-alerts" href="/octo-org/hello-world/security/code-scanning?query=pr%3A71+tool%3ATrivy+is%3Aopen">View all branch alerts</a>.</p>
            </div>
          </div>
        </div></div>
      </section>
      <div class="markdown-body" id="user-summary"><h2>No new alerts in code changed by this pull request</h2><p>${warning}</p></div>
    </main>`
    const original = document.body.innerHTML
    const ref = document.querySelector('#warning code')!
    const workflow = document.querySelector('#workflow code')!
    const user = document.getElementById('user-summary')!.innerHTML
    start('/octo-org/hello-world/pull/71/checks?check_run_id=123')
    expect(document.getElementById('security-title')?.textContent).toBe(
      locale.column === 2 ? 'GitHub 高级安全 / zizmor' : 'GitHub 進階安全性 / zizmor'
    )
    expect(document.getElementById('summary-title')?.textContent).toBe(locale.column === 2 ? '未找到 1 个配置' : '找不到 1 個組態')
    expect(document.getElementById('warning')?.textContent).toBe(
      locale.column === 2
        ? '警告：代码扫描无法确定此拉取请求引入的警报，因为未找到 refs/heads/main 上存在的 1 个配置：'
        : '警告：程式碼掃描無法判定此拉取請求引入的警示，因為找不到 refs/heads/main 上存在的 1 個組態：'
    )
    expect(document.getElementById('workflow')?.textContent).toBe(
      locale.column === 2 ? '操作工作流（scan.yml）' : '動作工作流程（scan.yml）'
    )
    expect(document.getElementById('all-alerts')?.textContent).toBe(locale.column === 2 ? '查看所有分支警报' : '查看所有分支警示')
    expect(document.querySelector('#warning code')).toBe(ref)
    expect(document.querySelector('#workflow code')).toBe(workflow)
    expect(document.getElementById('tool')?.textContent).toBe('sample-scan')
    expect(document.getElementById('user-summary')?.innerHTML).toBe(user)
    translator?.stop()
    expect(document.body.innerHTML).toBe(original)
  })

  it('GitHub 安全检查的无新增警报摘要和查看警报链接在原生容器内翻译', () => {
    document.body.innerHTML = `<main><section class="js-selected-check-run" aria-label="Check run summary">
      <div class="flex-auto min-width-0"><div id="check_run_123" class="js-socket-channel js-updatable-content">
        <div class="markdown-body f5 tmp-mb-4 tmp-mx-4">
          <h2 class="f3" id="clean-summary">No new alerts in code changed by this pull request</h2>
          <div class="ml-0"><p dir="auto"><a id="all-alerts" href="/octo-org/hello-world/security/code-scanning?query=pr%3A71+tool%3Azizmor+is%3Aopen">View all branch alerts</a>.</p></div>
        </div>
      </div></div>
    </section></main>`
    start('/octo-org/hello-world/pull/71/checks?check_run_id=123')
    expect(document.getElementById('clean-summary')?.textContent).toBe(locale.clean.slice(2))
    expect(document.getElementById('all-alerts')?.textContent).toBe(locale.column === 2 ? '查看所有分支警报' : '查看所有分支警示')
  })

  it('公共产品视图不翻译项目自定义视图名', () => {
    const pages = detectPages(new URL('https://github.com/orgs/octo-org/projects/1'))
    for (const source of ['Pending prioritization', 'Prioritized items', 'Rejected items'])
      expect(matcher.translate(source, pages)).toBeUndefined()
  })

  it('软件包复制提示在正常提示节点翻译', () => {
    document.body.innerHTML = '<main><span role="status" id="copied">Copied!</span><div class="markdown-body">Copied!</div></main>'
    start('/octo-org/hello-world/pkgs/container/example')
    expect(document.getElementById('copied')?.textContent).toBe(locale.name === '简体' ? '已复制！' : '已複製！')
    expect(document.querySelector('.markdown-body')?.textContent).toBe('Copied!')
  })

  it('动态追加安全摘要时译出，代码和作业名保持原文', () => {
    document.body.innerHTML = '<main id="content"></main>'
    start(ROUTES.pulls!)
    document.getElementById('content')!.innerHTML =
      '<div data-testid="for-you-item-title">Searching for the missing semicolon…</div><p>No new alerts in code changed by this pull request</p><code>on: pull_request</code><span class="commit-title">Build #42 succeeded</span>'
    translator?.flush()
    expect(document.querySelector('[data-testid="for-you-item-title"]')?.textContent).toBe(
      locale.name === '简体' ? '正在寻找丢失的分号…' : '正在尋找遺失的分號…'
    )
    expect(document.querySelector('p')?.textContent).toBe(locale.clean.slice(2))
    expect(document.querySelector('code')?.textContent).toBe('on: pull_request')
    expect(document.querySelector('.commit-title')?.textContent).toBe('Build #42 succeeded')
    expect(normalizeText(document.querySelector('p')?.textContent ?? '')).not.toContain('No new alerts')
  })
})
