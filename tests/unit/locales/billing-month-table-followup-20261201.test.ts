import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from '../core/helpers'

const MONTHS = [
  ['Jan', 'January'],
  ['Feb', 'February'],
  ['Mar', 'March'],
  ['Apr', 'April'],
  ['May', 'May'],
  ['Jun', 'June'],
  ['Jul', 'July'],
  ['Aug', 'August'],
  ['Sep', 'September'],
  ['Oct', 'October'],
  ['Nov', 'November'],
  ['Dec', 'December']
] as const
const AI_USAGE = '/settings/billing/ai_usage?period=4&group=7&customer=15387909&chart_selection=2&view=time'
const USAGE = '/settings/billing/usage?period=4&group=0&customer=15387909'
const MONTH_VIEW = '<button data-telemetry-action="billing.ai_usage.view_time" aria-pressed="true">Months</button>'

/** 图表的“以数据表格查看”弹窗实采结构，通过 Portal 渲染在 billing-app 之外。 */
function aiChartTablePortal(values: readonly string[]): string {
  return (
    '<div id="__primerPortalRoot__"><div data-component="Portal"><div data-component="Dialog" role="dialog" aria-modal="true" aria-labelledby="monthly-usage-title"><h1 data-component="Dialog.Title" id="monthly-usage-title">Monthly usage</h1><div data-component="Dialog.Body" class="ChartCardDialogBody__ee9D09"><div data-component="Table.Container" class="ChartCardTableContainer__kZesLx prc-DataTable-TableContainer-hn0p3"><div data-component="ScrollableRegion"><table data-component="Table" role="table" class="Table prc-DataTable-Table-7ux1n"><thead data-component="Table.Head"><tr><th scope="col" data-component="Table.Header">Category</th><th scope="col" data-component="Table.Header">Included usage</th><th scope="col" data-component="Table.Header">Overage</th></tr></thead><tbody data-component="Table.Body">' +
    values
      .map(
        (value, i) =>
          `<tr data-component="Table.Row" role="row"><th id="portal-month-${i}" class="TableCell prc-DataTable-TableCell-Fk4ve" scope="row" role="rowheader" data-component="Table.Cell">${value}</th><td data-component="Table.Cell" role="cell">158.33</td><td data-component="Table.Cell" role="cell">0.00</td></tr>`
      )
      .join('') +
    '</tbody></table></div></div></div></div></div></div>'
  )
}

/** AI 使用情况使用原生 table / td，与使用情况明细的 div 行结构不同。 */
function aiTable(values: readonly string[]): string {
  return (
    '<table class="userTable__0pxYhd" data-testid="usage-table"><tbody data-testid="usage-table-rows">' +
    values
      .map(
        (value, i) =>
          '<tr class="userTableRow__m8lVip"><td class="userTableIdentifierCell__rzcBGK" data-testid="identifier-td" id="month-' +
          i +
          '">' +
          value +
          '</td><td class="userTableNumericCell__QsiZHS">158.33</td><td class="userTableSpendCell__g_o0bR">$0.00</td></tr>'
      )
      .join('') +
    '</tbody></table>'
  )
}

/** 使用情况明细的原生中文只翻译了月份，仍保留英文年月顺序。 */
function usageTable(values: readonly string[]): string {
  return (
    '<div data-testid="usage-table"><div data-testid="usage-table-rows">' +
    values
      .map(
        (value, i) =>
          '<div data-testid="usage-date-2026-' +
          String(i + 1).padStart(2, '0') +
          '"><div class="identifierCell__ReFFls identifierCellExpandable__CyeTpn" data-testid="identifier-td"><span id="month-' +
          i +
          '">' +
          value +
          '</span></div></div>'
      )
      .join('') +
    '</div></div>'
  )
}

