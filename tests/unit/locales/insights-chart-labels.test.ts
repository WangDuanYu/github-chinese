import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN/index'
import { zhTW } from '../../../src/locales/zh-TW/index'
import { settle } from '../core/helpers'

describe.each([
  ['简体', zhCN, '频率', '贡献', '所在周', '周起始于'],
  ['繁体', zhTW, '頻率', '貢獻', '所在週', '週起始於']
] as const)('insights 图表标题与日期（%s）', (_locale, bundle, frequency, contributions, week, weekStart) => {
  let translator: Translator | undefined
  const matcher = createMatcher(bundle)

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
  })

  function start(path = 'graphs/code-frequency'): void {
    const pages = detectPages(new URL(`https://github.com/setube/ogame-vue-ts/${path}`))
    translator = createTranslator({ matcher, host: window, resolvePages: () => pages })
    translator.start()
  }

  it.each(['graphs/code-frequency', 'graphs/contributors'])('只翻译 %s 中的可视坐标轴标题', path => {
    document.body.innerHTML = `
      <svg class="highcharts-root">
        <g class="highcharts-axis highcharts-yaxis">
          <text id="frequency" class="highcharts-axis-title">Frequency</text>
          <text id="contributions" class="highcharts-axis-title"><tspan>Contributions</tspan></text>
        </g>
        <text id="other-chart-text">Frequency</text>
      </svg>
      <p id="outside">Frequency</p>
      <svg><text id="other-svg" class="highcharts-axis-title">Contributions</text></svg>`
    start(path)

    expect(document.querySelector('#frequency')?.textContent).toBe(frequency)
    expect(document.querySelector('#contributions')?.textContent).toBe(contributions)
    expect(document.querySelector('#other-chart-text')?.textContent).toBe('Frequency')
    expect(document.querySelector('#outside')?.textContent).toBe('Frequency')
    expect(document.querySelector('#other-svg')?.textContent).toBe('Contributions')
  })

  it('真实横轴的年月、月日以及导航器描边副本都复用日期规则', () => {
    document.body.innerHTML = `
      <svg class="highcharts-root">
        <g class="highcharts-axis-labels highcharts-xaxis-labels">
          <text id="month-year">Jan 2026</text>
          <text id="month-day">Sep 7</text>
        </g>
        <g class="highcharts-axis-labels highcharts-xaxis-labels highcharts-navigator-xaxis">
          <text id="navigator"><tspan class="highcharts-text-outline">Apr 2026<tspan x="267.8" dy="0">&#8203;</tspan></tspan>Apr 2026</text>
        </g>
      </svg>`
    start('graphs/contributors?from=2025-12-07T00%3A00%3A00.000Z&to=2026-11-29T00%3A00%3A00.000Z')

    expect(document.querySelector('#month-year')?.textContent).toBe('2026年1月')
    expect(document.querySelector('#month-day')?.textContent).toBe('9月7日')
    expect(document.querySelector('#navigator')?.textContent).toBe('2026年4月\u200b2026年4月')
    expect(document.querySelector('#navigator tspan tspan')?.getAttribute('x')).toBe('267.8')
  })

  it('图表提示框中的周日期支持 Highcharts 的重复空白', () => {
    document.body.innerHTML = `
      <svg class="highcharts-root"><g class="highcharts-tooltip">
        <foreignObject><div xmlns="http://www.w3.org/1999/xhtml"><table><tbody>
          <tr><th id="week">Week of  7 Dec, 2025</th></tr>
          <tr><td>Additions</td><td><strong id="value">26027</strong></td></tr>
        </tbody></table></div></foreignObject>
      </g></svg>`
    start()

    expect(document.querySelector('#week')?.textContent).toBe(`2025年12月7日${week}`)
    expect(document.querySelector('#value')?.textContent).toBe('26027')
  })

  it('重新绘制后重译，停用时还原最新的轴标题和日期', async () => {
    document.body.innerHTML = `
      <svg class="highcharts-root">
        <g class="highcharts-axis"><text id="axis" class="highcharts-axis-title">Frequency</text></g>
        <g class="highcharts-xaxis-labels"><text id="date">Jan 2026</text></g>
        <g class="highcharts-tooltip"><text id="week">Week of 7 Dec, 2025</text></g>
      </svg>`
    start()
    const axis = document.querySelector('#axis')!
    const date = document.querySelector('#date')!
    const heading = document.querySelector('#week')!
    axis.textContent = 'Contributions'
    date.textContent = 'Nov 2026'
    heading.textContent = 'Week of 29 Nov, 2026'
    await settle()

    expect(axis.textContent).toBe(contributions)
    expect(date.textContent).toBe('2026年11月')
    expect(heading.textContent).toBe(`2026年11月29日${week}`)
    translator?.stop()
    expect(axis.textContent).toBe('Contributions')
    expect(date.textContent).toBe('Nov 2026')
    expect(heading.textContent).toBe('Week of 29 Nov, 2026')
  })

  it('周标题兼容本地化日期和独立的日期元素', () => {
    document.body.innerHTML = `
      <svg class="highcharts-root"><g class="highcharts-tooltip">
        <foreignObject><div xmlns="http://www.w3.org/1999/xhtml"><table><tbody>
          <tr><th id="localized">Week of 2026年12月6日</th></tr>
          <tr><th id="split">Week of <span id="date">2026年12月6日</span></th></tr>
          <tr><th id="prefix">Week of</th></tr>
        </tbody></table></div></foreignObject>
      </g></svg>`
    const date = document.querySelector('#date')!
    start('graphs/contributors')

    expect(document.querySelector('#localized')?.textContent).toBe(`2026年12月6日${week}`)
    expect(document.querySelector('#split')?.textContent).toBe(`${weekStart} 2026年12月6日`)
    expect(document.querySelector('#prefix')?.textContent).toBe(weekStart)
    expect(document.querySelector('#date')).toBe(date)
    translator!.stop()
    expect(document.querySelector('#split')?.textContent).toBe('Week of 2026年12月6日')
  })

  it('其他页面的同形坐标轴标题与非日期周标题保持原文', () => {
    document.body.innerHTML = '<svg class="highcharts-root"><text class="highcharts-axis-title" id="axis">Frequency</text></svg>'
    start('issues')
    expect(document.querySelector('#axis')?.textContent).toBe('Frequency')
    const pages = ['common', 'repository', 'insights'] as const
    expect(matcher.translate('Week of feature-freeze', pages)).toBeUndefined()
    expect(matcher.translate('Week of 7 Dec, 2025 notes', pages)).toBeUndefined()
  })
})
