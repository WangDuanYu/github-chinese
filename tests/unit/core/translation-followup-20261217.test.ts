import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from './helpers'

const uiCases = [
  ['/octocat/example/settings/pages', 'Your page would be published at', '你的页面将发布在', '你的頁面將發佈於'],
  [
    '/octocat/example/settings/pages',
    'Private pages are hosted on a dedicated subdomain.',
    '专用页面托管在专属子域名上。',
    '私人頁面託管於專用的子網域。'
  ],
  [
    '/octocat/example/settings/pages',
    "If you'd like to personalize the domain name, check out our documentation on",
    '如需自定义域名，请参阅文档',
    '若要自訂網域名稱，請參閱文件'
  ],
  ['/octocat/example/settings/pages', 'Customizing Your Domain', '自定义域名', '自訂網域'],
  [
    '/octocat/example/settings/pages',
    'If needed, please make sure to configure your site using the new subdomain.',
    '如有需要，请确保使用新的子域名配置站点。',
    '如有需要，請務必使用新的子網域設定網站。'
  ],
  ['/octocat/example/settings/pages', 'I understand, make this Page private', '我了解，将此页面设为专用', '我瞭解，將此頁面設為私人'],
  ['/octocat/example/settings/security_analysis', 'Unpublished', '未发布', '未發佈'],
  [
    '/octocat/example/settings/security_analysis',
    'Repository settings updated. This might take a while because CodeQL will perform a full scan of the repository.',
    '已更新存储库设置。CodeQL 将完整扫描存储库，因此可能需要一些时间。',
    '已更新儲存庫設定。CodeQL 將完整掃描儲存庫，因此可能需要一些時間。'
  ],
  [
    '/octocat/example/settings/security_analysis',
    'This repository has no available runner labels.',
    '此存储库没有可用的运行器标签。',
    '此儲存庫沒有可用的執行器標籤。'
  ],
  ['/octocat/example/settings/security_analysis', 'Expression cannot be blank', '表达式不能为空', '運算式不得空白'],
  [
    '/octocat/example/settings/security_analysis',
    'A pattern with this name already exists in this repository.',
    '此存储库已存在同名模式。',
    '此儲存庫已有同名模式。'
  ],
  ['/octocat/example/settings/security_analysis', 'Unpublished pattern', '未发布的模式', '未發佈的模式'],
  ['/octocat/example/settings/security_analysis', 'Dry run', '试运行', '試執行'],
  ['/octocat/example/settings/security_analysis', 'Total matches', '匹配总数', '符合項目總數'],
  [
    '/octocat/example/settings/security_analysis',
    'Expecting something? Try changing your secret format',
    '未得到预期结果？请尝试更改机密格式',
    '未得到預期結果？請嘗試變更機密格式'
  ],
  ['/octocat/example/settings/security_analysis', 'Discard this pattern', '丢弃此模式', '捨棄此模式'],
  [
    '/octocat/example/settings/security_analysis',
    'Once you discard this pattern, dry run results will be lost.',
    '丢弃此模式后，试运行结果将丢失。',
    '捨棄此模式後，試執行結果將遺失。'
  ],
  ['/octocat/example/settings/security_analysis', 'Discard pattern', '丢弃模式', '捨棄模式'],
  [
    '/octocat/example/settings/security_analysis',
    'Are you sure you want to discard this pattern?',
    '确定要丢弃此模式吗？',
    '確定要捨棄此模式嗎？'
  ],
  [
    '/octocat/example/settings/security_analysis',
    'Discarding this pattern will also discard its dry run results.',
    '丢弃此模式也会丢弃其试运行结果。',
    '捨棄此模式也會捨棄其試執行結果。'
  ],
  ['/octocat/example/settings/security_analysis', 'Yes, discard this pattern', '是，丢弃此模式', '是，捨棄此模式'],
  ['/octocat/example/settings/security_analysis', 'Showing all time activity.', '显示所有时间的活动。', '顯示所有時間的活動。'],
  ['/octocat/example/settings/security_analysis', 'View open alerts', '查看未解决的警报', '檢視未解決的警示'],
  ['/octocat/example/settings/security_analysis', 'View closed alerts', '查看已关闭的警报', '檢視已關閉的警示'],
  ['/octocat/example/settings/security_analysis', 'Closed as false positive', '已作为误报关闭', '已以誤判關閉'],
  ['/octocat/example/settings/security_analysis', 'View false positive alerts', '查看误报警报', '檢視誤判警示'],
  ['/octocat/example/settings/security_analysis', 'Push protection insights', '推送保护分析', '推送保護深入解析'],
  [
    '/octocat/example/settings/security_analysis',
    'Push protection is disabled. Enable it at the bottom of this page to view metrics.',
    '推送保护已禁用。请在此页底部启用以查看指标。',
    '推送保護已停用。請在此頁底部啟用以檢視計量。'
  ],
  ['/octocat/example/settings/security_analysis', 'Push Protection', '推送保护', '推送保護'],
  [
    '/octocat/example/settings/security_analysis',
    'Block commits containing this custom pattern. Learn more about push protection.',
    '阻止包含此自定义模式的提交。详细了解推送保护。',
    '封鎖含有此自訂模式的提交。深入瞭解推送保護。'
  ],
  [
    '/octocat/example/settings/security_analysis',
    'Block commits containing this custom pattern.',
    '阻止包含此自定义模式的提交。',
    '封鎖含有此自訂模式的提交。'
  ],
  ['/octocat/example/settings/security_analysis', 'Learn more about push protection.', '详细了解推送保护。', '深入瞭解推送保護。'],
  ['/octocat/example/settings/security_analysis', 'Publish changes', '发布更改', '發佈變更'],
  [
    '/octocat/example/settings/security_analysis',
    'Published. Any alerts no longer matching the updated pattern will be closed.',
    '已发布。不再匹配更新后模式的警报将被关闭。',
    '已發佈。不再符合更新後模式的警示將會關閉。'
  ],
  ['/octocat/example/settings/security_analysis', 'Settings updated', '设置已更新', '設定已更新'],
  ['/octocat/example/settings/security_analysis', 'All secrets blocked', '已阻止的所有机密', '已封鎖的所有機密'],
  [
    '/octocat/example/settings/security_analysis',
    'Blocks across all edits of this pattern',
    '此模式所有编辑版本的阻止次数',
    '此模式所有編輯版本的封鎖次數'
  ],
  ['/octocat/example/settings/security_analysis', 'Successful blocks', '成功阻止', '成功封鎖'],
  [
    '/octocat/example/settings/security_analysis',
    "Blocks not bypassed don't create alerts",
    '未被绕过的阻止不会创建警报',
    '未遭略過的封鎖不會建立警示'
  ],
  ['/octocat/example/settings/security_analysis', 'Bypassed alerts', '已绕过的警报', '已略過的警示'],
  [
    '/octocat/example/settings/security_analysis',
    'Are you sure you want to delete this pattern?',
    '确定要删除此模式吗？',
    '確定要刪除此模式嗎？'
  ],
  [
    '/octocat/example/settings/security_analysis',
    'custom pattern from this repository. If this pattern created alerts, choose whether to delete or close them.',
    '自定义模式。如果此模式创建过警报，请选择删除还是关闭这些警报。',
    '自訂模式。若此模式建立過警示，請選擇刪除或關閉這些警示。'
  ],
  [
    '/octocat/example/settings/security_analysis',
    'Delete all alerts associated with the pattern',
    '删除与此模式关联的所有警报',
    '刪除與此模式相關的所有警示'
  ],
  [
    '/octocat/example/settings/security_analysis',
    'Alerts will not be accessible, not appear in overview counts and will not be recoverable.',
    '警报将无法访问，不再计入概览数量，且无法恢复。',
    '警示將無法存取、不會計入總覽數量，且無法復原。'
  ],
  [
    '/octocat/example/settings/security_analysis',
    'Close alerts associated with the pattern as resolved',
    '将与此模式关联的警报关闭为已解决',
    '將與此模式相關的警示關閉為已解決'
  ],
  [
    '/octocat/example/settings/security_analysis',
    'Alerts will be accessible and appear in overview counts. You will no longer have the option to delete those alerts.',
    '警报仍可访问并计入概览数量。你将无法再删除这些警报。',
    '警示仍可存取並計入總覽數量。你將無法再刪除這些警示。'
  ],
  ['/octocat/example/settings/security_analysis', 'Yes, delete this pattern', '是，删除此模式', '是，刪除此模式'],
  ['/octocat/example/settings/hooks', 'Reference prefix has already been taken', '引用前缀已被使用', '參考前綴已被使用'],
  ['/octocat/example/security/secret-scanning', 'Search validity options', '搜索有效性选项', '搜尋有效性選項'],
  ['/octocat/example/security/secret-scanning', 'Search location options', '搜索位置选项', '搜尋位置選項'],
  ['/octocat/example/security/secret-scanning', 'Filter secret scanning alerts', '筛选机密扫描警报', '篩選機密掃描警示'],
  ['/octocat/example/issues/85', 'Checklist item options', '清单项选项', '核取清單項目選項'],
  ['/octocat/example/issues/85', 'More list item action bar', '更多操作', '更多動作'],
  ['/octocat/example/issues/85', 'You are assigned to and opened this issue', '你是此议题的受理人和创建者', '你是此議題的負責人與建立者'],
  ['/orgs/example/security/overview', 'Average age of open alerts', '未解决警报的平均存在时长', '未解決警示的平均存在時間'],
  [
    '/orgs/example/security/overview',
    'Total open alerts that were reopened during the period',
    '此期间重新打开的未解决警报总数',
    '此期間重新開啟的未解決警示總數'
  ],
  [
    '/orgs/example/security/overview',
    'Top 10 repositories and vulnerabilities that pose the biggest impact on your application security.',
    '对应用安全影响最大的前 10 个存储库和漏洞。',
    '對應用程式安全影響最大的前 10 個儲存庫和弱點。'
  ],
  ['/orgs/example/security/overview', 'SAST vulnerabilities', '静态应用程序安全测试漏洞', '靜態應用程式安全測試弱點'],
  ['/orgs/example/security/overview', 'Common Weakness Enumerator', '通用弱点枚举', '通用弱點列舉'],
  [
    '/orgs/example/security/overview',
    'Average age of closed alerts (excludes alerts closed as false positive)',
    '已关闭警报的平均存在时长（不含作为误报关闭的警报）',
    '已關閉警示的平均存在時間（不含以誤判關閉的警示）'
  ],
  [
    '/orgs/example/security/overview',
    'Percentage of closed alerts to newly created alerts',
    '已关闭警报与新建警报的百分比',
    '已關閉警示相對於新建警示的百分比'
  ],
  ['/orgs/example/security/overview', 'View All Branches CodeQL report', '查看所有分支的 CodeQL 报告', '檢視所有分支的 CodeQL 報告'],
  [
    '/orgs/example/security/overview',
    'Total CodeQL vulnerabilities fixed in pull requests before they are merged into the main branch',
    '在拉取请求合并到主分支前修复的 CodeQL 漏洞总数',
    '在拉取請求合併至主分支前修正的 CodeQL 弱點總數'
  ],
  [
    '/orgs/example/security/overview',
    'Total CodeQL vulnerabilities fixed with an accepted autofix out of all with a suggested autofix',
    '所有提供自动修复建议的 CodeQL 漏洞中通过采纳自动修复而修复的总数',
    '所有提供自動修正建議的 CodeQL 弱點中透過採用自動修正而修正的總數'
  ],
  ['/orgs/example/security/overview', 'Code scanning enabled', '已启用代码扫描', '已啟用程式碼掃描'],
  ['/dependency-insights', 'Loading licenses...', '正在加载许可证...', '正在載入授權...'],
  ['/dependency-insights', 'Loading licenses…', '正在加载许可证…', '正在載入授權…'],
  ['/dependency-insights', 'Licenses', '许可证', '授權']
] as const
describe.each([
  {
    bundle: zhCN,
    name: '简体',
    column: 2,
    states: ['待办池', '待办', '审查中'],
    types: ['任务', '缺陷', '功能'],
    labels: '无效, 依赖项, 2+'
  },
  {
    bundle: zhTW,
    name: '繁体',
    column: 3,
    states: ['待辦清單', '待辦', '審查中'],
    types: ['任務', '錯誤', '功能'],
    labels: '無效, 相依項目, 2+'
  }
])('12月17日后续翻译（$name）', locale => {
  let engine: Translator | undefined
  const matcher = createMatcher(locale.bundle)
  function start(path: string, html: string) {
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
  it.each(uiCases)('界面词条 %s %s', (path, source, cn, tw) => {
    start(path, '<p id="ui"></p><div class="markdown-body" id="user"></div>')
    $('#ui').textContent = source
    $('#user').textContent = source
    engine!.flush()
    expect($('#ui').textContent).toBe(locale.column === 2 ? cn : tw)
    expect($('#user').textContent).toBe(source)
  })
  const picker = (icon: string, text: string, id: string) =>
    '<button><div class="SharedPicker-module_ab_pickerContentContainer"><div class="SharedPicker-module_ab_leadingIconContainer">' +
    icon +
    '</div><div class="SharedPicker-module_ab_title"><div class="prc-Truncate-Truncate-abc" id="' +
    id +
    '" title="' +
    text +
    '"><span data-component="Text">' +
    text +
    '</span></div></div></div></button>'
  it('新版底部状态、类型与多标签摘要同步翻译正文和提示，停用恢复', () => {
    const sources = ['Backlog', 'Todo', 'In review']
    const types = ['Task', 'Bug', 'Feature', 'Custom type']
    const t = start(
      '/octocat/example/issues',
      '<div role="dialog">' +
        sources.map((s, i) => picker('<svg class="octicon octicon-issue-opened"></svg>', s, 'state-' + i)).join('') +
        types.map((s, i) => picker('<div class="IssueTypePicker-module_ab_issueTypeDot"></div>', s, 'type-' + i)).join('') +
        picker('<div class="LabelDots-module_ab_labelDotsContainer"><div></div><div></div></div>', 'invalid, dependencies, 2+', 'summary') +
        picker('<div class="LabelDots-module_ab_labelDotsContainer"><div></div></div>', 'enhancement', 'single') +
        '</div><div class="markdown-body">' +
        picker('<div class="IssueTypePicker-module_ab_issueTypeDot"></div>', 'Task', 'user-type') +
        '</div>'
    )
    sources.forEach((_, i) => expect($('#state-' + i).textContent).toBe(locale.states[i]))
    types.slice(0, 3).forEach((_, i) => {
      expect($('#type-' + i).textContent).toBe(locale.types[i])
      expect($('#type-' + i).getAttribute('title')).toBe(locale.types[i])
    })
    expect($('#type-3').textContent).toBe('Custom type')
    expect($('#summary').textContent).toBe(locale.labels)
    expect($('#summary').getAttribute('title')).toBe(locale.labels)
    expect($('#single').textContent).not.toBe('enhancement')
    expect($('#user-type').textContent).toBe('Task')
    t.stop()
    expect($('#summary').textContent).toBe('invalid, dependencies, 2+')
  })
  it('讨论默认类别建议翻译，类别与作者节点复用后重新判断', async () => {
    const names = ['Announcements', 'General', 'Ideas', 'Polls', 'Q&A', 'Show and tell', 'Security', 'question']
    start(
      '/octocat/example/discussions',
      '<input id="query" value="category:General"><ul id="discussions-search-combobox-results">' +
        names
          .map(
            (s, i) =>
              '<li role="option" data-type="filter-item" aria-label="' +
              s +
              ', autocomplete this category" data-value="' +
              s +
              '" id="option-' +
              i +
              '"><span class="ActionListItem-label" id="category-' +
              i +
              '">' +
              s +
              '</span></li>'
          )
          .join('') +
        '</ul>'
    )
    names.slice(0, 6).forEach((s, i) => expect($('#category-' + i).textContent).not.toBe(s))
    expect($('#category-6').textContent).toBe('Security')
    expect($('#category-7').textContent).toBe('question')
    $('#option-0').setAttribute('aria-label', 'Announcements, autocomplete this author')
    await settle()
    expect($('#category-0').textContent).toBe('Announcements')
    expect(($('#query') as HTMLInputElement).value).toBe('category:General')
    expect($('#option-1').getAttribute('data-value')).toBe('General')
  })
  it('项目搜索只在类型建议中翻译默认类型，节点改为作者后恢复', async () => {
    start(
      '/orgs/example/projects/3/views/1',
      '<input id="query" value="type:Task"><ul id="filter-bar-component-results">' +
        ['Task', 'Bug', 'Feature', 'Security']
          .map(
            (s, i) =>
              '<li role="option" aria-label="' +
              s +
              ', Type" id="option-' +
              i +
              '"><span data-component="ActionList.Item.Label" id="type-' +
              i +
              '">' +
              s +
              '</span></li>'
          )
          .join('') +
        '</ul>'
    )
    locale.types.forEach((s, i) => expect($('#type-' + i).textContent).toBe(s))
    locale.types.forEach((s, i) =>
      expect($('#option-' + i).getAttribute('aria-label')).toBe(s + '，' + (locale.name === '简体' ? '类型' : '類型'))
    )
    expect($('#type-3').textContent).toBe('Security')
    $('#option-0').setAttribute('aria-label', 'Task, Assignee')
    await settle()
    expect($('#type-0').textContent).toBe('Task')
    expect(($('#query') as HTMLInputElement).value).toBe('type:Task')
  })
  it('安全搜索下拉限定符、说明与取值译出，查询语法和动态值保留', () => {
    const sources = [
      'tool:',
      'rule:',
      'tag:',
      'autofilter:',
      'no:',
      'artifact-registry:jfrog-artifactory',
      'runtime-risk:sensitive-data',
      'resolution:false-positive',
      'sort:created-desc',
      'severity:medium',
      'has:secret-id',
      'location:commit-comments',
      'validity:active',
      'campaign:none',
      'assignee:octocat',
      'props.1:123'
    ]
    const t = start(
      '/orgs/example/security/alerts/secret-scanning',
      '<input id="query" value="props.1:123"><div id="menu">' +
        sources
          .map(
            (s, i) =>
              '<div class="js-navigation-item" role="option" data-action="navigation:focus:secret-scanning-filter#handleSuggestionNavigation" data-value="' +
              s +
              '" aria-label="' +
              s +
              (s === 'resolution:false-positive' ? ' False positive' : ' undefined') +
              '" id="option-' +
              i +
              '"><span class="text-bold" id="value-' +
              i +
              '">' +
              s +
              '</span></div>'
          )
          .join('') +
        '<div class="js-navigation-item" role="option" data-action="navigation:focus:secret-scanning-filter#handleSuggestionNavigation" data-value="is:"><span class="text-bold">is:</span><span class="autocomplete-text-qualifier" id="description">open, closed, publicly-leaked, multi-repository</span></div></div>'
    )
    sources.forEach((s, i) => {
      expect($('#value-' + i).textContent).not.toBe(s)
      expect($('#option-' + i).getAttribute('data-value')).toBe(s)
    })
    expect($('#value-14').textContent).toContain('octocat')
    expect($('#option-7').getAttribute('aria-label')).toBe(locale.name === '简体' ? '解决方式：误报，误报' : '解決方式：誤判，誤判')
    expect($('#value-15').textContent).toContain('123')
    expect($('#description').textContent).not.toBe('open, closed, publicly-leaked, multi-repository')
    expect(($('#query') as HTMLInputElement).value).toBe('props.1:123')
    t.stop()
    expect($('#value-15').textContent).toBe('props.1:123')
  })
})
