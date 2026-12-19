import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import auditActionsCN from '../../../src/locales/zh-CN/org-settings/audit-actions'
import auditActionsTW from '../../../src/locales/zh-TW/org-settings/audit-actions'
import { settle } from './helpers'

const auditPath = '/organizations/19622574512/settings/audit-log'

const actor = (action: string, login = '1962257451') =>
  `<div class="actor-and-action"><span class="member-username"><a class="member-link Link" href="https://github.com/${login}">${login}</a> </span>– <span class="audit-type"><span class="position-relative"><a class="Link" href="https://github.com/organizations/19622574512/settings/audit-log?q=action%3A${action}">${action}</a></span></span></div>`

const event = (action: string, summary: string, details = '') =>
  `<div class="TableObject-item audit-log-details-cont js-details-container Details">${actor(action)}<div>${summary}</div>${details}</div>`

const link = (href: string, text: string) => `<a class="Link--inTextBlock" href="${href}">${text}</a>`

/** 一级限定符（来自页面 data-suggestable-qualifiers）：值、说明、简体显示、繁体显示 */
const qualifiers: readonly (readonly [string, string, string, string])[] = [
  ['action:', 'filter by action', '操作：', '動作：'],
  ['actor:', 'filter by author', '参与者：', '執行者：'],
  ['country:', 'filter by country', '国家/地区：', '國家/地區：'],
  ['created:', 'filter by created date', '创建时间：', '建立日期：'],
  ['operation:', 'filter by operation', '操作类型：', '操作類型：'],
  ['org:', 'filter by organization', '组织：', '組織：'],
  ['repo:', 'filter by repository', '存储库：', '儲存庫：'],
  ['token_id:', 'filter by token ID', '令牌 ID：', '權杖 ID：'],
  ['user:', 'filter by user', '用户：', '使用者：'],
  ['hashed_token:', 'filter by access token', '令牌哈希值：', '權杖雜湊值：']
]

/** 二级操作值（来自页面操作建议） */
const operations: readonly (readonly [string, string, string])[] = [
  ['access', '访问', '存取'],
  ['authentication', '身份验证', '驗證'],
  ['create', '创建', '建立'],
  ['modify', '修改', '修改'],
  ['remove', '移除', '移除'],
  ['restore', '恢复', '還原'],
  ['transfer', '转移', '轉移']
]

/** 代表性二级操作码：覆盖多段尾部、无文档项、产物、Copilot 与赞助 */
const actionCodes: readonly (readonly [string, string, string])[] = [
  ['account.billing_date_change', '帐户：账单日期更改', '帳戶：帳單日期變更'],
  ['org.update_repo_self_hosted_runners_policy', '组织：更新存储库级自托管运行器策略', '組織：更新儲存庫級自架執行器政策'],
  ['noodles.archive', '功能工作区：存档', '功能工作區：封存'],
  ['issue_artifact.create', '议题附件：创建', '議題附件：建立'],
  ['copilot.cfb_seat_added', 'Copilot：已添加 Copilot 商业版席位', 'Copilot：已新增 Copilot 商務版席次'],
  ['sponsors.fiscal_host_change', '赞助者：财务主办方已更改', '贊助者：財務主辦方已變更']
]

/** 摘要 case：[名称, action, 摘要 HTML, 简体期望, 繁体期望] */
const summaryCases: readonly (readonly [string, string, string, string, string])[] = [
  [
    '取消存档后禁用 Dependabot 漏洞警报',
    'repository_vulnerability_alerts.disable',
    `Disabled Dependabot Vulnerability alerts for <span class="context">${link('x', 'setube-organization')}</span> because the repository was unarchived`,
    '已禁用 setube-organization 的 Dependabot 漏洞警报 因为该存储库已取消存档',
    '已停用 setube-organization 的 Dependabot 弱點警示 因為該儲存庫已取消封存'
  ],
  [
    '取消存档后启用 Dependabot 漏洞警报',
    'repository_vulnerability_alerts.enable',
    `Enabled Dependabot Vulnerability alerts for <span class="context">${link('x', 'setube-organization')}</span> because the repository was unarchived`,
    '已启用 setube-organization 的 Dependabot 漏洞警报 因为该存储库已取消存档',
    '已啟用 setube-organization 的 Dependabot 弱點警示 因為該儲存庫已取消封存'
  ],
  [
    '创建议题类型',
    'issue_type.create',
    `Created the <strong class="context">123</strong> issue type in the <span class="context">${link('x', '19622574512')}</span> organization.`,
    '创建了议题类型 123，所属组织为 19622574512。',
    '建立了議題類型 123，所屬組織為 19622574512。'
  ],
  [
    '删除议题类型',
    'issue_type.destroy',
    `Deleted the <strong class="context">任务</strong> issue type in the <span class="context">${link('x', '19622574512')}</span> organization.`,
    '删除了议题类型 任务，所属组织为 19622574512。',
    '刪除了議題類型 任务，所屬組織為 19622574512。'
  ],
  [
    'Web 钩子配置更新',
    'hook.config_changed',
    'Updated <span class="context">webhook</span> configuration for <span class="context">app</span>',
    '更新了 Web 钩子 配置 于 app',
    '更新了 Web 鉤子 設定 於 app'
  ],
  [
    '首次贡献者策略',
    'org.set_actions_fork_pr_approvals_policy',
    `Set policy to require approval for fork pull request workflows from <span class="context">first-time contributors new to GitHub</span> for <span class="context">${link('x', '19622574512')}</span>.`,
    '将策略设为来自 GitHub 新用户中的首次贡献者 的复刻拉取请求工作流需经批准，适用于 19622574512。',
    '將政策設為來自 GitHub 新使用者中的首次貢獻者 的分叉拉取請求工作流程需經核准，適用於 19622574512。'
  ],
  [
    '自托管运行器策略的选定范围',
    'org.update_repo_self_hosted_runners_policy',
    'Updated the repo-level self-hosted runners policy from <span class="context">all</span> entities to <span class="context">selected</span> entities',
    '将存储库级自托管运行器策略从 全部 实体更新为 选定 实体',
    '將儲存庫層級自架執行器政策從 全部 實體更新為 選取的 實體'
  ]
]

