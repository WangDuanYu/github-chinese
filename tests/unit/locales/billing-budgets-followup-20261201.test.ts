import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import cnBilling from '../../../src/locales/zh-CN/settings-account/billing'
import { zhTW } from '../../../src/locales/zh-TW'
import twBilling from '../../../src/locales/zh-TW/settings-account/billing'
import { $, settle } from '../core/helpers'

const PHRASES = [
  ['Edit Copilot AI Credits', '编辑 Copilot AI 额度', '編輯 Copilot AI 點數'],
  [
    'Once deleted, the budget will no longer exist and unlimited usage will be allowed.',
    '删除后，该预算将不再存在，使用量将不受限制。',
    '刪除後，該預算將不再存在，使用量將不受限制。'
  ],
  ['Budget deleted', '预算已删除', '預算已刪除'],
  ['Your budget has been updated', '你的预算已更新', '你的預算已更新'],
  [
    "Usage before budget creation isn't counted in the current billing cycle",
    '创建预算之前的使用量不计入当前计费周期',
    '建立預算前的使用量不會計入目前的帳單週期'
  ],
  [
    'Usage before budget creation isn’t counted in the current billing cycle',
    '创建预算之前的使用量不计入当前计费周期',
    '建立預算前的使用量不會計入目前的帳單週期'
  ],
  [
    "Usage before budget creation isn't counted in the current billing cycle.",
    '创建预算之前的使用量不计入当前计费周期。',
    '建立預算前的使用量不會計入目前的帳單週期。'
  ],
  [
    'Usage before budget creation isn’t counted in the current billing cycle.',
    '创建预算之前的使用量不计入当前计费周期。',
    '建立預算前的使用量不會計入目前的帳單週期。'
  ],
  [
    'A budget for this product and scope already exists. Please edit the existing budget instead of creating another.',
    '此产品和范围的预算已存在。请编辑现有预算，不要另行创建。',
    '此產品和範圍的預算已存在。請編輯現有預算，不要另外建立。'
  ],
  ['A budget for all SKUs that consume AI credits.', '适用于所有消耗 AI 额度的 SKU 的预算。', '涵蓋所有耗用 AI 點數的 SKU 的預算。']
] as const

const CONFIRMATIONS = [
  [
    'Actions',
    'setube/vue-idle-cishen',
    '确定要删除 setube/vue-idle-cishen 的操作预算吗？',
    '確定要刪除 setube/vue-idle-cishen 的動作預算嗎？'
  ],
  [
    'Codespaces',
    'Octo-Cat/My.Repo_v2',
    '确定要删除 Octo-Cat/My.Repo_v2 的代码空间预算吗？',
    '確定要刪除 Octo-Cat/My.Repo_v2 的程式碼空間預算嗎？'
  ],
  [
    'All AI Credit SKUs',
    'Account mona',
    '确定要删除帐户 mona 的所有 AI 额度 SKU 预算吗？',
    '確定要刪除帳號 mona 的所有 AI 點數 SKU 預算嗎？'
  ],
  [
    'Advanced Security',
    'Organization Acme-Labs',
    '确定要删除组织 Acme-Labs 的高级安全预算吗？',
    '確定要刪除組織 Acme-Labs 的進階安全性預算嗎？'
  ],
  ['Models', 'Enterprise Acme', '确定要删除企业 Acme 的模型预算吗？', '確定要刪除企業 Acme 的模型預算嗎？'],
  [
    'Packages',
    'Repository octo-org/Repo-v3',
    '确定要删除存储库 octo-org/Repo-v3 的软件包预算吗？',
    '確定要刪除儲存庫 octo-org/Repo-v3 的套件預算嗎？'
  ],
  [
    'Shared Storage',
    'Cost center Engineering East',
    '确定要删除成本中心 Engineering East 的共享存储预算吗？',
    '確定要刪除成本中心 Engineering East 的共用儲存空間預算嗎？'
  ],
  [
    'constructor',
    'octo-org/constructor',
    '确定要删除 octo-org/constructor 的 constructor 预算吗？',
    '確定要刪除 octo-org/constructor 的 constructor 預算嗎？'
  ]
] as const

