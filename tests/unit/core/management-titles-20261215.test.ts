import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { translateTitleText } from '../../../src/core/title'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const tagline = 'GitHub · Where software is built'
const alternate = 'GitHub · Build and ship software on a single, collaborative platform · GitHub'
const cases = [
  ['/enterprises/octo', 'Enterprise overview', '企业概览', '企業概觀'],
  ['/enterprises/octo/organizations/new', 'Create a new organization', '创建新组织', '建立新組織'],
  ['/enterprises/octo/pending_organizations', 'Pending organizations', '待处理的组织', '待處理的組織'],
  ['/enterprises/octo/admins', 'Administrators', '管理员', '管理員'],
  ['/enterprises/octo/owner_invitation', 'Invitation to become an owner of octo', '邀请你成为 octo 的所有者', '邀請你成為 octo 的擁有者'],
  [
    '/enterprises/octo/billing_manager_invitation',
    'Invitation to become a billing manager of octo',
    '邀请你成为 octo 的计费管理员',
    '邀請你成為 octo 的帳務管理員'
  ],
  ['/enterprises/octo/billing', 'Billing Overview', '计费概述', '帳務總覽'],
  ['/enterprises/octo/insights/copilot/impact', 'Copilot impact', 'Copilot 影响', 'Copilot 影響'],
  ['/enterprises/octo/people', 'Members', '成员', '成員'],
  ['/enterprises/octo/member_invitation', 'Invitation to join octo', '邀请你加入 octo', '邀請你加入 octo'],
  ['/enterprises/octo/people/octocat/organizations', 'Organizations', '组织', '組織'],
  ['/enterprises/octo/people/octocat/enterprise_installations', 'Enterprise installations', '企业安装实例', '企業安裝執行個體'],
  ['/enterprises/octo/settings/policies/code/new', 'Settings · Ruleset', '设置 · 规则集', '設定 · 規則集'],
  ['/enterprises/octo/settings/policies/actions/new', 'Settings · Ruleset', '设置 · 规则集', '設定 · 規則集'],
  ['/enterprises/octo/settings/member_privileges', 'Member privileges', '成员权限', '成員權限'],
  ['/enterprises/octo/settings/security_analysis_policies', 'Advanced Security policies', '高级安全策略', '進階安全性政策'],
  ['/enterprises/octo/settings/advanced_security/custom_patterns/new', 'New custom pattern', '新建自定义模式', '新增自訂模式'],
  ['/enterprises/octo/settings/policies/package_firewall', 'Package Firewall', '软件包防火墙', '套件防火牆'],
  ['/enterprises/octo/security/alerts/malware', 'Security · Malware alerts', '安全 · 恶意软件警报', '安全性 · 惡意軟體警示'],
  ['/enterprises/octo/security/alerts/dependabot', 'Security · Dependabot alerts', '安全 · Dependabot 警报', '安全性 · Dependabot 警示'],
  ['/enterprises/octo/security/coverage', 'Security · Coverage', '安全 · 覆盖范围', '安全性 · 涵蓋範圍'],
  ['/enterprises/octo/security/risk', 'Security · Risk', '安全 · 风险', '安全性 · 風險'],
  ['/enterprises/octo/billing/usage', 'Billing Usage', '计费使用情况', '帳務使用量'],
  ['/enterprises/octo/billing/ai_usage', 'AI usage', 'AI 使用情况', 'AI 使用量'],
  ['/enterprises/octo/settings/security', 'Authentication security', '身份验证安全', '身分驗證安全性'],
  ['/apps/octo-app', 'GitHub App', 'GitHub 应用', 'GitHub 應用程式'],
  ['/apps/octo-app/installations/select_target', 'Select Account', '选择帐户', '選擇帳號'],
  ['/enterprises/octo/settings/apps/octo-app', 'GitHub App settings', 'GitHub 应用设置', 'GitHub 應用程式設定'],
  ['/enterprises/octo/settings/apps/octo-app/installations', 'Installations', '安装实例', '安裝執行個體'],
  ['/enterprises/octo/new_team', 'Create Enterprise team', '创建企业团队', '建立企業團隊'],
  ['/enterprises/octo/teams/ent:456', 'Team members', '团队成员', '團隊成員'],
  ['/enterprises/octo/teams/ent:456/organizations', 'Team organizations', '团队组织', '團隊組織'],
  ['/enterprises/octo/teams/ent:456/roles', 'Team roles', '团队角色', '團隊角色'],
  ['/enterprises/octo/teams/ent:456/edit', 'Team settings', '团队设置', '團隊設定'],
  ['/organizations/octo-labs/settings/copilot/coding_agent', 'Copilot coding agent', 'Copilot 编码智能体', 'Copilot 程式開發代理'],
  ['/orgs/octo-labs/organization_onboarding/advanced_security', 'Advanced Security onboarding', '高级安全入门', '進階安全性入門'],
  [
    '/organizations/octo-labs/settings/security_products/configurations/setup/new',
    'Set up a security configuration',
    '设置安全配置',
    '設定安全性設定'
  ],
  ['/organizations/octo-labs/settings/security_products/configurations/new', 'New security configuration', '新建安全配置', '新增安全性設定']
] as const

