import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN/index'
import { zhTW } from '../../../src/locales/zh-TW/index'
import { settle } from '../core/helpers'

describe.each([
  ['简体', zhCN, '讨论', '议题', '拉取请求', '时间线', '数量', '已合并的 PR', '合并耗时中位数', '一周', '个 PR 已合并 · 196 个已创建'],
  ['繁体', zhTW, '討論', '議題', '拉取請求', '時間軸', '數量', '已合併的 PR', '合併耗時中位數', '一週', '個 PR 已合併 · 196 個已建立']
] as const)(
  '2026-11-29 Insights 反馈（%s）',
  (_locale, bundle, discussions, issues, pullRequests, timeline, quantity, merged, median, week, summary) => {
    const matcher = createMatcher(bundle)
    let translator: Translator | undefined

    afterEach(() => {
      translator?.stop()
      translator = undefined
      document.body.innerHTML = ''
    })

    function start(path: string): void {
      const pages = detectPages(new URL(`https://github.com/${path}`))
      translator = createTranslator({ matcher, host: window, resolvePages: () => pages })
      translator.start()
    }

    it('社区图的图例、坐标轴与数字日期译出，区域外比例保持原文', async () => {
      document.body.innerHTML = `
        <community-contributions-graph><div id="community-insights-contributions">
          <svg class="viz">
            <g><text class="legend-text">discussions</text><text class="legend-text">issues</text><text class="legend-text">pull requests</text></g>
            <text class="axis-label" id="timeline">Timeline</text><text class="axis-label" id="quantity">Quantity</text>
            <g class="tick-labels-x"><g class="tick"><text>10/29</text></g><g class="tick"><text>11/4</text></g><g class="tick"><text>02/29</text></g><g class="tick"><text>2/30</text></g></g>
          </svg>
        </div></community-contributions-graph>
        <p id="ratio">11/4</p><p id="outside">discussions</p>
        <svg class="viz"><text class="legend-text" id="other-svg">issues</text></svg>`
      start('setube/github-chinese/graphs/community')

      expect([...document.querySelectorAll('#community-insights-contributions .legend-text')].map(el => el.textContent)).toEqual([
        discussions,
        issues,
        pullRequests
      ])
      expect(document.querySelector('#timeline')?.textContent).toBe(timeline)
      expect(document.querySelector('#quantity')?.textContent).toBe(quantity)
      expect([...document.querySelectorAll('.tick text')].map(el => el.textContent)).toEqual(['10月29', '11月4', '2月29', '2/30'])
      expect(document.querySelector('#ratio')?.textContent).toBe('11/4')
      expect(document.querySelector('#outside')?.textContent).toBe('discussions')
      expect(document.querySelector('#other-svg')?.textContent).toBe('issues')
      const firstDate = document.querySelector('.tick text')!
      firstDate.textContent = '12/01'
      await settle()
      expect(firstDate.textContent).toBe('12月1')
      translator?.stop()
      expect(firstDate.textContent).toBe('12/01')
      expect(document.querySelector('#community-insights-contributions .legend-text')?.textContent).toBe('discussions')
    })

    it('微软项目图表覆盖全年月份与月日，用户系列名保持原文', () => {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      document.body.innerHTML = `
        <svg class="highcharts-root"><g class="highcharts-xaxis-labels">
          ${months.map(month => `<text>${month}</text><text>${month} 22</text>`).join('')}
        </g><g class="highcharts-legend-item"><text id="user-series">Nov</text></g></svg>
        <select id="picker-header-month" aria-label="Go to month">${months.map(month => `<option>${month}</option>`).join('')}</select>
        <p id="custom-field">May</p>`
      start('orgs/microsoft/projects/989/insights')
      expect([...document.querySelectorAll('.highcharts-xaxis-labels text')].map(el => el.textContent)).toEqual(
        months.flatMap((_, index) => [`${index + 1}月`, `${index + 1}月22日`])
      )
      expect(document.querySelector('#user-series')?.textContent).toBe('Nov')
      expect(document.querySelector('#custom-field')?.textContent).toBe('May')
      expect([...document.querySelectorAll('#picker-header-month option')].map(el => el.textContent)).toEqual(
        months.map((_, index) => `${index + 1} 月`)
      )
    })

    it('新仓库概览使用 insights 范围，吞吐量与合并耗时提示框支持分片', () => {
      expect(detectPages(new URL('https://github.com/crewAIInc/crewAI/insights'))).toContain('insights')
      document.body.innerHTML = `
        <p id="range">Nov 22 - Nov 28</p>
        <p><span id="count">33</span> <span id="summary">PRs merged · 196 opened</span></p>
        <svg class="highcharts-root"><g class="highcharts-tooltip"><foreignObject>
          <div xmlns="http://www.w3.org/1999/xhtml"><span id="date">Nov 23, 2026</span><br><span id="label">Median time to merge: </span><strong id="duration">1.97 days</strong></div>
        </foreignObject></g><g class="highcharts-axis"><text id="axis" class="highcharts-axis-title">PRs merged</text></g></svg>`
      start('crewAIInc/crewAI/insights')

      expect(document.querySelector('#range')?.textContent).toBe('11月22日 – 11月28日')
      expect(document.querySelector('#count')?.textContent).toBe('33')
      expect(document.querySelector('#summary')?.textContent).toBe(summary)
      expect(document.querySelector('#date')?.textContent).toBe('2026年11月23日')
      expect(document.querySelector('#label')?.textContent).toBe(`${median}：`)
      expect(document.querySelector('#duration')?.textContent).toBe(_locale === '繁体' ? '1.97 天' : '1.97天')
      expect(document.querySelector('#axis')?.textContent).toBe(merged)
    })

    it('单个贡献者周提示框覆盖跨年日期并在重绘后恢复', async () => {
      document.body.innerHTML =
        '<svg class="highcharts-root"><g class="highcharts-tooltip"><text id="week">week from Monday, Dec 1, 2025</text></g></svg>'
      start('setube/ogame-vue-ts/graphs/contributors')
      const label = document.querySelector('#week')!
      expect(label.textContent).toBe(`2025年12月1日星期一起的${week}`)
      label.textContent = 'week from Monday, Jan 26, 2026'
      await settle()
      expect(label.textContent).toBe(`2026年1月26日星期一起的${week}`)
      label.textContent = 'week from Monday, Nov 16, 2026'
      await settle()
      expect(label.textContent).toBe(`2026年11月16日星期一起的${week}`)
      translator?.stop()
      expect(label.textContent).toBe('week from Monday, Nov 16, 2026')
    })
  }
)
