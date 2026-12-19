import { afterEach, describe, expect, it, vi } from 'vitest'
import { chartDateTitle, fitChartDate, isChartDate } from '../../../src/core/chart-date'
import { createTranslator, type Translator } from '../../../src/core/translator'
import type { LocaleBundle, PageKey } from '../../../src/core/types'
import { $, settle, testMatcher, texts } from './helpers'

let translator: Translator | undefined
const ORIGINAL_URL = location.href

function bundle(prefix = ''): LocaleBundle {
  return [
    [
      'projects',
      {
        contextual: [['svg.highcharts-root .highcharts-xaxis-labels', { Nov: prefix + '11月', Dec: prefix + '12月' }]],
        regexp: [[/^(Nov|Dec) (\d{1,2})$/, (_, month, day) => prefix + (month === 'Nov' ? '11' : '12') + '月' + day + '日']]
      }
    ]
  ]
}

const chart = (text: string, title = 'Nov 29', extra = ''): string =>
  '<svg class="highcharts-root"><g class="highcharts-xaxis-labels"><text id="label" ' +
  extra +
  '><title>' +
  title +
  '</title>' +
  text +
  '</text></g></svg>'

function start(html = chart('Nov…'), resolvePages: () => readonly PageKey[] = () => ['projects']): Translator {
  document.body.innerHTML = html
  translator = createTranslator({ matcher: testMatcher(undefined, bundle()), host: window, resolvePages })
  translator.start()
  return translator
}

afterEach(() => {
  translator?.stop()
  translator = undefined
  vi.restoreAllMocks()
  document.body.innerHTML = ''
  history.replaceState(null, '', ORIGINAL_URL)
})

describe('Highcharts 截断日期', () => {
  it.each(['N…', 'Nov…', 'Nov...'])('根据完整 title 翻译 %s，保持节点及其原始缩写', source => {
    document.body.innerHTML = chart(source)
    const label = $('#label')
    const title = label.firstElementChild
    const visible = label.lastChild
    const t = createTranslator({ matcher: testMatcher(undefined, bundle()), host: window, resolvePages: () => ['projects'] })
    translator = t
    t.start()
    expect(texts(label).join('')).not.toMatch(/[A-Za-z]/)
    expect(texts(label).join('')).toMatch(/(?:…|\.{3})$/)
    expect(title?.textContent).toBe('11月29日')
    expect(label.firstElementChild).toBe(title)
    expect(label.lastChild).toBe(visible)
    t.stop()
    expect(texts(label)).toEqual([source])
    expect(title?.textContent).toBe('Nov 29')
  })

  it('只更新完整日期或替换 title 子文本也会重判可见缩写', async () => {
    start()
    const title = $('#label title')
    title.firstChild!.textContent = 'Nov 30'
    await settle()
    expect(texts($('#label')).join('')).toBe('11月30日…')
    title.textContent = 'Nov 28'
    await settle()
    expect(texts($('#label')).join('')).toBe('11月28日…')
    translator!.stop()
    expect(title.textContent).toBe('Nov 28')
    expect(texts($('#label'))).toEqual(['Nov…'])
  })

  it('重绘、语言切换及移出词典作用域均使用原文', async () => {
    let pages: readonly PageKey[] = ['projects']
    const t = start(chart('N…'), () => pages)
    t.setLocale(testMatcher(undefined, bundle('译')), 'zh-TW')
    expect(texts($('#label')).join('')).toBe('译11月29日…')
    $('#label').innerHTML = '<title>Dec 1</title>D…'
    await settle()
    expect(texts($('#label')).join('')).toBe('译12月1日…')
    expect($('#label title').textContent).toBe('译12月1日')
    pages = ['common']
    history.replaceState(null, '', '?chart-scope=common')
    t.checkLocation()
    expect(texts($('#label'))).toEqual(['D…'])
    expect($('#label title').textContent).toBe('Dec 1')
  })

  it('title 不再是日期或与缩写不一致时还原，而非继续使用旧日期', async () => {
    start()
    $('#label title').textContent = 'Not a date'
    await settle()
    expect(texts($('#label'))).toEqual(['Nov…'])
    $('#label title').textContent = 'Dec 1'
    await settle()
    expect(texts($('#label'))).toEqual(['Nov…'])
  })

  it.each([
    chart('Feat…', 'Feature requests'),
    chart('Nov…').replace('highcharts-xaxis-labels', 'highcharts-legend'),
    chart('Nov…').replace('highcharts-root', 'custom-chart'),
    '<div class="markdown-body">' + chart('Nov…') + '</div>',
    '<div translate="no">' + chart('Nov…') + '</div>',
    chart('Nov…').replace('Nov…</text>', '<tspan>Nov…</tspan></text>'),
    chart('Nov…').replace('Nov…</text>', 'Nov…<!--comment-->extra</text>')
  ])('不推断用户文字或不支持的图表结构 %#', html => {
    start(html)
    expect($('#label').lastChild?.textContent).toMatch(/Nov…|Feat…|extra/)
  })

  it('图表日期不改变只控制 relative-time 的 translateTime 功能', () => {
    const t = start()
    const shown = texts($('#label')).join('')
    t.setFeatures({ translateTime: false })
    expect(texts($('#label')).join('')).toBe(shown)
  })

  it('双语并排模式仍保持 SVG 紧凑，停用后完整恢复', () => {
    const t = start()
    t.setFeatures({ bilingual: true, bilingualStyle: 'inline', bilingualScopes: ['repository'] })
    expect(texts($('#label')).join('')).not.toMatch(/[A-Za-z]/)
    t.stop()
    expect($('#label').textContent).toBe('Nov 29Nov…')
  })

  it('完整 SVG 日期同样使用悬停对照，避免中英并排撑开坐标轴', () => {
    const t = start(chart('Nov 29').replace('<title>Nov 29</title>', ''))
    t.setFeatures({ bilingual: true, bilingualStyle: 'brackets', bilingualScopes: ['repository'] })
    expect($('#label').textContent).toBe('11月29日')
    t.stop()
    expect($('#label').textContent).toBe('Nov 29')
  })
})

