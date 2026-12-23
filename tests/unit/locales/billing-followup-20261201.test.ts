import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import cnFollowup from '../../../src/locales/zh-CN/settings-account/billing-followup'
import { zhTW } from '../../../src/locales/zh-TW'
import twFollowup from '../../../src/locales/zh-TW/settings-account/billing-followup'
import { $, settle } from '../core/helpers'

const HISTORICAL_SUFFIX =
  'to track Copilot usage. Your past usage in premium request units for the selected timeframe is available via the AI usage report.'

const PHRASES = [
  ['Code Security AI Credits', '代码安全 AI 额度', '程式碼安全性 AI 點數'],
  ['Included usage:', '包含的使用量：', '包含的使用量：'],
  ['Overage:', '超额：', '超額：'],
  ['Daily usage', '每日使用情况', '每日使用量'],
  ['Monthly usage', '每月使用情况', '每月使用量'],
  ['(All times in UTC)', '（所有时间均为 UTC）', '（所有時間均為 UTC）'],
  ['Accessing historical usage', '查看历史使用情况', '查看歷史使用量'],
  ['GitHub now uses', 'GitHub 现已使用', 'GitHub 現已使用'],
  [
    HISTORICAL_SUFFIX,
    '来跟踪 Copilot 使用情况。所选时间范围内以高级请求单位计量的历史使用情况，可通过 AI 使用情况报告查看。',
    '來追蹤 Copilot 使用量。所選時間範圍內以進階請求單位計量的歷史使用量，可透過 AI 使用量報告查看。'
  ],
  ['Turn on included usage email alerts', '开启包含的使用量电子邮件警报', '開啟包含的使用量電子郵件警示'],
  ['Turn off included usage email alerts', '关闭包含的使用量电子邮件警报', '關閉包含的使用量電子郵件警示'],
  ['This includes Actions, Git LFS, Packages, and Sandbox', '包括操作、Git LFS、软件包和沙盒', '包含動作、Git LFS、套件和沙箱'],
  [
    'Email alerts will be sent when included usage reaches 90% and 100%.',
    '包含的使用量达到 90% 和 100% 时将发送电子邮件警报。',
    '包含的使用量達到 90% 和 100% 時將傳送電子郵件警示。'
  ],
  [
    'Email alerts will no longer be sent when included usage reaches 90% and 100%.',
    '包含的使用量达到 90% 和 100% 时将不再发送电子邮件警报。',
    '包含的使用量達到 90% 和 100% 時將不再傳送電子郵件警示。'
  ],
  ['No budgets to show', '暂无可显示的预算', '沒有可顯示的預算']
] as const

