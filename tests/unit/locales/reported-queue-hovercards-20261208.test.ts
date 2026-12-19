import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher, normalizeText } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { settle } from '../core/helpers'

describe.each([
  { name: '简体', bundle: zhCN, cn: true },
  { name: '繁体', bundle: zhTW, cn: false }
])('队列、资料卡与动态面板（$name）', ({ bundle, cn }) => {
  let translator: Translator | undefined
  const matcher = createMatcher(bundle)
  const originalUrl = window.location.href
  const pick = (simplified: string, traditional: string) => (cn ? simplified : traditional)
  const element = (id: string) => document.getElementById(id)!
  const text = (id: string) => normalizeText(element(id).textContent!)

  function start(html: string, path: string): Translator {
    window.history.replaceState(null, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ host: window, matcher, translateTime: false })
    translator.start()
    return translator
  }

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    window.history.replaceState(null, '', originalUrl)
  })

  it('队列行保留作者与 PR 链接，并响应时间、预计耗时和必需检查数量更新', async () => {
    start(
      '<span class="opened-by"><a id="pr" href="/microsoft/vscode/pull/1">#1</a> opened and enqueued by ' +
        '<a id="user" class="user-mention" href="/octocat">octocat</a><span id="time">• enqueued 1 minute ago</span></span>' +
        '<span id="estimate">• Estimated merge in 16m 5s</span>' +
        '<span id="elapsed" class="f3 text-bold">17m 47s</span><pre id="duration-code">17m 47s</pre>' +
        '<div id="summary">2 expected and 1 successful required checks.</div>',
      '/microsoft/vscode/queue'
    )
    expect(text('pr')).toBe('#1')
    expect(text('user')).toBe('octocat')
    expect(text('time')).toBe(pick('• 1分钟前加入队列', '• 1 分鐘前加入佇列'))
    expect(text('estimate')).toBe(pick('• 预计 16分钟 5秒后合并', '• 預計 16 分鐘 5 秒後合併'))
    expect(text('elapsed')).toBe(pick('17分钟 47秒', '17 分鐘 47 秒'))
    expect(text('duration-code')).toBe('17m 47s')
    expect(text('summary')).toBe(pick('2 个必需检查等待报告和 1 个必需检查成功。', '2 項必要檢查等待回報和 1 項必要檢查成功。'))
    element('time').firstChild!.textContent = '• enqueued 12 minutes ago'
    element('estimate').textContent = '• Estimated merge in 2h 3m'
    element('elapsed').firstChild!.textContent = '2h 3m'
    element('summary').textContent = '1 expected and 2 successful required checks.'
    await settle()
    expect(text('time')).toBe(pick('• 12分钟前加入队列', '• 12 分鐘前加入佇列'))
    expect(text('estimate')).toBe(pick('• 预计 2小时 3分钟后合并', '• 預計 2 小時 3 分鐘後合併'))
    expect(text('elapsed')).toBe(pick('2小时 3分钟', '2 小時 3 分鐘'))
    expect(text('summary')).toBe(pick('1 个必需检查等待报告和 2 个必需检查成功。', '1 項必要檢查等待回報和 2 項必要檢查成功。'))
  })

  it('队列检查说明带破折号，保留自定义检查名称并在停用时还原', () => {
    const t = start(
      '<li class="merge-status-item"><div id="cla-row" class="col-10 css-truncate"><strong id="cla">license/cla</strong>' +
        '— All CLA requirements met.</div></li>' +
        '<li class="merge-status-item"><div id="proof-row" class="col-10 css-truncate"><strong id="proof">GitOps/GitHubPop</strong>' +
        '— Proof of presence</div></li>' +
        '<p class="markdown-body" id="body">— Proof of presence</p>',
      '/microsoft/vscode/queue'
    )
    expect(text('cla')).toBe('license/cla')
    expect(text('proof')).toBe('GitOps/GitHubPop')
    expect(text('cla-row')).toBe(pick('license/cla— 已满足所有 CLA 要求。', 'license/cla— 已滿足所有 CLA 要求。'))
    expect(text('proof-row')).toBe(pick('GitOps/GitHubPop— 在场证明', 'GitOps/GitHubPop— 在場證明'))
    expect(text('body')).toBe('— Proof of presence')
    t.stop()
    expect(text('proof-row')).toBe('GitOps/GitHubPop— Proof of presence')
  })

  it('资料卡在议题页异步加载时翻译首次创建提示与时区差', async () => {
    start('<div id="portal"></div>', '/microsoft/vscode/issues/352543')
    element('portal').innerHTML =
      '<div class="Popover"><span id="first">Opened this issue (their first ever)</span>' +
      '<span id="answered">Answered 1 discussion in this repository</span>' +
      '<span id="offset">- 20h behind</span><a id="name" class="user-mention" href="/behind">behind</a></div>'
    await settle()
    expect(text('first')).toBe(pick('打开了此议题（其第一个议题）', '建立了此議題（其第一個議題）'))
    expect(text('offset')).toBe(pick('- 慢 20小时', '- 慢 20 小時'))
    expect(text('name')).toBe('behind')
    expect(text('answered')).toBe(pick('在此存储库回答了 1 个讨论', '在此儲存庫回答了 1 個討論'))
    element('answered').firstChild!.textContent = 'Answered 6 discussions in this repository in the past month'
    await settle()
    expect(text('answered')).toBe(pick('过去一个月内在此存储库回答了 6 个讨论', '過去一個月內在此儲存庫回答了 6 個討論'))
  })

  it('举报说明跨维护者链接，讨论事件跨 Answer 链接，保持链接节点', () => {
    start(
      '<dialog open><p id="report">This content violates @<a id="maintainer" href="/community">community</a>\'s Code of Conduct and should be submitted to the maintainers of this repository for review.</p>' +
        '<p id="support">Contact GitHub Support about this user’s spammy or abusive behavior.</p></dialog>' +
        '<div class="discussion-event-timeline-item"><div class="TimelineItem-body" id="event">' +
        '<strong><a id="actor" class="author" data-hovercard-type="user" href="/octocat">octocat</a></strong> Marked ' +
        '<span>an <a id="answer" data-hovercard-type="discussion" href="#answer">Answer</a></span></div></div>',
      '/orgs/community/discussions/53140'
    )
    expect(text('report')).toContain(pick('此内容违反了', '此內容違反了'))
    expect(text('report')).toContain(pick('的行为准则', '的行為準則'))
    expect(element('maintainer').getAttribute('href')).toBe('/community')
    expect(text('support')).not.toContain('spammy')
    expect(text('event')).toContain(pick('标记了', '標記了'))
    expect(text('event')).not.toMatch(/\bMarked\b|\ban\b/)
    expect(element('answer').getAttribute('href')).toBe('#answer')
    expect(text('actor')).toBe('octocat')
  })

  it('活动页只放行原生全部分支选项，节点切换到分支名后保留原值', async () => {
    const t = start(
      '<button id="refs" data-telemetry-action="code_view.ref_selector.open" aria-label="Filter by branch: All branches">' +
        '<div class="ref-selector-button-text-container"><span id="all" class="RefSelectorText__DKi677">All branches</span></div></button>' +
        '<a id="branch" class="branch-name">All branches</a><p id="body" class="markdown-body">All branches</p>',
      '/microsoft/vscode/activity'
    )
    expect(text('all')).toBe('所有分支')
    expect(text('branch')).toBe('All branches')
    expect(text('body')).toBe('All branches')
    element('all').firstChild!.textContent = 'main'
    element('refs').setAttribute('aria-label', 'Filter by branch: main')
    await settle()
    expect(text('all')).toBe('main')
    element('refs').setAttribute('aria-label', 'Filter by branch: All branches')
    element('all').firstChild!.textContent = 'All branches'
    await settle()
    expect(text('all')).toBe('所有分支')
    t.stop()
    expect(text('all')).toBe('All branches')
  })

  it('PR 作者与 Copilot 之间的 with 和提交日期可翻译，正文与作者名受保护', () => {
    start(
      '<span id="authors"><a id="author" data-hovercard-type="user" href="/octocat">octocat</a> with ' +
        '<a id="copilot" data-hovercard-type="copilot" href="/apps/copilot-swe-agent">Copilot</a></span>' +
        '<button><span id="commit">Copilot committed on 2月16日</span></button>' +
        '<p class="markdown-body" id="body">with</p>',
      '/community/community/pull/187250/changes'
    )
    expect(text('authors')).toBe(pick('octocat 与 Copilot', 'octocat 與 Copilot'))
    expect(text('author')).toBe('octocat')
    expect(element('copilot').getAttribute('href')).toBe('/apps/copilot-swe-agent')
    expect(text('commit')).toBe(pick('Copilot 于 2月16日提交', 'Copilot 於 2月16日提交'))
    expect(text('body')).toBe('with')
  })

  it('任务工具固定标题只在工具按钮内翻译，用户输入保留原文', () => {
    const tool = 'Get details of GitHub Actions resources (workflows, workflow runs, jobs, and artifacts)'
    start(
      '<h1 id="title">Analyzing and fixing GitHub Actions workflow failure</h1>' +
        `<button data-telemetry-action="copilot.task.toggle_tool"><span id="tool">${tool}</span></button>` +
        `<code id="parameter">${tool}</code><div data-component="Banner.Description" id="cancel">The session was cancelled by the user.</div>`,
      '/community/community/tasks/d4c479ae-0ea7-4be1-9be0-38bff588fe95'
    )
    expect(text('title')).toBe(pick('分析并修复 GitHub 操作工作流故障', '分析並修正 GitHub Actions 工作流程故障'))
    expect(text('tool')).not.toContain('Get details')
    expect(text('parameter')).toBe(tool)
    expect(text('cancel')).toBe(pick('用户已取消此会话。', '使用者已取消此工作階段。'))
  })

  it('洞察说明同时支持 PR 单数、复数和独立的 merged 片段', () => {
    start(
      '<p id="full">PR merged · 2 opened</p><p><span>1 PR </span><span id="part">merged ·</span><span>2 opened</span></p>',
      '/community/community/insights'
    )
    expect(text('full')).toBe(pick('个 PR 已合并 · 2 个已创建', '個 PR 已合併 · 2 個已建立'))
    expect(text('part')).toBe(pick('已合并 ·', '已合併 ·'))
    expect(detectPages(new URL('https://github.com/community/community/insights'))).toContain('insights')
  })
})
