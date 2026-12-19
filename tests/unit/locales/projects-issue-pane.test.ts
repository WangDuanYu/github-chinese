import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const PROJECT_VIEW = '/orgs/microsoft/projects/989/views/4'
const ISSUE_PANE = `${PROJECT_VIEW}?pane=issue&itemId=45353671&issue=microsoft%7Cautogen%7C737`
const BOARD = '/setube/github-chinese/issues?layout=board'

const PANE_CASES = [
  ['No date', '无日期', '無日期'],
  ['No type', '无类型', '無類型'],
  ['No milestone', '无里程碑', '無里程碑'],
  ['Relationships', '关系', '關係'],
  ['Development', '开发', '開發'],
  ['No branches or pull requests', '没有分支或拉取请求', '沒有分支或拉取請求'],
  ['Participants', '参与者', '參與者'],
  ['Not subscribed', '未订阅', '未訂閱'],
  ['Subscribed', '已订阅', '已訂閱'],
  ['Show 1 closed project', '显示 1 个已关闭的项目', '顯示 1 個已關閉的專案'],
  ["Please follow this repository's", '请遵守此存储库的', '請遵守此儲存庫的'],
  ['completed', '已完成', '完成'],
  ['removed', '删除了', '移除了'],
  ['added', '添加了', '新增了'],
  ['mentioned this in 3 pull requests', '在 3 个拉取请求中提及了此议题', '在 3 個拉取請求中提及了此議題'],
  ['mentioned this in 2 pull requests', '在 2 个拉取请求中提及了此议题', '在 2 個拉取請求中提及了此議題'],
  ['mentioned this in 3 issues', '在 3 个议题中提及了此议题', '在 3 個議題中提及了此議題'],
  ['mentioned this', '提及了此议题', '提及了此議題'],
  ['added this to', '将此议题添加到', '將此議題加入'],
  ['assigned', '分配给了', '將此議題指派給'],
  ['moved this to In Progress in', '将此议题移至 In Progress 于', '將此議題移至 In Progress 於'],
  ['changed the title', '更改了标题', '變更了標題']
] as const

const BOARD_CASES = [
  ['Sort Done by recency', '按最近时间排序已完成项', '依最近時間排序已完成項目'],
  ['On', '开', '開啟'],
  ['Off', '关', '關閉'],
  ['Created', '创建时间', '建立時間'],
  ['No matching fields', '没有匹配的字段', '沒有相符的欄位'],
  ['Sub-issues progress', '子议题进度', '子議題進度'],
  ['Stacked pull requests', '堆叠式拉取请求', '堆疊式拉取請求']
] as const

describe.each([
  { name: '简体', bundle: zhCN, expectedIndex: 1 as const, remaining: '还有 37 项' },
  { name: '繁体', bundle: zhTW, expectedIndex: 2 as const, remaining: '還有 37 個項目' }
])('Projects 内嵌议题与议题看板：$name', locale => {
  const matcher = createMatcher(locale.bundle)
  let translator: Translator | undefined
  const initialUrl = location.href

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
    history.replaceState({}, '', initialUrl)
  })

  function render(path: string, html: string): void {
    history.replaceState({}, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ matcher, host: window })
    translator.start()
  }

  it.each(PANE_CASES)('精确 issue pane 路由加载已有议题词条：%s', (source, cn, tw) => {
    expect(matcher.translate(source, detectPages(new URL(ISSUE_PANE, 'https://github.com')))).toBe(locale.expectedIndex === 1 ? cn : tw)
  })

  it('真实侧栏元数据结构译出并保护议题标题、正文及自定义视图名', () => {
    render(
      ISSUE_PANE,
      `<projects-v2 id="memex-root">
        <span class="viewNameText__3zlGDN selectedViewNameText__N_-MJJ" id="view">Priority Table</span>
        <div role="dialog">
          <h1 class="markdown-title" id="issue-title">No milestone</h1>
          <div class="markdown-body" id="body">Relationships</div>
          <div class="projectFieldMetadataContainer__GYnI7q issueFieldFormWrapper__zYNkTZ">
            <span class="issueFieldLabel__N54pYB">Target Date</span>
            <span class="issueFieldValueText__AruN-Y hasValue__08-mQf" id="date">No date</span>
          </div>
          <div class="headerContentWrapper__3ftOms">
            <div class="containerReadonly__MQ17xb"><h3 class="SectionHeaderTitle__dackeX headingReadonly__Oqs48-" id="relationships">Relationships</h3></div>
            <span class="emptyText__CeftUV" id="type">No type</span>
            <span class="emptyText__CeftUV" id="milestone">No milestone</span>
          </div>
          <span class="developmentHelpText__988LHi"><span id="development">No branches or pull requests</span></span>
          <button id="subscription">Not subscribed</button>
        </div>
      </projects-v2>`
    )
    for (const [id, row] of [
      ['date', PANE_CASES[0]],
      ['type', PANE_CASES[1]],
      ['milestone', PANE_CASES[2]],
      ['relationships', PANE_CASES[3]],
      ['development', PANE_CASES[5]],
      ['subscription', PANE_CASES[7]]
    ] as const) {
      expect(document.getElementById(id)?.textContent).toBe(row[locale.expectedIndex])
    }
    expect(document.getElementById('view')?.textContent).toBe('Priority Table')
    expect(document.getElementById('issue-title')?.textContent).toBe('No milestone')
    expect(document.getElementById('body')?.textContent).toBe('Relationships')
  })

  it('时间线剩余计数按完整标题合并且项目状态名保留原样', () => {
    render(
      ISSUE_PANE,
      '<h3 class="remainingItemsHeading__DW2RIn" id="remaining"><span data-testid="issue-timeline-load-more-count-load-top">37</span><span> remaining <span>items</span></span></h3>' +
        '<div class="timelineBodyContent__Uq4b9L" id="moved">moved this to In Progress in</div>'
    )
    expect(document.getElementById('remaining')?.textContent).toBe(locale.remaining)
    expect(document.getElementById('moved')?.textContent).toBe(PANE_CASES[20][locale.expectedIndex])
  })

  it('同一项目视图通过查询参数打开和关闭议题时更新词条作用域', () => {
    render(PROJECT_VIEW, '<button id="subscription">Not subscribed</button>')
    expect(document.getElementById('subscription')?.textContent).toBe('Not subscribed')
    history.replaceState({}, '', ISSUE_PANE)
    translator?.checkLocation()
    expect(document.getElementById('subscription')?.textContent).toBe(PANE_CASES[7][locale.expectedIndex])
    history.replaceState({}, '', PROJECT_VIEW)
    translator?.checkLocation()
    expect(document.getElementById('subscription')?.textContent).toBe('Not subscribed')
  })

  it.each(BOARD_CASES)('议题看板视图选项：%s', (source, cn, tw) => {
    render(BOARD, `<div role="dialog"><span id="field">${source}</span></div><div class="markdown-body">${source}</div>`)
    expect(document.getElementById('field')?.textContent).toBe(locale.expectedIndex === 1 ? cn : tw)
    expect(document.querySelector('.markdown-body')?.textContent).toBe(source)
  })
})