describe('图表日期辅助边界', () => {
  it.each(['Nov', 'Nov 29', 'Jan 2026', 'Dec 1, 2025', 'Dec 1 2025'])('识别标准图表日期 %s', source => {
    expect(isChartDate(source)).toBe(true)
  })

  it.each(['Nov feature', 'New month', '2026', 'Nov 29 - Dec 1', 'Feature requests'])('拒绝非日期 %s', source => {
    expect(isChartDate(source)).toBe(false)
  })

  it('按原始缩写宽度截断，省略号计入预算', () => {
    document.body.innerHTML = chart('Nov…')
    const node = $('#label').lastChild as Text
    const measureText = (text: string) => ({ width: [...text].reduce((sum, char) => sum + (char.charCodeAt(0) > 127 ? 12 : 6), 0) })
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ measureText } as unknown as CanvasRenderingContext2D)
    const translated = fitChartDate(node, 'Nov…', '11月29日')
    expect(translated).toBe('11…')
    expect(measureText(translated).width).toBeLessThanOrEqual(measureText('Nov…').width)
    expect(chartDateTitle(node)).toBe($('#label title'))
  })

  it('无法测量时仍翻译日期并保留原省略号形式', () => {
    document.body.innerHTML = chart('Nov...')
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    expect(fitChartDate($('#label').lastChild as Text, 'Nov...', '11月29日')).toBe('11月29日...')
  })
})

describe('区域内的数字词条', () => {
  it('初始遍历、characterData 与新节点都可翻译，区域外及停用后保持原文', async () => {
    const matcher = testMatcher(undefined, [
      [
        'insights',
        {
          contextual: [['#community-insights-contributions .tick-labels-x', { '10/29': '10月29日', '11/4': '11月4日' }]]
        }
      ]
    ])
    document.body.innerHTML =
      '<div id="community-insights-contributions"><svg class="viz"><g class="tick-labels-x"><text>10/29</text></g></svg></div>' +
      '<p>10/29</p><svg class="viz"><text>10/29</text></svg><div class="markdown-body">10/29</div>'
    translator = createTranslator({ matcher, host: window, resolvePages: () => ['insights'] })
    translator.start()
    expect($('g text').textContent).toBe('10月29日')
    $('g text').firstChild!.textContent = '11/4'
    await settle()
    expect($('g text').textContent).toBe('11月4日')
    const newText = document.createTextNode('10/29')
    const newLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text')
    newLabel.append(newText)
    $('g').append(newLabel)
    await settle()
    expect(newText.data).toBe('10月29日')
    expect($('p').textContent).toBe('10/29')
    expect($('body > svg text').textContent).toBe('10/29')
    expect($('.markdown-body').textContent).toBe('10/29')
    translator.stop()
    expect($('g').textContent).toBe('11/410/29')
  })
})
