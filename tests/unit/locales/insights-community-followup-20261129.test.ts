import { afterEach, describe, expect, it } from 'vitest'
import { isChartDate } from '../../../src/core/chart-date'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { formatDate } from '../../../src/locales/zh-CN/helpers'
import { zhCN } from '../../../src/locales/zh-CN/index'
import { zhTW } from '../../../src/locales/zh-TW/index'
import { texts } from '../core/helpers'

const DESCRIPTION =
  'Understand how Copilot code review is working in this repository: how often it reviews pull requests, which feedback developers address, and which comment categories appear most often. Address rate metrics are automated estimates and exclude comments the evaluator could not classify, so treat comparisons as directional rather than causal.'
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const ORIGINAL_URL = location.href

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    created: (count: string) => `已创建 ${count} 个议题`,
    heading: '如何使用这些洞察',
    description:
      '了解 Copilot 代码审查在此存储库中的工作情况：审查拉取请求的频率、开发者处理了哪些反馈，以及最常出现的评论类别。处理率指标为自动估算值，不包括评估程序无法分类的评论，因此比较结果只能作为趋势参考而非因果依据。',
    learn: '了解 Copilot 代码审查',
    unsaved: '视图有未保存的更改'
  },
  {
    name: '繁体',
    bundle: zhTW,
    created: (count: string) => `已建立 ${count} 個議題`,
    heading: '如何使用這些見解',
    description:
      '瞭解 Copilot 程式碼檢閱在此存放庫中的運作情形：檢閱拉取請求的頻率、開發人員處理了哪些意見反應，以及最常出現的留言類別。處理率計量為自動估算值，不包含評估工具無法分類的留言，因此比較結果僅可作為趨勢參考而非因果依據。',
    learn: '瞭解 Copilot 程式碼檢閱',
    unsaved: '檢視有未儲存的變更'
  }
])('社区日期、洞察说明与看板反馈（$name）', expected => {
  const matcher = createMatcher(expected.bundle)
  const pages = detectPages(new URL('https://github.com/setube/github-chinese/graphs/community'))
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
    history.replaceState(null, '', ORIGINAL_URL)
  })

  function start(html: string, path = '/setube/github-chinese/graphs/community'): Translator {
    history.replaceState(null, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ matcher, host: window, resolvePages: () => detectPages(new URL(location.href)) })
    translator.start()
    return translator
  }

  function shown(id: string): string {
    return document.getElementById(id)!.textContent!
  }

  it.each(MONTHS.map((month, index) => [month, index + 1] as const))('完整月份 %s 的无逗号日期使用公共日期格式', (month, index) => {
    const source = `${month} 16 2026`
    expect(matcher.translate(source, pages)).toBe(formatDate(2026, index, 16))
    expect(isChartDate(source)).toBe(true)
  })

  it.each([
    ['0', 'issues'],
    ['1', 'issue'],
    ['5', 'issues'],
    ['1,234', 'issues']
  ] as const)('社区 %s %s created 保留计数', (count, issue) => {
    expect(matcher.translate(`${count} ${issue} created`, pages)).toBe(expected.created(count))
  })

  it.each(['November 16 2026 release', 'In November 16 2026', 'November notes 2026', '5 issues created yesterday', 'many issues created'])(
    '不匹配用户文字或不完整句型 %s',
    source => {
      expect(matcher.translate(source, pages)).toBeUndefined()
    }
  )

  it('社区图提示框在初次显示、重绘及停用时保留正确的日期和计数', () => {
    const t = start(`<svg class="highcharts-root"><g class="highcharts-tooltip">
      <text><tspan id="date">November 16 2026</tspan><tspan id="count">5 issues created</tspan></text>
    </g></svg>`)
    expect(shown('date')).toBe(formatDate(2026, 11, 16))
    expect(shown('count')).toBe(expected.created('5'))
    document.getElementById('date')!.textContent = 'December 1 2026'
    document.getElementById('count')!.textContent = '1 issue created'
    t.flush()
    expect(shown('date')).toBe(formatDate(2026, 12, 1))
    expect(shown('count')).toBe(expected.created('1'))
    t.stop()
    expect(shown('date')).toBe('December 1 2026')
    expect(shown('count')).toBe('1 issue created')
  })

  it('完整月份的 Highcharts 截断日期使用 title 翻译，停用后恢复', () => {
    const t = start(`<svg class="highcharts-root"><g class="highcharts-xaxis-labels">
      <text id="label"><title>November 16 2026</title>November…</text>
    </g></svg>`)
    const label = document.getElementById('label')!
    expect(texts(label).join('')).not.toMatch(/[A-Za-z]/)
    expect(texts(label).join('')).toMatch(/…$/)
    expect(label.querySelector('title')!.textContent).toBe(formatDate(2026, 11, 16))
    t.stop()
    expect(texts(label)).toEqual(['November…'])
    expect(label.querySelector('title')!.textContent).toBe('November 16 2026')
  })

  it('Markdown、代码、显式退出区和用户 SVG 中的日期与计数保持原文', () => {
    start(`<div class="markdown-body" id="markdown">November 16 2026<span>5 issues created</span></div>
      <pre id="code">November 16 2026<span>5 issues created</span></pre>
      <div translate="no" id="ignored">November 16 2026<span>5 issues created</span></div>
      <svg><text id="custom">November 16 2026</text><text id="custom-count">5 issues created</text></svg>`)
    for (const id of ['markdown', 'code', 'ignored']) expect(shown(id)).toBe('November 16 20265 issues created')
    expect(shown('custom')).toBe('November 16 2026')
    expect(shown('custom-count')).toBe('5 issues created')
  })

  it('存储库洞察说明保留帮助链接，停用后完整恢复', () => {
    const t = start(
      `<section><h2 id="heading">How to use these insights</h2>
      <p id="description">${DESCRIPTION}</p>
      <a id="learn" href="https://docs.github.com/copilot">Learn about Copilot code review</a></section>`,
      '/microsoft/autogen/insights'
    )
    expect(shown('heading')).toBe(expected.heading)
    expect(shown('description')).toBe(expected.description)
    expect(shown('learn')).toBe(expected.learn)
    expect(document.getElementById('learn')!.getAttribute('href')).toBe('https://docs.github.com/copilot')
    t.stop()
    expect(shown('heading')).toBe('How to use these insights')
    expect(shown('description')).toBe(DESCRIPTION)
    expect(shown('learn')).toBe('Learn about Copilot code review')
  })

  it.each(['/issues', '/setube/github-chinese/issues', '/orgs/microsoft/projects/989'])(
    '看板 %s 未保存提示同时翻译文字与无障碍名称',
    path => {
      const t = start('<button id="unsaved" aria-label="View has unsaved changes">View has unsaved changes</button>', path)
      expect(shown('unsaved')).toBe(expected.unsaved)
      expect(document.getElementById('unsaved')!.getAttribute('aria-label')).toBe(expected.unsaved)
      t.stop()
      expect(shown('unsaved')).toBe('View has unsaved changes')
      expect(document.getElementById('unsaved')!.getAttribute('aria-label')).toBe('View has unsaved changes')
    }
  )
})

describe('图表完整月份日期白名单边界', () => {
  it.each(['November', 'November 2026', 'November 16, 2026', 'September 16 2026', 'Sept 16 2026'])('支持完整月份或标准缩写 %s', source => {
    expect(isChartDate(source)).toBe(true)
  })

  it.each(['November milestone', 'November 16 2026 release', 'November roadmap 2026', 'November 16 - December 1'])(
    '拒绝用户分类或非日期 %s',
    source => {
      expect(isChartDate(source)).toBe(false)
    }
  )
})
