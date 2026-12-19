import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { settle } from './helpers'

let translator: Translator | undefined
const originalHref = location.href
afterEach(() => {
  translator?.stop()
  translator = undefined
  document.body.replaceChildren()
  history.replaceState(null, '', originalHref)
})

describe.each([
  { name: '简体', bundle: zhCN },
  { name: '繁体', bundle: zhTW }
])('组织设置漏译回归（$name）', ({ bundle }) => {
  function start(path: string) {
    history.replaceState(null, '', path)
    translator = createTranslator({ host: window, matcher: createMatcher(bundle) })
    translator.start()
    return translator
  }

  it.each([
    ['/orgs/example/sponsoring/billing_options', 'sponsors', 'Billing options for GitHub Sponsors'],
    ['/orgs/example/sponsoring/invoiced_billing_accounts/new', 'sponsors', 'Switch to invoiced billing for GitHub Sponsors'],
    ['/orgs/example/domain/new', 'org-settings', 'Adding domain...'],
    ['/orgs/example/domain/123/verification_steps', 'org-settings', 'Please note that the code will expire in 9 days.']
  ])('加载 %s 的词库并翻译页面', (path, page, source) => {
    document.body.innerHTML = '<p></p>'
    document.querySelector('p')!.textContent = source
    const t = start(path)
    expect(t.pages).toContain(page)
    expect(document.querySelector('p')!.textContent).not.toBe(source)
    t.stop()
    expect(document.querySelector('p')!.textContent).toBe(source)
  })

  it('角色弹层中无项目符号的详细权限也翻译', () => {
    document.body.innerHTML =
      '<div role="dialog"><span>Publish security advisories and request CVEs. Requires Read or Write security advisories.</span></div>'
    start('/organizations/example/settings/org_role_assignments/new')
    expect(document.querySelector('span')!.textContent).not.toContain('Publish security advisories')
  })

  it('操作策略公告中的事件标签翻译，工作流代码与输入值保留标识符', async () => {
    document.body.innerHTML =
      '<div data-component="Flash">GitHub restricts <code>pull_request_target</code> on public repositories by default. To allow the event trigger, configure an Actions policy.</div><pre><code>pull_request_target</code></pre><input value="pull_request_target">'
    const original = document.body.innerHTML
    const t = start('/organizations/example/settings/actions/rules')
    await settle()
    expect(document.querySelector('[data-component="Flash"] code')!.textContent).not.toBe('pull_request_target')
    expect(document.querySelector('pre code')!.textContent).toBe('pull_request_target')
    expect(document.querySelector('input')!.value).toBe('pull_request_target')
    t.stop()
    expect(document.body.innerHTML).toBe(original)
  })

  it('推荐属性标题翻译，实际属性值和普通同名文本保留', () => {
    document.body.innerHTML =
      '<div data-testid="definition-ice-breaker"><h3 data-component="Card.Heading">owner</h3><p data-component="Card.Description">Was this repository migrated?</p></div><input value="owner"><h3 id="custom">owner</h3>'
    start('/organizations/example/settings/custom-properties')
    expect(document.querySelector('[data-component="Card.Heading"]')!.textContent).not.toBe('owner')
    expect(document.querySelector('input')!.value).toBe('owner')
    expect(document.querySelector('#custom')!.textContent).toBe('owner')
  })

  it('安全配置页面标题、部署进度、默认值及代码质量确认文案均已覆盖', () => {
    document.body.innerHTML = [
      '<h2>Security configurations</h2>',
      '<p><a aria-label="View Dependabot coverage details: 0% of repositories protected"></a><span data-size="small" data-component="Text">of repositories protected</span></p>',
      '<p>Applied 19622574512-org-config-1 to 0 repositories</p>',
      '<p>Applied successfully to 0 repositories.</p>',
      '<div data-testid="configuration-17-description">Suggested settings for Dependabot, secret scanning, and code scanning.</div>',
      '<div data-testid="configuration-309811-description">Created on December 10, 2026 <span class="text-bold">Default for all new repositories.</span></div>',
      '<p>These settings will apply to existing and all new repositories going forward.</p>',
      '<p>After this change, Code Quality will be enabled on <a>2 repositories</a> and disabled on <a>1 repository</a>.</p>',
      '<p>GitHub Advanced Security is not purchased in your enterprise.</p>'
    ].join('')

    const t = start('/organizations/example/settings/security_products')
    expect(t.pages).toContain('org-policies')
    expect(document.querySelector('h2')!.textContent).toBe(bundle === zhCN ? '安全配置' : '安全性設定')
    expect(document.querySelectorAll('p')[0]!.textContent).toContain(bundle === zhCN ? '的存储库受到保护' : '個儲存庫受到保護')
    expect(document.querySelectorAll('p')[1]!.textContent).toContain(bundle === zhCN ? '0 个存储库' : '0 個儲存庫')
    expect(document.querySelectorAll('p')[2]!.textContent).not.toContain('Applied successfully')
    expect(document.querySelector('[data-testid="configuration-17-description"]')!.textContent).not.toContain('Suggested settings')
    expect(document.querySelector('[data-testid="configuration-309811-description"] .text-bold')!.textContent).not.toContain('Default for all new repositories')
    expect(document.querySelectorAll('p')[3]!.textContent).not.toContain('These settings will apply')
    expect(document.querySelectorAll('p')[4]!.textContent).not.toContain('After this change')
    expect(document.querySelectorAll('p')[5]!.textContent).not.toContain('not purchased')
  })

  it('Projects 默认视图名和提示翻译，自定义名称保留，React 更新及停用正确还原', async () => {
    document.body.innerHTML =
      '<div id="memex-root">' +
      ['Table', 'Board', 'Roadmap', 'Release planning']
        .map(
          (name, index) =>
            `<a role="tab" title="${name}" data-view-navigation-tab class="tabNavLink__fixture" href="/orgs/example/projects/1/views/${index}"><div><span class="viewNameText__fixture">${name}</span></div></a>`
        )
        .join('') +
      '</div>'
    const before = document.body.innerHTML
    const t = start('/orgs/example/projects/1/views/1')
    const tabs = [...document.querySelectorAll('a')]
    for (const tab of tabs.slice(0, 3)) {
      expect(tab.textContent).not.toMatch(/^(Table|Board|Roadmap)$/)
      expect(tab.title).toBe(tab.textContent)
    }
    expect(tabs[3]!.textContent).toBe('Release planning')
    expect(tabs[3]!.title).toBe('Release planning')
    t.stop()
    expect(document.body.innerHTML).toBe(before)
    t.start()
    tabs[0]!.querySelector('span')!.textContent = 'Milestone planning'
    tabs[0]!.title = 'Milestone planning'
    await settle()
    expect(tabs[0]!.textContent).toBe('Milestone planning')
    expect(tabs[0]!.title).toBe('Milestone planning')
  })

  it('评论节点拆开的安全配置说明按完整行内句翻译', () => {
    document.body.innerHTML =
      '<div data-component="Banner.Description">This organization does not have <!-- -->GitHub Advanced Security<!-- -->, please<!-- --> <a href="/enterprise/contact">contact sales</a>. Private repositories will only have free features enabled.</div>'
    start('/organizations/example/settings/security_products/configurations/setup/new')
    const banner = document.querySelector('div')!
    expect(banner.textContent).not.toContain('This organization')
    expect(banner.textContent).not.toContain('please')
    expect(document.querySelector('a')!.getAttribute('href')).toBe('/enterprise/contact')
  })

  it('双因素提醒中的成员链接在完整句中翻译', () => {
    document.body.innerHTML =
      '<span><b>1 member</b> does not have two-factor authentication configured. Members without two-factor authentication will be required to set it up to regain access to the organization. See which <a href="/orgs/example/people?query=two-factor%3Adisabled">members</a> do not have two-factor authentication set up.</span>'
    start('/organizations/example/settings/security')
    expect(document.querySelector('span')!.textContent).not.toContain('does not have')
    expect(document.querySelector('a')!.textContent).not.toBe('members')
    expect(document.querySelector('a')!.getAttribute('href')).toContain('two-factor%3Adisabled')
  })

  it('双因素提醒开头的图标不影响完整句翻译', () => {
    document.body.innerHTML =
      '<span><svg aria-hidden="true"><path></path></svg> This setting requires two-factor authentication on <a href="/settings/security">your account</a>.</span>'
    start('/organizations/example/settings/security')
    const text = document.querySelector('span')!.textContent!
    expect(text).not.toContain('This setting')
    expect(text).toMatch(/在你的(?:帐户|帳戶)上/)
  })

  it('审计日志翻译新增字段与白名单枚举，保留 JSON 和名称', async () => {
    const rows = [
      ['actor_is_bot', 'false'],
      ['actor_ip', '192.0.2.10'],
      ['enforcement', 'none'],
      ['security_configuration_name', 'GitHub recommended'],
      ['default_for_new_private_repos', 'true'],
      ['default_for_new_public_repos', 'false'],
      ['security_configuration_code_scanning', 'enabled'],
      ['security_configuration_code_scanning_delegated_alert_dismissal', 'disabled'],
      ['security_configuration_code_security_sku_enabled', 'not_set'],
      ['security_configuration_created_at', 'Created on December 10, 2026'],
      ['security_configuration_dependabot_alerts', 'true'],
      ['security_configuration_dependabot_delegated_alert_dismissal', 'false'],
      ['security_configuration_dependabot_security_updates', 'enabled'],
      ['security_configuration_dependency_graph', 'disabled'],
      ['security_configuration_dependency_graph_autosubmit_action', 'none'],
      ['security_configuration_description', 'GitHub recommended'],
      ['security_configuration_enable_ghas', 'true'],
      ['security_configuration_id', '1'],
      ['security_configuration_private_vulnerability_reporting', 'false'],
      ['security_configuration_secret_protection_sku_enabled', 'not_set'],
      ['security_configuration_secret_scanning', 'enabled'],
      ['security_configuration_secret_scanning_delegated_alert_dismissal', 'disabled'],
      ['security_configuration_secret_scanning_delegated_bypass', 'none'],
      ['security_configuration_secret_scanning_extended_metadata', 'true'],
      ['security_configuration_secret_scanning_generic_secrets', 'false'],
      ['security_configuration_secret_scanning_generic_secrets_push_protection', 'enabled'],
      ['security_configuration_secret_scanning_non_provider_patterns', 'disabled'],
      ['security_configuration_secret_scanning_push_protection', 'true'],
      ['security_configuration_secret_scanning_validity_checks', 'false'],
      ['security_configuration_updated_at', 'Created on December 10, 2026'],
      ['owner_type', 'User'],
      ['programmatic_access_type', 'personal access tokens (classic)'],
      ['property_type', 'repository'],
      ['runner_group_name', 'Default'],
      ['runner_group_restricted_to_workflows', 'true'],
      ['old_required', 'false'],
      ['enablement', 'business'],
      ['default_value', '<em>nil</em>'],
      ['new_settings', '{"enabled":true,"owner":"User"}'],
      ['property_name', 'custom_prop'],
      ['actor', 'Default']
    ]
    document.body.innerHTML =
      '<table class="entry-details-table"><tbody>' +
      rows.map(([key, value]) => `<tr><th>${key}</th><td>${value}</td></tr>`).join('') +
      '</tbody></table>'
    const before = document.body.innerHTML
    const t = start('/organizations/example/settings/audit-log')
    const rendered = [...document.querySelectorAll('tr')]
    const unchangedValues = new Set(['actor_ip', 'security_configuration_name', 'security_configuration_description', 'security_configuration_id', 'new_settings', 'runner_group_name', 'property_name', 'actor'])
    for (const [i, [key, value]] of rows.entries()) {
      expect(rendered[i]!.querySelector('th')!.textContent).not.toBe(key)
      if (unchangedValues.has(key ?? '')) expect(rendered[i]!.querySelector('td')!.innerHTML).toBe(value)
      else expect(rendered[i]!.querySelector('td')!.innerHTML).not.toBe(value)
    }
    const firstValue = rendered[0]!.querySelector('td')!
    firstValue.textContent = 'true'
    await settle()
    expect(firstValue.textContent).toBe('是')
    firstValue.textContent = 'false'
    await settle()
    t.stop()
    expect(document.body.innerHTML).toBe(before)
  })

  it('审计事件中动态组织链接、运行器名称和网络 ID 保留', () => {
    document.body.innerHTML =
      '<div class="audit-log-details-cont"><div class="actor-and-action"></div><div>Updated runner group 12 for <span class="context"><a href="/example">example</a></span>. Name is "Custom runner". Visibility is "all". Allow public is "false". Restricted to workflows is "true". Network configuration id is "network-123".</div></div>'
    start('/organizations/example/settings/audit-log')
    expect(document.body.textContent).not.toContain('Updated runner group')
    expect(document.body.textContent).toContain('Custom runner')
    expect(document.body.textContent).toContain('network-123')
    expect(document.querySelector('a')!.textContent).toBe('example')
  })

  it('不可变发行版审计摘要保留组织链接并翻译策略变更', () => {
    document.body.innerHTML =
      '<div class="audit-log-details-cont"><div class="actor-and-action"></div><div>Updated immutable releases settings policy from <span class="context">no repositories</span> to <span class="context">all repositories</span> for <span class="context"><a href="/example">example</a></span></div></div>'
    start('/organizations/example/settings/audit-log')
    expect(document.body.textContent).not.toContain('Updated immutable releases')
    expect(document.querySelector('a')!.textContent).toBe('example')
  })
})

it('组织赞助和域名入口不改变普通仓库的页面范围', () => {
  expect(detectPages(new URL('https://github.com/example/domain'))).not.toContain('org-settings')
})
