import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { settle } from './helpers'

describe.each([
  { name: '简体', bundle: zhCN, cn: true },
  { name: '繁体', bundle: zhTW, cn: false }
])('账单和安全提示补漏（$name）', locale => {
  const matcher = createMatcher(locale.bundle)
  let translator: Translator | undefined
  const originalUrl = location.href

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState(null, '', originalUrl)
  })

  function start(path: string, html: string) {
    history.replaceState(null, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ host: window, matcher })
    translator.start()
    return translator
  }

  it('取消订阅提示兼容两种日期格式、方案名和带 for 的应用名', () => {
    const sources = [
      ['GitHub Copilot Pro', '2027-01-12', '2027年1月12日', locale.cn ? 'GitHub Copilot 专业版' : 'GitHub Copilot 專業版'],
      ['GitHub Copilot Pro', 'Jan 12, 2027', '2027年1月12日', locale.cn ? 'GitHub Copilot 专业版' : 'GitHub Copilot 專業版'],
      [
        'Free for Docker for GitHub Copilot',
        '2027-01-01',
        '2027年1月1日',
        locale.cn ? 'Docker for GitHub Copilot 的免费版' : 'Docker for GitHub Copilot 的免費版'
      ],
      ['Tools for My Team 42', '2028-02-29', '2028年2月29日', 'Tools for My Team 42']
    ]
    for (const [plan, date, expectedDate, expectedPlan] of sources) {
      const source = `You've cancelled your subscription to ${plan}. This plan change will take effect on ${date}.`
      const expected = locale.cn
        ? `你已取消订阅 ${expectedPlan}。此计划变更将于 ${expectedDate}生效。`
        : `你已取消訂閱 ${expectedPlan}。此方案變更將於 ${expectedDate}生效。`
      expect(matcher.translate(source, ['common', 'settings'])).toBe(expected)
    }
  })

  it('AI 用量异步更新时保留 UTC、动态天数与完整金额，预算输入不变', async () => {
    const t = start(
      '/settings/billing/ai_usage',
      `<react-app app-name="billing-app">
      <p id="reset">Resets in 20 days on Jan 1, 2027 UTC</p>
      <p id="budget">/ $0 budget</p><button id="category">Category</button>
      </react-app><div role="dialog"><h1>Additional usage budget</h1>
      <input type="number" value="37.50" /><p>Entering amount as $0 disables additional usage</p></div>
      <div id="unrelated">Category</div>`
    )
    const reset = document.querySelector('#reset')!
    const budget = document.querySelector('#budget')!
    expect(reset.textContent).toBe(locale.cn ? '20天后于 2027年1月1日 UTC 重置' : '20 天後於 2027年1月1日 UTC 重設')
    expect(budget.textContent).toBe(locale.cn ? '/ $0 预算' : '/ $0 預算')
    expect(document.querySelector('#category')!.textContent).toBe(locale.cn ? '类别' : '類別')
    expect(document.querySelector('#unrelated')!.textContent).toBe('Category')
    expect(document.querySelector('[role="dialog"] h1')!.textContent).toBe(locale.cn ? '额外使用量预算' : '額外使用量預算')
    expect(document.querySelector('input')!.value).toBe('37.50')
    reset.textContent = 'Resets in 1 day on Feb 1, 2027 UTC'
    budget.textContent = '/ $1,234.50 budget'
    await settle()
    expect(reset.textContent).toBe(locale.cn ? '1天后于 2027年2月1日 UTC 重置' : '1 天後於 2027年2月1日 UTC 重設')
    expect(budget.textContent).toBe(locale.cn ? '/ $1,234.50 预算' : '/ $1,234.50 預算')
    t.stop()
    expect(reset.textContent).toBe('Resets in 1 day on Feb 1, 2027 UTC')
    expect(budget.textContent).toBe('/ $1,234.50 budget')
  })

  it('SKU 核数按变量翻译，支持 ARM 各规格并保留原始选择值', () => {
    const skus = ['Linux', 'Windows'].flatMap(os => [2, 4, 8, 16, 32, 64].map(cores => `Actions ${os} ARM ${cores}-core`))
    start(
      '/settings/billing/budgets/new',
      skus.map((sku, index) => `<label id="sku-${index}">${sku}<input type="radio" value="${sku}" /></label>`).join('')
    )
    skus.forEach((sku, index) => {
      const label = document.querySelector(`#sku-${index}`)!
      const expected = sku.replace('Actions', locale.cn ? '操作' : '動作').replace(/(\d+)-core$/, locale.cn ? '$1 核' : '$1 核心')
      expect(label.textContent).toBe(expected)
      expect(label.querySelector('input')!.value).toBe(sku)
    })
  })

  it('AI 图表表格的列标题在 Portal 中翻译，同名模型与其他弹窗保留原文', async () => {
    start('/settings/billing/ai_usage', '<react-app app-name="billing-app"></react-app><div id="__primerPortalRoot__"></div>')
    document.querySelector('#__primerPortalRoot__')!.innerHTML = `<div data-component="Dialog" role="dialog">
      <div data-component="Table.Container" class="ChartCardTableContainer__sample"><table><thead><tr>
      <th data-component="Table.Header" scope="col">Category</th></tr></thead><tbody><tr>
      <th data-component="Table.Cell" scope="row">Category</th><td>$1.25</td></tr></tbody></table></div>
      </div><div role="dialog"><table><thead><tr><th data-component="Table.Header" scope="col">Category</th></tr></thead></table></div>`
    await settle()
    expect([...document.querySelectorAll('th')].map(e => e.textContent)).toEqual([locale.cn ? '类别' : '類別', 'Category', 'Category'])
    expect(document.querySelector('td')!.textContent).toBe('$1.25')
  })

  it('付款历史中异步插入的收据和发票工具提示', async () => {
    start('/account/billing/history', '<div id="tips"></div>')
    document.querySelector('#tips')!.innerHTML =
      '<button id="receipt" aria-labelledby="receipt-tip"></button><tool-tip id="receipt-tip" for="receipt">View receipt</tool-tip><button id="invoice"></button><tool-tip for="invoice">Download invoice(s)</tool-tip>'
    await settle()
    expect([...document.querySelectorAll('tool-tip')].map(e => e.textContent)).toEqual(
      locale.cn ? ['查看收据', '下载发票'] : ['檢視收據', '下載發票']
    )
    expect(document.querySelector('#receipt')!.getAttribute('aria-labelledby')).toBe('receipt-tip')
  })

  it('付款历史退款标签和其动态编号工具提示', () => {
    start(
      '/account/billing/history',
      '<span class="Label Label--accent" title="Refund">Refund</span><tool-tip popover="manual" role="tooltip">Refund for F9409051</tool-tip>'
    )
    expect(document.querySelector('span')!.textContent).toBe('退款')
    expect(document.querySelector('span')!.getAttribute('title')).toBe('退款')
    expect(document.querySelector('tool-tip')!.textContent).toBe('退款：F9409051')
  })

  it('新增沙盒 SKU 与动态用量保留小数精度，退款编号保持完整', () => {
    const sources = [
      ['Deep Security Research AI Credits', locale.cn ? '深度安全研究 AI 额度' : '深度安全研究 AI 點數'],
      ['Secret Protection AI Credits', locale.cn ? '机密保护 AI 额度' : '機密保護 AI 點數'],
      ['Sandbox Linux', locale.cn ? '沙盒 Linux' : '沙箱 Linux'],
      ['Sandbox Memory', locale.cn ? '沙盒内存' : '沙箱記憶體'],
      ['Sandbox Snapshot', locale.cn ? '沙盒快照' : '沙箱快照'],
      ['137.72 compute-sec', locale.cn ? '137.72 计算秒' : '137.72 運算秒'],
      ['1,234.567 compute-sec', locale.cn ? '1,234.567 计算秒' : '1,234.567 運算秒'],
      ['513.09 GB-sec', '513.09 GB·秒'],
      ['0 GB-sec', '0 GB·秒'],
      ['Refund for F9409051', '退款：F9409051'],
      ['Refund for AB-1234567', '退款：AB-1234567']
    ]
    sources.forEach(([source, expected]) => expect(matcher.translate(source!, ['common', 'settings'])).toBe(expected))
    const t = start(
      '/settings/billing/usage',
      `<react-app app-name="billing-app"><span id="chart">Sandbox Memory Tuesday, Dec 8, 2026</span><span id="value">513.09 GB-sec</span></react-app>`
    )
    expect(document.querySelector('#chart')!.textContent).toBe(locale.cn ? '沙盒内存 2026年12月8日周二' : '沙箱記憶體 2026年12月8日週二')
    expect(document.querySelector('#value')!.textContent).toBe('513.09 GB·秒')
    t.stop()
    expect(document.querySelector('#chart')!.textContent).toBe('Sandbox Memory Tuesday, Dec 8, 2026')
  })

  it('会话撤销提示的分段文字译出并保留安全设置链接', () => {
    const t = start(
      '/settings/sessions',
      `<div role="alert">You recently revoked a session. If you believe your password may have been compromised, we strongly recommend that you <a href="/settings/security">change your password and setup two-factor authentication</a>. Changing your password will sign you out of all devices.</div>`
    )
    const link = document.querySelector('a')!
    expect(link.textContent).toBe(locale.cn ? '更改密码并设置双因素身份验证' : '變更密碼並設定雙因素驗證')
    expect(document.querySelector('[role="alert"]')!.textContent).not.toMatch(/You recently|Changing your password/)
    expect(link.getAttribute('href')).toBe('/settings/security')
    t.stop()
    expect(link.textContent).toBe('change your password and setup two-factor authentication')
  })
})
