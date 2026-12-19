import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from './helpers'

const PRODUCTS = [
  ['Usage', '使用情况', '使用量'],
  ['Actions', '操作', '動作'],
  ['Codespaces', '代码空间', '程式碼空間'],
  ['Advanced Security', '高级安全', '進階安全性'],
  ['Code Security AI Credits', '代码安全 AI 额度', '程式碼安全性 AI 點數'],
  ['Actions Linux', '操作 Linux', '動作 Linux'],
  ['Actions Cache Storage', '操作缓存存储', '動作快取儲存空間'],
  ['Actions Custom Image Storage', '操作自定义映像存储', '動作自訂映像儲存空間'],
  ['Actions Linux ARM', '操作 Linux ARM', '動作 Linux ARM'],
  ['Actions Windows ARM', '操作 Windows ARM', '動作 Windows ARM'],
  ['Actions Linux Advanced 2-core', '操作 Linux 高级 2 核', '動作 Linux 進階 2 核心'],
  ['Actions Windows Advanced 2-core', '操作 Windows 高级 2 核', '動作 Windows 進階 2 核心'],
  ['Actions Linux GPU 4-core', '操作 Linux GPU 4 核', '動作 Linux GPU 4 核心'],
  ['Actions Windows GPU 4-core', '操作 Windows GPU 4 核', '動作 Windows GPU 4 核心'],
  ['Actions Linux Slim', '操作 Linux 精简型', '動作 Linux 精簡型'],
  ['Actions macOS Large', '操作 macOS 大型', '動作 macOS 大型'],
  ['Actions macOS XLarge', '操作 macOS 超大型', '動作 macOS 超大型'],
  ['Codespaces prebuild storage', '代码空间预生成存储', '程式碼空間預先建置儲存空間'],
  ['Actions macOS 3-core', '操作 macOS 3 核', '動作 macOS 3 核心'],
  ['Actions storage', '操作存储', '動作儲存空間'],
  ['Codespaces compute 4-core', '代码空间计算 4 核', '程式碼空間的運算 4 核心'],
  ['Codespaces storage', '代码空间存储', '程式碼空間的儲存空間'],
  ['Actions Windows', '操作 Windows', '動作 Windows'],
  ['All other', '其他', '其他'],
  ['setube/ogame-vue-ts', 'setube/ogame-vue-ts', 'setube/ogame-vue-ts']
] as const
const DAY_VARIANTS = ['Tuesday, Dec 1, 2026', 'Tuesday, Dec 1 2026', 'Tuesday Dec 1, 2026', 'Tuesday Dec 1 2026'] as const
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const

/** 实际 Highcharts SVG tooltip 使用 foreignObject 包含 XHTML 表格，日期是 th 的单一文本节点。 */
function insertTooltip(root: Element, heading: string): void {
  root.innerHTML = '<svg class="highcharts-root"><g class="highcharts-label highcharts-tooltip"><foreignObject></foreignObject></g></svg>'
  // happy-dom 的 SVG innerHTML 不会在 foreignObject 切回 XHTML，按浏览器实际命名空间构造。
  const contents = document.createElementNS('http://www.w3.org/1999/xhtml', 'div')
  contents.innerHTML =
    '<table><tbody><tr><th colspan="2" id="tooltip-date">' +
    heading +
    '</th></tr>' +
    '<tr><td><span>●</span> Gross:</td><td><strong>$4.31</strong></td></tr>' +
    '<tr><td><span>●</span> Billed:</td><td><strong>$0.00</strong></td></tr>' +
    '<tr><td><span>●</span> Discount:</td><td><strong>$4.31</strong></td></tr>' +
    '</tbody></table>'
  root.querySelector('foreignObject')!.append(contents)
}

let translator: Translator | undefined
let originalHref: string
let originalTitle: string
beforeEach(() => {
  originalHref = location.href
  originalTitle = document.title
})
afterEach(() => {
  translator?.stop()
  translator = undefined
  document.body.innerHTML = ''
  document.title = originalTitle
  history.replaceState({}, '', originalHref)
})

