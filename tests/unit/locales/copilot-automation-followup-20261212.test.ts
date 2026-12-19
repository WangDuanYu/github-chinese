import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import automationCN from '../../../src/locales/zh-CN/copilot/automation'
import { zhTW } from '../../../src/locales/zh-TW'
import automationTW from '../../../src/locales/zh-TW/copilot/automation'

const locales = [
  { name: '简体中文', bundle: zhCN, automation: automationCN },
  { name: '繁體中文', bundle: zhTW, automation: automationTW }
] as const

describe.each(locales)('Copilot 自动化补充翻译（$name）', ({ bundle, automation }) => {
  const matcher = createMatcher(bundle)
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
  })

  it('自动化首页和新建表单中的每个词条均可由 Copilot 页面词典命中', () => {
    const entries = { ...automation.static, ...automation.scoped }
    for (const [source, expected] of Object.entries(entries)) {
      expect(matcher.translate(source, ['common', 'copilot'])).toBe(expected)
      expect(matcher.translate(source, ['common', 'repository', 'copilot'])).toBe(expected)
    }
  })

  it('设置、仪表板和 Copilot 会话入口按对应页面作用域命中', () => {
    const settings = [
      ['Free sessions use the Free plan limit.', '免费会话使用免费方案的额度上限。'],
      ['Filter comments by severity', '按严重性筛选评论'],
      ['Show all comments', '显示所有评论']
    ] as const
    const dashboard = [
      ['Improvements to GitHub Copilot usage reporting', 'GitHub Copilot 使用情况报告改进'],
      ['GPT-6.3 Astra in GitHub Copilot', 'GitHub Copilot 中的 GPT-6.3 Astra']
    ] as const
    const app = [
      ['Start a new session', '开始新会话'],
      ['Search sessions', '搜索会话'],
      ['Start a new session and it will appear here.', '开始新会话后，它会显示在这里。'],
      ['Download for Windows', '下载 Windows 版']
    ] as const
    const tw = bundle === zhTW
    for (const [source, expected] of settings) {
      const translated = matcher.translate(source, ['common', 'settings'])
      expect(translated).toBe(
        tw
          ? {
              'Free sessions use the Free plan limit.': '免費工作階段使用免費方案的額度上限。',
              'Filter comments by severity': '依嚴重性篩選留言',
              'Show all comments': '顯示所有留言'
            }[source]
          : expected
      )
    }
    for (const [source, expected] of dashboard) {
      expect(matcher.translate(source, ['common', 'dashboard'])).toBe(
        tw
          ? {
              'Improvements to GitHub Copilot usage reporting': 'GitHub Copilot 使用量報告改進',
              'GPT-6.3 Astra in GitHub Copilot': 'GitHub Copilot 中的 GPT-6.3 Astra'
            }[source]
          : expected
      )
    }
    for (const [source, expected] of app) {
      expect(matcher.translate(source, ['common', 'copilot'])).toBe(
        tw
          ? {
              'Start a new session': '開始新的工作階段',
              'Search sessions': '搜尋工作階段',
              'Start a new session and it will appear here.': '開始新的工作階段後，就會顯示在這裡。',
              'Download for Windows': '下載 Windows 版'
            }[source]
          : expected
      )
    }
  })

  it('仓库代码审查的严重性筛选词条限定在仓库设置页面', () => {
    const tw = bundle === zhTW
    const cases = [
      ['Filter comments by severity', tw ? '依嚴重性篩選留言' : '按严重性筛选评论'],
      [
        'Copilot labels each comment as high, medium, or low severity. High severity comments are always included.',
        tw
          ? 'Copilot 會將留言標示為高、中或低嚴重性。高嚴重性的留言一律會納入。'
          : 'Copilot 会将评论标记为高、中或低严重性。高严重性的评论始终会包含在内。'
      ],
      ['Show all comments', tw ? '顯示所有留言' : '显示所有评论'],
      ['Shows high, medium, and low severity comments', tw ? '顯示高、中、低嚴重性的留言' : '显示高、中、低严重性的评论'],
      ['Show medium and high', tw ? '顯示中和高嚴重性' : '显示中和高严重性'],
      ['Filters out low severity comments', tw ? '篩除低嚴重性的留言' : '筛除低严重性的评论'],
      ['Show high only', tw ? '只顯示高嚴重性' : '仅显示高严重性'],
      ['Filters out low and medium severity comments', tw ? '篩除低和中嚴重性的留言' : '筛除低和中严重性的评论']
    ] as const
    for (const [source, expected] of cases) {
      expect(matcher.translate(source, ['common', 'repository', 'repo-settings'])).toBe(expected)
    }
  })

  it('Customize、Agent secrets 和自动化中的动态提示按页面作用域命中', () => {
    const tw = bundle === zhTW
    const copilot = [
      ['Pick up where you left off', tw ? '繼續上次的工作' : '继续上次的工作'],
      ['Search available customizations', tw ? '搜尋可用的自訂項目' : '搜索可用的自定义项'],
      ['Remove Header name 1', tw ? '刪除標頭名稱 1' : '删除标头名称 1'],
      ['Remove', tw ? '移除' : '删除']
    ] as const
    const settings = [
      ['Personal MCP server secrets', tw ? '個人 MCP 伺服器機密' : '个人 MCP 服务器机密'],
      ['Enter a sample secret value', tw ? '輸入範例機密值' : '输入示例机密值'],
      ['Delete COPILOT_MCP_456', tw ? '刪除 COPILOT_MCP_456' : '删除 COPILOT_MCP_456'],
      ['Are you sure you want to delete COPILOT_MCP_456?', tw ? '確定要刪除 COPILOT_MCP_456 嗎？' : '确定要删除 COPILOT_MCP_456 吗？']
    ] as const
    const automation = [
      ['Remove Issue closed', tw ? '移除議題已關閉觸發條件' : '移除议题已关闭触发条件'],
      [
        'Runs when a sub-issue is added to a parent issue in this repository.',
        tw ? '在此儲存庫中將子議題新增至父議題時執行。' : '在此存储库中将子议题添加到父议题时运行。'
      ],
      ['Learn more in the API docs', tw ? '在 API 文件中進一步了解' : '在 API 文档中了解详情'],
      [
        'Convert to agentic workflow with the gh aw CLI tool',
        tw ? '使用 gh aw CLI 工具將此自動化轉換為智能體工作流程' : '使用 gh aw CLI 工具将此自动化转换为智能体工作流'
      ]
    ] as const
    for (const [source, expected] of copilot) expect(matcher.translate(source, ['common', 'copilot'])).toBe(expected)
    for (const [source, expected] of settings) expect(matcher.translate(source, ['common', 'settings'])).toBe(expected)
    for (const [source, expected] of automation) expect(matcher.translate(source, ['common', 'repository', 'copilot'])).toBe(expected)
  })

  it('自动化列表中的动态名称、组名、计数、按钮提示与周期摘要只翻译界面固定部分', () => {
    const tw = bundle === zhTW
    const cases = [
      ['Run now: User created automation', tw ? '立即執行：User created automation' : '立即运行：User created automation'],
      ['More options for User named group', tw ? 'User named group 的更多選項' : 'User named group 的更多选项'],
      ['Delete User named group?', tw ? '刪除 User named group？' : '删除 User named group？'],
      ['0 automations', tw ? '0 個自動化' : '0 个自动化'],
      ['27 automations', tw ? '27 個自動化' : '27 个自动化'],
      ['Weekly, Friday at GMT+8 17:00', tw ? '每週五 GMT+8 17:00' : '每周五 GMT+8 17:00']
    ] as const
    for (const [source, expected] of cases) {
      expect(matcher.translate(source, ['common', 'repository', 'copilot'])).toBe(expected)
    }

    // 名稱和描述在用户创建的自动化列表中是数据；只在建议卡片区域套用官方模板译名。
    document.body.innerHTML = `
      <main>
        <ul id="user-list"><li><span>User created automation</span><span>Detects spam and duplicates, assesses cloud agent suitability, and applies triage metadata</span></li></ul>
        <section class="Suggestions__fixture">
          <button><span>Triage incoming issues</span><span>Detects spam and duplicates, assesses cloud agent suitability, and applies triage metadata</span></button>
        </section>
      </main>`
    translator = createTranslator({ host: window, matcher, resolvePages: () => ['common', 'repository', 'copilot'] })
    translator.start()
    expect(document.querySelector('#user-list')?.textContent).toBe(
      'User created automationDetects spam and duplicates, assesses cloud agent suitability, and applies triage metadata'
    )
    expect(document.querySelector('.Suggestions__fixture')?.textContent?.trim()).toBe(
      tw
        ? '分類處理新議題偵測垃圾內容和重複議題、評估是否適合雲端代理，並套用分類中繼資料'
        : '分类处理新议题检测垃圾内容和重复议题，评估是否适合云端智能体，并应用分类元数据'
    )
  })

  it('计划编辑器仅翻译固定连接词与星期菜单，不改写用户提示中的同形文字', () => {
    const tw = bundle === zhTW
    document.body.innerHTML = `
      <main>
        <div class="cardDescriptionSlot__fixture"><span class="descriptionLine__fixture"><span>Runs</span><button>Weekly</button><span>at</span><button>17:00</button><span>on</span><button aria-expanded="true" data-telemetry-action="copilot.automation_form.open_schedule_day_menu">Friday</button></span></div>
        <p id="prompt">Review pull requests at 17:00 on Friday.</p>
        <div data-component="ActionMenu.Overlay"><button>Monday</button><button>Friday</button></div>
      </main>`
    translator = createTranslator({ host: window, matcher, resolvePages: () => ['common', 'repository', 'copilot'] })
    translator.start()
    expect(document.querySelector('.descriptionLine__fixture')?.textContent).toBe(
      tw ? '執行每週時間為17:00於週五' : '运行每周时间为17:00于周五'
    )
    expect(document.querySelector('#prompt')?.textContent).toBe('Review pull requests at 17:00 on Friday.')
    expect(document.querySelector('[data-component="ActionMenu.Overlay"]')?.textContent).toBe(tw ? '週一週五' : '周一周五')
  })

  it('React 注释分开的 No triggers yet 和 No tools yet 整句翻译', () => {
    document.body.innerHTML = '<p id="trigger">No<!-- --> triggers yet</p><p id="tool">No<!-- --> tools yet</p>'
    translator = createTranslator({
      host: window,
      matcher,
      resolvePages: () => ['common', 'repository', 'copilot']
    })
    translator.start()
    expect(document.querySelector('#trigger')?.textContent).toBe(bundle === zhTW ? '尚無觸發條件' : '尚无触发条件')
    expect(document.querySelector('#tool')?.textContent).toBe(bundle === zhTW ? '尚無工具' : '尚无工具')
  })

  it('Customize 动态标头删除提示覆盖 aria-label 和原生 Tooltip 文本', async () => {
    document.body.innerHTML = `
      <button id="remove-1" data-telemetry-action="copilot.key_value_fields.remove" aria-label="Remove Header name 1"></button>
      <button id="remove-7" data-telemetry-action="copilot.key_value_fields.remove" aria-label="Remove Header name 7"></button>
      <button aria-labelledby="header-remove-tip" data-telemetry-action="copilot.key_value_fields.remove"></button>
      <span id="header-remove-tip" data-component="Tooltip" aria-hidden="true" popover="auto">Remove Header name 12</span>`
    translator = createTranslator({
      host: window,
      matcher,
      resolvePages: () => ['common', 'copilot']
    })
    translator.start()
    expect(document.querySelector('#remove-1')?.getAttribute('aria-label')).toBe(bundle === zhTW ? '刪除標頭名稱 1' : '删除标头名称 1')
    expect(document.querySelector('#remove-7')?.getAttribute('aria-label')).toBe(bundle === zhTW ? '刪除標頭名稱 7' : '删除标头名称 7')
    const tip = document.querySelector('#header-remove-tip')!
    expect(tip.textContent).toBe(bundle === zhTW ? '刪除標頭名稱 12' : '删除标头名称 12')
    tip.firstChild!.textContent = 'Remove Header name 23'
    await new Promise(resolve => setTimeout(resolve, 0))
    expect(tip.textContent).toBe(bundle === zhTW ? '刪除標頭名稱 23' : '删除标头名称 23')
  })

  it('Customize 搜索结果、示例说明和自动化动态数量按变量翻译', () => {
    const tw = bundle === zhTW
    const copilot = ['common', 'copilot'] as const
    const cases = [
      [
        'Results for “000000” across all customizations.',
        tw ? '所有自訂項目中「000000」的搜尋結果。' : '所有自定义项中“000000”的搜索结果。'
      ],
      [
        'Results for “feature” across all customizations.',
        tw ? '所有自訂項目中「feature」的搜尋結果。' : '所有自定义项中“feature”的搜索结果。'
      ],
      ['No matching customizations', tw ? '沒有相符的自訂項目' : '没有匹配的自定义项'],
      ['No available customizations match “00”.', tw ? '沒有符合「00」的可用自訂項目。' : '没有符合“00”的可用自定义项。'],
      ['No available customizations match “MCP”.', tw ? '沒有符合「MCP」的可用自訂項目。' : '没有符合“MCP”的可用自定义项。'],
      [
        'and reference them by name with any required prefixes. For example,',
        tw ? '並使用名稱參照它們，並加上必要的前置詞。例如，' : '并使用名称引用它们，并添加所需的前缀。例如，'
      ],
      ['1 automation', tw ? '1 個自動化' : '1 个自动化'],
      ['27 automations', tw ? '27 個自動化' : '27 个自动化'],
      ['Add 1 to group', tw ? '將 1 個自動化新增至群組' : '将 1 个自动化添加到组'],
      ['Add 23 to group', tw ? '將 23 個自動化新增至群組' : '将 23 个自动化添加到组'],
      ['Remove 000', tw ? '移除 000' : '移除 000'],
      ['Remove 18', tw ? '移除 18' : '移除 18'],
      [
        'Create weekly changelog removed from the group',
        tw ? 'Create weekly changelog 已從群組中移除' : 'Create weekly changelog 已从组中移除'
      ],
      ['Renamed automation removed from the group', tw ? 'Renamed automation 已從群組中移除' : 'Renamed automation 已从组中移除']
    ] as const
    for (const [source, expected] of cases) expect(matcher.translate(source, copilot)).toBe(expected)
    expect(matcher.translate('Bearer $COPILOT_MCP_SECRET_NAME', copilot)).toBeUndefined()
  })

  it('自动化工具的动态移除提示翻译动作和工具名称', () => {
    const tools = [
      'List issues',
      'Search issues',
      'Create issue',
      'Update issue title',
      'Update issue body',
      'Update issue or PR assignees',
      'Update issue or PR labels',
      'Update issue or PR milestone',
      'Update issue type',
      'Update issue state',
      'Add sub-issue',
      'Remove sub-issue',
      'Reprioritize sub-issue',
      'List issue types',
      'List issue fields',
      'Set issue fields',
      'Add PR or issue comment',
      'Update PR or issue comment',
      'Hide PR or issue comment',
      'Unhide PR or issue comment',
      'Upload attachment',
      'Add issue or PR reaction',
      'Remove issue or PR reaction',
      'Add issue or PR comment reaction',
      'Remove issue or PR comment reaction',
      'Assign Copilot to issue',
      'Read PR',
      'List PRs',
      'Search PRs',
      'Create PR',
      'Update PR title',
      'Update PR body',
      'Update PR draft state',
      'Merge PR',
      'Request reviewers',
      'Create review',
      'Submit pending review',
      'Delete pending review',
      'Add PR review comment',
      'Resolve thread',
      'Unresolve thread',
      'Reply to PR review comment',
      'Hide PR review comment',
      'Unhide PR review comment',
      'Hide PR review',
      'Unhide PR review',
      'Add PR review comment reaction',
      'Remove PR review comment reaction',
      'List discussions',
      'Read discussion',
      'List discussion comments',
      'List discussion categories',
      'Create, update or delete discussion comment',
      'Get file',
      'Search code',
      'Commit and push changes',
      'List branches',
      'List commits',
      'Get commit',
      'List tags',
      'Get tag',
      'List workflows',
      'Get workflow',
      'Get job logs',
      'Retry workflow run',
      'List labels',
      'Get label',
      'List code scanning alerts',
      'Get code scanning alert',
      'Propose automation update',
      'Update automation',
      'List automations',
      'Get automation',
      'List automation revisions',
      'Get automation revision',
      'List available automation tools',
      'List available automation triggers'
    ]
    for (const name of tools) {
      expect(matcher.translate(`Remove ${name}`, ['common', 'repository', 'copilot'])).toBeDefined()
    }
    expect(matcher.translate('Remove List issues', ['common', 'repository', 'copilot'])).toBe(
      bundle === zhTW ? '移除「列出議題」工具' : '移除“列出议题”工具'
    )
  })

  it('自触发警告按实际触发器、工具和数量翻译', () => {
    const tw = bundle === zhTW
    const pages = ['common', 'repository', 'copilot'] as const
    const base =
      'It runs on "Pull request comment created" and can use "Add PR or issue comment", so each run can start another run until it\'s turned off or reaches a usage limit.'
    const expected = tw
      ? '它會在「已建立拉取請求留言」時執行，並可使用「新增拉取請求或議題留言」，因此每次執行都可能啟動另一次執行，直到停用自動化或達到使用量上限。'
      : '它会在“已创建拉取请求评论”时运行，并且可以使用“添加拉取请求或议题评论”，因此每次运行都可能启动另一次运行，直到停用自动化或达到用量上限。'
    expect(matcher.translate(base, pages)).toBe(expected)
    for (const count of [1, 3, 27]) {
      const source = `${base} It can also trigger itself through ${count} other ${count === 1 ? 'tool' : 'tools'}.`
      expect(matcher.translate(source, pages)).toBe(
        expected + (tw ? `它還可透過其他 ${count} 個工具觸發自身。` : `它还可以通过另外 ${count} 个工具触发自身。`)
      )
    }
    expect(
      matcher.translate(
        base.replace('Pull request comment created', 'Custom event').replace('Add PR or issue comment', 'Custom tool'),
        pages
      )
    ).toContain('Custom event')
    expect(
      matcher.translate(
        base.replace('Pull request comment created', 'Custom event').replace('Add PR or issue comment', 'Custom tool'),
        pages
      )
    ).toContain('Custom tool')
  })

  it('自动化详情中的 Created by 只在详情行内翻译', () => {
    document.body.innerHTML = `
      <main>
        <div class="Rows__fixture"><dl><dt>Created by</dt><dd>setube</dd></dl></div>
        <p id="unrelated">Created by</p>
      </main>`
    translator = createTranslator({ host: window, matcher, resolvePages: () => ['common', 'repository', 'copilot'] })
    translator.start()
    expect(document.querySelector('dt')?.textContent).toBe(bundle === zhTW ? '建立者' : '创建者')
    expect(document.querySelector('#unrelated')?.textContent).toBe('Created by')
  })

  it('Customize 目录状态只在可用连接器区域翻译', () => {
    document.body.innerHTML = `
      <main>
        <section class="section__fixture">
          <h2>Available</h2>
          <p class="description__fixture">GitHub verified MCP servers are currently in public preview</p>
          <button>Add server</button>
        </section>
        <p id="unrelated">Available</p>
        <h2>Connector</h2>
        <h3>No customizations installed</h3>
          <p id="empty-state-description">Customizations you add appear here. Browse the catalog to connect one.</p>
      </main>`
    translator = createTranslator({ host: window, matcher, resolvePages: () => ['common', 'copilot'] })
    translator.start()
    expect(document.querySelector('section h2')?.textContent).toBe(bundle === zhTW ? '可用' : '可用')
    expect(document.querySelector('.description__fixture')?.textContent).toBe(
      bundle === zhTW ? 'GitHub 驗證的 MCP 伺服器目前處於公開預覽階段' : 'GitHub 验证的 MCP 服务器目前处于公开预览阶段'
    )
    expect(document.querySelector('#unrelated')?.textContent).toBe('Available')
    expect(document.querySelector('main > h2')?.textContent).toBe(bundle === zhTW ? '連接器' : '连接器')
    expect(document.querySelector('main > h3')?.textContent).toBe(bundle === zhTW ? '尚未安裝自訂項目' : '尚未安装自定义项')
    expect(document.querySelector('#empty-state-description')?.textContent).toBe(
      bundle === zhTW ? '新增的自訂項目會顯示在這裡。瀏覽目錄以連接一個項目。' : '添加的自定义项会显示在这里。浏览目录以连接自定义项。'
    )
    expect(document.querySelector('section button')?.textContent).toBe(bundle === zhTW ? '新增伺服器' : '添加服务器')
  })

  it('Agent secrets 编辑词条与拆分的动态删除确认正确翻译并保留机密名', () => {
    const tw = bundle === zhTW
    document.body.innerHTML = `
      <div role="dialog">
        <h2>Edit secret</h2>
        <textarea placeholder="Enter a new value (optional)"></textarea>
        <p><span>Secret values are encrypted and cannot be viewed after they are saved.</span><span> Leave blank to keep the existing value.</span></p>
      </div>
      <div id="delete-confirm">Are you sure you want to delete <code>COPILOT_MCP_USER_SECRET</code>?</div>
      <p id="suffix">, followed by uppercase letters, numbers, or underscores.</p>`
    translator = createTranslator({ host: window, matcher, resolvePages: () => ['common', 'settings'] })
    translator.start()
    expect(document.querySelector('[role="dialog"] h2')?.textContent).toBe(tw ? '編輯機密' : '编辑机密')
    expect(document.querySelector('textarea')?.getAttribute('placeholder')).toBe(tw ? '輸入新值（選填）' : '输入新值（可选）')
    expect(document.querySelector('[role="dialog"] p')?.textContent).toBe(
      tw ? '機密值已加密，儲存後無法檢視。 留白以保留現有值。' : '机密值已加密，保存后无法查看。 留空以保留现有值。'
    )
    expect(document.querySelector('#delete-confirm')?.textContent).toBe(
      tw ? '確定要刪除 COPILOT_MCP_USER_SECRET 嗎？' : '确定要删除 COPILOT_MCP_USER_SECRET 吗？'
    )
    expect(document.querySelector('#delete-confirm code')?.textContent).toBe('COPILOT_MCP_USER_SECRET')
    expect(document.querySelector('#suffix')?.textContent).toBe(tw ? '，後接大寫字母、數字或底線。' : '，后接大写字母、数字或下划线。')
  })

  it('自动化模板名称只在选择菜单内翻译', () => {
    const tw = bundle === zhTW
    document.body.innerHTML = `
      <main>
        <div data-telemetry-action="copilot.automation_form.add_automation"><span>Add test coverage</span></div>
        <p id="user-content">Add test coverage</p>
      </main>`
    translator = createTranslator({ host: window, matcher, resolvePages: () => ['common', 'repository', 'copilot'] })
    translator.start()
    expect(document.querySelector('[data-telemetry-action]')?.textContent).toBe(tw ? '增加測試涵蓋率' : '增加测试覆盖率')
    expect(document.querySelector('#user-content')?.textContent).toBe('Add test coverage')
  })

  it('工作流提示翻译自然语言并保留 YAML 配置键', () => {
    document.body.innerHTML = `
      <main>
        <p class="fieldHint__fixture">Only run for workflows where the <code>name</code> in the workflow's YAML file matches this name.</p>
        <p id="field-workflow-hint">Choose "Any workflow" or enter <code>*</code> to match all workflows.</p>
        <p id="unrelated-name">name</p>
      </main>`
    translator = createTranslator({ host: window, matcher, resolvePages: () => ['common', 'repository', 'copilot'] })
    translator.start()
    expect(document.querySelector('.fieldHint__fixture')?.textContent).toBe(
      bundle === zhTW ? '僅對工作流程的 name 與其 YAML 檔案中的名稱相符時執行。' : '仅对工作流的 name 与其 YAML 文件中的名称相符时运行。'
    )
    expect(document.querySelector('#unrelated-name')?.textContent).toBe('name')
  })
})
