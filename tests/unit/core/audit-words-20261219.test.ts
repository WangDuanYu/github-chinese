import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { settle } from './helpers'

const action = (code: string) => `action:${code}`

let translator: Translator | undefined
afterEach(() => {
  translator?.stop()
  translator = undefined
  document.body.innerHTML = ''
})

describe.each([
  { name: '简体', bundle: zhCN, cn: true },
  { name: '繁体', bundle: zhTW, cn: false }
])('审核日志未译词元：$name', ({ bundle, cn }) => {
  const matcher = createMatcher(bundle as never)
  const pages = ['common', 'org-settings', 'enterprise', '操作：settings'] as never

  // 未收录 action code 的命名空间与动作词拆分后应生成纯中文
  const codes: readonly (readonly [string, string, string])[] = [
    ['git_signing_ssh_public_key.create', '操作：Git 签名 SSH 公钥：创建', '操作：Git 簽章 SSH 公鑰：建立'],
    ['gpg_key.create', '操作：GPG 密钥：创建', '操作：GPG 密鑰：建立'],
    ['mcp_registry.server_entries', '操作：MCP 注册表：服务器条目', '操作：MCP 登錄檔：伺服器條目'],
    ['user.newsletter_send', '操作：用户：新闻简报发送', '操作：使用者：新聞簡報傳送'],
    ['user.waitlist_join', '操作：用户：等候名单加入', '操作：使用者：等候名單加入'],
    ['user.fallback_sms', '操作：用户：回退短信', '操作：使用者：回退簡訊'],
    ['user.mark_as_unclaimed', '操作：用户：标记为未领取', '操作：使用者：標記為未領取'],
    ['user.clickwrap_save', '操作：用户：点击包装保存', '操作：使用者：點擊包裝儲存'],
    ['enterprise.scim_api_incomplete', '操作：企业：SCIM API 不完整', '操作：企業：SCIM API 不完整'],
    ['user.skip_idp_ip', '操作：用户：跳过 IdP IP', '操作：使用者：略過 IdP IP'],
    ['user.idp_ip', '操作：用户：IdP IP', '操作：使用者：IdP IP'],
    ['oauth_access.granted', '操作：OAuth 访问：已授予', '操作：OAuth 存取：已授予'],
    ['oauth_authorization.created', '操作：OAuth 授权：已创建', '操作：OAuth 授權：已建立'],
    ['security_key.create', '操作：安全密钥：创建', '操作：安全密鑰：建立'],
    ['successor_invitation.create', '操作：继任者邀请：创建', '操作：繼任者邀請：建立'],
    ['trusted_device.added', '操作：受信任设备：已添加', '操作：受信任裝置：已新增'],
    ['two_factor_authentication.enabled', '操作：双因素身份验证：已启用', '操作：雙因素身分驗證：已啟用'],
    ['repo.private_vulnerability_reporting_enable', '操作：存储库：专用漏洞报告启用', '操作：儲存庫：專用漏洞報告啟用'],
    ['social_identity.linked', '操作：社交身份：已链接', '操作：社交身分：已連結'],
    ['user_email.verified', '操作：用户电子邮件：已验证', '操作：使用者電子郵件：已驗證'],
    ['user_status.changed', '操作：用户状态：已更改', '操作：使用者狀態：已變更'],
    ['audit_log_streaming.enable', '操作：审核日志流式传输：启用', '操作：稽核日誌串流傳輸：啟用'],
    ['authentication_ssh_key.create', '操作：身份验证 SSH 密钥：创建', '操作：身分驗證 SSH 密鑰：建立'],
    ['business_credential_authorization.create', '操作：企业凭据授权：创建', '操作：企業憑證授權：建立'],
    ['business_advanced_security.enable', '操作：企业高级安全：启用', '操作：企業進階安全：啟用'],
    ['enterprise_domain.verified', '操作：企业域名：已验证', '操作：企業網域：已驗證'],
    ['enterprise_role.assign', '操作：企业角色：分配', '操作：企業角色：分配'],
    ['external_group.create', '操作：外部组：创建', '操作：外部群組：建立'],
    ['mcp_server.create', '操作：MCP 服务器：创建', '操作：MCP 伺服器：建立'],
    ['organization_custom_property_definition.create', '操作：组织自定义属性定义：创建', '操作：組織自訂屬性定義：建立'],
    ['package_firewall_override.create', '操作：包防火墙覆盖：创建', '操作：套件防火牆覆寫：建立'],
    ['secret_scanning_public_monitoring_alert.create', '操作：机密扫描公共监控警报：创建', '操作：機密掃描公開監控警示：建立'],
    ['sso_redirect.enable', '操作：SSO 重定向：启用', '操作：SSO 重新導向：啟用'],
    ['sso_lockdown.enable', '操作：SSO 锁定：启用', '操作：SSO 鎖定：啟用'],
    ['user.managed', '操作：用户：托管', '操作：使用者：託管'],
    ['user.sent', '操作：用户：已发送', '操作：使用者：已傳送'],
    ['user.unaffiliated', '操作：用户：非附属', '操作：使用者：非附屬'],
    ['user.proxy', '操作：用户：代理', '操作：使用者：代理'],
    ['user.header_unsatisfied', '操作：用户：标头未满足', '操作：使用者：標頭未滿足'],
    ['user.slug', '操作：用户：别名', '操作：使用者：別名'],
    ['user.provision', '操作：用户：预配', '操作：使用者：佈建'],
    ['user.deprovision', '操作：用户：取消预配', '操作：使用者：取消佈建'],
    ['user.uninstalled', '操作：用户：已卸载', '操作：使用者：已解除安裝'],
    ['user.validated', '操作：用户：已验证', '操作：使用者：已驗證']
  ]

  it.each(codes)('%s 生成纯中文', (code, _expectedCN, _expectedTW) => {
    const result = matcher.translate(action(code), pages) as string
    // 结果必须存在，且不含任何原始英文 token（专有名词白名单除外）
    expect(result).toBeTruthy()
    const tokens = code.split('.').flatMap(part => part.split('_'))
    const brand = new Set(['git','ssh','gpg','mcp','oauth','scim','api','idp','ip','sso','copilot'])
    for (const token of tokens) {
      if (brand.has(token)) continue
      expect(result.toLowerCase()).not.toContain(token.toLowerCase())
    }
  })

  it('private_vulnerability_reporting 整体拼作专用漏洞报告，单独的 private 仍作可见性译法', () => {
    expect(matcher.translate(action('repo.private_vulnerability_reporting_enable'), pages)).toBe(
      cn ? '操作：存储库：专用漏洞报告启用' : '動作：儲存庫：專用漏洞報告啟用'
    )
    expect(matcher.translate(action('repo.private_fork_enable'), pages)).toBe(
      cn ? '操作：存储库：私有复刻启用' : '動作：儲存庫：私人分叉啟用'
    )
  })

  // suggestions 接口里独立显示的 option 词元（含大写专有名词与国家名）
  const words: readonly (readonly [string, string, string])[] = [
    ['Noodles', '功能工作区', '功能工作區'],
    ['Braintree', 'Braintree', 'Braintree'],
    ['Dreaming', '深度融合', '深度融合'],
    ['Dotcom', '站点', '站點'],
    ['PR', '拉取请求', '拉取請求'],
    ['CNAME', 'CNAME', 'CNAME'],
    ['Chad', '乍得', '查德'],
    ['Georgia', '格鲁吉亚', '喬治亞'],
    ['Jordan', '约旦', '約旦'],
    ['server', '服务器', '伺服器'],
    ['sponsors', '赞助', '贊助'],
    ['messages', '消息', '訊息'],
    ['login', '登录', '登入'],
    ['waitlist', '等候名单', '等候名單'],
    ['import', '导入', '匯入'],
    ['proxy', '代理', '代理'],
    ['header', '标头', '標頭'],
    ['slug', '别名', '別名'],
    ['scim', 'SCIM', 'SCIM'],
    ['managed', '托管', '託管'],
    ['sent', '已发送', '已傳送'],
    ['unaffiliated', '非附属', '非附屬'],
    ['validated', '已验证', '已驗證'],
    ['regenerated', '已重新生成', '已重新生成'],
    ['fallback', '回退', '回退'],
    ['abort', '中止', '中止'],
    ['forgot', '忘记', '忘記'],
    ['hide', '隐藏', '隱藏'],
    ['contributions', '贡献', '貢獻'],
    ['lockout', '锁定', '鎖定'],
    ['logout', '退出', '退出'],
    ['recreate', '重新创建', '重新建立'],
    ['show', '显示', '顯示'],
    ['unrecognized', '无法识别', '無法識別'],
    ['location', '位置', '位置'],
    ['challenge', '质询', '質詢'],
    ['claim', '领取', '領取']
  ]

  it.each(words)('%s option 文本译出', async (word, expectedCN, expectedTW) => {
    const html = `<ul><li role="option">${word}</li></ul>`
    history.replaceState(null, '', '/settings/security-log/suggestions')
    document.body.innerHTML = html
    translator = createTranslator({ host: window, matcher })
    translator.start()
    await settle()
    expect(document.querySelector('li[role="option"]')?.textContent).toBe(cn ? expectedCN : expectedTW)
    translator.stop()
    expect(document.body.innerHTML).toBe(html)
  })
})

