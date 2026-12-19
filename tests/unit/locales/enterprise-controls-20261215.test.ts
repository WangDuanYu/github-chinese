import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const base = '/enterprises/octo'
const org = '/organizations/octo-org/settings'
const configuration = org + '/security_products/configurations/setup/new'
const actions = base + '/settings/policies/actions/new'
const team = base + '/teams/ent:42'
const people = base + '/people/octocat/organizations'

describe.each([
  { name: '简体', bundle: zhCN, cn: true },
  { name: '繁体', bundle: zhTW, cn: false }
])('企业邀请、团队和组织配置（$name）', ({ bundle, cn }) => {
  const matcher = createMatcher(bundle)
  const original = location.href
  const translate = (path: string, text: string) => matcher.translateRaw(text, detectPages(new URL(path, 'https://github.com')))
  const text = (selector: string) => document.querySelector(selector)!.textContent
  let t: Translator | undefined
  function start(path: string, html: string) {
    history.replaceState(null, '', path)
    document.body.innerHTML = html
    t = createTranslator({ host: window, matcher })
    t.start()
    t.flush()
    return t
  }
  afterEach(() => {
    t?.stop()
    t = undefined
    document.body.replaceChildren()
    history.replaceState(null, '', original)
  })

  it('组织邀请保留邀请人、两个账号及动态时间', () => {
    const pending = base + '/pending_organizations'
    const message =
      "You've invited Octo-Labs organization to join Blue Sky! The organization's administrators will be receiving an email shortly. You can check the pending tab to manage the invitation."
    expect(translate(pending, message)).toContain(cn ? '你已邀请组织 Octo-Labs 加入 Blue Sky！' : '你已邀請組織 Octo-Labs 加入 Blue Sky！')
    expect(translate(pending, 'You have declined the invitation for Octo-Labs to join Blue Sky.')).toBe(
      cn ? '你已拒绝让 Octo-Labs 加入 Blue Sky 的邀请。' : '你已拒絕讓 Octo-Labs 加入 Blue Sky 的邀請。'
    )
    expect(translate(pending, 'Invitation resent to 98765.')).toBe(cn ? '已向 98765 重新发送邀请。' : '已重新傳送邀請給 98765。')
    expect(translate(pending, 'Invitation sent less than a minute ago by 小明')).toContain(cn ? '不到 1 分钟前' : '不到 1 分鐘前')
    expect(translate(pending, 'Invitation sent 3 minutes ago by Octo Cat')).toBe(
      cn ? 'Octo Cat 于3分钟前发出了邀请' : 'Octo Cat 於3 分鐘前發出了邀請'
    )
    expect(translate(pending, 'Invitation sent on Jul 7, 2025 by Alex')).toContain('2025年7月7日')
    expect(translate(pending, 'Invitation sent later by Octo')).toBeUndefined()
    const html = `<p>${message.replace('Octo-Labs', '<a href="/Octo-Labs">Octo-Labs</a>').replace('Blue Sky', '<strong>Blue Sky</strong>')}</p>`
    const engine = start(pending, html)
    expect(text('p')).toBe(translate(pending, message))
    expect(document.querySelector('a')!.getAttribute('href')).toBe('/Octo-Labs')
    engine.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it('邀请页的名称与时间在独立元素中也能保留并翻译', () => {
    const html =
      '<h1>Invitation to become an owner of <strong>Blue Sky</strong></h1><p>Invitation sent <span>less than a minute ago</span> by <a href="/cat">Octo Cat</a></p>'
    const engine = start(base + '/owner_invitation', html)
    expect(text('h1')).toBe(cn ? '邀请你成为以下企业的所有者 Blue Sky' : '邀請你成為下列企業的擁有者 Blue Sky')
    expect(text('p')).toBe(cn ? '于不到 1 分钟前发出邀请的是 Octo Cat' : '於不到 1 分鐘前發出邀請的是 Octo Cat')
    engine.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it('成员、管理员和计费邀请使用动态名称及链接', () => {
    const admins = base + '/admins'
    for (const [source, expected] of [
      ['You are now an unaffiliated member of Blue Sky.', 'Blue Sky'],
      ['You are now a billing manager of 1001.', '1001'],
      ['cat-7 is now a billing manager of the enterprise account.', 'cat-7'],
      ['cat-7 is now an unaffiliated member of the enterprise account.', 'cat-7'],
      ['Are you sure that you want to remove cat-7 from the enterprise?', 'cat-7'],
      ['Yes, remove @cat-7', '@cat-7'],
      ['cat-7 is not an administrator of the enterprise account', 'cat-7'],
      ['Go to the Blue Sky profile page', 'Blue Sky'],
      ['Invited cat-7 to the Enterprise.', 'cat-7'],
      ['Become a billing manager for the Blue Sky enterprise', 'Blue Sky'],
      ['Become a member of the Blue Sky enterprise', 'Blue Sky']
    ] as const) {
      const translated = translate(admins, source)
      expect(translated).toContain(expected)
      expect(translated).toMatch(/[\u4e00-\u9fff]/)
    }
    for (const verb of ['Invite', 'nvite'])
      expect(translate(base + '/people', `${verb} user to Octo`)).toBe(cn ? '邀请用户加入 Octo' : '邀請使用者加入 Octo')
    const link = 'https://github.com/enterprises/blue-sky/billing_manager_invitation'
    const source = `You've invited cat-7 to become an administrator of Blue Sky! They'll be receiving an email shortly. They can also visit ${link} to accept the invitation.`
    expect(translate(admins, source)).toContain(`${link} ${cn ? '接受邀请。' : '接受邀請。'}`)
    expect(translate(admins, source.replace('billing_manager_invitation', 'unknown'))).toBeUndefined()
    expect(translate(base + '/member_invitation', 'Octo Cat has invited you to join 1001.')).toBe(
      cn ? 'Octo Cat 邀请你加入 1001。' : 'Octo Cat 邀請你加入 1001。'
    )
    expect(translate(base + '/billing_manager_invitation', '999 has invited you to be a billing manager for Octo.')).toBe(
      cn ? '999 邀请你成为 Octo 的计费管理员。' : '999 邀請你成為 Octo 的帳務管理員。'
    )
    const html =
      '<h1>Become a member of the <strong>1001</strong> enterprise</h1><p><a href="/cat">Octo Cat</a> has invited you to join <strong>1001</strong>.</p>'
    const engine = start(base + '/member_invitation', html)
    expect(text('h1')).toBe(cn ? '成为 1001 企业的成员' : '成為 1001 企業的成員')
    expect(text('p')).toBe(translate(base, 'Octo Cat has invited you to join 1001.'))
    engine.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it('按原样保留成员查询和团队标识，动态人数支持单数及千分位', () => {
    for (const query of ['role:owner', 'role:member', 'role:member org:octo-labs']) {
      expect(translate(people, `This user isn't a member of any enterprise organizations matching '${query}'.`)).toBe(
        cn ? `此用户不属于企业中任何符合“${query}”的组织。` : `這位使用者不屬於企業中任何符合「${query}」的組織。`
      )
    }
    expect(translate(team, 'Select no more than 1 member per operation.')).toContain('1 位')
    expect(translate(team, 'Select no more than 2,048 members per operation.')).toContain('2,048 位')
    expect(translate(team, 'Select no more than ten members per operation.')).toBeUndefined()
    expect(translate(team, "You're about to remove Octo from the Blue Sky team.")).toBe(
      cn ? '你即将从 Blue Sky 团队中移除 Octo。' : '你即將從 Blue Sky 團隊移除 Octo。'
    )
    const html = `<dialog><p>You're about to remove <strong>Octo</strong> from the <a href="/teams/octo">Blue Sky</a> team.</p></dialog><span>from the</span>`
    const engine = start(team, html)
    expect(text('p')).toBe(cn ? '你即将取消 Octo 在 Blue Sky 团队中的成员资格。' : '你即將取消 Octo 在 Blue Sky 團隊中的成員資格。')
    expect(text('span')).toBe('from the')
    engine.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it('计费用量按路由识别账号，覆盖已部分翻译的应用安装提示', () => {
    const ai = base + '/billing/ai_usage?view=models'
    for (const label of ["@octo-42's usage", 'octo-42’s usage', 'octo-42 usage', '1001 usage']) {
      expect(translate(ai, label)).toBe(`${label.split(/['’ ]/)[0]} ${cn ? '的用量' : '的使用量'}`)
      expect(translate(base + '/people', label)).toBeUndefined()
    }
    expect(translate(ai, 'none usage')).toBe(cn ? '未分配成本中心的用量' : '未指派成本中心的使用量')
    expect(translate(ai, 'AI usage')).toBe(cn ? 'AI 使用情况' : 'AI 使用量')
    for (const value of ['Actions custom image storage', 'Actions 自定义映像存储', 'Actions 自訂映像儲存空間']) {
      expect(translate(base + '/billing', value)).toBe(cn ? '操作自定义映像存储' : '動作自訂映像儲存空間')
    }
    const path = base + '/settings/apps/demo/installations'
    for (const verb of ['Install', '安装', '安裝'])
      expect(translate(path, `${verb} Octo App on this account.`)).toBe(cn ? '在此帐户上安装 Octo App。' : '在此帳號上安裝 Octo App。')
    start(path, '<p>Install <strong>Octo App</strong> on this account.</p>')
    expect(text('p')).toBe(translate(path, 'Install Octo App on this account.'))
  })

  it('分支名、匹配数和策略摘要不依赖样例值', () => {
    const branch = base + '/settings/member_privileges'
    expect(translate(branch, "Blue Sky's default branch name is already release/stable.")).toBe(
      cn ? 'Blue Sky 的默认分支名称已经是 release/stable。' : 'Blue Sky 的預設分支名稱已是 release/stable。'
    )
    const patterns = base + '/settings/advanced_security/custom_patterns/new'
    expect(translate(patterns, '- 1 match')).toBe(cn ? '－ 1 个匹配项' : '－ 1 個相符項目')
    expect(translate(patterns, '- 1,234 matches')).toContain('1,234')
    expect(translate(patterns, '- 1,234 matched')).toBeUndefined()
    expect(translate(base + '/settings/policies/code/new', 'Custom patterns, Provider patterns, Generic patterns')).toBe(
      cn ? '自定义模式、提供商模式、通用模式' : '自訂模式、提供者模式、通用模式'
    )
    start(branch, `<p><strong>Blue Sky</strong>'s default branch name is already <code>release/stable</code>.</p>`)
    expect(text('p')).toBe(translate(branch, "Blue Sky's default branch name is already release/stable."))
  })

  it('无表单的策略选择器中只改内置选项，保留同名参与者、未知项、代码与提交值', () => {
    const html =
      '<ul role="listbox">' +
      '<li role="option" data-id="workflow_run"><span data-component="ActionList.Item.Label">workflow_run</span></li>' +
      '<li role="option" data-id="label"><span class="ActionListItem-label">label</span></li>' +
      '<li role="option" data-id="actor-2">workflow_run</li><li role="option">custom-app[bot]</li>' +
      '<li role="option">github-advanced-security[bot]</li><li role="option">GitHub Android Agents</li>' +
      '</ul><ul><li><span class="wb-break-word">pull_request</span><input type="hidden" name="allowed_events[]" value="pull_request"></li></ul>' +
      '<code>workflow_run</code><p>github-advanced-security[bot]</p>'
    const engine = start(actions, html)
    expect(text('[data-id="workflow_run"]')).toBe(cn ? '工作流运行' : '工作流程執行')
    expect(text('[data-id="label"]')).toBe(cn ? '标签' : '標籤')
    expect(text('[data-id="actor-2"]')).toBe('workflow_run')
    expect(text('li:nth-child(4)')).toBe('custom-app[bot]')
    expect(text('li:nth-child(5)')).toBe(cn ? 'GitHub 高级安全机器人' : 'GitHub 進階安全性機器人')
    expect(text('li:nth-child(6)')).toBe(cn ? 'GitHub Android 智能体' : 'GitHub Android 代理')
    expect(text('.wb-break-word')).toBe(cn ? '拉取请求' : '拉取請求')
    expect(document.querySelector('input')!.value).toBe('pull_request')
    expect(text('code')).toBe('workflow_run')
    expect(text('p')).toBe('github-advanced-security[bot]')
    engine.stop()
    expect(document.body.innerHTML).toBe(html)
    start(base + '/settings/policies/code/new', html)
    expect(text('[data-id="workflow_run"]')).toBe('workflow_run')
    expect(text('li:nth-child(5)')).toBe('github-advanced-security[bot]')
  })

  it.each(['malware', 'dependabot'])('%s 搜索框兼容不同说明节点，保留标签、参数及用户回显', kind => {
    const html =
      '<input value="package:package-name"><ul role="listbox" data-target="query-builder.resultsList">' +
      '<li role="option" class="suggestion__value" data-telemetry-action="shared.filter.select_suggestion" data-query="package:package-name">' +
      '<span class="ActionListItem-label">package-name</span><span class="QueryBuilder-ListItem-trailing">package-name</span></li>' +
      '<li role="option"><span data-component="ActionList.Item.Description">open, closed</span></li>' +
      '<li role="option"><span class="ActionListItem-description">runtime-risk</span></li>' +
      '<li role="option" class="suggestion__value"><span class="ActionListItem-description">runtime-risk</span></li>' +
      '</ul><div class="QueryBuilder-StyledInputContent">package-name</div>'
    const engine = start(`${base}/security/alerts/${kind}?q=is%3Aclosed`, html)
    expect(text('.ActionListItem-label')).toBe('package-name')
    expect(text('.QueryBuilder-ListItem-trailing')).toBe(cn ? '软件包名称' : '套件名稱')
    expect(text('li:nth-child(2)')).toContain('(closed)')
    expect(text('li:nth-child(3)')).toMatch(/[\u4e00-\u9fff]/)
    expect(text('li:nth-child(4)')).toBe('runtime-risk')
    expect(text('.QueryBuilder-StyledInputContent')).toBe('package-name')
    expect(document.querySelector('input')!.value).toBe('package:package-name')
    expect(document.querySelector('li')!.getAttribute('data-query')).toBe('package:package-name')
    engine.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it.each(['coverage', 'risk', 'alerts/malware?q=is%3Aclosed', 'alerts/dependabot', 'alerts/dependabot?q=is%3Aclosed'])(
    '%s 分组标题及菜单使用一致译名',
    section => {
      start(
        `${base}/security/${section}`,
        '<h3>Repository Visibility</h3><div class="QueryBuilder-sectionTitle">secret scanning</div><div data-component="ActionList.GroupHeading">code scanning</div><ul role="listbox"><li role="option">secret scanning</li></ul><p>secret scanning</p><code>true</code>'
      )
      expect(text('h3')).toBe(cn ? '存储库可见性' : '儲存庫可見度')
      expect(text('.QueryBuilder-sectionTitle')).toBe(cn ? '机密扫描' : '機密掃描')
      expect(text('li')).toBe(text('.QueryBuilder-sectionTitle'))
      expect(text('[data-component]')).toBe(cn ? '代码扫描' : '程式碼掃描')
      expect(text('p')).toBe('secret scanning')
      expect(text('code')).toBe('true')
    }
  )

  it('Copilot 编码智能体复用存储库筛选词条，其他设置页不启用该规则', () => {
    const path = org + '/copilot/coding_agent'
    for (const key of [
      'Exclude visibility',
      'Exclude fork',
      'True',
      'False',
      'Exclude mirror',
      'Property: 29',
      'Exclude language',
      'Exclude license',
      'Creative Commons',
      'GNU General Public License',
      'GNU Lesser General PublicLicense',
      'Filter contains 2 issues:',
      'Empty value for'
    ]) {
      expect(translate(path, key), key).toMatch(/[\u4e00-\u9fff]/)
    }
    expect(translate(path, 'Select up to 1 repository.')).toContain(cn ? '1 个' : '1 個')
    expect(translate(path, 'Select up to 12,345 repositories.')).toContain('12,345')
    expect(translate(org + '/copilot/features', 'Exclude license')).toBeUndefined()
  })

  it('组织入门页顶部、设置侧栏和试用提示同时生效', () => {
    const html =
      '<header><a>Overview</a><a>Teams</a></header><nav><a>Organization settings</a><a>Billing and licensing</a><a>Authentication security</a></nav><main>Your trial expires in 7 days</main>'
    const engine = start('/orgs/octo-org/organization_onboarding/advanced_security', html)
    expect([...document.querySelectorAll('a')].map(el => el.textContent)).toEqual(
      cn ? ['概述', '团队', '组织设置', '计费和许可', '身份验证安全'] : ['總覽', '團隊', '組織設定', '帳務和授權', '身分驗證安全性']
    )
    expect(text('main')).toContain('7 天')
    engine.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it.each(['Secret Protection', 'Code Security'])('安全配置 %s 兼容混排、单复数及拆开的动态数量', product => {
    const name = product === 'Secret Protection' ? (cn ? '机密保护' : '機密保護') : cn ? '代码安全' : '程式碼安全性'
    const expected = (count: string) => (cn ? `还需要 ${count} 个${name}许可证` : `還需要 ${count} 個${name}授權`)
    for (const suffix of ['licenses required', '个许可证 必需', '個授權 必需', '個授權條款 需要']) {
      expect(translate(configuration, `0 additional ${product} ${suffix}`)).toBe(expected('0'))
    }
    expect(translate(configuration, `1 additional ${product} license required`)).toBe(expected('1'))
    expect(translate(configuration, `1 additional ${product} seat required`)).toBeUndefined()
    const split = (count: string) => (cn ? `${count} 个${name}许可证待补充` : `${count} 個${name}授權待補足`)
    const engine = start(
      configuration,
      `<p><strong>2</strong> additional ${product} licenses required</p><div><strong>3</strong> additional <span>${product}</span> licenses required</div>`
    )
    expect(text('p')).toBe(split('2'))
    expect(text('div')).toBe(split('3'))
    document.querySelector('strong')!.textContent = '1,234'
    engine.flush()
    expect(text('p')).toBe(split('1,234'))
    engine.stop()
    expect(text('p')).toBe(`1,234 additional ${product} licenses required`)
  })
})
