import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { translateTitleText } from '../../../src/core/title'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const enterprise = '/enterprises/example-ent'
const audit = '/organizations/example-org/settings/audit-log'
const event = (text: string) => `<div class="audit-log-details-cont"><div class="actor-and-action"></div><div>${text}</div></div>`
const events = 'installation_target, meta, security_advisory'
const fields = [
  ['new_access', 'all', '新访问权限', '新存取權限'],
  ['old_access', 'none', '旧访问权限', '舊存取權限'],
  ['config', '<strong>public</strong><br>private', '配置', '設定'],
  ['events', events, '事件', '事件'],
  ['hook_id', '123', 'Web 钩子 ID', 'Web 鉤子 ID'],
  ['permissions', events, '权限', '權限'],
  ['config_was', 'private', '原配置', '原設定']
] as const

describe.each([
  { name: '简体', bundle: zhCN, cn: true },
  { name: '繁体', bundle: zhTW, cn: false }
])('组织与企业页面补译（$name）', ({ bundle, cn }) => {
  const matcher = createMatcher(bundle)
  const originalUrl = location.href
  const pages = (path: string) => detectPages(new URL(path, 'https://github.com'))
  const translate = (path: string, text: string) => matcher.translateRaw(text, pages(path))
  let translator: Translator | undefined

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

  it('保留升级价格、席位、试用企业标识、邮件地址和验证码期限', () => {
    const upgrade = '/account/upgrade?org=example-org'
    const signup = '/account/enterprises/new?business_slug=example-ent'
    const price = translate(upgrade, 'On GitHub Team, each seat costs $52.50 per year. Your organization is currently')
    expect(`${price}${translate(upgrade, 'using 12 seats')}`).toBe(
      cn
        ? 'GitHub 团队版每个席位每年收费 $52.50。你的组织当前使用 12 个席位'
        : 'GitHub 團隊版每個席次每年收費 $52.50。你的組織目前使用 12 個席次'
    )
    expect(translate(signup, 'The enterprise account will be available at https://github.com/enterprises/')).toContain(
      'https://github.com/enterprises/'
    )
    expect(translate(signup, 'for example-ent. Please enter the code below to activate your trial.')).toBe(
      cn ? '（企业 example-ent）。请在下方输入验证码以激活试用。' : '（企業 example-ent）。請在下方輸入驗證碼以啟用試用。'
    )
    expect(translate(signup, 'Your code will expire in 1 hour')).toBe(cn ? '验证码将在 1 小时后过期' : '驗證碼將在 1 小時後到期')
    expect(
      translate(
        '/login',
        'Your account was created successfully. Please use the password reset link sent to person@example.test to continue.'
      )
    ).toBe(
      cn
        ? '帐户已成功创建。请使用发送到 person@example.test 的密码重置链接继续操作。'
        : '帳號已成功建立。請使用寄送至 person@example.test 的密碼重設連結繼續操作。'
    )
  })

  it('组织仪表板所有者提示保留加粗的组织名', () => {
    const html = '<h2>You’re an owner of the <strong>12345</strong> organization!</h2>'
    const t = start('/orgs/example-org/dashboard', html)
    expect(document.body.textContent).toBe(cn ? '你是 12345 组织的所有者！' : '你是 12345 組織的擁有者！')
    expect(document.querySelector('strong')?.textContent).toBe('12345')
    t.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it('Copilot 允许列表和访问事件保留输入及操作者', () => {
    expect(
      translate(
        '/organizations/example-org/settings/copilot/internet_access/allowlist',
        "Invalid IP address '192.0.2.10'. Must be a valid IPv4 address"
      )
    ).toBe(cn ? 'IP 地址“192.0.2.10”无效。必须是有效的 IPv4 地址' : 'IP 位址「192.0.2.10」無效。必須是有效的 IPv4 位址')
    start(
      audit,
      event(
        '<span class="context">Copilot cloud agent repository access updated to enable access to all repositories by example-user.</span>'
      )
    )
    expect(document.body.textContent).toBe(
      cn ? 'example-user 已启用 Copilot 云端智能体对所有存储库的访问权限。' : 'example-user 已啟用 Copilot 雲端代理對所有儲存庫的存取權。'
    )
  })

  it('审核日志中的动作、组织名和介词按整句翻译，不影响同名链接和普通文本', () => {
    const org = '<span class="context">example-org</span>'
    const html =
      event(
        `<span class="context">Prevented</span> the creation of public, private, and internal repositories by members of the ${org} organization`
      ) +
      event(`<span class="context">Prevented</span> the creation of only public repositories by members of the ${org} organization`) +
      event(`Created <span class="context">example-config</span> in ${org} organization`) +
      event('<span class="context"><a href="/Prevented">Prevented</a></span>') +
      '<p>in</p><p>Prevented</p>'
    const t = start(`${audit}?after=page`, html)
    const descriptions = [...document.querySelectorAll('.actor-and-action + div')].map(e => e.textContent)
    expect(descriptions[0]).toBe(
      cn ? '已禁止 example-org 组织的成员创建公共、私有和内部存储库' : '已禁止 example-org 組織的成員建立公開、私人和內部儲存庫'
    )
    expect(descriptions[1]).toBe(cn ? '已禁止 example-org 组织的成员仅创建公共存储库' : '已禁止 example-org 組織的成員僅建立公開儲存庫')
    expect(descriptions[2]).toBe(cn ? '创建了 example-config，所属组织为 example-org' : '建立了 example-config，所屬組織為 example-org')
    expect(descriptions[3]).toBe('Prevented')
    expect([...document.querySelectorAll('p')].map(n => n.textContent)).toEqual(['in', 'Prevented'])
    t.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it('只翻译审核详情表的表头、events 白名单值与布尔空值，保留原始配置和未知事件', () => {
    const rows = fields.map(([key, value]) => `<tr><th>${key}</th><td>${value}</td></tr>`).join('')
    const html = `<table class="entry-details-table"><tbody>${rows}<tr><th>events</th><td>unknown, meta</td></tr></tbody></table>`
    const t = start(audit, html)
    const cells = document.querySelectorAll('tr')
    fields.forEach(([key, value, zh, tw], i) => {
      expect(cells[i]!.firstElementChild!.textContent).toBe(cn ? zh : tw)
      expect(cells[i]!.lastElementChild!.innerHTML).toBe(
        key === 'events'
          ? cn
            ? '安装目标、元数据、安全公告'
            : '安裝目標、中繼資料、安全性公告'
          : value === 'none'
            ? cn
              ? '无'
              : '無'
            : value
      )
    })
    expect(cells[fields.length]!.lastElementChild!.textContent).toBe('unknown, meta')
    t.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it('企业首页、计费页和邀请列表保留动态天数、价格、数量、搜索条件和企业名', () => {
    const cases = [
      ['', 'Welcome to your free 14 day trial!', '欢迎免费试用 14 天！', '歡迎免費試用 14 天！'],
      [
        '',
        '1 day left to try out Enterprise and GitHub Advanced Security features.',
        '企业版和 GitHub 高级安全功能的试用期还剩 1 天。',
        '企業版和 GitHub 進階安全性功能的試用期還剩 1 天。'
      ],
      ['', '3/12 completed', '已完成 3/12 项', '已完成 3/12 項'],
      [
        '/organizations',
        "There aren’t any organizations in this enterprise matching 'is:member'.",
        '此企业中没有符合“is:member”的组织。',
        '此企業中沒有符合「is:member」的組織。'
      ],
      ['/organizations', "I'm a member", '我是成员', '我是成員'],
      ['/settings/billing/activations', '$21.50 x 1 seat', '$21.50 × 1 个席位', '$21.50 × 1 個席次'],
      ['/settings/billing/activations', '$30 x 2,320 committers', '$30 × 2,320 位提交者', '$30 × 2,320 位提交者'],
      ['/people', '1 person in example-ent', '企业 example-ent：1 人', '企業 example-ent：1 人'],
      ['/people', '2,123 people in example-ent', '企业 example-ent：2,123 人', '企業 example-ent：2,123 人'],
      ['/admins', '3 administrators in example-ent', '企业 example-ent：3 位管理员', '企業 example-ent：3 位管理員'],
      [
        '/outside_collaborators',
        '0 outside collaborators in example-ent',
        '企业 example-ent：0 位外部协作者',
        '企業 example-ent：0 位外部協作者'
      ],
      ['/pending_admins', '4 administrator invitations', '4 个管理员邀请', '4 個管理員邀請'],
      ['/pending_members', '1 member invitation', '1 个成员邀请', '1 個成員邀請'],
      ['/pending_collaborators', '0 collaborator invitations', '0 个协作者邀请', '0 個協作者邀請'],
      ['/failed_invitations', '2 Failed invitations in example-ent', '企业 example-ent：2 个失败的邀请', '企業 example-ent：2 個失敗的邀請']
    ] as const
    for (const [path, text, zh, tw] of cases) expect(translate(enterprise + path, text), text).toBe(cn ? zh : tw)
  })

  it('翻译企业成员邀请引导的面包屑、分行说明和文档链接，保留其他同名文本', () => {
    const html = `<section aria-labelledby="tip_component_title"><div id="tip_component_title">
      <nav aria-label="Breadcrumb"><a href="${enterprise}/getting-started">Getting started</a></nav>
      <p>You can invite a member as an unaffiliated user by clicking "Invite member".<br>You can invite them to organizations or give them Copilot access.</p>
      <a href="https://docs.github.com/invite-users-directly"><svg></svg> Inviting unaffiliated users to your enterprise</a>
    </div></section><span>Getting started</span>`
    const t = start(`${enterprise}/people?show_onboarding_guide_tip=true`, html)
    expect(document.querySelector('nav a')?.textContent).toBe(cn ? '入门指南' : '入門指南')
    expect(document.querySelector('p')?.innerHTML).toBe(
      cn
        ? '点击“邀请成员”，即可邀请用户直接加入企业，无需先加入组织。<br>你可以邀请他们加入组织，或授予他们 Copilot 访问权限。'
        : '按一下「邀請成員」，即可邀請使用者直接加入企業，無須先加入組織。<br>你可以邀請他們加入組織，或授予他們 Copilot 存取權。'
    )
    expect(document.querySelector('a[href^="https://docs.github.com/"]')?.textContent?.trim()).toBe(
      cn ? '邀请未隶属组织的用户加入企业' : '邀請未隸屬組織的使用者加入企業'
    )
    expect(document.querySelector('span')?.textContent).toBe('Getting started')
    t.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it('企业角色空状态以相邻的文本节点呈现，完整翻译并可还原', () => {
    history.replaceState(null, '', `${enterprise}/enterprise_role_assignments`)
    const title = document.createElement('h2')
    const description = document.createElement('p')
    title.append('No ', 'enterprise', ' roles assigned')
    description.append('Enterprise', ' roles have not been assigned to any ', 'users or teams', '.')
    document.body.append(title, description)
    translator = createTranslator({ host: window, matcher })
    translator.start()
    expect(title.textContent).toBe(cn ? '尚未分配企业角色' : '尚未指派企業角色')
    expect(description.textContent).toBe(cn ? '尚未向任何用户或团队分配企业角色。' : '尚未將企業角色指派給任何使用者或團隊。')
    translator.stop()
    expect(title.textContent).toBe('No enterprise roles assigned')
    expect(description.textContent).toBe('Enterprise roles have not been assigned to any users or teams.')
  })

  it('企业策略优先于按组织名匹配的规则，组织页、个人设置页不受影响', () => {
    const actions = `${enterprise}/settings/actions`
    const allowed = 'Allow enterprise actions and reusable workflows'
    expect(translate(actions, allowed)).toBe(cn ? '允许使用企业内部的操作和可复用工作流' : '允許使用企業內部的動作和可重複使用的工作流程')
    expect(translate(actions, 'Allow enterprise, and select non-enterprise, actions and reusable workflows')).toBe(
      cn ? '允许使用企业内部及选定的企业外部操作和可复用工作流' : '允許使用企業內部及選定的企業外部動作和可重複使用的工作流程'
    )
    expect(translate('/organizations/enterprise/settings/actions', allowed)).toBe(
      cn ? '允许企业内的操作和可重用工作流' : '允許企業內的動作和可重複使用的工作流程'
    )
    expect(translate('/settings/profile', 'Invite enterprise members')).toBeUndefined()
    start(
      '/get_started?with=secret-protection',
      '<main><h1>Enterprise account</h1><a href="/account/enterprises/new?with=secret-protection">Create an enterprise account</a></main>'
    )
    expect(document.querySelector('h1')?.textContent).toBe(cn ? '企业帐户' : '企業帳號')
    expect(translate(`${enterprise}/settings/org-custom-properties`, 'Exclude value-type')).toBe(cn ? '排除属性类型' : '排除屬性類型')
    expect(translate(`${enterprise}/org_roles`, '• Assign or remove a user')).toMatch(/[\u4e00-\u9fff]/)
  })

  it('按页面翻译企业标题，保留与界面词同名的企业标识', () => {
    const titles = [
      ['/people', 'Members', '成员', '成員'],
      ['/enterprise_role_assignments', 'Enterprise role assignments', '企业角色分配', '企業角色指派'],
      ['/pending_admins', 'Pending administrators', '待处理的管理员邀请', '待處理的管理員邀請'],
      ['/settings/policies/code/bypass_requests', 'Settings · Bypass Requests', '设置 · 绕过请求', '設定 · 繞過請求'],
      ['/settings/actions/oidc-configuration', 'OIDC Configuration', 'OIDC 配置', 'OIDC 設定'],
      ['/settings/projects', 'Projects policies', '项目策略', '專案政策']
    ] as const
    for (const [path, title, zh, tw] of titles) {
      const url = `/enterprises/Issues${path}`
      expect(translateTitleText(`${title} · Issues`, text => translate(url, text), url)).toBe(`${cn ? zh : tw} · Issues`)
    }
  })
})
