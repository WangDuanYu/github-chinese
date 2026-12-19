import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from '../core/helpers'

const SVG_NS = 'http://www.w3.org/2000/svg'
const XHTML_NS = 'http://www.w3.org/1999/xhtml'
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const
const AI_USAGE = '/settings/billing/ai_usage?period=4&group=7&customer=15387909&chart_selection=2&view=time'

/** Highcharts 的真实 foreignObject 内切换为 XHTML，而非 SVG 命名空间的 div。 */
function tooltip(month: string) {
  const group = document.createElementNS(SVG_NS, 'g')
  group.setAttribute('class', 'highcharts-label highcharts-tooltip')
  group.setAttribute('aria-hidden', 'true')
  const foreignObject = document.createElementNS(SVG_NS, 'foreignObject')
  const contents = document.createElementNS(XHTML_NS, 'div')
  contents.setAttribute('data-z-index', '1')
  contents.innerHTML =
    '<div style="font-size: 12px; margin-bottom: 8px;"></div><div>Included usage: <strong>$1.58</strong></div><div>Overage: <strong>$0.00</strong></div>'
  const header = contents.firstElementChild!
  header.textContent = month
  foreignObject.append(contents)
  group.append(foreignObject)
  return { group, foreignObject, contents, header }
}

describe.each([
  { language: '简体', bundle: zhCN },
  { language: '繁体', bundle: zhTW }
])('账单每月图表的真实悬浮提示（$language）', locale => {
  const matcher = createMatcher(locale.bundle)
  let translator: Translator | undefined
  let originalHref: string

  beforeEach(() => {
    originalHref = location.href
  })

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState(null, '', originalHref)
  })

  function fixture(monthView = true): SVGSVGElement {
    history.replaceState(null, '', monthView ? AI_USAGE : AI_USAGE.replace('view=time', 'view=models'))
    document.body.innerHTML =
      '<main><react-app app-name="billing-app"><button data-telemetry-action="billing.ai_usage.view_time" aria-pressed="' +
      monthView +
      '">Months</button><div id="chart"></div></react-app></main>'
    const svg = document.createElementNS(SVG_NS, 'svg')
    svg.setAttribute('class', 'highcharts-root')
    $('#chart').append(svg)
    return svg
  }

  function start(translateTime = true): void {
    translator = createTranslator({ host: window, matcher, translateTime })
    translator.start()
  }

  it('12 个月份在 SVG 内的 XHTML 标题翻译，节点和金额保持不变', () => {
    const svg = fixture()
    const tips = MONTHS.map(tooltip)
    for (const tip of tips) svg.append(tip.group)
    const nodes = tips.map(tip => tip.header.firstChild)
    const money = [...svg.querySelectorAll('strong')]
    start()
    tips.forEach((tip, i) => {
      expect(tip.foreignObject.namespaceURI).toBe(SVG_NS)
      expect(tip.contents.namespaceURI).toBe(XHTML_NS)
      expect(tip.header.namespaceURI).toBe(XHTML_NS)
      expect(tip.header.textContent).toBe(i + 1 + '月')
      expect(tip.header.firstChild).toBe(nodes[i])
    })
    expect(money.map(node => node.textContent)).toEqual(Array(12).fill(['$1.58', '$0.00']).flat())
    expect([...svg.querySelectorAll('strong')]).toEqual(money)
    translator!.stop()
    expect(tips.map(tip => tip.header.textContent)).toEqual(MONTHS)
    expect(money.map(node => node.textContent)).toEqual(Array(12).fill(['$1.58', '$0.00']).flat())
  })

  it.each([true, false])('时间开关为 %s 时，异步提示、节点更新和重建均翻译，停用恢复最新月份', async enabled => {
    const svg = fixture()
    start(enabled)
    const tip = tooltip('Dec')
    svg.append(tip.group)
    await settle()
    const node = tip.header.firstChild as Text
    expect(tip.header.textContent).toBe('12月')
    node.data = 'Nov'
    await settle()
    expect(tip.header.textContent).toBe('11月')
    expect(tip.header.firstChild).toBe(node)
    tip.header.textContent = 'Aug'
    await settle()
    expect(tip.header.textContent).toBe('8月')
    expect([...tip.contents.querySelectorAll('strong')].map(item => item.textContent)).toEqual(['$1.58', '$0.00'])
    translator!.stop()
    expect(tip.header.textContent).toBe('Aug')
  })

  it('模型视图中的同名分类不当作月份', () => {
    const svg = fixture(false)
    const tip = tooltip('Nov')
    svg.append(tip.group)
    start()
    expect(tip.header.textContent).toBe('Nov')
  })

  it('相同 style 的普通 div 和 Markdown 中的图表不翻译', () => {
    fixture()
    const ordinary = document.createElement('div')
    ordinary.setAttribute('style', 'font-size: 12px; margin-bottom: 8px;')
    ordinary.textContent = 'Nov'
    const markdown = document.createElement('div')
    markdown.className = 'markdown-body'
    const svg = document.createElementNS(SVG_NS, 'svg')
    svg.setAttribute('class', 'highcharts-root')
    const tip = tooltip('Dec')
    svg.append(tip.group)
    markdown.append(svg)
    $('react-app').append(ordinary, markdown)
    start()
    expect(ordinary.textContent).toBe('Nov')
    expect(tip.header.textContent).toBe('Dec')
  })
})