describe.each([
  { language: '简体', bundle: zhCN, utc: '（所有时间均为 UTC）' },
  { language: '繁体', bundle: zhTW, utc: '（所有時間均為 UTC）' }
])('账单月份表格和年度 UTC 补漏（$language）', locale => {
  let translator: Translator | undefined
  let originalHref: string
  const matcher = createMatcher(locale.bundle)

  beforeEach(() => {
    originalHref = location.href
  })

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState(null, '', originalHref)
  })

  function start(html: string, path = AI_USAGE, translateTime = true, portal = ''): Translator {
    history.replaceState(null, '', path)
    document.body.innerHTML = '<main><react-app app-name="billing-app">' + html + '</react-app></main>' + portal
    translator = createTranslator({ host: window, matcher, translateTime })
    translator.start()
    return translator
  }

  it.each(['缩写', '全称'] as const)('AI 使用表的 12 个月份%s与年份翻译且节点、数量和金额不变', form => {
    const sources = MONTHS.map(pair => pair[form === '缩写' ? 0 : 1] + ' 2026')
    const t = start(aiTable(sources))
    const table = $('table')
    const first = $('#month-0')
    sources.forEach((_, i) => expect($('#month-' + i).textContent).toBe('2026年' + (i + 1) + '月'))
    expect(first.tagName).toBe('TD')
    expect(Array.from(table.querySelectorAll('.userTableNumericCell__QsiZHS'), e => e.textContent)).toEqual(Array(12).fill('158.33'))
    expect(Array.from(table.querySelectorAll('.userTableSpendCell__g_o0bR'), e => e.textContent)).toEqual(Array(12).fill('$0.00'))
    t.flush()
    expect($('#month-0')).toBe(first)
    expect($('table')).toBe(table)
    t.stop()
    sources.forEach((source, i) => expect($('#month-' + i).textContent).toBe(source))
  })

  it('AI 使用表中的裸月份仅在日期标识列翻译', () => {
    const source = aiTable(MONTHS.map(pair => pair[0]))
    const t = start(source + '<p id="ordinary">Jan</p>')
    MONTHS.forEach((_, i) => expect($('#month-' + i).textContent).toBe(i + 1 + '月'))
    expect($('#ordinary').textContent).toBe('Jan')
    t.stop()
    MONTHS.forEach((pair, i) => expect($('#month-' + i).textContent).toBe(pair[0]))
  })

  it.each(['缩写', '全称'] as const)('AI 每月图表的 Portal 数据表格翻译 12 个月份%s，数值与节点不变', form => {
    const sources = MONTHS.map(pair => pair[form === '缩写' ? 0 : 1])
    const original = aiChartTablePortal(sources)
    const t = start(MONTH_VIEW + '<p id="ordinary">Jan</p>', AI_USAGE, true, original)
    const table = $('#__primerPortalRoot__ table')
    const cells = Array.from(table.querySelectorAll('th[scope="row"]'))
    expect(table.closest('react-app')).toBeNull()
    expect(cells.map(cell => cell.textContent)).toEqual(MONTHS.map((_, i) => i + 1 + '月'))
    expect(Array.from(table.querySelectorAll('td'), cell => cell.textContent)).toEqual(Array(12).fill(['158.33', '0.00']).flat())
    expect($('#ordinary').textContent).toBe('Jan')
    t.stop()
    expect($('#__primerPortalRoot__ table')).toBe(table)
    expect(Array.from(table.querySelectorAll('th[scope="row"]'))).toEqual(cells)
    expect(cells.map(cell => cell.textContent)).toEqual(sources)
  })

  it.each([true, false])('月份弹窗晚于页面打开和单元格更新也翻译，时间开关为 %s 时均能还原', async enabled => {
    const t = start(MONTH_VIEW, AI_USAGE, enabled)
    const outside = document.createElement('div')
    document.body.append(outside)
    outside.innerHTML = aiChartTablePortal(['Jan', 'Feb'])
    await settle()
    const first = $('#portal-month-0')
    const node = first.firstChild as Text
    expect(first.textContent).toBe('1月')
    expect($('#portal-month-1').textContent).toBe('2月')
    node.data = 'Jun'
    await settle()
    expect(first.firstChild).toBe(node)
    expect(first.textContent).toBe('6月')
    t.stop()
    expect(first.textContent).toBe('Jun')
    expect($('#portal-month-1').textContent).toBe('Feb')
  })

  it('仅切换视图按钮状态并复用 Portal 表格节点时也重新判断月份', async () => {
    const t = start(MONTH_VIEW.replace('aria-pressed="true"', 'aria-pressed="false"'), AI_USAGE, true, aiChartTablePortal(['Jan']))
    const button = $('[data-telemetry-action="billing.ai_usage.view_time"]')
    const cell = $('#portal-month-0')
    const node = cell.firstChild
    // happy-dom 的 closest(:has()) 不随后代属性变动清缓存；同一 selector 的 querySelectorAll 可正确重算。
    // 仅替换此单元格的对应查询，让用例验证 aria-pressed 观察与区域重判；Chromium 另行验证原生 closest。
    const selector = matcher.contextual('Jan', ['common', 'settings']).find(([value]) => value.includes('ChartCardTableContainer__'))![0]
    const closest = cell.closest.bind(cell)
    const query = vi.spyOn(cell, 'closest').mockImplementation(value => {
      if (value !== selector) return closest(value)
      return Array.from(document.querySelectorAll(value)).find(candidate => candidate.contains(cell)) ?? null
    })
    expect(cell.textContent).toBe('Jan')
    button.setAttribute('aria-pressed', 'true')
    await settle()
    expect(cell.textContent).toBe('1月')
    button.setAttribute('aria-pressed', 'false')
    await settle()
    expect(cell.textContent).toBe('Jan')
    button.setAttribute('aria-pressed', 'true')
    await settle()
    expect(cell.textContent).toBe('1月')
    expect(cell.firstChild).toBe(node)
    t.stop()
    expect(cell.textContent).toBe('Jan')
    query.mockRestore()
  })

  it('图表月份规则不处理模型分类、普通弹窗、输入内容或用户正文', () => {
    const portal = aiChartTablePortal(['Jan'])
    let t = start(MONTH_VIEW.replace('aria-pressed="true"', 'aria-pressed="false"'), AI_USAGE, true, portal)
    expect($('#portal-month-0').textContent).toBe('Jan')
    t.stop()
    t = start(MONTH_VIEW, AI_USAGE, true, portal.replace('ChartCardTableContainer__kZesLx', 'OtherTableContainer__test'))
    expect($('#portal-month-0').textContent).toBe('Jan')
    t.stop()
    t = start(MONTH_VIEW + '<input id="raw-month" value="Jan">', AI_USAGE, true, '<div class="markdown-body">' + portal + '</div>')
    expect($('#portal-month-0').textContent).toBe('Jan')
    expect(($('#raw-month') as HTMLInputElement).value).toBe('Jan')
    t.stop()
    t = start(MONTH_VIEW, '/setube/ogame-vue-ts', true, portal)
    expect($('#portal-month-0').textContent).toBe('Jan')
    t.stop()
  })

  it.each([true, false])('原生中文 12 个月按年份在前排序，通用时间转换为 %s 时都保持可还原', enabled => {
    const sources = MONTHS.map((_, i) => i + 1 + '月 2026')
    const html = usageTable(sources)
    const t = start(html, USAGE, enabled)
    const first = $('#month-0')
    sources.forEach((_, i) => expect($('#month-' + i).textContent).toBe('2026年' + (i + 1) + '月'))
    t.flush()
    expect($('#month-0')).toBe(first)
    expect($('[data-testid="usage-date-2026-01"]')).toBeTruthy()
    t.stop()
    expect($('react-app').innerHTML).toBe(html)
  })

  it('英文和原生中文月份后加载、重建与数据变化持续翻译，停用还原最新来源', async () => {
    const t = start('<div id="late"></div>')
    $('#late').innerHTML = aiTable(['Dec 2026'])
    await settle()
    const first = $('#month-0')
    expect(first.textContent).toBe('2026年12月')
    first.firstChild!.textContent = 'Jan 2027'
    await settle()
    expect($('#month-0')).toBe(first)
    expect(first.textContent).toBe('2027年1月')
    $('#late').innerHTML = usageTable(['2月 2027'])
    await settle()
    const replacement = $('#month-0')
    expect(replacement).not.toBe(first)
    expect(replacement.textContent).toBe('2027年2月')
    replacement.firstChild!.textContent = '12月 2028'
    await settle()
    expect(replacement.textContent).toBe('2028年12月')
    t.stop()
    expect(replacement.textContent).toBe('12月 2028')
  })

  it('原生月份移出账单表格日期列后恢复原文，移回后重新转换', async () => {
    const t = start(usageTable(['1月 2026']) + '<aside id="outside"></aside>', USAGE)
    const span = $('#month-0')
    const cell = span.parentElement!
    expect(span.textContent).toBe('2026年1月')
    $('#outside').append(span)
    await settle()
    expect(span.textContent).toBe('1月 2026')
    cell.append(span)
    await settle()
    expect(span.textContent).toBe('2026年1月')
    t.stop()
    expect(span.textContent).toBe('1月 2026')
  })

  it('原生月份的局部格式转换不触及普通文字、旁列、输入值、用户正文和代码', () => {
    const t = start(
      usageTable(['1月 2026']) +
        '<p id="ordinary">1月 2026</p><div data-testid="usage-table"><div data-testid="amount-td" id="other-column">1月 2026</div></div><input id="input" value="1月 2026"><div class="markdown-body"><div data-testid="usage-table"><div data-testid="identifier-td" id="markdown">1月 2026</div></div></div><pre><code id="code">1月 2026</code></pre>',
      USAGE
    )
    expect($('#month-0').textContent).toBe('2026年1月')
    for (const id of ['ordinary', 'other-column', 'markdown', 'code']) expect($('#' + id).textContent).toBe('1月 2026')
    expect(($('#input') as HTMLInputElement).value).toBe('1月 2026')
    t.stop()
    expect($('#month-0').textContent).toBe('1月 2026')
  })

  it('相同月份单元格在账单应用之外或非设置页面保持原样', () => {
    history.replaceState(null, '', USAGE)
    document.body.innerHTML = '<main>' + usageTable(['1月 2026']) + '</main>'
    translator = createTranslator({ host: window, matcher })
    translator.start()
    expect($('#month-0').textContent).toBe('1月 2026')
    translator.stop()
    start(usageTable(['1月 2026']), '/setube/ogame-vue-ts')
    expect($('#month-0').textContent).toBe('1月 2026')
  })

  it.each([2025, 2026, 2031])('正式语言包覆盖动态年份 %s 的 UTC 按钮，两个使用情况页面均可还原', year => {
    const source = year + ' (All times in UTC)'
    expect(matcher.translate(source, ['common', 'settings'])).toBe(year + '年' + locale.utc)
    for (const path of [AI_USAGE.replace('period=4', 'period=6'), USAGE.replace('period=4', 'period=6')]) {
      const t = start(
        '<button><span data-component="buttonContent" data-align="center"><span data-component="text" class="prc-Button-Label-FWkx3" id="utc">' +
          source +
          '</span></span></button>',
        path
      )
      const label = $('#utc')
      expect(label.textContent).toBe(year + '年' + locale.utc)
      t.stop()
      expect($('#utc')).toBe(label)
      expect(label.textContent).toBe(source)
    }
  })

  it('年份 UTC 按钮更新时保留最新年份，输入和 Markdown 保持原文', async () => {
    const source = '2025 (All times in UTC)'
    const t = start(
      '<button><span data-component="text" id="utc">' +
        source +
        '</span></button><input id="input" value="' +
        source +
        '"><div class="markdown-body"><p id="markdown">' +
        source +
        '</p></div>'
    )
    const label = $('#utc')
    label.firstChild!.textContent = '2030 (All times in UTC)'
    await settle()
    expect(label.textContent).toBe('2030年' + locale.utc)
    expect(($('#input') as HTMLInputElement).value).toBe(source)
    expect($('#markdown').textContent).toBe(source)
    t.stop()
    expect(label.textContent).toBe('2030 (All times in UTC)')
  })
})
