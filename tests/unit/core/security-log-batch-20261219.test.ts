import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { settle } from './helpers'

const securityPath = '/settings/security-log'
const actor = (action: string) =>
  `<div class="actor-and-action"><a href="/settings/security-log?q=actor%3Asetube">setube</a> <span class="audit-type"><a href="/settings/security-log?q=action%3A${action}">${action}</a></span></div>`
const event = (action: string, summary: string) =>
  `<div class="TableObject-item audit-log-details-cont js-details-container Details">${actor(action)}<div><span class="context">${summary}</span></div></div>`

let translator: Translator | undefined
function start(html: string, bundle: typeof zhCN | typeof zhTW) {
  history.replaceState(null, '', securityPath)
  document.body.innerHTML = html
  const matcher = createMatcher(bundle as never)
  translator = createTranslator({ host: window, matcher })
  translator.start()
  return translator
}
afterEach(() => {
  translator?.stop()
  translator = undefined
  document.body.innerHTML = ''
})

describe.each([
  { name: '简体', bundle: zhCN, cn: true },
  { name: '繁体', bundle: zhTW, cn: false }
])('安全/审核日志补充：$name', ({ bundle, cn }) => {
  const summaries: readonly (readonly [string, string, string])[] = [
    ['Updated repositories that Dependabot can access', '已更新 Dependabot 可以访问的存储库', '已更新 Dependabot 可以存取的儲存庫'],
    ['Removed deployment branch pattern with value', '已删除部署分支模式 值为', '已刪除部署分支模式 值為'],
    ['Added deployment tag pattern with value', '已添加部署标签模式 值为', '已新增部署標籤模式 值為'],
    ['Removed deployment tag pattern with value', '已删除部署标签模式 值为', '已刪除部署標籤模式 值為'],
    ['Removed a parent issue from an issue', '已从议题中移除父议题', '已從議題中移除父議題'],
    ['Added a parent issue to an issue', '已向议题添加父议题', '已向議題新增父議題'],
    ['Removed a sub-issue from an issue', '已从议题中移除子议题', '已從議題中移除子議題'],
    ['Added a sub-issue to an issue', '已向议题添加子议题', '已向議題新增子議題'],
    ['Changed GitHub Pages visibility to private', '已将 GitHub 页面可见性更改为专用', '已將 GitHub Pages 可見性變更為私人'],
    ['Updated secret', '已更新机密', '已更新機密'],
    ['Created a variable', '已创建变量', '已建立變數'],
    ['Two factor recovery codes viewed', '已查看双因素恢复代码', '已查看雙因素復原代碼'],
    ['Two factor recovery codes downloaded', '已下载双因素恢复代码', '已下載雙因素復原代碼'],
    ['Changed their password', '已更改密码', '已變更密碼'],
    ['Disconnected Patreon account', '已断开 Patreon 帐户', '已中斷 Patreon 帳戶'],
    ['Removed all of', '已移除所有', '已移除所有'],
    ['Removed variable', '已删除变量', '已刪除變數'],
    ['secret COPILOT_MCP_456', '机密 COPILOT_MCP_456', '機密 COPILOT_MCP_456']
  ]

  it.each(summaries)('%s 摘要译出', async (source, expectedCN, expectedTW) => {
    const html = event('user.login', source)
    start(html, bundle)
    await settle()
    expect(document.querySelector('.context')?.textContent).toBe(cn ? expectedCN : expectedTW)
    translator?.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it.each([
    ['Tokyo, , Japan', '日本 东京', '日本 東京'],
    ['Wuxi, Jiangsu, China', '中国 江苏 无锡', '中國 江蘇 無錫'],
    ['New Taipei City, , Taiwan', '中国台湾 新北市', '台灣 新北市']
  ])('%s 地区译出', async (source, expectedCN, expectedTW) => {
    const html = event('user_session.country_change', source)
    start(html, bundle)
    await settle()
    expect(document.querySelector('.context')?.textContent).toBe(cn ? expectedCN : expectedTW)
    translator?.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it('详情表头补齐', async () => {
    const headers = [
      'environment_id',
      'old_value',
      'new_value',
      'title',
      'end_date',
      'filename',
      'query',
      'requested_at',
      'start_date',
      'patreon_email',
      'patreon_username',
      'ruleset_bypass_actors',
      'enabled',
      'ruleset_conditions',
      'ruleset_rules'
    ]
    const expectedCN = [
      '环境 ID',
      '旧值',
      '新值',
      '标题',
      '结束日期',
      '文件名',
      '查询',
      '请求时间',
      '开始日期',
      'Patreon 电子邮件',
      'Patreon 用户名',
      '规则集绕过参与者',
      '已启用',
      '规则集条件',
      '规则集规则'
    ]
    const expectedTW = [
      '環境 ID',
      '舊值',
      '新值',
      '標題',
      '結束日期',
      '檔案名稱',
      '查詢',
      '請求時間',
      '開始日期',
      'Patreon 電子郵件',
      'Patreon 使用者名稱',
      '規則集略過參與者',
      '已啟用',
      '規則集條件',
      '規則集規則'
    ]
    const html = `<table class="entry-details-table">${headers.map(key => `<tr><th>${key}</th><td>value-${key}</td></tr>`).join('')}</table>`
    start(html, bundle)
    await settle()
    const expected = cn ? expectedCN : expectedTW
    headers.forEach((key, index) => {
      expect(document.querySelector(`th:nth-of-type(${index + 1})`)?.textContent ?? document.querySelectorAll('th')[index]?.textContent, key).toBe(expected[index])
    })
    translator?.stop()
  })

  it('未收录 action 代码在二级下拉中按命名空间译出', async () => {
    const cases: readonly (readonly [string, string, string])[] = [
      ['action:business.add_admin', '操作：企业：添加管理员', '動作：企業：新增管理員'],
      ['action:user.change_password', '操作：用户：更改密码', '動作：使用者：變更密碼']
    ]
    for (const [value, expectedCN, expectedTW] of cases) {
      const desc = value.slice(value.indexOf(':') + 1)
      const html =
        '<audit-log-filter>' +
        `<div role="listbox"><div class="js-navigation-item" role="option" data-value="${value}" aria-label="${value} ${desc}"><span class="text-bold">${value}</span> <span class="autocomplete-text-qualifier"> ${desc}</span></div></div>` +
        '</audit-log-filter>'
      const t = start(html, bundle)
      await settle()
      expect(document.querySelector('.text-bold')?.textContent).toBe(cn ? expectedCN : expectedTW)
      expect(document.querySelector('.autocomplete-text-qualifier')?.textContent?.trim()).toBe(cn ? expectedCN.slice(3) : expectedTW.slice(3))
      expect(document.querySelector('[role="option"]')?.getAttribute('aria-label')).toBe(cn ? expectedCN : expectedTW)
      t.stop()
    }
  })
})
