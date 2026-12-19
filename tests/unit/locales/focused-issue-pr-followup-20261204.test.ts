import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const element = (id: string): HTMLElement => document.getElementById(id)!

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    preview: '试用新的时间线',
    focused: '更聚焦的时间线',
    focusedDescription: '我们精简了时间线，让你专注于对话和重要更新。可在“活动”面板中查看和筛选完整的议题历史记录。',
    jump: '跳转到评论',
    viewInActivity: '在活动中查看',
    disable: '关闭时间线预览',
    expand: '展开所有评论',
    collapse: '折叠所有评论',
    see: '在评论中查看',
    menu: 'skube 的评论操作，2015年12月3日 21:31',
    remaining: '还有 114 项',
    line: '在 R58 行添加评论',
    guidelines: '请遵守此存储库的',
    noRepos: '没有匹配的存储库',
    approvals: '已获得 12 个批准',
    resolved: '57 条已解决的评论',
    checks: '1 个检查正在进行、28 个已跳过、1 个等待报告、23 个成功。',
    checkName: 'Build #20261204.1 (insider) 已成功但存在问题',
    attested: '由 @rzhao271 证明（Entra 登录）',
    requested: '已被请求审查',
    ready: '可供审查',
    left: '留下了评论',
    concurrency: '并发性',
    performance: '性能',
    categoryLabel: '并发性，123。已处理的评论。'
  },
  {
    name: '繁体',
    bundle: zhTW,
    preview: '試用新的時間軸',
    focused: '更聚焦的時間軸',
    focusedDescription: '我們精簡了時間軸，讓你專注於對話和重要更新。可在「活動」面板中查看和篩選完整的議題歷史記錄。',
    jump: '跳至留言',
    viewInActivity: '在活動中查看',
    disable: '關閉時間軸預覽',
    expand: '展開所有留言',
    collapse: '摺疊所有留言',
    see: '在留言中檢視',
    menu: 'skube 的留言動作，2015年12月3日 下午 9:31',
    remaining: '還有 114 個項目',
    line: '在第 R58 行新增留言',
    guidelines: '請遵守此儲存庫的',
    noRepos: '沒有符合的儲存庫',
    approvals: '已獲得 12 個批准',
    resolved: '57 條已解決的留言',
    checks: '1 項檢查進行中、28 項已略過、1 項等待回報、23 項成功。',
    checkName: 'Build #20261204.1 (insider) 已成功但存在問題',
    attested: '由 @rzhao271 證明（Entra 登入）',
    requested: '已被請求審查',
    ready: '可供審查',
    left: '留下了留言',
    concurrency: '並行性',
    performance: '效能',
    categoryLabel: '並行性，123。已處理的留言。'
  }
])('聚焦议题时间线和拉取请求漏译回归（$name）', locale => {
  let translator: Translator | undefined
  const matcher = createMatcher(locale.bundle)

  function start(html: string, route = '/microsoft/vscode/issues/519?panel=activity') {
    history.replaceState({}, '', route)
    document.body.innerHTML = html
    translator = createTranslator({ matcher, host: window, translateTime: true })
    translator.start()
    return translator
  }

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  it('新时间线按钮和真正的剩余条目标题可译，数字节点保留且动态刷新后重新翻译', () => {
    const t = start(
      '<button id=preview>Try the new timeline</button><button id=expand aria-label="Expand all comments">Expand all comments</button>' +
        '<button id=disable>Turn off Timeline preview</button>' +
        '<button id=collapse aria-label="Collapse all comments">Collapse all comments</button><button id=see>See in comments</button>' +
        '<h3 id=remaining data-component=Heading class=prc-Heading-Heading-sample><span id=count data-testid=issue-timeline-load-more-count-load-top>114</span><span> remaining items</span></h3>' +
        '<div class=markdown-body id=prose>Try the new timeline</div>'
    )
    const count = element('count')
    expect(element('preview').textContent).toBe(locale.preview)
    expect(element('disable').textContent).toBe(locale.disable)
    expect(element('expand').textContent).toBe(locale.expand)
    expect(element('collapse').textContent).toBe(locale.collapse)
    expect(element('expand').getAttribute('aria-label')).toBe(locale.expand)
    expect(element('collapse').getAttribute('aria-label')).toBe(locale.collapse)
    expect(element('see').textContent).toBe(locale.see)
    expect(element('remaining').textContent).toBe(locale.remaining)
    expect(element('count')).toBe(count)
    element('remaining').innerHTML = '<span data-testid=issue-timeline-load-more-count-load-top>987</span><span> remaining items</span>'
    t.flush()
    expect(element('remaining').textContent).toBe(locale.remaining.replace('114', '987'))
    expect(element('prose').textContent).toBe('Try the new timeline')
    t.stop()
    expect(element('remaining').textContent).toBe('987 remaining items')
    expect(element('preview').textContent).toBe('Try the new timeline')
  })

  it('议题活动面板的聚焦时间线说明与跳转评论操作可译', () => {
    start('<h2 id=focused>A more focused timeline</h2><p id=description>We’ve streamlined the timeline to focus on conversation and key updates. View and filter the full issue history in the Activity panel.</p><button id=jump aria-label="Jump to comment">Jump to comment</button><a id=view>View in activity</a>')
    expect(element('focused').textContent).toBe(locale.focused)
    expect(element('description').textContent).toBe(locale.focusedDescription)
    expect(element('jump').textContent).toBe(locale.jump)
    expect(element('jump').getAttribute('aria-label')).toBe(locale.jump)
    expect(element('view').textContent).toBe(locale.viewInActivity)
  })

  it('comment by 格式的操作名不会先被议题泛化规则抢译', () => {
    const source = 'Actions for comment by skube, 9:31 PM on December 3, 2015'
    const t = start(`<button id=menu aria-label="${source}">...</button>`)
    expect(element('menu').getAttribute('aria-label')).toBe(locale.menu)
    expect(element('menu').textContent).toBe('...')
    t.stop()
    expect(element('menu').getAttribute('aria-label')).toBe(source)
  })

  it('拉取请求差异页面装载所需词条，不依赖 commits 或 issues 作用域', () => {
    start(
      '<button id=line aria-label="Add a comment on line R58">+</button>' +
        "<p id=guidelines>Please follow this repository's</p><div id=repos>No repositories match</div>" +
        "<div class=markdown-body id=prose>Please follow this repository's</div>" +
        '<pre id=code>Add a comment on line R58</pre>',
      '/microsoft/vscode/pull/351887/changes/BASE..b43bbadb229f3a680463de273b0ba558afb659c4'
    )
    expect(element('line').getAttribute('aria-label')).toBe(locale.line)
    expect(element('guidelines').textContent).toBe(locale.guidelines)
    expect(element('repos').textContent).toBe(locale.noRepos)
    expect(element('prose').textContent).toBe("Please follow this repository's")
    expect(element('code').textContent).toBe('Add a comment on line R58')
  })

  it('批准、已解决评论和带句点的检查摘要支持动态数字，并保留 CI 名称和在场证明用户名', () => {
    start(
      '<span id=approvals>12 approvals received</span><span id=resolved>57 resolved comments</span>' +
        '<span id=checks>1 in progress, 28 skipped, 1 expected, 23 successful checks.</span>' +
        '<span id=checkName>Build #20261204.1 (insider) succeeded with issues</span>' +
        '<span id=attested>Attested by @rzhao271 (Entra sign-in)</span>' +
        '<span id=requested>has been requested to review</span><span id=ready>ready-for-review</span><span id=left>left comments</span>' +
        '<div class=markdown-body id=prose>Build #20261204.1 (insider) succeeded with issues</div>',
      '/microsoft/vscode/pull/351887?panel=timeline'
    )
    for (const id of ['approvals', 'resolved', 'checks', 'checkName', 'attested', 'requested', 'ready', 'left'] as const) {
      expect(element(id).textContent, id).toBe(locale[id])
    }
    expect(element('prose').textContent).toBe('Build #20261204.1 (insider) succeeded with issues')
  })

  it('洞察类别名称和 Highcharts 无障碍名称保持一致，正文不译', () => {
    start(
      '<react-app app-name=copilot-metrics-insights-repo><svg class=highcharts-root><g class=highcharts-xaxis-labels>' +
        '<text id=concurrency>Concurrency</text><text id=performance>Performance</text></g>' +
        '<path id=categoryLabel role=img aria-label="Concurrency, 123. Addressed comments."></path></svg></react-app>' +
        '<div class=markdown-body id=prose>Concurrency Performance</div>',
      '/microsoft/vscode/insights'
    )
    expect(element('concurrency').textContent).toBe(locale.concurrency)
    expect(element('performance').textContent).toBe(locale.performance)
    expect(element('categoryLabel').getAttribute('aria-label')).toBe(locale.categoryLabel)
    expect(element('prose').textContent).toBe('Concurrency Performance')
  })
})