// 用户列出的中英夹杂精确词条与命名空间，统一验证为纯中文
describe.each([
  { name: '简体', bundle: zhCN, cn: true },
  { name: '繁体', bundle: zhTW, cn: false }
])('审核日志残余中英夹杂：$name', ({ bundle }) => {
  const matcher = createMatcher(bundle as never)
  const pages = ['common', 'org-settings', 'enterprise', 'settings'] as never
  const english = /[A-Za-z]{2,}/

  // 精确词条（走 contextual 的 bareLabels）
  const exact = [
    'braintree.create', 'braintree.delete_credit_cards', 'braintree.repo_upsell', 'braintree.update',
    'dotcom_connection.create', 'dotcom_connection.destroy', 'dotcom_connection.token_updated',
    'noodles.archive', 'noodles.artifact_create', 'noodles.artifact_destroy', 'noodles.artifact_update',
    'noodles.base_role_update', 'noodles.collaborator_add', 'noodles.collaborator_remove',
    'noodles.collaborator_role_update', 'noodles.create', 'noodles.document_create',
    'noodles.document_link', 'noodles.document_move', 'noodles.document_remove',
    'noodles.document_unlink', 'noodles.document_update', 'noodles.rename',
    'noodles.update_cover', 'noodles.update_description',
    'copilot.dreaming_repo_enabled', 'copilot.dreaming_repo_disabled', 'copilot.dreaming_repo_enablement_updated',
    'copilot.agent_merge_pr_enabled', 'copilot.agent_merge_pr_disabled', 'copilot.agent_merge_pr_updated',
    'business.update_actions_multi_cloud_policy'
  ]
  it.each(exact)('%s 精确词条无英文残留', code => {
    const hits = matcher.contextual(code, pages).map(x => x[1]).filter(Boolean)
    expect(hits.length).toBeGreaterThan(0)
    expect((hits[0] as string).replace(/Copilot|Braintree/g, '')).not.toMatch(english)
  })

  // namespace/token 生成的 code
  const generated = [
    'enterprise.upgrade_from_organization',
    'copilot.custom_patterns_publisher_policy_changed',
    'message.destroy',
    'oauth_access.regenerate',
    'passkey.register',
    'passkey.remove',
    'sponsors.developer_update_newsletter_send',
    'sponsors.waitlist_invite_developer',
    'sponsors.waitlist_join',
    'enterprise.expire_trial',
    'enterprise.update_emu_repository_self_hosted_runner_policy',
    'repo.temporary_access_granted'
  ]
  it.each(generated)('%s 生成译文无英文残留', code => {
    const result = matcher.translate('action:' + code, pages) as string
    expect(result).toBeTruthy()
    // 去掉「操作：」前缀与品牌白名单后不应含英文
    const brand = /Copilot|OAuth|IdP|IP|API|Git|SSH|MCP|SCIM|SSO|AI|CodeQL|Web|ZIP|HTTPS|CVE|JIT/g
    expect(result.replace(brand, '')).not.toMatch(english)
  })
})
