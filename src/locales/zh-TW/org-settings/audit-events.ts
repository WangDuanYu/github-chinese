import type { PageDictionary } from '../../../core/types'

/** 审核日志令牌策略事件中的令牌类型 */
const TOKEN_KIND: Readonly<Record<string, string>> = {
  'personal access tokens (classic)': '個人存取權杖（傳統）',
  'fine-grained personal access tokens': '精細個人存取權杖'
}
const TOKENS = '(personal access tokens \\(classic\\)|fine-grained personal access tokens)'

/** 令牌有效期事件末尾的「(Not exempting administrators)」 */
const EXEMPT: Readonly<Record<string, string>> = { 'Not exempting': '不豁免管理員', Exempting: '豁免管理員' }

/** 双因素要求事件的动作 */
const TWO_FACTOR_VERB: Readonly<Record<string, string>> = { removed: '移除了', cleared: '清除了', enabled: '啟用了', disabled: '停用了' }

/** Dependabot 规则事件中的规则名称（未收录的照原文） */
const DEPENDABOT_RULE: Readonly<Record<string, string>> = { 'Dismiss package malware alerts': '解除套件惡意軟體警示' }

/** 事件摘要中的动作，不作为可误中用户名或时间片段的短词条收录。 */
const CODESPACE_ACTION: Readonly<Record<string, string>> = { Created: '建立了', Started: '啟動了', Stopped: '停止了', Deleted: '刪除了' }
const BUDGET_ACTION: Readonly<Record<string, string>> = { created: '建立了', updated: '更新了', deleted: '刪除了' }
/** 組織層級專案基本角色的取值 */
const PROJECT_ROLE: Readonly<Record<string, string>> = {
  none: '無',
  project_reader: '專案讀取者',
  project_writer: '專案寫入者',
  project_admin: '專案管理員'
}

/**
 * 审核日志事件说明：组织审核日志（/organizations/<组织>/settings/audit-log）与个人安全日志（/settings/security-log）共用。
 * 事件说明被用户、存储库、组织等链接或 span 拆开，按行内句收录（槽位顺序不能调换）；槽位里的取值见 scoped。
 * 预算与超额策略按真实事件摘要整句翻译，避免动作和布尔值影响其他页面或原始日志字段。
 */