describe.each([
  { language: 'zh-CN', bundle: zhCN, column: 1, usage: '使用情况', day: '2026年12月1日周二', nextDay: '2026年12月2日周三' },
  { language: 'zh-TW', bundle: zhTW, column: 2, usage: '使用量', day: '2026年12月1日週二', nextDay: '2026年12月2日週三' }
] as const)('$language 账单使用量日期的生产 DOM', locale => {
  function start(html: string, enabled = true): Translator {
    history.replaceState({}, '', '/settings/billing/usage')
    document.body.innerHTML =
      '<main><react-app app-name="billing-app" initial-path="/settings/billing/usage">' + html + '</react-app></main>'
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle), translateTime: enabled })
    translator.start()
    return translator
  }

  it.each(PRODUCTS)('%s 普通文本和点 aria-label 同时翻译，产品与仓库名保持正确', (source, cn, tw) => {
    const prefix = locale.column === 1 ? cn : tw
    start(
      DAY_VARIANTS.map(
        (date, i) =>
          '<div id="text-' +
          i +
          '">' +
          source +
          ' ' +
          date +
          '</div><svg class="highcharts-root"><path id="point-' +
          i +
          '" role="img" aria-label="' +
          source +
          ' ' +
          date +
          '"></path></svg>'
      ).join('')
    )
    DAY_VARIANTS.forEach((_, i) => {
      expect($('#text-' + i).textContent).toBe(prefix + ' ' + locale.day)
      expect($('#point-' + i).getAttribute('aria-label')).toBe(prefix + ' ' + locale.day)
    })
  })

  it('月度名称、年度说明和 UTC 说明翻译且年份与标点保留', () => {
    start(
      '<span id="month">Usage August 2026</span><span id="year" class="hintText__2LWivh" data-component="Text">Usage for 2026. </span><span id="utc" class="hintText__2LWivh" data-component="Text">Usage for 2025 (All times in UTC).</span>'
    )
    expect($('#month').textContent).toBe(locale.usage + ' 2026年8月')
    // 既有排版约定：译文以全角标点结尾时移除英文原文末尾的空白。
    expect($('#year').textContent).toBe('2026年的' + locale.usage + '。')
    expect($('#utc').textContent).toBe(
      locale.language === 'zh-CN' ? '2025年的使用情况（UTC 时间）。' : '2025年的使用量（所有時間皆為 UTC）。'
    )
  })

  it('真实图形点的金额无障碍名称全部翻译，美元金额原样保留', () => {
    const source = 'Usage Thursday, Jan 1 2026, Gross: $9.27 Billed: $0.00 Discount: $9.27.'
    start(
      '<svg class="highcharts-root"><g class="highcharts-series-group"><g class="highcharts-series"><path id="point" class="highcharts-point" role="img" aria-label="' +
        source +
        '"></path></g></g></svg>'
    )
    const label = $('#point').getAttribute('aria-label')!
    expect(label).toContain(locale.language === 'zh-CN' ? '2026年1月1日周四' : '2026年1月1日週四')
    expect(label).toContain(locale.usage)
    expect(label).not.toMatch(/Usage|Thursday|Jan|Gross|Billed|Discount/)
    expect(label.match(/\$[0-9]+[.][0-9]+/g)).toEqual(['$9.27', '$0.00', '$9.27'])
    expect(label).toContain(locale.language === 'zh-CN' ? '总额' : '總額')
    expect(label).toContain(locale.language === 'zh-CN' ? '计费' : '計費')
    expect(label).toContain('折扣')
    expect($('#point').getAttribute('role')).toBe('img')
    translator!.stop()
    expect($('#point').getAttribute('aria-label')).toBe(source)
  })

  it('关闭通用时间转换后账单局部日期规则仍生效', () => {
    start('<div id="tooltip">Usage Tuesday, Dec 1, 2026</div>', false)
    expect($('#tooltip').textContent).toBe(locale.usage + ' ' + locale.day)
  })

  it('表格日期列的独立星期日期及月份日期在关闭通用时间转换时仍翻译', () => {
    const cases = [
      ...DAY_VARIANTS.map(source => [source, locale.day]),
      ['Dec 1, 2026', '2026年12月1日'],
      ['Dec 1 2026', '2026年12月1日'],
      ['December 2026', '2026年12月']
    ]
    start(
      '<div data-testid="usage-table"><div data-testid="usage-table-rows">' +
        cases
          .map(
            ([source], i) =>
              '<div data-testid="usage-date-' +
              i +
              '"><div data-testid="identifier-td"><span id="date-' +
              i +
              '">' +
              source +
              '</span></div></div>'
          )
          .join('') +
        '</div></div>',
      false
    )
    const date = $('#date-0')
    cases.forEach(([source, expected], i) => expect.soft($('#date-' + i).textContent, source).toBe(expected))
    expect($('#date-0')).toBe(date)
    translator!.stop()
    cases.forEach(([source], i) => expect($('#date-' + i).textContent).toBe(source))
  })

  it('原生中文月份按年月排序，不更改完整日期、行标识符或仓库链接', () => {
    const html =
      '<div data-testid="usage-table"><div data-testid="usage-table-rows"><div data-testid="usage-date-2026-01"><div data-testid="identifier-td"><span id="native-month">1月 2026</span></div></div><div data-testid="usage-date-2026-12-01"><div data-testid="identifier-td"><span id="native-date">2026年12月1日</span></div><a id="repo" href="/setube/ogame-vue-ts">setube/ogame-vue-ts</a></div></div></div>'
    start(html)
    const root = $('[data-testid="usage-table"]')
    const month = $('#native-month')
    expect(month.textContent).toBe('2026年1月')
    translator!.flush()
    expect($('#native-month')).toBe(month)
    expect(month.textContent).toBe('2026年1月')
    expect($('#native-date').textContent).toBe('2026年12月1日')
    expect($('#repo').getAttribute('href')).toBe('/setube/ogame-vue-ts')
    expect($('#repo').textContent).toBe('setube/ogame-vue-ts')
    expect($('[data-testid="usage-date-2026-12-01"]')).toBeTruthy()
    translator!.stop()
    expect(root.outerHTML).toBe(html)
  })

  it('Highcharts 裸月份缩写在坐标轴翻译，节点和 SVG 结构保持原样', () => {
    start(
      '<svg class="highcharts-root"><g class="highcharts-xaxis-labels">' +
        MONTHS.map((month, i) => '<text id="month-' + i + '" x="' + i * 10 + '" y="30">' + month + '</text>').join('') +
        '</g></svg>'
    )
    const first = $('#month-0')
    MONTHS.forEach((_, i) => expect($('#month-' + i).textContent).toBe(i + 1 + '月'))
    expect(first.namespaceURI).toBe('http://www.w3.org/2000/svg')
    expect(first.getAttribute('x')).toBe('0')
    translator!.stop()
    MONTHS.forEach((month, i) => expect($('#month-' + i).textContent).toBe(month))
  })

  it('foreignObject 中真实表格 tooltip 晚插入和日期切换仍翻译，金额与节点不变', async () => {
    start('<div id="late"></div>')
    insertTooltip($('#late'), 'Usage August 2026')
    await settle()
    const heading = $('#tooltip-date')
    const foreignObject = document.querySelector('foreignObject')!
    const table = document.querySelector('table')!
    expect(heading.textContent).toBe(locale.usage + ' 2026年8月')
    expect(foreignObject.namespaceURI).toBe('http://www.w3.org/2000/svg')
    expect(table.namespaceURI).toBe('http://www.w3.org/1999/xhtml')
    expect(table.textContent).not.toMatch(/Gross|Billed|Discount/)
    expect(Array.from(table.querySelectorAll('strong'), e => e.textContent)).toEqual(['$4.31', '$0.00', '$4.31'])
    heading.firstChild!.textContent = 'Usage Tuesday, Dec 1, 2026'
    await settle()
    expect($('#tooltip-date')).toBe(heading)
    expect(heading.textContent).toBe(locale.usage + ' ' + locale.day)
    expect(document.querySelector('table')).toBe(table)
    translator!.stop()
    expect(heading.textContent).toBe('Usage Tuesday, Dec 1, 2026')
    expect(table.textContent).toContain('Gross:')
  })

  it('后加载和 React 日期变化持续翻译，停用后恢复最新英文来源', async () => {
    start('<div id="late"></div>')
    $('#late').innerHTML =
      '<div id="tooltip">Usage Tuesday, Dec 1, 2026</div><svg class="highcharts-root"><g class="highcharts-xaxis-labels"><text id="axis">Jan</text></g><path id="point" role="img" aria-label="Usage Tuesday, Dec 1 2026, Gross: $4.31 Billed: $0.00 Discount: $4.31."></path></svg>'
    const tooltip = $('#tooltip')
    const point = $('#point')
    await settle()
    expect(tooltip.textContent).toBe(locale.usage + ' ' + locale.day)
    expect(point.getAttribute('aria-label')).not.toMatch(/Usage|Tuesday|Gross|Billed|Discount|Dec/)
    tooltip.firstChild!.textContent = 'Usage Wednesday, Dec 2 2026'
    point.setAttribute('aria-label', 'Usage Wednesday, Dec 2 2026, Gross: $8.62 Billed: $0.00 Discount: $8.62.')
    $('#axis').firstChild!.textContent = 'Aug'
    await settle()
    expect($('#tooltip')).toBe(tooltip)
    expect($('#point')).toBe(point)
    expect(tooltip.textContent).toBe(locale.usage + ' ' + locale.nextDay)
    expect(point.getAttribute('aria-label')).toContain(locale.nextDay)
    expect(point.getAttribute('aria-label')).not.toMatch(/Usage|Wednesday|Gross|Billed|Discount|Dec/)
    expect($('#axis').textContent).toBe('8月')
    translator!.stop()
    expect(tooltip.textContent).toBe('Usage Wednesday, Dec 2 2026')
    expect(point.getAttribute('aria-label')).toBe('Usage Wednesday, Dec 2 2026, Gross: $8.62 Billed: $0.00 Discount: $8.62.')
    expect($('#axis').textContent).toBe('Aug')
  })

  it('用户 Markdown、代码、输入值与仓库名称不因日期规则被改写', () => {
    const source = 'Usage Tuesday, Dec 1, 2026'
    start(
      '<p id="ui">' +
        source +
        '</p><div class="markdown-body"><p id="markdown">' +
        source +
        '</p></div><h2 class="markdown-title" id="title">' +
        source +
        '</h2><pre><code id="code">' +
        source +
        '</code></pre><input id="input" value="' +
        source +
        '"><a id="repo" href="/setube/ogame-vue-ts">setube/ogame-vue-ts</a>'
    )
    expect($('#ui').textContent).toBe(locale.usage + ' ' + locale.day)
    for (const id of ['markdown', 'title', 'code']) expect($('#' + id).textContent).toBe(source)
    expect(($('input') as HTMLInputElement).value).toBe(source)
    expect($('#repo').textContent).toBe('setube/ogame-vue-ts')
    expect($('#repo').getAttribute('href')).toBe('/setube/ogame-vue-ts')
  })
})
