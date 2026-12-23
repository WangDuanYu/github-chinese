import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { settle } from './helpers'

const auditPath = '/organizations/19622574512/settings/audit-log'

const actor = (action: string, login = '1962257451') =>
  `<div class="actor-and-action"><span class="member-username"><a class="member-link Link" href="https://github.com/${login}">${login}</a> </span>– <span class="audit-type"><span class="position-relative"><a class="Link" href="https://github.com/organizations/19622574512/settings/audit-log?q=action%3A${action}">${action.replace(/%3A/g, '.')}</a></span></span></div>`

const event = (action: string, summary: string, details = '', login = '1962257451') =>
  `<div class="TableObject-item audit-log-details-cont js-details-container Details">${actor(action, login)}<div>${summary}</div>${details}</div>`

const table = (...rows: readonly (readonly [string, string])[]) =>
  `<table class="entry-details-table"><tbody>${rows.map(([key, value]) => `<tr><th>${key}</th><td>${value}</td></tr>`).join('')}</tbody></table>`

const link = (href: string, text: string) => `<a class="Link--inTextBlock" href="${href}">${text}</a>`

const summaryCases: readonly (readonly [name: string, action: string, html: string, cn: string, tw: string])[] = [
  [
    'Dependabot 漏洞警报因存储库存档而禁用',
    'repository_vulnerability_alerts.disable',
    `Disabled Dependabot Vulnerability alerts for <span class="context">${link('https://github.com/19622574512/symmetrical-lamp', '19622574512/symmetrical-lamp')}</span> because the repository was archived`,
    '已禁用 19622574512/symmetrical-lamp 的 Dependabot 漏洞警报 因为该存储库已存档',
    '已停用 19622574512/symmetrical-lamp 的 Dependabot 弱點警示 因為該儲存庫已封存'
  ],
  [
    '代码空间所有权更新为组织',
    'org.codespaces_ownership_updated',
    `Updated Codespaces ownership to Organization in <span class="context">${link('https://github.com/19622574512', '19622574512')}</span>`,
    '将代码空间所有权更新为组织 适用于 19622574512',
    '將程式碼空間擁有權更新為組織 適用於 19622574512'
  ],
  [
    '代码空间所有权更新为用户',
    'org.codespaces_ownership_updated',
    `Updated Codespaces ownership to User in <span class="context">${link('https://github.com/19622574512', '19622574512')}</span>`,
    '将代码空间所有权更新为用户 适用于 19622574512',
    '將程式碼空間擁有權更新為使用者 適用於 19622574512'
  ],
  [
    '代码空间访问权限更新为禁用',
    'org.codespaces_access_updated',
    `Updated Codespaces access to disabled on all internal and private repositories in <span class="context">${link('https://github.com/19622574512', '19622574512')}</span>`,
    '已将所有内部和私有存储库的代码空间访问权限更新为已禁用 适用于 19622574512',
    '已將所有內部和私人儲存庫的程式碼空間存取權更新為已停用 適用於 19622574512'
  ],
  [
    '不可变发行版存储库范围',
    'org.update_immutable_releases_settings_policy',
    `Updated immutable releases settings policy from <span class="context">no repositories</span> to <span class="context">selected repositories</span> for <span class="context">${link('https://github.com/19622574512', '19622574512')}</span>`,
    '已将不可变发行版设置策略从 无存储库 更新为 选定的存储库 所属组织为 19622574512',
    '已將不可變發行版設定原則從 無儲存庫 更新為 選取的儲存庫 所屬組織為 19622574512'
  ],
  [
    '成员不能再查看依赖项洞察',
    'members_can_view_dependency_insights.disable',
    `Members can no longer view dependency insights in the ${link('https://github.com/19622574512', '19622574512')} organization.`,
    '成员不能再查看 19622574512 组织中的依赖项洞察。',
    '成員無法再檢視 19622574512 組織中的相依性深入解析。'
  ],
  [
    '成员不能再删除或转让存储库',
    'members_can_delete_repos.disable',
    `Members can no longer delete or transfer repositories in the ${link('https://github.com/19622574512', '19622574512')} organization.`,
    '成员不能再删除或转让 19622574512 组织中的存储库。',
    '成員無法再刪除或轉移 19622574512 組織中的儲存庫。'
  ],
  [
    '禁止成员更改存储库可见性',
    'repository_visibility_change.disable',
    `Disabled members from changing repository visibilities in the <span class="context">${link('https://github.com/19622574512', '19622574512')}</span> organization.`,
    '已禁止成员更改 19622574512 组织中的存储库可见性。',
    '已停用成員變更 19622574512 組織中的儲存庫可見度。'
  ],
  [
    '存储库管理员不能再安装 GitHub 应用',
    'org.github_app_installation_by_non_org_owner_repo_admins_disable',
    `Repository admins can no longer install GitHub Apps for their repositories in ${link('https://github.com/19622574512', '19622574512')}`,
    '存储库管理员不能再为其存储库安装 GitHub 应用 适用于 19622574512',
    '儲存庫管理員無法再為其儲存庫安裝 GitHub 應用程式 適用於 19622574512'
  ],
  [
    '应用访问请求对所有人禁用',
    'org.app_access_requests_configuration_update',
    `App access requests are now disabled for everyone in ${link('https://github.com/19622574512', '19622574512')}`,
    '现已禁止所有人申请应用访问请求 适用于 19622574512',
    '現已禁止所有人申請應用程式存取請求 適用於 19622574512'
  ],
  [
    '应用访问请求仅限成员',
    'org.app_access_requests_configuration_update',
    `App access requests are now limited to members only in ${link('https://github.com/19622574512', '19622574512')}`,
    '应用访问请求现在仅限成员提出 适用于 19622574512',
    '現在僅限成員提出應用程式存取請求 適用於 19622574512'
  ],
  [
    '成员不能再发布公共 GitHub Pages',
    'members_can_create_public_pages.disable',
    `Members can no longer publish public GitHub Pages in the ${link('https://github.com/19622574512', '19622574512')} organization.`,
    '成员不能再发布 19622574512 组织中的公共 GitHub 页面。',
    '成員無法再發佈 19622574512 組織中的公開 GitHub 頁面。'
  ],
  [
    '组织级项目基本角色 project_writer → project_admin',
    'organization_wide_project_base_role.update',
    `Updated organization-wide project base role from project_writer to project_admin for ${link('https://github.com/19622574512', '19622574512')}`,
    '已将组织级项目基本角色从 项目写入者 更改为 项目管理员，适用于 19622574512',
    '已將組織層級專案基本角色從 專案寫入者 變更為 專案管理員，適用於 19622574512'
  ],
  [
    '组织级项目基本角色 project_reader → project_writer',
    'organization_wide_project_base_role.update',
    `Updated organization-wide project base role from project_reader to project_writer for ${link('https://github.com/19622574512', '19622574512')}`,
    '已将组织级项目基本角色从 项目读取者 更改为 项目写入者，适用于 19622574512',
    '已將組織層級專案基本角色從 專案讀取者 變更為 專案寫入者，適用於 19622574512'
  ],
  [
    '组织级项目基本角色 none → project_reader',
    'organization_wide_project_base_role.update',
    `Updated organization-wide project base role from none to project_reader for ${link('https://github.com/19622574512', '19622574512')}`,
    '已将组织级项目基本角色从 无 更改为 项目读取者，适用于 19622574512',
    '已將組織層級專案基本角色從 無 變更為 專案讀取者，適用於 19622574512'
  ],
  [
    '组织级项目基本角色 none → none',
    'organization_wide_project_base_role.update',
    `Updated organization-wide project base role from none to none for ${link('https://github.com/19622574512', '19622574512')}`,
    '已将组织级项目基本角色从 无 更改为 无，适用于 19622574512',
    '已將組織層級專案基本角色從 無 變更為 無，適用於 19622574512'
  ],
  [
    '只有分类权限的用户可以创建讨论',
    'org.disable_reader_discussion_creation_permission',
    `Only users with at least triage access to repositories in the <span class="context">${link('https://github.com/19622574512', '19622574512')}</span> organization can create new discussions in those repositories.`,
    '只有至少拥有 19622574512 组织中存储库分类权限的用户才能在这些存储库中创建新讨论。',
    '只有至少具有 19622574512 組織中儲存庫分類權限的使用者才能在這些儲存庫中建立新討論。'
  ],
  [
    '禁止成员邀请外部协作者',
    'org.update_member_repository_invitation_permission',
    '<span class="context">Prevented</span> members to invite outside collaborators to repositories in the <span class="context">19622574512</span> organization',
    '已禁止 19622574512 组织的成员邀请外部协作者加入存储库',
    '已禁止 19622574512 組織的成員邀請外部協作者加入儲存庫'
  ],
  [
    '允许仅创建内部存储库',
    'org.update_member_repository_creation_permission',
    '<span class="context">Allowed</span> the creation of only internal repositories by members of the <span class="context">19622574512</span> organization',
    '已允许 19622574512 组织的成员仅创建内部存储库',
    '已允許 19622574512 組織的成員僅建立內部儲存庫'
  ],
  [
    '允许仅创建公共和内部存储库',
    'org.update_member_repository_creation_permission',
    '<span class="context">Allowed</span> the creation of only public and internal repositories by members of the <span class="context">19622574512</span> organization',
    '已允许 19622574512 组织的成员仅创建公共和内部存储库',
    '已允許 19622574512 組織的成員僅建立公開和內部儲存庫'
  ],
  [
    'Prevented 创建公共、私有和内部存储库',
    'org.update_member_repository_creation_permission',
    '<span class="context">Prevented</span> the creation of public, private, and internal repositories by members of the <span class="context">19622574512</span> organization',
    '已禁止 19622574512 组织的成员创建公共、私有和内部存储库',
    '已禁止 19622574512 組織的成員建立公開、私人和內部儲存庫'
  ],
  [
    '基本存储库权限设置',
    'org.update_default_repository_permission',
    `Changed the base repository permission setting from <span class="context">admin</span> to <span class="context">read</span> for the <span class="context">${link('https://github.com/19622574512', '19622574512')}</span> organization.`,
    '将基本存储库权限设置从 管理员 更改为 读取，适用于 19622574512 组织。',
    '將基本儲存庫權限設定從 管理員 變更為 讀取，適用於 19622574512 組織。'
  ],
  [
    'Copilot 审查力度默认值',
    'copilot.code_review_effort_default_changed',
    `Copilot review effort default changed from <span class="context">not set</span> to <span class="context">Adaptive</span> for the <span class="context">${link('https://github.com/19622574512/symmetrical-lamp', '19622574512/symmetrical-lamp')}</span> repository`,
    'Copilot 默认审查力度从 未设置 更改为 自适应 适用于 19622574512/symmetrical-lamp 存储库',
    'Copilot 預設審查強度從 未設定 變更為 自適應 適用於 19622574512/symmetrical-lamp 儲存庫'
  ],
  [
    '复刻拉取请求工作流策略禁用',
    'repo.set_fork_pr_workflows_policy',
    'Set fork pull request workflows policy to <span class="context">DISABLED.</span>',
    '将复刻拉取请求工作流策略设为 已禁用。',
    '將分叉拉取請求工作流程政策設為 已停用。'
  ],
  [
    'Web 钩子安装与 push 事件',
    'hook.create',
    `Installed <span class="context">${link('https://github.com/19622574512/symmetrical-lamp/settings/hooks/725852846', 'webhook')}</span> for ${link('https://github.com/19622574512/symmetrical-lamp', '19622574512/symmetrical-lamp')} with <span class="context">push</span> events`,
    '安装了 Web 钩子 于 19622574512/symmetrical-lamp 并订阅 推送 事件',
    '安裝了 Web 鉤子 於 19622574512/symmetrical-lamp 並訂閱 推送 事件'
  ],
  [
    'Web 钩子安装与事件列表',
    'hook.create',
    `Installed <span class="context">${link('https://github.com/19622574512/symmetrical-lamp/settings/hooks/725852846', 'webhook')}</span> for ${link('https://github.com/19622574512/symmetrical-lamp', '19622574512/symmetrical-lamp')} with <span class="context">installation_target, meta, security_advisory</span> events`,
    '安装了 Web 钩子 于 19622574512/symmetrical-lamp 并订阅 安装目标、元数据、安全公告 事件',
    '安裝了 Web 鉤子 於 19622574512/symmetrical-lamp 並訂閱 安裝目標、中繼資料、安全性公告 事件'
  ],
  [
    '存储库操作访问权限 no entities',
    'repo.update_actions_settings',
    `Updated Actions access permissions from <span class="context">no entities</span> to all entities for <span class="context">${link('https://github.com/19622574512/symmetrical-lamp', '19622574512/symmetrical-lamp')}</span>`,
    '将操作访问权限从 无实体 更新为所有实体 适用于 19622574512/symmetrical-lamp',
    '將動作存取權限從 無實體 更新為所有實體 適用於 19622574512/symmetrical-lamp'
  ],
  [
    'Copilot 云端智能体启用选定存储库访问',
    'copilot.swe_agent_repo_enablement_updated',
    '<span class="context">Copilot cloud agent repository access updated to enable access to selected repositories by 1962257451.</span>',
    '1962257451 已启用 Copilot 云端智能体对选定存储库的访问权限。',
    '1962257451 已啟用 Copilot 雲端代理對選取的儲存庫的存取權。'
  ],
  [
    'Copilot 云端智能体禁用所有存储库访问',
    'copilot.swe_agent_repo_enablement_updated',
    '<span class="context">Copilot cloud agent repository access updated to disable access to all repositories by 1962257451.</span>',
    '1962257451 已禁用 Copilot 云端智能体对所有存储库的访问权限。',
    '1962257451 已停用 Copilot 雲端代理對所有儲存庫的存取權。'
  ],
  [
    'Copilot 云端智能体启用所有存储库访问',
    'copilot.swe_agent_repo_enablement_updated',
    '<span class="context">Copilot cloud agent repository access updated to enable access to all repositories by 1962257451.</span>',
    '1962257451 已启用 Copilot 云端智能体对所有存储库的访问权限。',
    '1962257451 已啟用 Copilot 雲端代理對所有儲存庫的存取權。'
  ],
  [
    '添加自定义属性到 OIDC 令牌声明',
    'org.oidc_custom_property_inclusion_created',
    'Added custom property <span class="context">1</span> to OIDC token claims',
    '已将自定义属性 1 添加到 OIDC 令牌声明',
    '已將自訂屬性 1 新增至 OIDC 權杖宣告'
  ],
  [
    '更新自定义属性',
    'custom_property_definition.update',
    'Updated custom property <span class="context">1</span>',
    '已更新自定义属性 1',
    '已更新自訂屬性 1'
  ],
  [
    '预算策略 PreventFurtherUsage',
    'billing.budget_create',
    'Budget was <strong>created</strong> with a limit of <span class="context">0</span> (<span class="context">PreventFurtherUsage</span>). <span>Budget alerts are enabled.</span>',
    '创建了预算，限额为 0（阻止继续使用）。预算警报已启用。',
    '建立了預算，限額為 0（阻止繼續使用）。預算警示已啟用。'
  ]
]