describe.each([
  { locale: '简体', bundle: zhCN, cn: true },
  { locale: '繁体', bundle: zhTW, cn: false }
])('企业和组织的页面标题（$locale）', ({ bundle, cn }) => {
  const matcher = createMatcher(bundle)
  const title = (path: string, source: string) => {
    const url = new URL(path, 'https://github.com')
    const scope = detectPages(url)
    return translateTitleText(source, text => matcher.translate(text, scope), url.pathname, url.hostname)
  }

  it.each(cases)('%s 翻译页面名、保留企业名并兼容站点后备标题', (path, source, simple, traditional) => {
    const expected = cn ? simple : traditional
    expect(title(path, source)).toBe(expected)
    expect(title(path, `${source} · octo · GitHub`)).toBe(`${expected} · octo · GitHub`)
    const fallback = title(path, tagline)
    expect(fallback).toMatch(/[\u4e00-\u9fff].* · GitHub$/)
    expect(title(path + '/', alternate)).toBe(fallback)
    expect(title(path, 'GitHub')).toBe(fallback)
  })

  it('历史页面按已知路径补齐固定名，未知路径和品牌名保持原样', () => {
    expect(title('/organizations/octo/settings/permissions/integrations/app/managers', tagline)).toBe(
      cn ? '应用管理员 · GitHub' : '應用程式管理員 · GitHub'
    )
    expect(title('/enterprises/octo/settings/advanced_security/license_policy/default', alternate)).toBe(
      cn ? '许可证合规性 · GitHub' : '授權條款遵循 · GitHub'
    )
    expect(title('/octo/demo/graphs/traffic', 'Octo/Demo')).toBe('流量 · Octo/Demo')
    expect(title('/octo/demo/network/dependencies', 'octo/demo')).toBe(cn ? '依赖项 · octo/demo' : '相依項目 · octo/demo')
    expect(title('/octo/demo/compare', 'octo/demo')).toBe(cn ? '比较更改 · octo/demo' : '比較變更 · octo/demo')
    expect(title('/octo/demo/wiki', tagline)).toBe(cn ? 'Wiki 页面 · GitHub' : 'Wiki 頁面 · GitHub')
    expect(title('/octo/demo', 'octo/demo')).toBe('octo/demo')
    expect(title('/octo/demo/compare', 'octo/other')).toBe('octo/other')
    expect(title('/dashboard', 'GitHub')).toBe('GitHub')
    expect(title('/settings/copilot/features', 'Copilot')).toBe('Copilot')
    for (const path of [
      '/enterprises/octo/unknown',
      '/orgs/octo/followers',
      '/enterprises/octo/settings/announcement',
      '/octo/demo/wiki/Guide'
    ]) {
      expect(title(path, tagline)).toBe(tagline)
    }
    expect(translateTitleText(tagline, () => undefined, '/enterprises/octo/people')).toBe(tagline)
  })

  it('保留旧管理页分隔符和同名的企业、应用、成员、团队以及用户内容', () => {
    const settings = cn ? '设置' : '設定'
    for (const separator of [' - ', ' – ', ' — ', ' | ', ' · ']) {
      for (const path of [
        '/enterprises/Issues/admins',
        '/enterprises/octo/teams/Issues/edit',
        '/enterprises/octo/people/Issues/teams',
        '/enterprises/octo/settings/apps/Issues',
        '/apps/Issues'
      ]) {
        expect(title(path, `Settings${separator}Issues · GitHub`)).toBe(`${settings}${separator}Issues · GitHub`)
      }
    }
    expect(title('/organizations/Issues/settings/copilot/coding_agent', 'Settings · Issues | GitHub')).toBe(`${settings} · Issues | GitHub`)
    expect(title('/enterprises/octo/billing/cost_centers', 'octo | Cost Centers')).toBe('octo | 成本中心')
    expect(title('/octo/repo/issues/12', 'Settings - Issues · Issue #12 · octo/repo')).toContain('Settings - Issues · ')
    expect(title('/orgs/octo/projects/123', 'Settings - Issues · Home')).toBe('Settings - Issues · Home')
    expect(title('/octo/repo', 'GitHub - octo/repo: Settings | Issues')).toBe('GitHub - octo/repo: Settings | Issues')
  })
})

describe('标签页跟随站内导航和语言切换', () => {
  const original = location.href
  const originalTitle = document.title
  let t: Translator | undefined
  afterEach(() => {
    t?.stop()
    t = undefined
    document.title = originalTitle
    history.replaceState(null, '', original)
  })

  it('同一页面词典内跳转后立即更新后备标题，关闭时恢复最近一次站点标题', () => {
    history.replaceState(null, '', '/enterprises/octo/admins')
    document.title = tagline
    t = createTranslator({ host: window, matcher: createMatcher(zhCN) })
    t.start()
    expect(document.title).toBe('管理员 · GitHub')
    history.replaceState(null, '', '/enterprises/octo/pending_organizations')
    t.checkLocation()
    expect(document.title).toBe('待处理的组织 · GitHub')
    t.setFeatures({ translateTitle: false })
    expect(document.title).toBe(tagline)
    t.setFeatures({ translateTitle: true })
    t.setLocale(createMatcher(zhTW), 'zh-TW')
    expect(document.title).toBe('待處理的組織 · GitHub')
    t.beginNavigation()
    history.replaceState(null, '', '/enterprises/octo/teams/ent:42/roles')
    t.endNavigation()
    expect(document.title).toBe('團隊角色 · GitHub')
    document.title = 'Team roles - octo | GitHub'
    t.flush()
    expect(document.title).toBe('團隊角色 - octo | GitHub')
    t.stop()
    expect(document.title).toBe('Team roles - octo | GitHub')
  })
})