describe.each([
  { language: '简体', bundle: zhCN, followup: cnFollowup, tw: false },
  { language: '繁体', bundle: zhTW, followup: twFollowup, tw: true }
])('计费使用情况补漏（$language）', locale => {
  const matcher = createMatcher(locale.bundle)
  const isolated = createMatcher([['settings', locale.followup]])
  const expected = (cn: string, tw: string) => (locale.tw ? tw : cn)
  let translator: Translator | undefined

  function mount(body: string, path = '/settings/billing/usage'): Translator {
    history.replaceState(null, '', path)
    document.body.innerHTML = '<main><react-app app-name="billing-app">' + body + '</react-app></main>'
    expect(detectPages(new URL(location.href))).toContain('settings')
    translator = createTranslator({ host: window, matcher })
    return translator
  }

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState(null, '', '/')
  })

  it.each(PHRASES)('正式语言包覆盖 %s', (source, cn, tw) => {
    expect(matcher.translate(source, ['common', 'settings'])).toBe(expected(cn, tw))
  })

  it.each([
    ['13.00 minutes', '13.00 分钟', '13.00 分鐘'],
    ['1.12 hours', '1.12 小时', '1.12 小時'],
    ['369.10 gigabyte-hours', '369.10 GB·小时', '369.10 GB·小時'],
    ['0.88 gigabyte-months', '0.88 GB·月', '0.88 GB·月'],
    ['1 minute', '1 分钟', '1 分鐘'],
    ['1 hour', '1 小时', '1 小時'],
    ['1 gigabyte-hour', '1 GB·小时', '1 GB·小時'],
    ['1 gigabyte-month', '1 GB·月', '1 GB·月'],
    ['1 ai-unit', '1 AI 单位', '1 AI 單位'],
    ['1,234.500 gigabyte-hours', '1,234.500 GB·小时', '1,234.500 GB·小時'],
    ['158.33 credits', '158.33 额度', '158.33 點數'],
    ['0 credits', '0 额度', '0 點數'],
    ['1 credit', '1 额度', '1 點數'],
    ['1,234.567 credits', '1,234.567 额度', '1,234.567 點數'],
    ['0.25 GB-month', '0.25 GB·月', '0.25 GB·月'],
    ['2 GB-months', '2 GB·月', '2 GB·月'],
    ['1,024.50 GB-month', '1,024.50 GB·月', '1,024.50 GB·月'],
    ['Actions macOS 3-core usage', '操作 macOS 3 核使用情况', '動作 macOS 3 核心使用量'],
    ['Actions Linux 64-core usage', '操作 Linux 64 核使用情况', '動作 Linux 64 核心使用量'],
    ['Actions Windows 4-core usage', '操作 Windows 4 核使用情况', '動作 Windows 4 核心使用量'],
    ['setube/vue-mining usage grouped by products', '按产品分组的 setube/vue-mining 使用情况', '依產品分組的 setube/vue-mining 使用量'],
    ['Octo-Cat/Repo_A.v2 usage grouped by SKU', '按 SKU 分组的 Octo-Cat/Repo_A.v2 使用情况', '依 SKU 分組的 Octo-Cat/Repo_A.v2 使用量'],
    [
      'setube/vue-mining usage grouped by cost centers',
      '按成本中心分组的 setube/vue-mining 使用情况',
      '依成本中心分組的 setube/vue-mining 使用量'
    ]
  ])('动态额度、存储和分组保留原始数值 %s', (source, cn, tw) => {
    expect(matcher.translate(source, ['common', 'settings'])).toBe(expected(cn, tw))
  })

  it.each([
    '-1 credits',
    '1.2.3 hours',
    '1,23 minutes',
    '13.00 gigabyte-minutes',
    'unknown gigabyte-months',
    '1.2.3 credits',
    '1,23 credits',
    'some credits',
    '.25 GB-month',
    '2 GB-minutes',
    'Actions macOS 3.5-core usage',
    'Actions Plan9 3-core usage',
    'setube/vue-mining usage grouped by Day',
    'my repository usage grouped by products',
    'setube/vue-mining usage grouped by constructor'
  ])('不对格式错误或未知单位生成译文 %s', source => {
    expect(isolated.translate(source, ['common', 'settings'])).toBeUndefined()
  })

  it('沿用原有整数额度规则，新增模块不重复收录', () => {
    const source = 'Based on 1,500 additional AI credits beyond your included usage.'
    expect(matcher.translate(source, ['common', 'settings'])).toBe(
      expected('基于超出包含的使用量的 1,500 个额外 AI 额度。', '依據超出所含使用量的額外 1,500 AI 點數。')
    )
    expect(isolated.translate(source, ['common', 'settings'])).toBeUndefined()
  })

  it.each(['/settings/billing/usage', '/settings/billing/ai_usage', '/organizations/octo-org/billing/usage'])(
    '仅在正式账务应用 %s 中翻译月份和支出标签',
    path => {
      const t = mount(
        '<label id="month">Month</label><button id="months">Months</button><table><thead><tr><th id="spend">Spend</th></tr></thead></table>',
        path
      )
      const aside = document.createElement('aside')
      aside.innerHTML = '<span>Month</span><span>Months</span><span>Spend</span>'
      document.body.append(aside)
      t.start()
      expect($('#month').textContent).toBe('月')
      expect($('#months').textContent).toBe('月')
      expect($('#spend').textContent).toBe('支出')
      expect(aside.textContent).toBe('MonthMonthsSpend')
      expect(matcher.translate('Month', ['common', 'settings'])).toBeUndefined()
      expect(matcher.translate('Months', ['common', 'settings'])).toBeUndefined()
      t.stop()
      expect($('#month').textContent).toBe('Month')
      expect($('#months').textContent).toBe('Months')
      expect($('#spend').textContent).toBe('Spend')
    }
  )

  it('真实历史使用情况说明的嵌套 span 和原生链接保留，表单值与用户正文保持原文', () => {
    const t = mount(
      '<h2>Accessing historical usage</h2><p id="history" class="Description__Yd6sKJ"><span>GitHub now uses <a class="prc-Link-Link-9ZwDx" data-component="Link" data-inline="true" href="https://gh.io/copilot-billing-blog" target="_blank" rel="noopener noreferrer">AI credits</a> ' +
        HISTORICAL_SUFFIX +
        '</span></p><p id="units">158.33 credits</p><input value="158.33 credits"><div class="markdown-body"><p>Monthly usage</p></div><pre><code>0.25 GB-month</code></pre>'
    )
    const link = $('a')
    const original = $('#history').innerHTML
    const nodes = [...$('#history span').childNodes]
    t.start()
    expect($('h2').textContent).toBe(expected('查看历史使用情况', '查看歷史使用量'))
    expect($('#history').textContent).toContain(expected('GitHub 现已使用', 'GitHub 現已使用'))
    expect($('#history').textContent).toContain(expected('AI 额度', 'AI 點數'))
    expect($('#history').textContent).not.toMatch(/to track|Your past usage|premium request units/)
    expect($('a')).toBe(link)
    expect(link.getAttribute('href')).toBe('https://gh.io/copilot-billing-blog')
    expect(link.getAttribute('target')).toBe('_blank')
    expect(link.getAttribute('rel')).toBe('noopener noreferrer')
    expect([...$('#history span').childNodes]).toEqual(nodes)
    expect($('#units').textContent).toBe(expected('158.33 额度', '158.33 點數'))
    expect(($('input') as HTMLInputElement).value).toBe('158.33 credits')
    expect($('.markdown-body p').textContent).toBe('Monthly usage')
    expect($('code').textContent).toBe('0.25 GB-month')
    t.stop()
    expect($('#history').innerHTML).toBe(original)
    expect($('#units').textContent).toBe('158.33 credits')
  })

  it.each([
    ['Jan', 'January', '1月'],
    ['Feb', 'February', '2月'],
    ['Mar', 'March', '3月'],
    ['Apr', 'April', '4月'],
    ['May', 'May', '5月'],
    ['Jun', 'June', '6月'],
    ['Jul', 'July', '7月'],
    ['Aug', 'August', '8月'],
    ['Sep', 'September', '9月'],
    ['Sept', 'September', '9月'],
    ['Oct', 'October', '10月'],
    ['Nov', 'November', '11月'],
    ['Dec', 'December', '12月']
  ])('仅在账务图表横轴与日期标识列翻译月份 %s / %s', (short, full, month) => {
    const t = mount(
      '<svg class="highcharts-root"><g class="highcharts-xaxis-labels"><text id="short">' +
        short +
        '</text><text><tspan id="full">' +
        full +
        '</tspan></text></g><g class="highcharts-legend"><text id="product">' +
        short +
        '</text></g></svg><div data-testid="usage-table"><table><tbody><tr><td data-testid="identifier-td" id="date">' +
        full +
        '</td><td id="repository">' +
        short +
        '</td></tr></tbody></table></div><p id="ordinary">' +
        short +
        '</p>'
    )
    t.start()
    expect($('#short').textContent).toBe(month)
    expect($('#full').textContent).toBe(month)
    expect($('#date').textContent).toBe(month)
    expect($('#product').textContent).toBe(short)
    expect($('#repository').textContent).toBe(short)
    expect($('#ordinary').textContent).toBe(short)
    t.stop()
    expect($('#short').textContent).toBe(short)
    expect($('#full').textContent).toBe(full)
    expect($('#date').textContent).toBe(full)
  })

  it('异步插入的标签、单位和电子邮件警报说明继续翻译且停止时可恢复', async () => {
    const t = mount('<div id="dynamic"></div>')
    t.start()
    const original =
      '<button>Months</button><span>0.25 GB-month</span><p>Email alerts will no longer be sent when included usage reaches 90% and 100%.</p>'
    $('#dynamic').innerHTML = original
    await settle()
    expect($('#dynamic button').textContent).toBe('月')
    expect($('#dynamic span').textContent).toBe('0.25 GB·月')
    expect($('#dynamic p').textContent).toBe(
      expected('包含的使用量达到 90% 和 100% 时将不再发送电子邮件警报。', '包含的使用量達到 90% 和 100% 時將不再傳送電子郵件警示。')
    )
    t.stop()
    expect($('#dynamic').innerHTML).toBe(original)
  })
})
