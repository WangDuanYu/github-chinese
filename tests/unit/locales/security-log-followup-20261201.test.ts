import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from '../core/helpers'

const SECURITY_LOG = '/settings/security-log'
const REPOSITORY = 'owner/repo'
const REPOSITORY_LINK = '<a class="Link--inTextBlock" href="/owner/repo">owner/repo</a>'
const BUDGET_CASES = [
  { action: 'created', limit: 'with a limit of', tense: 'are', alerts: 'enabled', amount: '0', policy: 'PreventFurtherUsage' },
  { action: 'updated', limit: 'to a new limit of', tense: 'were', alerts: 'enabled', amount: '0', policy: 'PreventFurtherUsage' },
  { action: 'deleted', limit: 'with a limit of', tense: 'were', alerts: 'disabled', amount: '0', policy: 'PreventFurtherUsage' },
  { action: 'updated', limit: 'to a new limit of', tense: 'are', alerts: 'disabled', amount: '1,234.56', policy: 'CustomUsagePolicy' },
  { action: 'created', limit: 'with a limit of', tense: 'are', alerts: 'enabled', amount: '0', policy: '' }
] as const

function entry(contents: string, id = 'description'): string {
  return `<div class="audit-log-details-cont"><div class="actor-and-action">GitHub System</div><div id="${id}">${contents}</div></div>`
}

function budgetHtml(test: (typeof BUDGET_CASES)[number]): string {
  return `<span></span>Budget was <strong>${test.action}</strong> ${test.limit} <span class="context">${test.amount}</span> (<span class="context">${test.policy}</span>). <span>Budget alerts ${test.tense} ${test.alerts}.</span>`
}