export default {
  static: {
    // 审核日志事件（无槽位）
    'Updated codespace access and security settings to disable access to all repositories':
      '將程式碼空間存取和安全性設定更新為停用所有儲存庫的存取權'
  },
  scoped: {
    'Copilot cloud agent has been enabled for': '已啟用 Copilot 雲端代理程式 適用對象為',
    'by setube.': '執行者 setube。',
    'Filter events by country with': '依國家或地區篩選事件使用',
    'filter by author': '依作者篩選',
    'filter by token ID': '依權杖 ID 篩選',
    'flter by access token': '依存取權杖篩選',
    'filter by access token': '依存取權杖篩選',
    'Enforcement removed from': '已從下列位置移除強制執行',
    'updated to default configuration for all new repositories in': '已更新為下列組織所有新儲存庫的預設設定',
    'updated to default configuration for new public repositories in': '已更新為下列組織新公開儲存庫的預設設定',
    'updated to default configuration for new private and internal repositories in': '已更新為下列組織新私人和內部儲存庫的預設設定',
    // 事件槽位里的取值（read / write / private 由同页面类型的其他词条译出）
    'first-time contributors': '首次貢獻者',
    'first-time contributors new to GitHub': 'GitHub 新使用者中的首次貢獻者',
    'users without write access': '沒有寫入權限的使用者',
    'all outside collaborators': '所有外部協作者',
    'not set': '未設定',
    themselves: '自己',
    none: '無',
    'Personal access token (Classic)': '個人存取權杖（傳統）',
    yourself: '你自己',
    admin: '管理員'
  },
  contextual: [
    [
      '.audit-log-details-cont > .actor-and-action + div .context:not(:has(a))',
      {
        'no entities': '無實體',
        'all entities': '所有實體',
        'no repositories': '無儲存庫',
        'selected repositories': '選取的儲存庫',
        'all repositories': '所有儲存庫',
        public: '公開',
        private: '私人',
        internal: '內部'
      }
    ],
    ['.audit-log-details-cont > .actor-and-action + div .context', { 'Agent Secrets': '代理機密' }],
    // 僅在稽核記錄事件說明中翻譯片段，避免把一般介系詞套用到其他頁面。
    // 动作与组织名分属两个 context 元素，不能把链接中的同名用户当成动作。
    ['.audit-log-details-cont > .actor-and-action + div > .context:first-child:not(:has(a))', { Prevented: '已禁止', Allowed: '已允許' }],
    [
      '.audit-log-details-cont:has(> .actor-and-action .audit-type a[href*="action%3Aorg.set_actions_fork_pr_approvals_policy"]) > .actor-and-action + div > span.context:not(:has(a))',
      {
        'all outside collaborators': '所有外部協作者',
        'first-time contributors': '首次貢獻者',
        'first-time contributors new to GitHub': 'GitHub 新使用者中的首次貢獻者',
        'users without write access': '沒有寫入權限的使用者'
      }
    ],
    [
      '.audit-log-details-cont:has(> .actor-and-action .audit-type a:is([href*="action%3Aorg.code_quality_entity_policy_update"], [href*="action%3Aorg.code_quality_access_policy_update"], [href*="action%3Arepo.code_quality_entity_policy_update"])) > .actor-and-action + div > span.context',
      { true: '是', false: '否' }
    ],
    [
      '.audit-log-details-cont:has(> .actor-and-action .audit-type a[href*="action%3Arepo.set_fork_pr_workflows_policy"]) > .actor-and-action + div > span.context',
      { 'DISABLED.': '已停用。', 'ENABLED.': '已啟用。', DISABLED: '已停用', ENABLED: '已啟用' }
    ],
    [
      '.audit-log-details-cont:has(> .actor-and-action .audit-type a[href*="action%3Aorg.update_repo_self_hosted_runners_policy"]) > .actor-and-action + div > span.context',
      { all: '全部', selected: '選取的' }
    ],
    [
      '.audit-log-details-cont:has(> .actor-and-action .audit-type a:is([href*="action%3Ahook.create"], [href*="action%3Ahook.config_changed"])) > .actor-and-action + div > span.context',
      {
        webhook: 'Web 鉤子',
        push: '推送',
        'installation_target, meta, security_advisory': '安裝目標、中繼資料、安全性公告'
      }
    ],
    [
      '.audit-log-details-cont:has(> .actor-and-action .audit-type a:is([href*="action%3Abilling.budget_create"], [href*="action%3Abilling.budget_update"], [href*="action%3Abilling.budget_delete"])) > .actor-and-action + div > span.context',
      { PreventFurtherUsage: '阻止繼續使用', ProductPricing: '產品計費', BundlePricing: '組合計費' }
    ],
    ['.audit-log-details-cont > .actor-and-action + div', { in: '於' }],
    // 仅由详情表白名单处理器读取；字段值不能进入通用词典遍历。
    [
      '.entry-details-table th',
      {
        actor_type: '參與者類型',
        new_access: '新存取權限',
        old_access: '舊存取權限',
        config: '設定',
        events: '事件',
        hook_id: 'Web 鉤子 ID',
        permissions: '權限',
        config_was: '原設定',
        business_id: '企業 ID',
        current_value: '目前值',
        previous_value: '先前值',
        repository: '儲存庫',
        repository_id: '儲存庫 ID',
        explanation: '說明',
        repositories_removed: '移除的儲存庫',
        repositories_removed_names: '移除的儲存庫名稱',
        repository_selection: '儲存庫選取範圍',
        topic: '主題',
        request_category: '要求類別',
        application_client_id: '應用程式用戶端 ID',
        emoji: '表情符號',
        limited_availability: '忙碌狀態',
        message: '訊息',
        limit: '限額',
        policy: '原則',
        updated_patterns: '已更新模式',
        updated_github_owned_allowed: '已更新允許 GitHub 擁有的動作',
        updated_verified_allowed: '已更新允許已驗證的動作',
        updated_allowed_types: '已更新允許的類型',
        updated_access_policy: '已更新存取原則',
        invitee: '受邀者',
        inviter: '邀請者',
        ruleset_conditions_updated: '已更新的規則集條件',
        ruleset_enforcement: '規則集強制執行狀態',
        ruleset_id: '規則集 ID',
        ruleset_name: '規則集名稱',
        ruleset_source_type: '規則集來源類型',
        previous_visibility: '先前可見度',
        repositories_added: '新增的儲存庫',
        repositories_added_names: '新增的儲存庫名稱',
        sandbox_id: '沙箱 ID',
        environment_name: '環境名稱',
        key: '鍵',
        actor_ip: '參與者 IP',
        enforcement: '強制執行',
        security_configuration_name: '安全性設定名稱',
        default_for_new_private_repos: '新私人儲存庫的預設設定',
        default_for_new_public_repos: '新公開儲存庫的預設設定',
        security_configuration_code_scanning: '安全性設定程式碼掃描',
        security_configuration_code_scanning_delegated_alert_dismissal: '安全性設定程式碼掃描委派解除警示',
        security_configuration_code_security_sku_enabled: '安全性設定程式碼安全性產品已啟用',
        security_configuration_created_at: '安全性設定建立時間',
        security_configuration_dependabot_alerts: '安全性設定 Dependabot 警示',
        security_configuration_dependabot_delegated_alert_dismissal: '安全性設定 Dependabot 委派解除警示',
        security_configuration_dependabot_security_updates: '安全性設定 Dependabot 安全性更新',
        security_configuration_dependency_graph: '安全性設定相依性關係圖',
        security_configuration_dependency_graph_autosubmit_action: '安全性設定相依性關係圖自動提交動作',
        security_configuration_description: '安全性設定說明',
        security_configuration_enable_ghas: '安全性設定啟用 GitHub Advanced Security',
        security_configuration_id: '安全性設定 ID',
        security_configuration_private_vulnerability_reporting: '安全性設定私下回報漏洞',
        security_configuration_secret_protection_sku_enabled: '安全性設定機密保護產品已啟用',
        security_configuration_secret_scanning: '安全性設定機密掃描',
        security_configuration_secret_scanning_delegated_alert_dismissal: '安全性設定機密掃描委派解除警示',
        security_configuration_secret_scanning_delegated_bypass: '安全性設定機密掃描委派略過',
        security_configuration_secret_scanning_extended_metadata: '安全性設定機密掃描延伸中繼資料',
        security_configuration_secret_scanning_generic_secrets: '安全性設定一般機密掃描',
        security_configuration_secret_scanning_generic_secrets_push_protection: '安全性設定一般機密推送保護',
        security_configuration_secret_scanning_non_provider_patterns: '安全性設定非提供者模式機密掃描',
        security_configuration_secret_scanning_push_protection: '安全性設定機密掃描推送保護',
        security_configuration_secret_scanning_validity_checks: '安全性設定機密有效性檢查',
        security_configuration_updated_at: '安全性設定更新時間',
        actor_is_bot: '參與者是機器人',
        old_token_expiration: '原權杖有效期',
        programmatic_access_type: '程式設計存取類型',
        exempt_administrators: '豁免管理員',
        token_expiration: '權杖有效期',
        owner_type: '擁有者類型',
        domain_name: '網域名稱',
        property_name: '屬性名稱',
        property_type: '屬性類型',
        network_configuration_id: '網路設定 ID',
        runner_group_allow_public: '執行器群組允許公用儲存庫',
        runner_group_id: '執行器群組 ID',
        runner_group_name: '執行器群組名稱',
        runner_group_restricted_to_workflows: '執行器群組僅限指定工作流程',
        runner_group_selected_workflow_refs: '執行器群組選定的工作流程參照',
        new_settings: '新設定',
        old_settings: '原設定',
        color: '色彩',
        description: '描述',
        issue_type_name: '議題類型名稱',
        old_color: '原色彩',
        old_description: '原描述',
        old_enabled: '原啟用狀態',
        enabled: '已啟用',
        old_issue_type_name: '原議題類型名稱',
        enablement: '啟用狀態',
        business: '企業',
        default_value: '預設值',
        definition_id: '定義 ID',
        old_default_value: '原預設值',
        old_required: '原必填狀態',
        old_values_editable_by: '原屬性值編輯權限',
        required: '必填',
        values_editable_by: '屬性值編輯權限',
        allowed_values: '允許的值',
        value_type: '值類型',
        new_policy: '新原則',
        old_policy: '原原則',
        old_login: '原登入名稱',
        old_permission: '原權限',
        permission: '權限',
        new_project_base_role: '新的專案基本角色',
        old_project_base_role: '原專案基本角色',
        reason: '原因',
        visibility: '可見度',
        blocked_user: '遭封鎖的使用者',
        oauth_application: 'OAuth 應用程式',
        oauth_application_id: 'OAuth 應用程式 ID',
        alert_recipient_user_ids: '警示收件者使用者 ID',
        exclude_cost_center_usage: '排除成本中心用量',
        default_workflow_permissions_value: '預設工作流程權限',
        workflow_permission_can_approve_pr_value: '工作流程可核准提取要求',
        '@timestamp': '時間戳',
        _document_id: '文件 ID',
        action: '操作',
        actor: '參與者',
        actor_id: '參與者 ID',
        created_at: '建立時間',
        devcontainer_path: '開發容器路徑',
        machine_type: '電腦類型',
        name: '名稱',
        operation_type: '操作類型',
        org: '組織',
        owner: '擁有者',
        public_repo: '公開儲存庫',
        pull_request_id: '提取要求 ID',
        repo: '儲存庫',
        repo_id: '儲存庫 ID',
        request_access_security_header: '要求存取安全性標頭',
        request_id: '要求 ID',
        user: '使用者',
        user_agent: '使用者代理程式',
        user_id: '使用者 ID',
        requested_permissions: '要求的權限',
        revoked_permissions: '撤銷的權限',
        token_scopes: '權杖範圍',
        uuid: '唯一識別碼',
        status: '狀態',
        target_amount: '目標金額',
        target_type: '目標類型',
        alert_enabled: '警示已啟用',
        budget_limit_type: '預算限制類型',
        old_expires_at: '原到期時間',
        org_id: '組織 ID',
        customer_id: '客戶 ID',
        expires_at: '到期時間',
        pricing_target_id: '計費目標 ID',
        pricing_target_type: '計費目標類型',
        origin_repository: '來源儲存庫',
        hashed_token: '權杖雜湊值',
        integration: '整合',
        token_id: '權杖 ID',
        target_id: '目標 ID',
        oauth_application_name: 'OAuth 應用程式名稱'
      }
    ],
    [
      '.entry-details-table td',
      {
        user: '使用者',
        Repository: '儲存庫',
        high: '最高',
        auto: '自適應',
        unset: '未設定',
        all: '全部',
        selected: '選取的',
        public: '公開',
        private: '私人',
        internal: '內部',
        active: '已啟用',
        evaluate: '評估',
        none: '無',
        not_set: '未設定',
        disabled: '已停用',
        enabled: '已啟用',
        'personal access tokens (classic)': '個人存取權杖（傳統）',
        User: '使用者',
        repository: '儲存庫',
        business: '企業',
        access: '存取',
        authentication: '驗證',
        create: '建立',
        modify: '修改',
        remove: '移除',
        restore: '還原',
        transfer: '移轉',
        admin: '管理員',
        true: '是',
        false: '否',
        nil: '無',
        success: '成功',
        Repo: '儲存庫',
        CustomerResource: '客戶資源',
        PreventFurtherUsage: '阻止繼續使用',
        ProductPricing: '產品計費',
        BundlePricing: '組合計費',
        project_admin: '專案管理員',
        project_writer: '專案寫入者',
        project_reader: '專案讀取者',
        repo_archived: '儲存庫已封存',
        form: '表單',
        'installation_target, meta, security_advisory': '安裝目標、中繼資料、安全性公告',
        // 由计算机规格的数字槽位填充，普通文本不按这些片段拆译。
        '{} cores, {} GB RAM, {} GB storage': '{} 核心、{} GB 記憶體、{} GB 儲存空間'
      }
    ]
  ],
  mergeText: ['.audit-log-details-cont > .actor-and-action + div'],
  regexp: [
    [
      /^Copilot cloud agent repository access updated to (enable|disable) access to (all|selected) repositories by ([\w-]+)\.$/,
      (_, action: string, scope: string, login: string) =>
        `${login} 已${action === 'enable' ? '啟用' : '停用'} Copilot 雲端代理對${scope === 'selected' ? '選取的' : '所有'}儲存庫的存取權。`
    ],
    [/^Updated (.+?) in (.+?) organization$/, '更新了 $1，所屬組織為 $2'],
    [/^Created (.+?) in (.+?) organization$/, '建立了 $1，所屬組織為 $2'],
    [
      /^(.+?) updated to default configuration for new public repositories in (.+?) organization$/,
      '$1 已更新為新公開儲存庫的預設設定，適用於 $2 組織'
    ],
    [
      /^(.+?) updated to default configuration for new private and internal repositories in (.+?) organization$/,
      '$1 已更新為新私人和內部儲存庫的預設設定，適用於 $2 組織'
    ],
    [
      /^(.+?) updated to default configuration for all new repositories in (.+?) organization$/,
      '$1 已更新為所有新儲存庫的預設設定，適用於 $2 組織'
    ],
    [/^Updated custom property ([\w.-]+)$/, '已更新自訂屬性 $1'],
    [/^Added custom property ([\w.-]+) to OIDC token claims$/, '已將自訂屬性 $1 新增至 OIDC 權杖宣告'],
    // 无链接的事件整句；预算与超额策略通过 mergeText 合并 strong / span 后匹配。
    [
      /^(Created|Started|Stopped|Deleted) codespace for ([\w.-]+\/[\w.-]+)$/,
      (_: string, action: string, repository: string) => `${CODESPACE_ACTION[action] ?? action}以下儲存庫的程式碼空間 ${repository}`
    ],
    [/^Auth token refreshed and used in codespace on ([\w.-]+\/[\w.-]+)$/, '已重新整理驗證權杖並用於以下儲存庫的程式碼空間 $1'],
    [/^Deleted GitHub Pages site in ([\w.-]+\/[\w.-]+)$/, '刪除了以下儲存庫的 GitHub 頁面網站 $1'],
    [
      /^authorized permissions for codespaces for(?: (.*?))? :: requested = (\{.*\}) :: revoked = (\{.*\})$/,
      (_: string, target: string, requested: string, revoked: string) =>
        `為${target ? ` ${target} ` : ''}程式碼空間授予了權限 :: 請求 = ${requested} :: 撤銷 = ${revoked}`
    ],
    [
      /^Budget was (created|updated|deleted) (?:with a limit of|to a new limit of) (\d[\d,]*(?:\.\d+)?) \(([^()]*)\)\.(?: Budget alerts (?:are|were) (enabled|disabled)\.)?$/,
      (_: string, action: string, limit: string, policy: string, alerts: string) =>
        `${BUDGET_ACTION[action] ?? action}預算，限額為 ${limit}${policy ? `（${policy === 'PreventFurtherUsage' ? '阻止繼續使用' : policy}）` : ''}。${alerts ? `預算警示${alerts === 'enabled' ? '已啟用' : '已停用'}。` : ''}`
    ],
    [
      /^Overage policy was (true|false) for policy type (.+?) and name (.+?)\.$/,
      (_: string, enabled: string, type: string, name: string) =>
        `超額用量政策已設為${enabled === 'true' ? '開啟' : '關閉'}，政策類型為${type === 'product' ? '產品' : type}，名稱為${name === 'sandbox' ? '沙箱' : name}。`
    ]
  ],
  inline: [
    [
      /^(Created|Removed) runner group (\d+) for \{\}\. Name is "([^"]*)"\. Visibility is "(all|selected|private)"\. Allow public is "(true|false)"\. Restricted to workflows is "(true|false)"\.$/,
      (_, action: string, id: string, name: string, visibility: string, allow: string, restricted: string) =>
        `${action === 'Created' ? '已建立' : '已移除'}執行器群組 ${id}，所屬組織為 {}。名稱為「${name}」。可見性為「${({ all: '全部', selected: '所選', private: '私人' } as Record<string, string>)[visibility]}」。允許公開儲存庫：${allow === 'true' ? '是' : '否'}。僅限指定工作流程：${restricted === 'true' ? '是' : '否'}。`
    ],

    ['Copilot review effort default changed from {} to {} for the {} repository', 'Copilot 預設審查強度從 {} 變更為 {} 適用於 {} 儲存庫'],
    ['Set actions cache retention duration to {}.', '將動作快取保留期間設定為 {}。'],
    ['Set actions cache storage limit to {}.', '將動作快取儲存上限設定為 {}。'],
    [/^Workflow unpinned (\d+) on \{\}$/, '取消釘選了工作流程 $1 所屬儲存庫為 {}'],
    [/^Workflow pinned (\d+) on \{\}$/, '釘選了工作流程 $1 所屬儲存庫為 {}'],
    [
      'Set policy to not require approval for private fork pull request workflows for {}.',
      '將 {} 的私人分支提取要求工作流程原則設定為無須核准。'
    ],
    [
      'Updated allowed actions and workflows to local actions and workflows for {}',
      '將允許的動作和工作流程更新為僅限本機動作和工作流程 適用於 {}'
    ],
    ['Updated Actions access permissions from {} to all entities for {}', '將動作存取權限從 {} 更新為所有實體 適用於 {}'],
    ['Updated Actions access permissions from {} to no entities for {}', '將動作存取權限從 {} 更新為無實體 適用於 {}'],
    [
      'Updated Codespaces access to disabled on all internal and private repositories in {}',
      '已將所有內部和私人儲存庫的程式碼空間存取權更新為已停用 適用於 {}'
    ],
    ['Members can no longer view dependency insights in the {} organization.', '成員無法再檢視 {} 組織中的相依性深入解析。'],
    ['Members can no longer delete or transfer repositories in the {} organization.', '成員無法再刪除或轉移 {} 組織中的儲存庫。'],
    ['Disabled members from changing repository visibilities in the {} organization.', '已停用成員變更 {} 組織中的儲存庫可見度。'],
    [
      'Repository admins can no longer install GitHub Apps for their repositories in {}',
      '儲存庫管理員無法再為其儲存庫安裝 GitHub 應用程式 適用於 {}'
    ],
    ['App access requests are now disabled for everyone in {}', '現已禁止所有人申請應用程式存取請求 適用於 {}'],
    ['App access requests are now limited to members only in {}', '現在僅限成員提出應用程式存取請求 適用於 {}'],
    ['Members can no longer publish public GitHub Pages in the {} organization.', '成員無法再發佈 {} 組織中的公開 GitHub 頁面。'],
    ['canceled invitation for {} to {}', '取消了向 {} 發出的邀請 所屬儲存庫為 {}'],
    ['invited {} to {}', '邀請了 {} 加入 {}'],
    ['Transferred {} to {}', '將 {} 轉移至 {}'],
    ['Added {} to the {} repository with write permission', '將 {} 新增至 {} 儲存庫並授予寫入權限'],
    ['Changed {} from {} to {}', '將 {} 的可見度從 {} 變更為 {}'],
    ['Unblocked {} on the {} repository', '解除了對 {} 的封鎖 所屬儲存庫為 {}'],
    ['Deleted environment {}', '刪除了環境 {}'],
    ['Removed secret {} for {}', '移除了機密 {} 所屬環境為 {}'],
    ['Created a secret {} for {}', '建立了機密 {} 所屬環境為 {}'],
    ['Updated the {} secret {}', '更新了 {} 中的機密 {}'],
    ['Created the {} secret {}', '建立了 {} 中的機密 {}'],
    [/^Removed the \{\} secret (COPILOT_MCP_[A-Z0-9_]+)$/, '移除了 {} 中的機密 $1'],
    ['Removed the {} secret {}', '移除了 {} 中的機密 {}'],
    ['Updated immutable releases settings policy from {} to {} for {}', '已將不可變發行版設定原則從 {} 更新為 {} 所屬組織為 {}'],
    [
      /^Updated organization-wide project base role from (\w+) to (\w+) for \{\}$/,
      (_: string, from: string, to: string) =>
        `已將組織層級專案基本角色從 ${PROJECT_ROLE[from] ?? from} 變更為 ${PROJECT_ROLE[to] ?? to}，適用於 {}`
    ],

    // 組織稽核記錄事件：組織名稱和設定名稱由連結或 span 單獨承載，整句翻譯以正確處理介詞 in。
    ['Updated {} in {} organization', '更新了 {} 所屬組織為 {}'],
    ['Created {} in {} organization', '建立了 {} 所屬組織為 {}'],
    [
      '{} updated to default configuration for new public repositories in {} organization',
      '{} 已更新為新公開儲存庫的預設設定 適用於 {} 組織'
    ],
    [
      '{} updated to default configuration for new private and internal repositories in {} organization',
      '{} 已更新為新私人和內部儲存庫的預設設定 適用於 {} 組織'
    ],
    ['{} updated to default configuration for all new repositories in {} organization', '{} 已更新為所有新儲存庫的預設設定 適用於 {} 組織'],
    ['{} was removed as the default for new repositories in {} organization', '{} 不再是 {} 組織中新建儲存庫的預設設定'],
    ['Updated default branch setting for new repositories in the {} organization to {}', '將 {} 組織中新建儲存庫的預設分支設定更新為 {}'],
    [
      '{} the creation of public, private, and internal repositories by members of the {} organization',
      '{} {} 組織的成員建立公開、私人和內部儲存庫'
    ],
    ['{} the creation of only public repositories by members of the {} organization', '{} {} 組織的成員僅建立公開儲存庫'],
    [
      'Prevented the creation of public, private, and internal repositories by members of the {} organization',
      '禁止 {} 組織的成員建立公開、私人和內部儲存庫'
    ],
    ['Prevented the creation of only public repositories by members of the {} organization', '禁止 {} 組織的成員僅建立公開儲存庫'],
    ['Allowed the creation of only public repositories by members of the {} organization', '允許 {} 組織的成員僅建立公開儲存庫'],
    ['Enabled forking of private repositories in the {} organization.', '已為 {} 組織啟用私人儲存庫分叉。'],
    ['Disabled forking of private repositories in the {} organization.', '已為 {} 組織停用私人儲存庫分叉。'],
    ['Disabled collaborators only interaction limit for the {} organization', '已為 {} 組織停用僅限協作者的互動限制'],
    ['Enabled collaborators only interaction limit for the {} organization', '已為 {} 組織啟用僅限協作者的互動限制'],
    ['Disabled contributors only interaction limit for the {} organization', '已為 {} 組織停用僅限貢獻者的互動限制'],
    ['Enabled contributors only interaction limit for the {} organization', '已為 {} 組織啟用僅限貢獻者的互動限制'],
    ['Disabled existing users interaction limit for the {} organization', '已為 {} 組織停用僅限現有使用者的互動限制'],
    ['Enabled existing users interaction limit for the {} organization', '已為 {} 組織啟用僅限現有使用者的互動限制'],
    [
      'Allowed the creation of only public and private repositories by members of the {} organization',
      '允許 {} 組織的成員僅建立公開和私人儲存庫'
    ],
    ['Removed themselves as a moderator for the {} organization', '已將自己從 {} 組織的版主中移除'],
    ['Added themselves as a moderator for the {} organization', '已將自己新增為 {} 組織的版主'],
    ['Unblocked {} from the {} organization', '將 {} 從 {} 組織中解除封鎖'],
    ['Transferred the {} application into the {} organization from their account', '已將應用程式 {} 從其帳戶轉移至 {} 組織'],

    [
      /^Updated runner group (\d+) for \{\}\. Name is "([^"]*)"\. Visibility is "(all|selected|private)"\. Allow public is "(true|false)"\. Restricted to workflows is "(true|false)"\. Network configuration id is "([^"]*)"\.$/,
      (_, id: string, name: string, visibility: string, allow: string, restricted: string, network: string) =>
        '已更新執行器群組 ' +
        id +
        '，所屬組織為 {}。名稱為「' +
        (name === 'Default' ? '預設' : name) +
        '」。可見性為「' +
        (visibility === 'all' ? '全部' : visibility === 'selected' ? '選定' : '私人') +
        '」。允許公用儲存庫：「' +
        (allow === 'true' ? '是' : '否') +
        '」。僅限指定工作流程：「' +
        (restricted === 'true' ? '是' : '否') +
        '」。網路設定 ID 為「' +
        network +
        '」。'
    ],

    ['Updated the {} issue type in the {} organization.', '更新了議題類型 {}，所屬組織為 {}。'],
    ['Created the {} issue type in the {} organization.', '建立了議題類型 {}，所屬組織為 {}。'],
    ['Deleted the {} issue type in the {} organization.', '刪除了議題類型 {}，所屬組織為 {}。'],
    ['Deleted the label {}', '刪除了標籤 {}'],
    // 代码空间与页面站点：末尾链接后不一定有文本节点，译文全部放在链接前。
    ['Created codespace for {}', '建立了以下儲存庫的程式碼空間 {}'],
    ['Started codespace for {}', '啟動了以下儲存庫的程式碼空間 {}'],
    ['Stopped codespace for {}', '停止了以下儲存庫的程式碼空間 {}'],
    ['Deleted codespace for {}', '刪除了以下儲存庫的程式碼空間 {}'],
    ['Auth token refreshed and used in codespace on {}', '已重新整理驗證權杖並用於以下儲存庫的程式碼空間 {}'],
    ['Deleted GitHub Pages site in {}', '刪除了以下儲存庫的 GitHub 頁面網站 {}'],
    // 存储库、依赖项更新、源 IP 显示
    ['Renamed the repository {} to {}', '將儲存庫 {} 重新命名為 {}'],
    ['Created the repository {}', '建立了儲存庫 {}'],
    ['Enabled GitHub Actions for {}', '為 {} 啟用了 GitHub 動作'],
    ['Disabled dependency updates on self-hosted actions for {}', '為 {} 停用了自架動作的相依性更新'],
    ['Enabled dependency updates on self-hosted actions for {}', '為 {} 啟用了自架動作的相依性更新'],
    ['Disabled source ip disclosure for the {} organization.', '為 {} 組織停用了來源 IP 揭露。'],
    ['Enabled source ip disclosure for the {} organization.', '為 {} 組織啟用了來源 IP 揭露。'],
    // 令牌策略（开头的 <strong> 是参与者；有效期、访问限制见下方正则）
    [
      '{} requires now that fine-grained personal access token requests made by organization members are subject to administrator review',
      '{} 現在要求組織成員的精細個人存取權杖請求須經管理員審查'
    ],
    [
      '{} allows fine-grained personal access token requests made by organization members to no longer be subject to administrator review',
      '{} 已允許組織成員的精細個人存取權杖請求無需管理員審查'
    ],
    [
      new RegExp(`^\\{\\} unset ${TOKENS} expiration limit$`),
      (_: string, kind: string) => `{} 取消了${TOKEN_KIND[kind] ?? kind}的到期限制`
    ],
    [
      new RegExp(`^\\{\\} set ${TOKENS} maximum lifetime to (\\d+) days? \\((Not exempting|Exempting) administrators\\)$`),
      (_: string, kind: string, days: string, exempt: string) =>
        `{} 將${TOKEN_KIND[kind] ?? kind}的最長有效期設為 ${days} 天（${EXEMPT[exempt] ?? exempt}）`
    ],
    [
      new RegExp(
        `^\\{\\} changed ${TOKENS} maximum lifetime from (\\d+) days? to (\\d+) days? \\((Not exempting|Exempting) administrators\\)$`
      ),
      (_: string, kind: string, from: string, to: string, exempt: string) =>
        `{} 將${TOKEN_KIND[kind] ?? kind}的最長有效期從 ${from} 天改為 ${to} 天（${EXEMPT[exempt] ?? exempt}）`
    ],
    [
      new RegExp(`^\\{\\} maximum lifetime for ${TOKENS} is (not )?exempting administrators now\\.$`),
      (_: string, kind: string, not: string) => `{} 已將${TOKEN_KIND[kind] ?? kind}的最長有效期設為${not ? '不' : ''}豁免管理員。`
    ],
    [
      new RegExp(`^\\{\\} has (permitted|restricted) access via ${TOKENS} to the organization$`),
      (_: string, verb: string, kind: string) => `{} 已${verb === 'permitted' ? '允許' : '限制'}透過${TOKEN_KIND[kind] ?? kind}存取組織`
    ],
    // 双因素要求（开头是参与者的登录名，纯文本）
    [
      /^([\w-]+) (removed|cleared|enabled) secure two-factor requirement for \{\} organization\.$/,
      (_: string, actor: string, verb: string) => `${actor} ${TWO_FACTOR_VERB[verb] ?? verb} {} 組織的安全雙重驗證要求。`
    ],
    [
      /^([\w-]+) (enabled|disabled) two-factor authentication requirement for \{\} organization$/,
      (_: string, actor: string, verb: string) => `${actor} ${TWO_FACTOR_VERB[verb] ?? verb} {} 組織的雙重驗證要求`
    ],
    // 第三方应用访问限制、集成、机密
    ['Enabled third-party application access restrictions for the {} organization', '為 {} 組織啟用了第三方應用程式存取限制'],
    ['Disabled third-party application access restrictions for the {} organization', '為 {} 組織停用了第三方應用程式存取限制'],
    ['Uninstalled the {} integration', '解除安裝了 {} 整合'],
    ['Installed the {} integration.', '安裝了 {} 整合。'],
    ['Removed {} secret {} for {}', '移除了 {} 機密 {} 於 {}'],
    ['Created {} secret {} available to {} repositories for {}', '建立了 {} 機密 {} 可用於 {} 儲存庫 於 {}'],
    // 域（域名是纯文本）、部署密钥、推送保护的自定义消息、Dependabot 规则
    [/^Removed the ([\w.-]+) domain from the \{\} organization\.$/, '從 {} 組織中移除了網域 $1。'],
    [/^Approved the ([\w.-]+) domain for the \{\} organization\.$/, '為 {} 組織核准了網域 $1。'],
    [/^Added the ([\w.-]+) domain to the \{\} organization\.$/, '在 {} 組織中新增了網域 $1。'],
    [/^Verified the ([\w.-]+) domain for the \{\} organization\.$/, '為 {} 組織驗證了網域 $1。'],
    [
      'Members can now create and use deploy keys to repositories in the {} organization.',
      '成員現在可以為 {} 組織中的儲存庫建立和使用部署金鑰。'
    ],
    [
      'Updated the custom message to display when GitHub detects and blocks a secret {}',
      '為 {} 更新了 GitHub 偵測並封鎖機密時顯示的自訂訊息'
    ],
    [
      'Enabled the custom message to display when GitHub detects and blocks a secret {}',
      '為 {} 啟用了 GitHub 偵測並封鎖機密時顯示的自訂訊息'
    ],
    [
      'Disabled the custom message to display when GitHub detects and blocks a secret {}',
      '為 {} 停用了 GitHub 偵測並封鎖機密時顯示的自訂訊息'
    ],
    [
      /^Force (enabled|disabled) Dependabot rule "([^"]+)" for \{\}$/,
      (_: string, verb: string, rule: string) =>
        `為 {} 強制${verb === 'enabled' ? '啟用' : '停用'}了 Dependabot 規則「${DEPENDABOT_RULE[rule] ?? rule}」`
    ],
    // Web 钩子、操作策略
    ['Installed {} for {} with {} events', '安裝了 {} 於 {} 並訂閱 {} 事件'],
    ['Uninstalled {} for {}', '解除安裝了 {} 於 {}'],
    ['Set policy to default workflow token can create or approve PR to true for {}', '為 {} 允許預設工作流程權杖建立或核准 PR'],
    ['Set policy to default workflow token permission to write for {}', '為 {} 將預設工作流程權杖權限政策設為讀寫'],
    ['Updated Code Quality entity policy to {} for {}', '已將程式碼品質實體政策設為 {} 適用對象為 {}'],
    // 真實頁面裡 true/false 與審批策略取值是普通文字，不是元素槽位。
    ['Updated Code Quality entity policy to true for {}', '已將程式碼品質實體政策設為是 適用對象為 {}'],
    ['Updated Code Quality entity policy to false for {}', '已將程式碼品質實體政策設為否 適用對象為 {}'],
    [
      'Set policy to require approval for private fork pull request workflows from {} for {}.',
      '將政策設為來自 {} 的私人分叉拉取請求工作流程需經核准，適用於 {}。'
    ],
    [
      'Set policy to require approval for fork pull request workflows from {} for {}.',
      '將政策設為來自 {} 的分叉拉取請求工作流程需經核准，適用於 {}。'
    ],
    [
      'Set policy to require approval for private fork pull request workflows from all outside collaborators for {}.',
      '將政策設為來自所有外部協作者的私人分叉拉取請求工作流程需經核准，適用於 {}。'
    ],
    [
      'Set policy to require approval for fork pull request workflows from all outside collaborators for {}.',
      '將政策設為來自所有外部協作者的分叉拉取請求工作流程需經核准，適用於 {}。'
    ],
    [
      'Set policy to require approval for private fork pull request workflows from first-time contributors for {}.',
      '將政策設為來自首次貢獻者的私人分叉拉取請求工作流程需經核准，適用於 {}。'
    ],
    [
      'Set policy to require approval for fork pull request workflows from first-time contributors for {}.',
      '將政策設為來自首次貢獻者的分叉拉取請求工作流程需經核准，適用於 {}。'
    ],
    [
      'Set policy to require approval for fork pull request workflows from first-time contributors new to GitHub for {}.',
      '將政策設為來自 GitHub 新使用者中的首次貢獻者的分叉拉取請求工作流程需經核准，適用於 {}。'
    ],
    ['Set fork pull request workflows policy to {}', '將分叉拉取請求工作流程政策設為 {}'],
    ['Set artifact and log retention duration to {}', '將成品和記錄保留期限設為 {}'],
    ['Updated list of allowed actions and workflows for {}', '為 {} 更新了允許的動作和工作流程清單'],
    [
      'Updated allowed select actions and workflows to allow actions created by GitHub and allow verified actions for {}',
      '為 {} 將允許的選定動作和工作流程更新為允許 GitHub 建立的動作和已驗證的動作'
    ],
    ['Updated allowed actions and workflows to all actions and workflows for {}', '為 {} 將允許的動作和工作流程更新為所有動作和工作流程'],
    [
      'Updated the repo-level self-hosted runners policy from {} entities to {} entities',
      '將儲存庫層級自架執行器政策從 {} 實體更新為 {} 實體'
    ],
    // Copilot 代码审查、项目、代码空间、自定义属性
    ['Copilot review effort default changed from {} to {} for the {} organization', 'Copilot 審查強度預設值從 {} 變更為 {} 於 {} 組織'],
    ['Created project {} in {}', '建立了專案 {} 於 {}'],
    ['Closed project {} in {}', '關閉了專案 {} 於 {}'],
    ['Reopened project {} in {}', '重新開啟了專案 {} 於 {}'],
    ['Created a view in project {} in {}', '為專案 {} 建立了檢視 於 {}'],
    ['Created a field in project {} in {}', '為專案 {} 建立了欄位 於 {}'],
    ['Deleted a field in project {} in {}', '刪除了專案 {} 的欄位 於 {}'],
    [
      'Updated Codespaces access to all members and collaborators on all internal and private repositories in {}',
      '將 {} 中程式碼空間的存取權更新為所有內部和私人儲存庫的所有成員和協作者'
    ],
    [
      'Updated Codespaces access to all members on all internal and private repositories in {}',
      '將 {} 中程式碼空間的存取權更新為所有內部和私人儲存庫的所有成員'
    ],
    [
      'Updated Codespaces access to selected users on all internal and private repositories in {}',
      '將 {} 中程式碼空間的存取權更新為所有內部和私人儲存庫的選定使用者'
    ],
    ['Allowed themselves to use Codespaces for the {} organization', '允許自己在 {} 組織中使用程式碼空間'],
    ['Stopped allowing themselves to use Codespaces for the {} organization', '不再允許自己在 {} 組織中使用程式碼空間'],
    ['Created custom property {}', '建立了自訂屬性 {}'],
    ['Deleted custom property {}', '刪除了自訂屬性 {}'],
    ['Updated custom property {}', '已更新自訂屬性 {}'],
    ['Added custom property {} to OIDC token claims', '已將自訂屬性 {} 新增至 OIDC 權杖宣告'],
    // 成员权限、版主、组织角色（槽位：成员或团队、角色、组织）
    ['Added themselves as a moderator for the {} organization', '將自己新增為 {} 組織的版主'],
    ['Removed themselves as a moderator for the {} organization', '將自己從 {} 組織的版主中移除'],
    ['Members can now delete issues in the {} organization.', '成員現在可以刪除 {} 組織中的議題。'],
    ['Members can no longer delete issues in the {} organization.', '成員無法再刪除 {} 組織中的議題。'],
    ['Members cannot create new teams for the {} organization.', '成員無法為 {} 組織建立新團隊。'],
    [
      'Repository admins can now install GitHub Apps on their repositories in {}',
      '{} 中的儲存庫管理員現在可以在其儲存庫上安裝 GitHub 應用程式'
    ],
    [
      'App access requests are now allowed for members and outside collaborators in {}',
      '{} 中的成員和外部協作者現在可以提出應用程式存取要求'
    ],
    ['Members can no longer publish private GitHub Pages in the {} organization.', '成員無法再發佈 {} 組織中的私人 GitHub 頁面。'],
    ['Disabled forking of private repositories in the {} organization.', '停用了 {} 組織中私人儲存庫的分叉。'],
    [
      '{} the creation of only public and private repositories by members of the {} organization',
      '{} {} 組織的成員僅可建立公開和私人儲存庫'
    ],
    ['{} the creation of only internal repositories by members of the {} organization', '{} {} 組織的成員僅建立內部儲存庫'],
    [
      '{} the creation of only public and internal repositories by members of the {} organization',
      '{} {} 組織的成員僅建立公開和內部儲存庫'
    ],
    ['{} members to invite outside collaborators to repositories in the {} organization', '{} {} 組織的成員邀請外部協作者加入儲存庫'],
    [
      'Only users with at least triage access to repositories in the {} organization can create new discussions in those repositories.',
      '只有至少具有 {} 組織中儲存庫分類權限的使用者才能在這些儲存庫中建立新討論。'
    ],
    [
      'Changed the base repository permission setting from {} to {} for the {} organization.',
      '將基本儲存庫權限設定從 {} 變更為 {}，適用於 {} 組織。'
    ],
    ['assigned {} to the {} organization role in the {} organization', '將 {} 指派到 {} 組織角色 於 {} 組織'],
    ['assigned the {} team to the {} organization role in the {} organization', '將 {} 團隊指派到 {} 組織角色 於 {} 組織'],
    ['unassigned {} from the {} organization role in the {} organization', '將 {} 從 {} 組織角色中取消指派 於 {} 組織'],
    ['unassigned the {} team from the {} organization role in the {} organization', '將 {} 團隊從 {} 組織角色中取消指派 於 {} 組織'],
    // 分支保护（第一个槽位是分支名称模式）
    ['Enabled branch protection for {} on {}', '為 {} 啟用了分支保護 於 {}'],
    ['Disabled branch protection for {} on {}', '為 {} 停用了分支保護 於 {}'],
    // 审核日志事件说明（槽位顺序不能调换）
    ['Added themselves to the {} team', '將自己加入 {} 團隊'],
    ['Created the team {}', '建立了團隊 {}'],
    ['Renamed organization from {} to {}', '將組織從 {} 重新命名為 {}'],
    ['Created the ruleset {} in {}', '建立了規則集 {} 於 {}'],
    ['Updated Codespaces ownership to User in {}', '將程式碼空間擁有權更新為使用者 適用於 {}'],
    ['Updated Codespaces ownership to Organization in {}', '將程式碼空間擁有權更新為組織 適用於 {}'],
    ['Created the {} organization', '建立了 {} 組織'],
    ['Added themselves to the {} organization with {} permission', '將自己加入 {} 組織並取得 {} 權限'],
    ['Created the label {}', '建立了標籤 {}'],
    ['Set policy to default workflow token permission to read for {}', '為 {} 將預設工作流程權杖權限政策設為唯讀'],
    ['Set policy to default workflow token can create or approve PR to false for {}', '為 {} 禁止預設工作流程權杖建立或核准 PR'],
    [
      'Members can no longer create and use deploy keys to repositories in the {} organization.',
      '成員無法再為 {} 組織中的儲存庫建立和使用部署金鑰。'
    ],
    // 个人安全日志：被用户、应用、企业链接拆开的事件描述
    ['Blocked user {}', '封鎖了使用者 {}'],
    ['Unblocked user {}', '解除封鎖了使用者 {}'],
    ['Removed authorization for OAuth application {}', '移除了 OAuth 應用程式 {} 的授權'],
    ['Added {} as an owner of the {} enterprise', '將 {} 新增為 {} 企業的擁有者'],
    ['{} added payment details to the {} enterprise', '{} 為 {} 企業新增了付款詳細資料'],
    ['Marketplace listing {} was sent back to draft state', '市集上架資訊 {} 已退回草稿狀態'],
    // 存储库主题、合并设置、机密（「via the API」：通过 API 进行的操作）
    ['Added {} to the {} repository', '將 {} 新增到 {} 儲存庫'],
    ['Removed {} from the {} repository', '將 {} 從 {} 儲存庫中移除'],
    ['Allowed {} on the {} repository', '允許了 {} 於 {} 儲存庫'],
    ['Blocked {} on the {} repository', '封鎖了 {} 於 {} 儲存庫'],
    ['Changed {} on the {} repository', '變更了 {} 於 {} 儲存庫'],
    ['Created a secret for {} via the API', '透過 API 為 {} 建立了機密'],
    ['Created environment {} via the API', '透過 API 建立了環境 {}'],
    [
      'Created a deployment branch protection rule for {} via the API . The environment can only deploy in branches matching a branch policy pattern.',
      '透過 API 為 {} 建立了部署分支保護規則。此環境只能部署到符合分支原則模式的分支。'
    ],
    ['Deleted the ruleset {} in {}', '刪除了規則集 {} 於 {}'],
    ['Updated the ruleset {} in {}', '更新了規則集 {} 於 {}'],
    // OAuth 授权与令牌（槽位里的令牌类型见 scoped）
    ['Created authorization for personal access token with {} scope(s)', '建立了具有 {} 範圍的個人存取權杖授權'],
    ['Created authorization for OAuth application {} with {} scope(s)', '為 OAuth 應用程式 {} 建立了具有 {} 範圍的授權'],
    ['Removed authorization for OAuth application was marked as stale {}', '移除了已標示為過時的 OAuth 應用程式 {} 的授權'],
    ['Created a {} token for {} ending in {}.', '建立了 {} 擁有者為 {} 結尾為 {}。'],
    ['Regenerated a {} token for {} ending in {}.', '重新產生了 {} 擁有者為 {} 結尾為 {}。'],
    ['Updated a {} token for {} ending in {}.', '更新了 {} 擁有者為 {} 結尾為 {}。'],
    ['Revoked a {} token for {} ending in {}.', '撤銷了 {} 擁有者為 {} 結尾為 {}。'],
    // 精细令牌的访问权限（令牌名在引号里，是纯文本）
    [
      /^\{\} has revoked access to resources owned by yourself for the personal access token "(.+)"$/,
      '{} 已撤銷個人存取權杖「$1」對你擁有之資源的存取權'
    ],
    [
      /^\{\} has granted the personal access token "(.+)" access to resources owned by yourself$/,
      '{} 已授予個人存取權杖「$1」對你擁有之資源的存取權'
    ],
    [/^\{\} requested access for "(.+)" on resources owned by \{\}$/, '{} 為「$1」要求了對 {} 擁有之資源的存取權'],
    // 应用的安装、存储库访问
    ['Suspended the {} integration', '暫停了 {} 整合'],
    ['Unsuspended the {} integration', '取消暫停了 {} 整合'],
    ['Added the following repositories to the {} integration: {}', '已將以下儲存庫加入 {} 整合：{}'],
    ['Added the following repositories to the {} integration via the API: {}', '已透過 API 將以下儲存庫加入 {} 整合：{}'],
    ['Removed the following repositories from the {} integration: {}', '已將以下儲存庫移出 {} 整合：{}'],
    ['Removed the following repositories from the {} integration via the API: {}', '已透過 API 將以下儲存庫移出 {} 整合：{}'],
    // 开发人员设置：OAuth 应用、GitHub 应用（integration）
    ['Created the {} application', '建立了 {} 應用程式'],
    ['Updated the {} application', '更新了 {} 應用程式'],
    ['Deleted the {} application', '刪除了 {} 應用程式'],
    ['Generated a new client secret for the {} application', '為 {} 應用程式產生了新的用戶端密碼'],
    ['Removed a client secret for the {} application', '移除了 {} 應用程式的用戶端密碼'],
    ['Revoked {} for the {} application', '撤銷了 {} 於 {} 應用程式'],
    ['Enabled token expiration for the {} application', '為 {} 應用程式啟用了權杖到期'],
    ['Disabled token expiration for the {} application', '為 {} 應用程式停用了權杖到期'],
    ['Created the {} integration', '建立了 {} 整合'],
    ['Updated the {} integration', '更新了 {} 整合'],
    ['Deleted the {} integration', '刪除了 {} 整合'],
    ['Generated a new client secret for the {} integration', '為 {} 整合產生了新的用戶端密碼'],
    ['Removed a client secret for the {} integration', '移除了 {} 整合的用戶端密碼'],
    ['Revoked {} for the {} integration', '撤銷了 {} 於 {} 整合'],
    // 应用的 Web 钩子：应用名是纯文本（组织的 Web 钩子见上方，组织名是链接）
    ['Installed {} with {} events', '安裝了 {} 並訂閱 {} 事件'],
    [/^Installed \{\} for (.+) with \{\} events$/, '安裝了 {} 於 $1 並訂閱 {} 事件'],
    [/^Uninstalled \{\} for (.+)$/, '解除安裝了 {} 於 $1'],
    ['Updated {} configuration for {}', '更新了 {} 設定 於 {}'],
    [/^Updated \{\} configuration for (.+)$/, '更新了 {} 設定 於 $1'],
    ['Updated {} events for {} from {} to {}', '更新了 {} 事件 於 {} 從 {} 改為 {}'],
    [/^Updated \{\} events for (.+) from \{\} to \{\}$/, '更新了 {} 事件 於 $1 從 {} 改為 {}'],
    // 公钥：第二个槽位是指纹段落
    ['Created public key {} {}', '建立了公開金鑰 {} {}'],
    ['Deleted public key {} {}', '刪除了公開金鑰 {} {}'],
    ['Verify public key {} {}', '驗證了公開金鑰 {} {}'],
    [
      'Verify public key failed for {} key is invalid. You must supply a key in OpenSSH public key format {}',
      '公開金鑰 {} 驗證失敗，金鑰無效。必須提供 OpenSSH 公開金鑰格式的金鑰 {}'
    ],
    // 市场协议与上架项、赞助、存储库社交预览图
    ['Signed {} version {}', '簽署了 {} {} 版'],
    ['Created draft Marketplace listing {} in the “{}” category', '建立了草稿市集上架資訊 {}，類別為「{}」'],
    ['`.github/FUNDING.yml` file changed on {} repository.', '變更了 {} 儲存庫的 `.github/FUNDING.yml` 檔案。'],
    [/^Uploaded image “(.+)” to represent \{\}$/, '上傳了代表 {} 的圖片「$1」']
  ]
} satisfies PageDictionary
