import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { settle } from '../core/helpers'

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    categories: ['代码库约定', '测试覆盖率', '与 PR 描述不符'],
    customization: '自定义指令',
    addressed: '已处理的评论：',
    lite: '轻量审查：',
    balanced: '均衡审查：',
    reviewed: '100% 的 Copilot 已审查 PR',
    merged: '0.9% 的已合并 PR'
  },
  {
    name: '繁体',
    bundle: zhTW,
    categories: ['程式碼庫慣例', '測試涵蓋率', '與 PR 描述不符'],
    customization: '自訂指令',
    addressed: '已處理的留言：',
    lite: '輕量審查：',
    balanced: '平衡審查：',
    reviewed: '100% 的 Copilot 已審查 PR',
    merged: '0.9% 的已合併 PR'
  }
])('仓库洞察图表后续漏译（$name）', locale => {
  let translator: Translator | undefined
  const matcher = createMatcher(locale.bundle)

  function start(html: string) {
    history.replaceState({}, '', '/microsoft/apm/insights')
    document.body.innerHTML = html
    translator = createTranslator({ matcher, host: window, translateTime: false })
    translator.start()
    return translator
  }

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  it('实际 Highcharts 类别轴及截断标题译出，月份仍限于图表横轴', () => {
    const t = start(
      '<react-app app-name="copilot-metrics-insights-repo"><div data-highcharts-chart="2"><svg class="highcharts-root"><g class="highcharts-axis-labels highcharts-xaxis-labels"><text id="codebase">Codebase conventions</text><text id="coverage">Test coverage</text><text id="discrepancy"><title id="full-title">Discrepancy with pr description</title>Discrepancy with pr…</text><text id="august">Aug</text><text id="september">Sep</text></g></svg></div><span data-component="Text" id="customization">Custom instructions</span><p id="not-month">Aug</p></react-app><div class="markdown-body" id="user">Codebase conventions Test coverage Custom instructions Aug Sep</div><svg><text id="user-svg">Aug</text></svg>'
    )
    expect(document.getElementById('codebase')?.textContent).toBe(locale.categories[0])
    expect(document.getElementById('coverage')?.textContent).toBe(locale.categories[1])
    expect(document.getElementById('full-title')?.textContent).toBe(locale.categories[2])
    expect(document.getElementById('discrepancy')?.lastChild?.textContent).toBe(locale.categories[2])
    expect(document.getElementById('august')?.textContent).toBe('8月')
    expect(document.getElementById('september')?.textContent).toBe('9月')
    expect(document.getElementById('customization')?.textContent).toBe(locale.customization)
    expect(document.getElementById('not-month')?.textContent).toBe('Aug')
    expect(document.getElementById('user-svg')?.textContent).toBe('Aug')
    expect(document.getElementById('user')?.textContent).toBe('Codebase conventions Test coverage Custom instructions Aug Sep')
    t.stop()
    expect(document.getElementById('full-title')?.textContent).toBe('Discrepancy with pr description')
    expect(document.getElementById('discrepancy')?.lastChild?.textContent).toBe('Discrepancy with pr…')
    expect(document.getElementById('august')?.textContent).toBe('Aug')
  })

  it('静态和 React 注释拆开的百分比说明译出，保留百分比精度', () => {
    const t = start(
      '<react-app app-name="copilot-metrics-insights-repo"><p data-component="Text" id="reviewed">100% of Copilot-reviewed PRs</p><p data-component="Text" id="merged">0.9<!-- -->% of merged PRs</p><p id="split-reviewed"><span id="reviewed-value">100%</span> of Copilot-reviewed PRs</p><p id="split-merged"><span>0.9%</span> of merged PRs</p></react-app><div class="markdown-body" id="body">100% of Copilot-reviewed PRs</div>'
    )
    const value = document.getElementById('reviewed-value')!
    expect(document.getElementById('reviewed')?.textContent).toBe(locale.reviewed)
    expect(document.getElementById('merged')?.textContent).toBe(locale.merged)
    expect(document.getElementById('split-reviewed')?.textContent).toBe(locale.reviewed)
    expect(document.getElementById('split-merged')?.textContent).toBe(locale.merged)
    expect(document.getElementById('reviewed-value')).toBe(value)
    expect(value.textContent).toBe('100%')
    expect(document.getElementById('body')?.textContent).toBe('100% of Copilot-reviewed PRs')
    t.stop()
    expect(document.getElementById('reviewed')?.textContent).toBe('100% of Copilot-reviewed PRs')
    expect(document.getElementById('merged')?.textContent).toBe('0.9% of merged PRs')
  })

  it('动态提示框的冒号标签译出，数字和用户正文不变', async () => {
    const t = start(
      '<react-app app-name="copilot-metrics-insights-repo" id="app"></react-app><div class="markdown-body" id="body">Lite review: 97%</div>'
    )
    document.getElementById('app')!.innerHTML =
      '<div class="highcharts-tooltip"><div id="addressed">Addressed comments: <strong>1,234</strong></div><div id="lite">Lite review: <strong>97%</strong></div><div id="balanced">Balanced review: <strong>89.5%</strong></div></div>'
    await settle()
    expect(document.getElementById('addressed')?.textContent).toBe(locale.addressed + '1,234')
    expect(document.getElementById('lite')?.textContent).toBe(locale.lite + '97%')
    expect(document.getElementById('balanced')?.textContent).toBe(locale.balanced + '89.5%')
    expect(document.getElementById('body')?.textContent).toBe('Lite review: 97%')
    t.stop()
    expect(document.getElementById('addressed')?.textContent).toBe('Addressed comments: 1,234')
    expect(document.getElementById('lite')?.textContent).toBe('Lite review: 97%')
  })

  it.each([
    ['Aug', '8月'],
    ['Sep', '9月']
  ])('实际 SVG 悬浮框中的 %s 译出，用户文字及其他工具提示保留', async (month, expected) => {
    const t = start(
      `<react-app app-name="copilot-metrics-insights-repo" id="app"><div data-highcharts-chart="2"><svg class="highcharts-root" id="chart"></svg></div><p id="outside">${month}</p><span role="tooltip" id="other-tooltip">${month}</span></react-app><div class="markdown-body" id="body">${month}</div>`
    )
    document.getElementById('chart')!.innerHTML =
      `<g class="highcharts-label highcharts-tooltip highcharts-color-undefined"><foreignObject><div xmlns="http://www.w3.org/1999/xhtml" id="tooltip">${month}<br><span aria-hidden="true">●</span> Lite review: <strong id="value">62%</strong><br></div></foreignObject></g>`
    await settle()
    const tooltip = document.getElementById('tooltip')!
    expect(tooltip.firstChild?.textContent).toBe(expected)
    expect(tooltip.textContent).toBe(expected + '● ' + locale.lite + '62%')
    expect(document.getElementById('value')?.textContent).toBe('62%')
    expect(document.getElementById('outside')?.textContent).toBe(month)
    expect(document.getElementById('other-tooltip')?.textContent).toBe(month)
    expect(document.getElementById('body')?.textContent).toBe(month)
    t.stop()
    expect(tooltip.firstChild?.textContent).toBe(month)
    expect(tooltip.textContent).toBe(month + '● Lite review: 62%')
  })

  it('图表无障碍数据点同步译出月份与类别，未知序列名及数值保留', async () => {
    const t = start(
      '<react-app app-name="copilot-metrics-insights-repo"><svg class="highcharts-root"><g class="highcharts-series"><path role="img" id="point" aria-label="Aug, 62%. Lite review."></path><rect role="img" id="empty" aria-label="Sep, No value. Balanced review."></rect><path role="img" id="category" aria-label="Codebase conventions, 68. Addressed comments."></path><path role="img" id="custom" aria-label="Aug, 62%. Custom review."></path></g></svg></react-app><div class="markdown-body"><span role="img" id="user-aria" aria-label="Aug, 62%. Lite review."></span></div>'
    )
    const point = document.getElementById('point')!
    expect(point.getAttribute('aria-label')).toBe('8月，62%。' + locale.lite.replace('：', '') + '。')
    expect(document.getElementById('empty')?.getAttribute('aria-label')).toBe(
      '9月，' + (locale.name === '简体' ? '无数值' : '無數值') + '。' + locale.balanced.replace('：', '') + '。'
    )
    expect(document.getElementById('category')?.getAttribute('aria-label')).toBe(
      locale.categories[0] + '，68。' + locale.addressed.replace('：', '') + '。'
    )
    expect(document.getElementById('custom')?.getAttribute('aria-label')).toBe('Aug, 62%. Custom review.')
    expect(document.getElementById('user-aria')?.getAttribute('aria-label')).toBe('Aug, 62%. Lite review.')
    point.setAttribute('aria-label', 'Oct, 71%. Lite review.')
    await settle()
    expect(point.getAttribute('aria-label')).toBe('10月，71%。' + locale.lite.replace('：', '') + '。')
    t.stop()
    expect(point.getAttribute('aria-label')).toBe('Oct, 71%. Lite review.')
    expect(document.getElementById('category')?.getAttribute('aria-label')).toBe('Codebase conventions, 68. Addressed comments.')
  })
})