describe.each([
  { name: '简体', bundle: zhCN, cn: true },
  { name: '繁体', bundle: zhTW, cn: false }
])('第三批反馈：审核日志与危险区域（$name）', ({ bundle, cn }) => {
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

  it('存储库取消存档提示', () => {
    const url = new URL('/19622574512/symmetrical-lamp/settings', 'https://github.com')
    expect(matcher.translateRaw('Dependabot alerts will resume', detectPages(url))).toBe(
      cn ? 'Dependabot 警报将恢复' : 'Dependabot 警示將恢復'
    )
  })

  it.each(summaryCases)('%s', async (_, action, summary, expectedCN, expectedTW) => {
    const html = event(action, summary)
    const t = start(html)
    await settle()
    expect(document.querySelector('.actor-and-action + div')?.textContent).toBe(cn ? expectedCN : expectedTW)
    t.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it('GitHub System 操作者名称', async () => {
    const html = '<div class="audit-log-details-cont"><div class="actor-and-action"><span class="ghost">GitHub System</span></div><div></div></div>'
    const t = start(html)
    await settle()
    expect(document.querySelector('.ghost')?.textContent).toBe(cn ? 'GitHub 系统' : 'GitHub 系統')
    t.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it('审核详情表：reason、项目基本角色与备份的原有字段', async () => {
    const reason = event(
      'repository_vulnerability_alerts.disable',
      'Disabled Dependabot Vulnerability alerts for x because the repository was archived',
      table(['reason', 'repo_archived'], ['repository', '<em>nil</em>'])
    )
    const role = event(
      'organization_wide_project_base_role.update',
      'Updated organization-wide project base role from project_writer to project_admin for x',
      table(['new_project_base_role', 'project_admin'], ['old_project_base_role', 'project_writer'])
    )
    const html = reason + role
    const t = start(html)
    await settle()
    const tables = document.querySelectorAll('.entry-details-table')
    const reasonCells = [...tables[0]!.querySelectorAll('th, td')].map(cell => cell.textContent)
    expect(reasonCells).toEqual(cn ? ['原因', '存储库已存档', '存储库', '无'] : ['原因', '儲存庫已封存', '儲存庫', '無'])
    const roleCells = [...tables[1]!.querySelectorAll('th, td')].map(cell => cell.textContent)
    expect(roleCells).toEqual(
      cn
        ? ['新的项目基本角色', '项目管理员', '原项目基本角色', '项目写入者']
        : ['新的專案基本角色', '專案管理員', '原專案基本角色', '專案寫入者']
    )
    t.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it('审核详情表：permissions 仍只译 read/write，old_permissions 与 config 逐项白名单', async () => {
    const permissions = event(
      'org.add_member',
      'Added user',
      table(
        ['permissions', '<strong>members:</strong> read<br><strong>actions:</strong> write<br><strong>unknown:</strong> read'],
        ['old_permissions', '<strong>pull:</strong> true<br><strong>push:</strong> true<br><strong>admin:</strong> false<br><strong>triage:</strong> true<br><strong>maintain:</strong> false<br>'],
        ['config', '<strong>url:</strong> https://github.com/a/b/settings/hooks<br><strong>content_type:</strong> form<br><strong>insecure_ssl:</strong> 0<br>'],
        ['config', '<strong>public</strong><br>private']
      )
    )
    const html = permissions
    const t = start(html)
    await settle()
    const rows = [...document.querySelectorAll('.entry-details-table tr')]
    const cellTexts = (row: Element) => [...row.querySelectorAll('td > strong')].map(strong => strong.textContent)
    expect(cellTexts(rows[0]!)).toEqual(cn ? ['成员：', '操作：', 'unknown:'] : ['成員：', '動作：', 'unknown:'])
    expect(rows[0]!.querySelectorAll('td > strong')[0]!.nextSibling?.textContent?.trim()).toBe(cn ? '读取' : '讀取')
    expect(rows[0]!.querySelectorAll('td > strong')[1]!.nextSibling?.textContent?.trim()).toBe(cn ? '写入' : '寫入')
    expect(rows[0]!.lastElementChild!.textContent).toContain('unknown: read')

    expect(cellTexts(rows[1]!)).toEqual(cn ? ['拉取：', '推送：', '管理员：', '分类：', '维护：'] : ['拉取：', '推送：', '管理員：', '分類：', '維護：'])
    const oldValues = [...rows[1]!.lastElementChild!.querySelectorAll('strong')].map(strong => strong.nextSibling?.textContent?.trim())
    expect(oldValues).toEqual(cn ? ['是', '是', '否', '是', '否'] : ['是', '是', '否', '是', '否'])

    expect(cellTexts(rows[2]!)).toEqual(cn ? ['URL：', '内容类型：', '不安全 SSL：'] : ['URL：', '內容類型：', '不安全的 SSL：'])
    const configValues = [...rows[2]!.lastElementChild!.querySelectorAll('strong')].map(strong => strong.nextSibling?.textContent?.trim())
    expect(configValues).toEqual(['https://github.com/a/b/settings/hooks', cn ? '表单' : '表單', '0'])
    expect(rows[3]!.lastElementChild!.innerHTML).toBe('<strong>public</strong><br>private')
    t.stop()
    expect(document.body.innerHTML).toBe(html)
  })
})