describe.each([
  { language: '简体', bundle: zhCN, billing: cnBilling, column: 2 },
  { language: '繁体', bundle: zhTW, billing: twBilling, column: 3 }
])('账单预算补漏正式语言包（$language）', locale => {
  const matcher = createMatcher(locale.bundle)
  const isolated = createMatcher([['settings', locale.billing]])
  const expected = (cn: string, tw: string) => (locale.column === 2 ? cn : tw)
  let translator: Translator | undefined
  let originalHref: string

  function mount(body: string, path = '/settings/billing/budgets'): Translator {
    history.replaceState(null, '', path)
    document.body.innerHTML = '<main><react-app app-name="billing-app">' + body + '</react-app></main>'
    translator = createTranslator({ host: window, matcher })
    translator.start()
    return translator
  }

  beforeEach(() => {
    originalHref = location.href
  })

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState(null, '', originalHref)
  })

  it.each(PHRASES)('覆盖预算提示及标点变体 %s', (source, cn, tw) => {
    expect(matcher.translate(source, ['common', 'settings'])).toBe(expected(cn, tw))
  })

  it.each(CONFIRMATIONS)('删除确认保留 %s 产品对应的动态范围 %s', (budget, scope, cn, tw) => {
    expect(matcher.translate(`Are you sure you want to delete the ${budget} budget for ${scope}?`, ['common', 'settings'])).toBe(
      expected(cn, tw)
    )
  })

  it.each([
    ['0', '0'],
    ['1', '1'],
    ['10', '26'],
    ['120', '1024']
  ])('仓库列表计数动态替换 %s / %s', (shown, total) => {
    expect(matcher.translate(`Showing ${shown} of ${total} repositories`, ['common', 'settings'])).toBe(
      expected(`显示 ${total} 个存储库中的 ${shown} 个`, `顯示 ${total} 個儲存庫中的 ${shown} 個`)
    )
  })

  it.each([
    'Showing some of 26 repositories',
    'Showing 10 of many repositories',
    'Showing -1 of 26 repositories',
    'Are you sure you want to delete the Actions budget for ?',
    'Are you sure you want to delete the Actions budget for mona? Extra text'
  ])('不匹配残缺或无效的预算句型 %s', source => {
    expect(isolated.translate(source, ['settings'])).toBeUndefined()
  })

  it.each([
    '/settings/billing/budgets',
    '/settings/billing/budgets/new',
    '/settings/billing/budgets/5a3bb5c2-e996-4677-b8c4-d22e891be6bd/edit',
    '/organizations/octo-org/billing/budgets'
  ])('预算页面 %s 的确认、校验和状态均翻译并能还原', path => {
    const confirmation = 'Are you sure you want to delete the Actions budget for setube/vue-idle-cishen?'
    const phrases = PHRASES.map(([source]) => source)
    const html =
      '<section role="dialog" aria-label="Delete budget"><h2 id="confirm">' +
      confirmation +
      '</h2>' +
      phrases.map((source, index) => '<p id="phrase-' + index + '">' + source + '</p>').join('') +
      '<button type="button">Delete budget</button></section>'
    const t = mount(html, path)
    expect($('#confirm').textContent).toBe(expected(CONFIRMATIONS[0][2], CONFIRMATIONS[0][3]))
    PHRASES.forEach(([, cn, tw], index) => expect($('#phrase-' + index).textContent).toBe(expected(cn, tw)))
    t.stop()
    expect(document.querySelector('react-app')!.innerHTML).toBe(html)
  })

  it('晚插入通知和仓库计数变化继续翻译，停用还原最新原文', async () => {
    const t = mount('<div id="dynamic"></div>')
    $('#dynamic').innerHTML = '<div role="status" id="notice">Budget deleted</div><span id="count">Showing 10 of 26 repositories</span>'
    await settle()
    expect($('#notice').textContent).toBe(expected('预算已删除', '預算已刪除'))
    expect($('#count').textContent).toBe(expected('显示 26 个存储库中的 10 个', '顯示 26 個儲存庫中的 10 個'))
    $('#notice').firstChild!.textContent = 'Your budget has been updated'
    $('#count').firstChild!.textContent = 'Showing 20 of 100 repositories'
    await settle()
    expect($('#notice').textContent).toBe(expected('你的预算已更新', '你的預算已更新'))
    expect($('#count').textContent).toBe(expected('显示 100 个存储库中的 20 个', '顯示 100 個儲存庫中的 20 個'))
    t.stop()
    expect($('#notice').textContent).toBe('Your budget has been updated')
    expect($('#count').textContent).toBe('Showing 20 of 100 repositories')
  })

  it('输入值、用户正文和代码不受预算规则影响', () => {
    const source = 'Are you sure you want to delete the Actions budget for setube/vue-idle-cishen?'
    mount(
      '<p id="ui">' +
        source +
        '</p><input id="value" value="' +
        source +
        '"><div class="markdown-body"><p id="body">Budget deleted</p></div><pre><code id="code">Showing 10 of 26 repositories</code></pre>'
    )
    expect($('#ui').textContent).toBe(expected(CONFIRMATIONS[0][2], CONFIRMATIONS[0][3]))
    expect(($('#value') as HTMLInputElement).value).toBe(source)
    expect($('#body').textContent).toBe('Budget deleted')
    expect($('#code').textContent).toBe('Showing 10 of 26 repositories')
  })
})
