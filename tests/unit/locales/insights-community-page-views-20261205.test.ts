import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from '../core/helpers'

const PATH = '/setube/github-chinese/graphs/community'
const ORIGINAL_LABELS = ['logged in', 'anonymous', 'Timeline', 'Quantity']
const ORIGINAL_DATES = ['11/5', '12/01', '02/29', '2/30']

// The discussion page-views chart uses a separate D3 SVG, not the contributions graph or Highcharts.
const SVG =
  '<svg class="viz" width="394" height="180">' +
  '<g class="legend"><text class="legend-text" id="logged-in">logged in</text><text class="legend-text">anonymous</text></g>' +
  '<text class="axis-label" id="timeline">Timeline</text><text class="axis-label">Quantity</text>' +
  '<g class="tick-labels-x"><g class="tick"><text id="date">11/5</text></g><g class="tick"><text>12/01</text></g>' +
  '<g class="tick"><text>02/29</text></g><g class="tick"><text>2/30</text></g></g></svg>'
const CHART =
  '<discussion-page-views-graph><div id="discussion-page-views" class="graph-canvas js-graph">' +
  SVG +
  '</div></discussion-page-views-graph>'

function labels(): string[] {
  return [...document.querySelectorAll('svg.viz .legend-text, svg.viz .axis-label')].map(element => element.textContent!)
}

function dates(): string[] {
  return [...document.querySelectorAll('svg.viz .tick-labels-x text')].map(element => element.textContent!)
}

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    other: zhTW,
    labels: ['已登录', '匿名', '时间线', '数量'],
    otherLabels: ['已登入', '匿名', '時間軸', '數量']
  },
  {
    name: '繁体',
    bundle: zhTW,
    other: zhCN,
    labels: ['已登入', '匿名', '時間軸', '數量'],
    otherLabels: ['已登录', '匿名', '时间线', '数量']
  }
])('社区讨论浏览量图表（$name）', locale => {
  let translator: Translator | undefined

  function start(html: string, path = PATH): Translator {
    history.replaceState({}, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ matcher: createMatcher(locale.bundle), host: window, translateTime: false })
    translator.start()
    return translator
  }

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  it.each([PATH, PATH + '?period=last_year'])('%s：翻译图例、轴标题和有效日期，保留原生 SVG 结构', path => {
    const t = start(CHART, path)
    const svg = $('svg.viz')
    const text = $('#logged-in')
    expect(labels()).toEqual(locale.labels)
    expect(dates()).toEqual(['11月5', '12月1', '2月29', '2/30'])
    expect(svg.getAttribute('width')).toBe('394')
    expect(svg.getAttribute('height')).toBe('180')
    expect(text.namespaceURI).toBe('http://www.w3.org/2000/svg')
    t.stop()
    expect($('svg.viz')).toBe(svg)
    expect($('#logged-in')).toBe(text)
    expect(labels()).toEqual(ORIGINAL_LABELS)
    expect(dates()).toEqual(ORIGINAL_DATES)
  })

  it('延迟加载、复用文本更新和整个 SVG 重建后重新翻译', async () => {
    const t = start('<main id="mount"></main>')
    $('#mount').innerHTML = CHART
    await settle()
    expect(labels()).toEqual(locale.labels)
    expect(dates()).toEqual(['11月5', '12月1', '2月29', '2/30'])
    const node = $('#logged-in').firstChild!
    node.textContent = 'logged in'
    $('#timeline').firstChild!.textContent = 'Timeline'
    $('#date').firstChild!.textContent = '1/02'
    await settle()
    expect($('#logged-in').firstChild).toBe(node)
    expect(labels()).toEqual(locale.labels)
    expect($('#date').textContent).toBe('1月2')
    $('#discussion-page-views').innerHTML = SVG
    await settle()
    expect(labels()).toEqual(locale.labels)
    expect(dates()).toEqual(['11月5', '12月1', '2月29', '2/30'])
    t.stop()
    expect(labels()).toEqual(ORIGINAL_LABELS)
    expect(dates()).toEqual(ORIGINAL_DATES)
  })

  it('切换简繁后基于原文重译，停用时完整还原', () => {
    const t = start(CHART)
    expect(labels()).toEqual(locale.labels)
    t.setMatcher(createMatcher(locale.other))
    expect(labels()).toEqual(locale.otherLabels)
    expect(dates()).toEqual(['11月5', '12月1', '2月29', '2/30'])
    t.setMatcher(createMatcher(locale.bundle))
    expect(labels()).toEqual(locale.labels)
    t.stop()
    expect(labels()).toEqual(ORIGINAL_LABELS)
    expect(dates()).toEqual(ORIGINAL_DATES)
  })

  it('普通用户 SVG 及图表外的数字比例不翻译', () => {
    start(SVG + '<p id="ratio">11/5</p>')
    expect(labels()).toEqual(ORIGINAL_LABELS)
    expect(dates()).toEqual(ORIGINAL_DATES)
    expect($('#ratio').textContent).toBe('11/5')
  })

  it.each(['class="markdown-body"', 'translate="no"', 'data-gcn-ignore', 'contenteditable="true"', 'class="notranslate"'])(
    '用户正文或显式退出区域 %s 内的同形图表保持原文',
    attributes => {
      start('<section ' + attributes + '>' + CHART + '</section>')
      expect(labels()).toEqual(ORIGINAL_LABELS)
      expect(dates()).toEqual(ORIGINAL_DATES)
    }
  )

  it('代码块内的同形图表保持原文', () => {
    start('<pre>' + CHART + '</pre>')
    expect(labels()).toEqual(ORIGINAL_LABELS)
    expect(dates()).toEqual(ORIGINAL_DATES)
  })
})