describe.each([
  { name: '简体', bundle: zhCN, cn: true },
  { name: '繁体', bundle: zhTW, cn: false }
])('第四批反馈：审核日志筛选建议与摘要（$name）', ({ bundle, cn }) => {
  const matcher = createMatcher(bundle)
  const originalUrl = location.href
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState(null, '', originalUrl)
  })

  function start(html: string, path = auditPath) {
    history.replaceState(null, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ host: window, matcher })
    translator.start()
    return translator
  }

  /** 构造一级建议项；提交项带 data-search 且无 data-value */
  function suggestion(value: string, bold: string, description: string, submit = false) {
    if (submit) {
      return `<div role="option" data-action="navigation:focus:audit-log-filter#handleSuggestionNavigation" data-search="true"><span class="text-bold">${bold}</span></div>`
    }
    return `<div class="js-navigation-item" role="option" data-value="${value}" data-action="navigation:focus:audit-log-filter#handleSuggestionNavigation" aria-label="${value} ${description}"><span class="text-bold">${bold}</span> <span class="autocomplete-text-qualifier color-fg-muted">&nbsp;${description}</span></div>`
  }

  it('一级限定符：显示、说明与读屏名称都翻译，data-value 保持原文', async () => {
    const html = `<audit-log-filter><div role="listbox" aria-label="Available filters"><p aria-hidden="true">Available filters</p>${qualifiers
      .map(([value, description]) => suggestion(value, value, description))
      .join('')}</div></audit-log-filter>`
    const t = start(html)
    await settle()
    const options = [...document.querySelectorAll('[role="listbox"] [role="option"]')]
    expect(options).toHaveLength(qualifiers.length)
    qualifiers.forEach(([value, description, cnLabel, twLabel], index) => {
      const option = options[index]!
      expect(option.querySelector('.text-bold')?.textContent).toBe(cn ? cnLabel : twLabel)
      expect(option.getAttribute('data-value')).toBe(value)
      expect(option.getAttribute('aria-label')).toBe(
        (cn ? cnLabel : twLabel) +
          (cn
            ? {
                'filter by action': '按操作筛选',
                'filter by author': '按参与者筛选',
                'filter by country': '按国家/地区筛选',
                'filter by created date': '按创建日期筛选',
                'filter by operation': '按操作类型筛选',
                'filter by organization': '按组织筛选',
                'filter by repository': '按存储库筛选',
                'filter by token ID': '按令牌 ID 筛选',
                'filter by user': '按用户筛选',
                'filter by access token': '按访问令牌筛选'
              }[description]
            : {
                'filter by action': '依動作篩選',
                'filter by author': '依執行者篩選',
                'filter by country': '依國家/地區篩選',
                'filter by created date': '依建立日期篩選',
                'filter by operation': '依操作類型篩選',
                'filter by organization': '依組織篩選',
                'filter by repository': '依儲存庫篩選',
                'filter by token ID': '依權杖 ID 篩選',
                'filter by user': '依使用者篩選',
                'filter by access token': '依存取權杖篩選'
              }[description])
      )
      expect(description).toBeTruthy()
    })
    t.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it('二级操作值：operation:* 与 action:* 都翻译，data-value 保持原文', async () => {
    const items: readonly (readonly [string, string, string, string])[] = [
      ...operations.map(([value, cnValue, twValue]) => [`operation:${value}`, value, cnValue, twValue] as const),
      ...actionCodes.map(([code, cnLabel, twLabel]) => [`action:${code}`, code, cnLabel, twLabel] as const)
    ]
    const html = `<audit-log-filter><div role="listbox" aria-label="Available filters">${items
      .map(([value, description]) => suggestion(value, value, description))
      .join('')}</div></audit-log-filter>`
    const t = start(html)
    await settle()
    const options = [...document.querySelectorAll('[role="listbox"] [role="option"]')]
    expect(options).toHaveLength(items.length)
    items.forEach(([value, , cnLabel, twLabel], index) => {
      const option = options[index]!
      const label = cn ? cnLabel : twLabel
      expect(option.querySelector('.text-bold')?.textContent).toBe(
        value.startsWith('operation:') ? (cn ? '操作类型：' : '操作類型：') + label : (cn ? '操作：' : '動作：') + label
      )
      expect(option.querySelector('.autocomplete-text-qualifier')?.textContent).toBe(`\u00a0${label}`)
      const prefix = value.startsWith('operation:') ? (cn ? '操作类型：' : '操作類型：') : cn ? '操作：' : '動作：'
      expect(option.getAttribute('aria-label')).toBe(prefix + label + '，' + label)
      expect(option.getAttribute('data-value')).toBe(value)
    })
    t.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it('提交建议的用户输入保持原文，不被误当作限定符', async () => {
    const html = `<audit-log-filter><div role="listbox" aria-label="Available filters">${suggestion('', 'action:foo', '', true)}</div></audit-log-filter>`
    const t = start(html)
    await settle()
    expect(document.querySelector('[data-search="true"] .text-bold')?.textContent).toBe('action:foo')
    t.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it('动态取值只译限定符前缀，值与未知说明保持原文', async () => {
    const dynamic = [
      ['country:中国香港', '中国香港', '国家/地区：', '國家/地區：'],
      ['org:19622574512', '19622574512', '组织：', '組織：'],
      ['user:setube', 'setube', '用户：', '使用者：']
    ] as const
    const html = `<audit-log-filter><div role="listbox" aria-label="Available filters">${dynamic.map(([value, desc]) => suggestion(value, value, desc)).join('')}</div></audit-log-filter>`
    const t = start(html)
    await settle()
    const options = [...document.querySelectorAll('[role="option"]')]
    options.forEach((option, i) => {
      const [value, desc, cnPrefix, twPrefix] = dynamic[i]!
      expect(option.querySelector('.text-bold')?.textContent).toBe((cn ? cnPrefix : twPrefix) + desc)
      expect(option.getAttribute('data-value')).toBe(value)
    })
    t.stop()
    expect(matcher.translateRaw('action: filter by anything', ['common', 'org-settings'])).toBeUndefined()
    expect(matcher.translateRaw('Action: filter by action', ['common', 'org-settings'])).toBeUndefined()
  })

  it('状态文案：可用筛选器、加载中、提交与不支持的筛选器', async () => {
    const html = `<audit-log-filter><div role="listbox" aria-label="Available filters"><p aria-hidden="true">Available filters</p><span class="js-filter-loading">loading...</span></div><p>Sorry, we don't support the <span class="text-bold">foo:</span> filter yet. <a href="/docs">Learn more about filters.</a></p></audit-log-filter>`
    const t = start(html)
    await settle()
    expect(document.body.textContent).toContain(cn ? '可用筛选器' : '可用的篩選器')
    expect(document.body.textContent).toContain(cn ? '加载中...' : '載入中...')
    expect(document.body.textContent).toContain(cn ? '暂不支持' : '尚不支援')
    expect(document.body.textContent).toContain(cn ? '了解筛选器。' : '瞭解篩選器。')
    t.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it.each(summaryCases)('%s', async (_, action, summary, expectedCN, expectedTW) => {
    const html = event(action, summary)
    const t = start(html)
    await settle()
    expect(document.querySelector('.actor-and-action + div')?.textContent).toBe(cn ? expectedCN : expectedTW)
    t.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it('详情表：议题类型的 enabled 与布尔值', async () => {
    const details = '<table class="entry-details-table"><tbody><tr><th>action</th><td>issue_type.create</td></tr><tr><th>enabled</th><td>true</td></tr><tr><th>old_enabled</th><td>false</td></tr></tbody></table>'
    const html = event('issue_type.create', 'Created the 123 issue type in the 19622574512 organization.', details)
    const t = start(html)
    await settle()
    expect([...document.querySelectorAll('.entry-details-table tr')].map(row => row.textContent)).toEqual(
      cn ? ['操作issue_type.create', '已启用是', '原启用状态否'] : ['操作issue_type.create', '已啟用是', '原啟用狀態否']
    )
    t.stop()
    expect(document.body.innerHTML).toBe(html)
  })
})

describe('第四批反馈：操作码译名完整性', () => {
  const tables = [
    { name: '简体', dict: auditActionsCN },
    { name: '繁体', dict: auditActionsTW }
  ] as const

  it.each(tables)('$name 的 1048 条操作码都有非空译文', ({ dict }) => {
    const boldTable = dict.contextual[0]![1]
    const codes = Object.keys(boldTable).filter(key => key.startsWith('action:') && key !== 'action:')
    expect(codes.length).toBe(1048)
    for (const code of codes) {
      const translation = boldTable[code]
      expect(translation, code).toBeTruthy()
      expect(translation!.length, code).toBeGreaterThan(0)
    }
  })

  it('简繁操作码集合逐条对应', () => {
    const codes = (dict: typeof auditActionsCN) => Object.keys(dict.contextual[0]![1]).filter(key => key.startsWith('action:') && key !== 'action:').sort()
    expect(codes(auditActionsCN)).toEqual(codes(auditActionsTW))
  })
})
