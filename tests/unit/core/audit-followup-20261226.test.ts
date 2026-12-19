import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { settle } from './helpers'

const auditPath = '/organizations/19622574512/settings/audit-log'
const actor = (action: string, login = '1962257451') =>
  `<div class="actor-and-action"><span class="member-username"><a class="member-link Link" href="https://github.com/${login}">${login}</a> </span>– <span class="audit-type"><span class="position-relative"><a class="Link" href="https://github.com/organizations/19622574512/settings/audit-log?q=action%3A${action}">${action}</a></span></span></div>`
const event = (action: string, summary: string) =>
  `<div class="TableObject-item audit-log-details-cont js-details-container Details">${actor(action)}<div>${summary}</div></div>`
const link = (href: string, text: string) => `<a class="Link--inTextBlock" href="${href}">${text}</a>`
const ctx = (s: string) => `<span class="context">${s}</span>`

let translator: Translator | undefined
function start(html: string, bundle: typeof zhCN | typeof zhTW) {
  history.replaceState(null, '', auditPath)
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
])('第五批反馈：$name', ({ bundle, cn }) => {
  /** 二级建议中的动态值项：只译限定符前缀，值与说明是用户内容保持原文 */
  const dynamicSuggestions: readonly (readonly [string, string, string, string])[] = [
    ['country:', 'country:中国香港', '国家/地区：', '國家/地區：'],
    ['actor:', 'actor:setube', '参与者：', '執行者：'],
    ['repo:', 'repo:19622574512/demo-repository', '存储库：', '儲存庫：'],
    ['created:', 'created:2026-12-19', '创建时间：', '建立日期：'],
    ['org:', 'org:19622574512', '组织：', '組織：'],
    ['token_id:', 'token_id:12345', '令牌 ID：', '權杖 ID：'],
    ['user:', 'user:setube', '用户：', '使用者：'],
    ['hashed_token:', 'hashed_token:abc123', '令牌哈希值：', '權杖雜湊值：']
  ]

  it.each(dynamicSuggestions)('二级建议 %s 的前缀被翻译，值保持原文', async (_, value, cnPrefix, twPrefix) => {
    const desc = value.slice(value.indexOf(':') + 1)
    const html =
      '<audit-log-filter>' +
      `<div role="listbox"><div class="js-navigation-item" role="option" data-value="${value}" data-action="navigation:focus:audit-log-filter#handleSuggestionNavigation" aria-label="${value} ${desc}"><span class="text-bold">${value}</span> <span class="autocomplete-text-qualifier"> ${desc}</span></div></div>` +
      '</audit-log-filter>'
    const t = start(html, bundle)
    await settle()
    const option = document.querySelector('[role="option"]')!
    const prefix = cn ? cnPrefix : twPrefix
    expect(option.querySelector('.text-bold')?.textContent).toBe(prefix + desc)
    expect(option.getAttribute('aria-label')).toBe(prefix + desc + ' ' + desc)
    expect(option.getAttribute('data-value')).toBe(value)
    t.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it('二级建议中 action/operation 的已知值仍整段翻译', async () => {
    const cases: readonly (readonly [string, string, string])[] = [
      ['action:account.billing_date_change', '操作：帐户：账单日期更改', '動作：帳戶：帳單日期變更'],
      ['operation:access', '操作类型：访问', '操作類型：存取']
    ]
    for (const [value, expectedCN, expectedTW] of cases) {
      const desc = value.slice(value.indexOf(':') + 1)
      const html =
        '<audit-log-filter>' +
        `<div role="listbox"><div class="js-navigation-item" role="option" data-value="${value}" data-action="navigation:focus:audit-log-filter#handleSuggestionNavigation" aria-label="${value} ${desc}"><span class="text-bold">${value}</span> <span class="autocomplete-text-qualifier"> ${desc}</span></div></div>` +
        '</audit-log-filter>'
      const t = start(html, bundle)
      await settle()
      expect(document.querySelector('.text-bold')?.textContent).toBe(cn ? expectedCN : expectedTW)
      t.stop()
      expect(document.querySelector('[role="option"]')?.getAttribute('data-value')).toBe(value)
    }
  })

  /** 摘要 case：[名称, action, 摘要 HTML, 简体期望, 繁体期望] */
  const summaryCases: readonly (readonly [string, string, string, string, string])[] = [
    [
      'fork PR 审批策略：所有外部协作者',
      'org.set_actions_fork_pr_approvals_policy',
      `Set policy to require approval for fork pull request workflows from ${ctx('all outside collaborators')} for ${ctx(link('x', '19622574512'))}.`,
      '将策略设为来自 所有外部协作者 的复刻拉取请求工作流需经批准，适用于 19622574512。',
      '將政策設為來自 所有外部協作者 的分叉拉取請求工作流程需經核准，適用於 19622574512。'
    ],
    [
      'fork PR 审批策略：首次贡献者',
      'org.set_actions_fork_pr_approvals_policy',
      `Set policy to require approval for fork pull request workflows from ${ctx('first-time contributors')} for ${ctx(link('x', '19622574512'))}.`,
      '将策略设为来自 首次贡献者 的复刻拉取请求工作流需经批准，适用于 19622574512。',
      '將政策設為來自 首次貢獻者 的分叉拉取請求工作流程需經核准，適用於 19622574512。'
    ],
    [
      'fork PR 审批策略：GitHub 新用户中的首次贡献者',
      'org.set_actions_fork_pr_approvals_policy',
      `Set policy to require approval for fork pull request workflows from ${ctx('first-time contributors new to GitHub')} for ${ctx(link('x', '19622574512'))}.`,
      '将策略设为来自 GitHub 新用户中的首次贡献者 的复刻拉取请求工作流需经批准，适用于 19622574512。',
      '將政策設為來自 GitHub 新使用者中的首次貢獻者 的分叉拉取請求工作流程需經核准，適用於 19622574512。'
    ],
    [
      '代码质量实体策略设为 true',
      'org.code_quality_entity_policy_update',
      `Updated Code Quality entity policy to ${ctx('true')} for ${ctx(link('x', '19622574512'))}`,
      '已将代码质量实体策略设为 是 适用对象为 19622574512',
      '已將程式碼品質實體政策設為 是 適用對象為 19622574512'
    ],
    [
      'OIDC 令牌声明添加自定义属性',
      'org.oidc_custom_property_inclusion_created',
      `Added custom property ${ctx('1')} to OIDC token claims`,
      '已将自定义属性 1 添加到 OIDC 令牌声明',
      '已將自訂屬性 1 新增至 OIDC 權杖宣告'
    ],
    [
      '更新自定义属性',
      'custom_property_definition.update',
      `Updated custom property ${ctx('1')}`,
      '已更新自定义属性 1',
      '已更新自訂屬性 1'
    ],
    // 真实页面里取值和属性名常是普通文本，而不是带 context 类的槽位。
    [
      'fork PR 审批策略：纯文本取值',
      'org.set_actions_fork_pr_approvals_policy',
      `Set policy to require approval for fork pull request workflows from all outside collaborators for ${link('x', '19622574512')}.`,
      '将策略设为来自所有外部协作者的复刻拉取请求工作流需经批准，适用于 19622574512。',
      '將政策設為來自所有外部協作者的分叉拉取請求工作流程需經核准，適用於 19622574512。'
    ],
    [
      'fork PR 审批策略：无 context 类的槽位',
      'org.set_actions_fork_pr_approvals_policy',
      `Set policy to require approval for fork pull request workflows from <span class="css-truncate"><span>first-time contributors new to GitHub</span></span> for ${link('x', '19622574512')}.`,
      '将策略设为来自 GitHub 新用户中的首次贡献者 的复刻拉取请求工作流需经批准，适用于 19622574512。',
      '將政策設為來自 GitHub 新使用者中的首次貢獻者 的分叉拉取請求工作流程需經核准，適用於 19622574512。'
    ],
    [
      '代码质量实体策略：纯文本 true',
      'org.code_quality_entity_policy_update',
      `Updated Code Quality entity policy to true for ${link('x', '19622574512')}`,
      '已将代码质量实体策略设为是 适用对象为 19622574512',
      '已將程式碼品質實體政策設為是 適用對象為 19622574512'
    ],
    [
      'OIDC 令牌声明：纯文本属性序号',
      'org.oidc_custom_property_inclusion_created',
      'Added custom property 1 to OIDC token claims',
      '已将自定义属性 1 添加到 OIDC 令牌声明',
      '已將自訂屬性 1 新增至 OIDC 權杖宣告'
    ]
  ]

  it.each(summaryCases)('%s', async (_, action, summary, expectedCN, expectedTW) => {
    const html = event(action, summary)
    const t = start(html, bundle)
    await settle()
    expect(document.querySelector('.actor-and-action + div')?.textContent).toBe(cn ? expectedCN : expectedTW)
    t.stop()
    expect(document.body.innerHTML).toBe(html)
  })
})