describe.each([
  {
    language: '简体',
    bundle: zhCN,
    actions: { created: '创建了', updated: '更新了', deleted: '删除了' },
    codespaceActions: { Created: '创建了', Started: '启动了', Stopped: '停止了', Deleted: '删除了' },
    budget: '预算',
    limit: '限额为',
    stop: '阻止继续使用',
    alerts: { enabled: '预算警报已启用。', disabled: '预算警报已禁用。' },
    system: 'GitHub 系统',
    agent: 'Copilot 软件工程智能体',
    logout: '已退出登录'
  },
  {
    language: '繁体',
    bundle: zhTW,
    actions: { created: '建立了', updated: '更新了', deleted: '刪除了' },
    codespaceActions: { Created: '建立了', Started: '啟動了', Stopped: '停止了', Deleted: '刪除了' },
    budget: '預算',
    limit: '限額為',
    stop: '阻止繼續使用',
    alerts: { enabled: '預算警示已啟用。', disabled: '預算警示已停用。' },
    system: 'GitHub 系統',
    agent: 'Copilot 軟體工程代理',
    logout: '已登出'
  }
])('个人安全日志事件补漏（$language）', locale => {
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

  function start(html: string, beforeStart?: () => void): Translator {
    history.replaceState(null, '', SECURITY_LOG)
    document.body.innerHTML = html
    beforeStart?.()
    translator = createTranslator({ host: window, matcher })
    translator.start()
    expect(translator.pages).toEqual(detectPages(new URL(location.href)))
    expect(translator.pages).toEqual(['common', 'settings'])
    return translator
  }

  function expectedBudget(test: (typeof BUDGET_CASES)[number]): string {
    const policy = test.policy === 'PreventFurtherUsage' ? locale.stop : test.policy
    return `${locale.actions[test.action]}${locale.budget}，${locale.limit} ${test.amount}${policy ? `（${policy}）` : ''}。${locale.alerts[test.alerts]}`
  }

  it.each(BUDGET_CASES)('真实预算容器：$action，$limit，$tense $alerts，策略“$policy”', test => {
    const original = budgetHtml(test)
    const t = start(entry(original))
    const description = $('#description')
    const action = description.querySelector('strong')!
    const spans = [...description.querySelectorAll('span')]
    expect(description.textContent).toBe(expectedBudget(test))
    expect(description.querySelector('strong')).toBe(action)
    expect([...description.querySelectorAll('span')]).toEqual(spans)
    t.stop()
    expect(description.innerHTML).toBe(original)
  })

  it.each(['Created', 'Started', 'Stopped', 'Deleted'] as const)('%s codespace：纯文本和末尾无 Text 的仓库链接', action => {
    const html =
      entry(`${action} codespace for ${REPOSITORY}`, 'plain') +
      entry(`${action} codespace for <span class="context">${REPOSITORY_LINK}</span>`, 'linked')
    let link: Element | null = null
    const t = start(html, () => {
      link = $('#linked a')
    })
    const expected =
      locale.codespaceActions[action] + (locale.language === '简体' ? '以下存储库的代码空间 ' : '以下儲存庫的程式碼空間 ') + REPOSITORY
    expect($('#plain').textContent).toBe(expected)
    expect($('#linked').textContent).toBe(expected)
    expect($('#linked a')).toBe(link)
    expect($('#linked a').getAttribute('href')).toBe('/owner/repo')
    expect($('#linked a').textContent).toBe(REPOSITORY)
    t.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it.each([
    {
      source: 'Auth token refreshed and used in codespace on',
      cn: '已刷新身份验证令牌并用于以下存储库的代码空间 ',
      tw: '已重新整理驗證權杖並用於以下儲存庫的程式碼空間 '
    },
    { source: 'Deleted GitHub Pages site in', cn: '删除了以下存储库的 GitHub 页面站点 ', tw: '刪除了以下儲存庫的 GitHub 頁面網站 ' }
  ])('$source：链接及其地址保留，纯文本同样覆盖', test => {
    const html =
      entry(`${test.source} ${REPOSITORY}`, 'plain') + entry(`${test.source} <span class="context">${REPOSITORY_LINK}</span>`, 'linked')
    let link: Element | null = null
    const t = start(html, () => {
      link = $('#linked a')
    })
    const expected = (locale.language === '简体' ? test.cn : test.tw) + REPOSITORY
    expect($('#plain').textContent).toBe(expected)
    expect($('#linked').textContent).toBe(expected)
    expect($('#linked a')).toBe(link)
    expect($('#linked a').getAttribute('href')).toBe('/owner/repo')
    t.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it.each(['', REPOSITORY])('权限授权：目标“%s”和 JSON 原样保留', target => {
    const requested = '{"read":true,"custom":"值"}'
    const revoked = '{"write":false}'
    const message = `authorized permissions for codespaces for ${target} :: requested = ${requested} :: revoked = ${revoked}`
    const t = start(entry(message))
    const name = target ? ` ${target} ` : ''
    expect($('#description').textContent).toBe(
      locale.language === '简体'
        ? `为${name}代码空间授权了权限 :: 请求 = ${requested} :: 撤销 = ${revoked}`
        : `為${name}程式碼空間授予了權限 :: 請求 = ${requested} :: 撤銷 = ${revoked}`
    )
    t.stop()
    expect($('#description').textContent).toBe(message)
  })

  it.each([
    { enabled: 'true', type: 'product', name: 'sandbox' },
    { enabled: 'false', type: 'product', name: 'sandbox' },
    { enabled: 'true', type: 'custom-type', name: 'custom-name' }
  ])('超额策略 $enabled / $type / $name 合并 strong 与 span 后翻译', test => {
    const html = `Overage policy was <strong>${test.enabled}</strong> for policy type\n<span class="context">${test.type}</span> and name\n<span class="context">${test.name}</span>.`
    const t = start(entry(html))
    const cn = locale.language === '简体'
    const type = test.type === 'product' ? (cn ? '产品' : '產品') : test.type
    const name = test.name === 'sandbox' ? (cn ? '沙盒' : '沙箱') : test.name
    expect($('#description').textContent).toBe(
      cn
        ? `超额使用策略已设为${test.enabled === 'true' ? '开启' : '关闭'}，策略类型为${type}，名称为${name}。`
        : `超額用量政策已設為${test.enabled === 'true' ? '開啟' : '關閉'}，政策類型為${type}，名稱為${name}。`
    )
    t.stop()
    expect($('#description').innerHTML).toBe(html)
  })

  it('预算异步插入和原有槽位更新后重新翻译，停用还原最新字段', async () => {
    const t = start('<main id="late"></main>')
    $('#late').innerHTML = entry(budgetHtml(BUDGET_CASES[0]))
    await settle()
    const description = $('#description')
    expect(description.textContent).toBe(expectedBudget(BUDGET_CASES[0]))
    const action = description.querySelector('strong')!
    const spans = [...description.querySelectorAll('span')]
    action.textContent = 'deleted'
    spans[1]!.textContent = '1,234.56'
    spans[2]!.textContent = 'CustomUsagePolicy'
    spans[3]!.textContent = 'Budget alerts were disabled.'
    await settle()
    expect(description.textContent).toBe(
      `${locale.actions.deleted}${locale.budget}，${locale.limit} 1,234.56（CustomUsagePolicy）。${locale.alerts.disabled}`
    )
    expect(description.querySelector('strong')).toBe(action)
    expect([...description.querySelectorAll('span')]).toEqual(spans)
    t.stop()
    expect(description.textContent).toBe('Budget was deleted with a limit of 1,234.56 (CustomUsagePolicy). Budget alerts were disabled.')
  })

  it('系统参与者、Copilot 参与者和退出登录状态译出', () => {
    const t = start('<p id="system">GitHub System</p><p id="agent">Copilot SWE Agent</p><p id="logout">Logged out</p>')
    expect($('#system').textContent).toBe(locale.system)
    expect($('#agent').textContent).toBe(locale.agent)
    expect($('#logout').textContent).toBe(locale.logout)
    t.stop()
    expect($('#system').textContent).toBe('GitHub System')
    expect($('#agent').textContent).toBe('Copilot SWE Agent')
    expect($('#logout').textContent).toBe('Logged out')
  })

  it('详情字段名译出，原始数据、代码、Markdown 和用户输入不改写', () => {
    const message = 'Budget was updated with a limit of 0 (PreventFurtherUsage). Budget alerts are enabled.'
    const raw =
      '<table class="entry-details-table" id="raw"><tbody><tr><th>actor</th><td>GitHub System</td></tr><tr><th>agent</th><td>Copilot SWE Agent</td></tr><tr><th>action</th><td>updated</td></tr><tr><th>budget_type</th><td>PreventFurtherUsage</td></tr><tr><th>enabled</th><td>true</td></tr><tr><th>status</th><td>Logged out</td></tr></tbody></table>'
    start(
      entry(budgetHtml(BUDGET_CASES[0])) +
        raw +
        '<pre><code id="code"></code></pre><div class="markdown-body" id="markdown"></div><input id="input"><textarea id="textarea"></textarea>'
    )
    const table = $('#raw')
    const expected = raw
      .replace('<th>actor</th>', `<th>${locale.language === '简体' ? '参与者' : '參與者'}</th>`)
      .replace('<th>action</th>', '<th>操作</th>')
      .replace('<th>status</th>', `<th>${locale.language === '简体' ? '状态' : '狀態'}</th>`)
      .replace('<th>enabled</th>', `<th>${locale.language === '简体' ? '已启用' : '已啟用'}</th>`)
    // 后续插入的用户内容与初始化时的原始字段表遵循同样的保护。
    $('#code').textContent = message
    $('#markdown').textContent = message
    const input = $('#input') as HTMLInputElement
    const textarea = $('#textarea') as HTMLTextAreaElement
    input.value = message
    textarea.value = message
    translator!.flush()
    expect(table.outerHTML).toBe(expected)
    expect($('#code').textContent).toBe(message)
    expect($('#markdown').textContent).toBe(message)
    expect(input.value).toBe(message)
    expect(textarea.value).toBe(message)
    expect($('#description').textContent).toBe(expectedBudget(BUDGET_CASES[0]))
    translator!.stop()
    expect(table.outerHTML).toBe(raw)
  })
})
