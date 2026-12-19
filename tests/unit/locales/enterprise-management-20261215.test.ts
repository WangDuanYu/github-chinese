import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const base = '/enterprises/octo'
const org = '/organizations/octo-labs/settings'
const admins = base + '/admins'
const invitation = 'https://github.com/enterprises/octo/owner_invitation'
const policies = base + '/settings/policies/repositories/new'
const patterns = base + '/settings/advanced_security/custom_patterns/new'

describe.each([
  { name: '简体', bundle: zhCN, cn: true },
  { name: '繁体', bundle: zhTW, cn: false }
])('企业成员、策略和组织安全管理（$name）', ({ bundle, cn }) => {
  const matcher = createMatcher(bundle)
  const original = location.href
  const translate = (path: string, text: string) => matcher.translateRaw(text, detectPages(new URL(path, 'https://github.com')))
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

  it('管理员筛选保留组织、企业、人数和原始查询条件', () => {
    expect(translate(admins, '1 owner in Octo Labs')).toBe(cn ? '企业 Octo Labs：1 位所有者' : '企業 Octo Labs：1 位擁有者')
    expect(translate(admins, '0 billing managers in octo')).toBe(cn ? '企业 octo：0 位计费管理员' : '企業 octo：0 位帳務管理員')
    expect(translate(admins, '1,234 administrators with membership in octo-labs in Octo Inc')).toBe(
      cn ? '企业 Octo Inc 中有 1,234 位管理员是 octo-labs 的成员' : '企業 Octo Inc 中有 1,234 位管理員是 octo-labs 的成員'
    )
    const query = 'organization:octo-labs two_factor_status:secure'
    expect(translate(admins, `There aren’t any administrators in this enterprise matching '${query}'.`)).toBe(
      cn ? `此企业中没有符合“${query}”的管理员。` : `此企業中沒有符合「${query}」的管理員。`
    )
    expect(translate(base + '/people', "There aren't any members in this enterprise matching 'octocat'.")).toContain('octocat')
    expect(translate(admins, 'many owners in Octo Labs')).toBeUndefined()
  })

  it('创建组织与邀请时按实际的字符限制、企业名称和许可余量翻译', () => {
    const create = base + '/organizations/new'
    const minimum = 'Organization name is too short (minimum is 12 characters)'
    expect(translate(create, minimum)).toContain(cn ? '12 个字符' : '12 個字元')
    expect(translate(create, `Organization name can't be blank, ${minimum}, Display login can't be blank`)).toContain(
      cn ? '12 个字符' : '12 個字元'
    )
    expect(translate(base, 'You are now an owner of Octo Labs.')).toBe(
      cn ? '你现在是 Octo Labs 的所有者。' : '你現在是 Octo Labs 的擁有者。'
    )
    expect(translate(admins, 'Octo Labs has 1 available license.')).toBe(
      cn ? 'Octo Labs 有 1 个可用许可证。' : 'Octo Labs 有 1 個可用授權。'
    )
    expect(translate(admins, 'Change role for @octo-cat')).toBe(cn ? '更改 @octo-cat 的角色' : '變更 @octo-cat 的角色')
    expect(translate(admins, 'octocat is now an owner of the enterprise account.')).toContain(cn ? '企业帐户所有者' : '企業帳號擁有者')
    expect(translate(invitation, 'Invited by octocat')).toBe(cn ? '邀请人 octocat' : '邀請人 octocat')
    expect(translate(invitation, 'You’ve been invited to become an owner of the Octo Labs enterprise!')).toContain('Octo Labs')
    expect(translate(admins, 'Once active after 2031-07-21, they will have 14 days to enable two-factor authentication before')).toMatch(
      /2031-07-21.+14 天/
    )
  })

  it('管理员邀请整句和拆分链接显示相同，停用后恢复链接和原文', () => {
    const message = (name: string, company: string, link: string) =>
      `You've invited ${name} to become an administrator of ${company}! They'll be receiving an email shortly. They can also visit ${link} to accept the invitation.`
    const plain = message('octocat', 'Octo Labs', invitation)
    const html = `<p>${message('<strong>octocat</strong>', '<b>Octo Labs</b>', `<a href="${invitation}">${invitation}</a>`)}</p>`
    const engine = start(admins, html)
    expect(document.body.textContent).toBe(translate(admins, plain))
    expect(document.body.textContent).toContain(
      cn ? '你已邀请 octocat 成为 Octo Labs 的管理员' : '你已邀請 octocat 成為 Octo Labs 的管理員'
    )
    expect(document.querySelector('a')?.href).toBe(invitation)
    expect(document.querySelector('a')?.textContent).toBe(invitation)
    engine.stop()
    expect(document.body.textContent).toBe(plain)
  })

  it('拆分角色权限、许可证与团队访问范围时保留控件和数字', () => {
    start(
      base + '/new_team',
      '<ul><li>• <span>Create enterprise-owned integrations</span></li></ul>' +
        '<dialog><p><strong>Octo Labs</strong> has <b>2,100</b> available licenses.</p>' +
        "<p id=access>You're about to change this team's access settings from <strong>Specific organizations</strong> to <strong>All organizations</strong></p></dialog>" +
        '<span id=outside>has</span>'
    )
    expect(document.querySelector('li')?.textContent).toBe(cn ? '• 创建企业拥有的集成' : '• 建立企業擁有的整合項目')
    expect(document.querySelector('p')?.textContent).toBe(cn ? 'Octo Labs 有 2,100 个可用许可证。' : 'Octo Labs 有 2,100 個可用授權。')
    expect(document.querySelector('#access')?.textContent).toContain(cn ? '从特定组织改为所有组织' : '從特定組織改為所有組織')
    expect(document.querySelector('#outside')?.textContent).toBe('has')
  })

  it('成员详情与团队创建支持单复数、千分位和省略的空格', () => {
    const people = base + '/people/octocat/organizations'
    expect(translate(people, '1 team')).toBe(cn ? '1 个团队' : '1 個團隊')
    expect(translate(people, '12 installations')).toBe(cn ? '12 个安装实例' : '12 個安裝執行個體')
    expect(translate(people, '4 servers')).toBe(cn ? '4 台服务器' : '4 部伺服器')
    expect(translate(people, 'This person is a member of 28 organizations within the enterprise account.')).toContain(
      cn ? '28 个组织' : '28 個組織'
    )
    const team = base + '/new_team'
    expect(translate(team, 'What is this team all about? The maximum length is 728 characters')).toContain('728')
    expect(translate(team, 'Select at least one organization. Max 1,200organizations.')).toContain('1,200')
    expect(translate(team, 'This applies to all current and futureorganizations.')).toContain(cn ? '未来的组织' : '未來的組織')
    expect(translate(team, '8 Organizations')).toBe(cn ? '8 个组织' : '8 個組織')
    expect(
      translate(
        team,
        'Your team will have access to all 82 organizations. You can change this access after creation in the team settings page.'
      )
    ).toContain(cn ? '82 个组织' : '82 個組織')
  })

  it('基础权限只转换枚举，策略提示保留分支、组织数及企业名', () => {
    for (const [key, simplified, traditional] of [
      ['No permission', '无权限', '無權限'],
      ['Read', '读取', '讀取'],
      ['Write', '写入', '寫入'],
      ['Admin', '管理员', '管理員']
    ] as const) {
      expect(translate(policies, `The base repository permission is set to "${key}" and is enforced for this enterprise.`)).toContain(
        cn ? simplified : traditional
      )
    }
    expect(translate(policies, 'The base repository permission is set to "octo" and is enforced for this enterprise.')).toBeUndefined()
    expect(translate(policies, '203 organizations selected')).toBe(cn ? '已选择 203 个组织' : '已選取 203 個組織')
    expect(
      translate(
        policies,
        'New repositories created in Octo Labs will use release/rc-1 as their default branch. Organizations will not be able to override this.'
      )
    ).toMatch(/Octo Labs.+release\/rc-1/)
    expect(translate(policies, 'Are you sure you want to disable deploy keys for all organizations in Octo Labs?')).toContain('Octo Labs')
  })

  it('高级安全试运行支持动态存储库计数和拆分数字', () => {
    expect(translate(patterns, 'Select organizations (12)')).toBe(cn ? '选择组织 (12)' : '選取組織 (12)')
    expect(translate(patterns, 'Organization will not be able to enable anyAdvanced Security features.')).toContain(
      cn ? '高级安全' : '進階安全性'
    )
    expect(translate(patterns, '- Finding matches..')).toBe(cn ? '正在查找匹配项…' : '正在尋找相符項目…')
    expect(translate(patterns, '4 of 250 repositories selected')).toBe(cn ? '已选择 4 个存储库，共 250 个' : '已選取 4 個儲存庫，共 250 個')
    start(patterns, '<p><strong>4</strong> of <b>250</b> repositories selected</p><p id=org><strong>3</strong> organizations selected</p>')
    expect(document.querySelector('p')?.textContent).toBe(cn ? '4/250 个存储库已选中' : '4/250 個儲存庫已選取')
    expect(document.querySelector('#org')?.textContent).toBe(cn ? '3 个组织已选中' : '3 個組織已選取')
  })
  it('保留软件包表达式、有效天数、计费年份及用量精度', () => {
    const firewall = base + '/settings/policies/package_firewall'
    for (const type of ['blocked', 'allowed']) {
      const result = translate(firewall, `Delete npm @octo/example@* from ${type} packages`)
      expect(result).toMatch(/(?:删除|刪除) npm @octo\/example@\*$/)
    }
    expect(translate(base + '/settings/personal-access-tokens', '1,024 days → 1 day')).toBe('1,024 天 → 1 天')
    expect(translate(base + '/billing/ai_usage', '2031 (All times in UTC)')).toBe(
      cn ? '2031 年（所有时间均为 UTC）' : '2031 年（所有時間均為 UTC）'
    )
    expect(translate(base + '/billing', '1,234.5 GiB included Actions custom image storage')).toContain('1,234.5 GiB')
    start(base + '/licensing/ghec', '<table><tbody><tr><td>system</td></tr></tbody></table><p>system</p>')
    expect(document.querySelector('td')?.textContent).toBe(cn ? '系统' : '系統')
    expect(document.querySelector('p')?.textContent).toBe('system')
  })

  it.each(['coverage', 'risk'])('安全筛选 %s 仅翻译显示文字，保留输入、查询参数和数据属性', page => {
    const url = `${base}/security/${page}?query=archived%3Atrue`
    const engine = start(
      url,
      '<input name="query" value="archived:true"><ul role="listbox">' +
        '<li role="option" data-id="archived:"><span data-component="ActionList.Item.Label">archived:</span></li>' +
        '<li role="option" data-id="true"><span id="value">true</span><span id="hint">Show Archived Repos</span></li></ul>' +
        '<code>archived:</code><p>true</p>'
    )
    expect(document.querySelector('li')?.textContent).toBe(cn ? '存档状态：' : '封存狀態：')
    expect(document.querySelector('#value')?.textContent).toBe('是')
    expect(document.querySelector('#hint')?.textContent).toBe(cn ? '显示已存档的存储库' : '顯示已封存的儲存庫')
    expect(document.querySelector('input')?.value).toBe('archived:true')
    expect(document.querySelector('li')?.getAttribute('data-id')).toBe('archived:')
    expect(location.search).toBe('?query=archived%3Atrue')
    expect(document.querySelector('code')?.textContent).toBe('archived:')
    expect(document.querySelector('p')?.textContent).toBe('true')
    engine.stop()
    expect(document.querySelector('#value')?.textContent).toBe('true')
  })

  it('安全筛选的短词不应用于其他企业选择器', () => {
    start(admins, '<ul role="listbox"><li role="option">true</li><li role="option">archived:</li><li role="option">org</li></ul>')
    expect(document.body.textContent).toBe('truearchived:org')
  })

  it('企业应用表单共用安装和管理文案，混合语言的 Webhook 只转术语', () => {
    const apps = base + '/settings/apps/octo-app'
    expect(translate(apps + '/client_secrets', 'by')).toBe('由')
    expect(translate(apps + '/installations', 'Install Octo App')).toBe(cn ? '安装 Octo App' : '安裝 Octo App')
    expect(translate(apps, 'Name is reserved for the account @octo-labs')).toContain('@octo-labs')
    const managers = base + '/settings/permissions/integrations/octo-app/managers'
    for (const message of [
      '这些人员可以管理 Octo App 的设置、权限和 Webhook。',
      '這些人員可以管理 Octo App 的設定、權限和 Webhook。',
      '这些人员可以管理 Octo App 的设置、权限和 Webhook.'
    ]) {
      expect(translate(managers, message)).toBe(
        cn ? '这些人员可以管理 Octo App 的设置、权限和 Web 钩子。' : '這些人員可以管理 Octo App 的設定、權限和 Web 鉤子。'
      )
    }
  })

  it('组织主页、设置和引导页按路径区分试用提示', () => {
    expect(translate('/octo-labs', 'Part of octo-inc')).toBe(cn ? '隶属于 octo-inc' : '隸屬於 octo-inc')
    expect(translate('/octo-labs', 'Part of this long text')).toBeUndefined()
    expect(translate(org + '/copilot/coding_agent', '1 day left')).toBe(cn ? '还剩 1 天' : '還剩 1 天')
    expect(translate(org, '126 days left to try out Enterprise and GitHub Advanced Security features.')).toContain('126')
    expect(translate('/orgs/octo-labs/organization_onboarding/advanced_security', 'Your trial expires in 1 day')).toContain('1 天')
  })

  it.each([org + '/security_products/configurations/new', base + '/settings/security_analysis/configurations/new'])(
    '安全配置 %s 兼容中英文混排、紧连单词和链接',
    path => {
      expect(translate(path, '$35.90/active committer.')).toBe(cn ? '每位活跃提交者 $35.90。' : '每位活躍提交者 $35.90。')
      expect(translate(path, 'Enable GitHub 代码安全 features for thisconfiguration.')).toBe(
        cn ? '为此配置启用 GitHub 代码安全功能。' : '為此設定啟用 GitHub 程式碼安全性功能。'
      )
      expect(translate(path, 'Disable GitHub 機密保護 features for thisconfiguration.')).toContain(cn ? '机密保护' : '機密保護')
      start(path, '<p>Enable GitHub <a href="/docs">Code Security</a> features for thisconfiguration.</p>')
      expect(document.body.textContent).toBe(cn ? '为此配置启用 GitHub 代码安全功能。' : '為此設定啟用 GitHub 程式碼安全性功能。')
      expect(document.querySelector('a')?.getAttribute('href')).toBe('/docs')
    }
  )
})
