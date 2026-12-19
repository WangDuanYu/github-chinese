import type { PageDictionary } from '../../../core/types'

/** 企业审核日志、流式传输和事件保留期限。 */
export default {
  ignore: [
    '.audit-log-details-cont > .actor-and-action + div a:not([href*="/settings/hooks/"])',
    '.audit-log-details-cont:has(a[href*="action%3Aorg.add_member"]) > .actor-and-action + div > span.context:not(:last-child)',
    '.audit-log-details-cont:not(:has(> .actor-and-action .audit-type a:is([href*="action%3Ateam.update_repository_permission"], [href*="action%3Abusiness.update_default_repository_permission"], [href*="action%3Abusiness.update_unaffiliated_users_policy"], [href*="action%3Aorg.advanced_security_entity_policy_update"], [href*="action%3Abusiness.update_member_repository_creation_permission"], [href*="action%3Arepo.change_merge_setting"], [href*="action%3Aorg.add_member"], [href*="action%3Adependabot_repository_access.default_access_level_updated"], [href*="action%3Aorg.update_immutable_releases_settings_policy"], [href*="action%3Aorg.update_member_repository_creation_permission"], [href*="action%3Aorg.update_member_repository_invitation_permission"], [href*="action%3Aorg.update_default_repository_permission"], [href*="action%3Aorg.update_actions_settings"], [href*="action%3Acopilot.code_review_effort_default_changed"], [href*="action%3Arepo.set_fork_pr_workflows_policy"], [href*="action%3Arepo.update_actions_settings"], [href*="action%3Ahook.create"], [href*="action%3Ahook.config_changed"], [href*="action%3Aorg.update_repo_self_hosted_runners_policy"], [href*="action%3Acopilot.swe_agent_repo_enablement_updated"], [href*="action%3Abilling.budget_create"], [href*="action%3Abilling.budget_update"], [href*="action%3Abilling.budget_delete"]))) > .actor-and-action + div > span.context:not(:has(a, code))'
  ],
  scoped: {
    'Log streaming': '記錄串流',
    'Configure audit log streaming': '設定稽核記錄串流',
    'Set up streaming of audit data from GitHub to an external database management system like Splunk or Azure Event Hubs.':
      '將 GitHub 稽核資料以串流方式傳送至 Splunk 或 Azure 事件中樞等外部資料庫管理系統。',
    'Configure stream': '設定串流',
    'Azure Blob Storage': 'Azure Blob 儲存體',
    'Azure Event Hubs': 'Azure 事件中樞',
    'Google Cloud Storage': 'Google 雲端儲存空間',
    "Enabling will allow you to view IP addresses of current members for enterprise and organization audit log events. As this feature makes your users' IP addresses automatically available, you should review this change with your legal team to determine whether any user notification is required.":
      '啟用後 你可以在企業和組織的稽核記錄事件中查看目前成員的 IP 位址。由於此功能會自動提供使用者的 IP 位址 請與法務團隊評估這項變更 確認是否需要通知使用者。',
    'API Requests': 'API 要求',
    'Enable API Request Events': '啟用 API 要求事件',
    'GitHub System': 'GitHub 系統'
  },
  contextual: [
    [
      '.entry-details-table td > strong',
      {
        'members:': '成員：',
        'actions:': '動作：',
        'checks:': '檢查：',
        'contents:': '內容：',
        'issues:': '議題：',
        'metadata:': '中繼資料：',
        'packages:': '套件：',
        'pull_requests:': '拉取請求：',
        'statuses:': '狀態：',
        'vulnerability_alerts:': '弱點警示：',
        'workflows:': '工作流程：',
        'pull:': '拉取：',
        'push:': '推送：',
        'admin:': '管理員：',
        'triage:': '分類：',
        'maintain:': '維護：',
        'url:': 'URL：',
        'content_type:': '內容類型：',
        'insecure_ssl:': '不安全的 SSL：'
      }
    ],
    [
      '.audit-log-details-cont:has(a[href*="action%3Aorg.add_member"]) > .actor-and-action + div > span.context:last-child',
      { admin: '管理員', member: '成員' }
    ],
    [
      '.audit-log-details-cont:has(a[href*="action%3Adependabot_repository_access.default_access_level_updated"]) > .actor-and-action + div > span.context:not(:has(a))',
      { public: '公用', internal: '內部', 'public and internal': '公用和內部' }
    ],
    [
      '.audit-log-details-cont:has(.audit-type a[href*="action%3Aenterprise_announcement.create"]) > .actor-and-action + div > code',
      { true: '是', false: '否', none: '無' }
    ],
    ['.audit-log-details-cont > .actor-and-action + div > span.context:has(> a)', { organization: '組織' }],

    [
      '.audit-log-details-cont:has(> .actor-and-action .audit-type a[href*="action%3Arepo.change_merge_setting"]) > .actor-and-action + div > span.context',
      { 'a merge setting': '一項合併設定' }
    ],
    [
      '.audit-log-details-cont:has(> .actor-and-action .audit-type a[href*="action%3Apublic_key.verification_failure"]) > .actor-and-action + div > p strong',
      { Fingerprint: '指紋' }
    ],
    [
      '.audit-log-details-cont:has(> .actor-and-action .audit-type a:is([href*="action%3Abusiness.update_member_repository_creation_permission"])) > .actor-and-action + div > span.context:first-child',
      { Allowed: '允許', Prevented: '禁止' }
    ],
    [
      '.audit-log-details-cont:has(> .actor-and-action .audit-type a:is([href*="action%3Aorg.code_quality_entity_policy_update"], [href*="action%3Aorg.code_quality_access_policy_update"], [href*="action%3Arepo.code_quality_entity_policy_update"])) > .actor-and-action + div > span.context',
      { true: '是', false: '否' }
    ],
    [
      '.audit-log-details-cont:has(> .actor-and-action .audit-type a:is([href*="action%3Ateam.update_repository_permission"], [href*="action%3Abusiness.update_default_repository_permission"], [href*="action%3Abusiness.update_unaffiliated_users_policy"], [href*="action%3Aorg.advanced_security_entity_policy_update"], [href*="action%3Aorg.update_default_repository_permission"])) > .actor-and-action + div > span.context',
      {
        write: '寫入',
        read: '讀取',
        maintain: '維護',
        moderate: '審核',
        triage: '分類',
        enterprise: '企業',
        default: '預設',
        extended: '延伸',
        remote: '遠端',
        remote_and_local: '遠端與本機',
        mixed: '混合',
        'custom-pattern-backfill': '自訂模式回填',
        MemexProject: '專案',
        stay_in_enterprise: '保留在企業中',
        remove_from_enterprise: '從企業中移除',
        all: '全部',
        none: '無',
        code_security_only: '僅程式碼安全性',
        secret_protection_only: '僅機密保護',
        admin: '管理員'
      }
    ],
    [
      '.audit-log-details-cont:has(> .actor-and-action .audit-type a:is([href*="action%3Aip_allow_list_entry.create"], [href*="action%3Aip_allow_list_entry.destroy"], [href*="action%3Aip_allow_list_entry.update"])) > .actor-and-action + div > span.context:last-child > code',
      { active: '已啟用', inactive: '已停用' }
    ],
    [
      '.audit-log-details-cont > .actor-and-action + div',
      {
        'Modified the org-level custom pattern': '已修改組織層級自訂模式',
        'in the': '位於',
        Canceled: '已取消',
        '’s invitation to the': '的邀請加入',
        'organization as member': '組織的成員',
        'were created': '已建立',
        'organization with': '組織並授與',
        permission: '權限',
        'Updated repositories that Dependabot can access': '已更新 Dependabot 可以存取的儲存庫',
        'Repositories were automatically added to the': '儲存庫已自動新增至',
        'integration.': '整合。',
        The: '該',
        'app was installed automatically.': '應用程式已自動安裝。',
        'Created an SSH certificate authority for the': '已建立 SSH 憑證授權單位 組織為',
        'Deleted an SSH certificate authority from the': '已刪除 SSH 憑證授權單位 企業為',
        'with fingerprint': '指紋為',
        'Disabled the SSH certificate requirement for Git authentication for': '已停用 Git 驗證的 SSH 憑證要求 組織為',
        'Enabled the SSH certificate requirement for Git authentication for': '已啟用 Git 驗證的 SSH 憑證要求 組織為',
        'Copilot cloud agent has been enabled for': '已啟用 Copilot 雲端代理程式 適用對象為',
        'Copilot cloud agent has been disabled for': '已停用 Copilot 雲端代理程式 適用對象為',
        'Enabled the push protection for the repo-level custom pattern': '已啟用儲存庫層級自訂模式的推送保護',
        'Disabled the push protection for the repo-level custom pattern': '已停用儲存庫層級自訂模式的推送保護',
        'Published the repo-level custom pattern': '已發佈儲存庫層級自訂模式',
        'Modified the repo-level custom pattern': '已修改儲存庫層級自訂模式',
        'Created the repo-level custom pattern': '已建立儲存庫層級自訂模式',
        'A secret scanning scan was completed for': '已完成機密掃描 儲存庫為',
        'Updated default setup configuration for code scanning on': '已更新程式碼掃描的預設設定 儲存庫為',
        'Updated authorized users and teams for Dependabot alerts on': '已更新 Dependabot 警示的授權使用者與團隊 儲存庫為',
        'Enabled protected alert dismissal of code scanning alerts on': '已啟用程式碼掃描警示的受保護關閉 儲存庫為',
        'Disabled protected alert dismissal of code scanning alerts on': '已停用程式碼掃描警示的受保護關閉 儲存庫為',
        'Enabled secret scanning push protection delegated bypass for': '已啟用機密掃描推送保護的委派略過 儲存庫為',
        'Disabled secret scanning push protection delegated bypass for': '已停用機密掃描推送保護的委派略過 儲存庫為',
        'Enabled secret scanning AI detection for': '已啟用機密掃描 AI 偵測 儲存庫為',
        'Disabled secret scanning AI detection for': '已停用機密掃描 AI 偵測 儲存庫為',
        'Enabled default setup for code scanning on': '已啟用程式碼掃描的預設設定 儲存庫為',
        'Enabled code security for': '已啟用程式碼安全性 儲存庫為',
        'Enabled secret scanning non-provider patterns for': '已啟用機密掃描的非提供者模式 儲存庫為',
        'Enabled secret scanning extended metadata for': '已啟用機密掃描延伸中繼資料 儲存庫為',
        'Enabled secret scanning automatic validity checks for': '已啟用機密掃描自動有效性檢查 儲存庫為',
        'Enabled Dependabot security updates for': '已啟用 Dependabot 安全性更新 儲存庫為',
        'Enabled Dependabot Vulnerability alerts for': '已啟用 Dependabot 弱點警示 儲存庫為',
        'Enabled dependency graph for': '已啟用相依性圖表 儲存庫為',
        'Enabled secret scanning push protection for': '已啟用機密掃描推送保護 儲存庫為',
        'Enabled secret scanning for': '已啟用機密掃描 儲存庫為',
        'Changed GitHub Pages visibility to private': '已將 GitHub Pages 可見性改為私人 儲存庫為',
        'Changed GitHub Pages visibility to public': '已將 GitHub Pages 可見性改為公開 儲存庫為',
        'Updated AI Scan policy to allowed for': '已將 AI 掃描原則設為允許 企業為',
        'Updated Advanced Security access policy to allow access for': '已將進階安全性原則設為允許存取 適用對象為',
        'Updated Advanced Security access policy to deny access for': '已將進階安全性原則設為拒絕存取 適用對象為',
        'The base repository permission setting has been cleared for the': '已清除儲存庫基本權限設定 企業為',
        'The setting for "Members can create repositories" has been cleared for the': '已清除「成員可建立儲存庫」設定 企業為',
        'The setting for "Members can no longer delete or transfer repositories" has been cleared for the':
          '已清除「成員無法刪除或移轉儲存庫」設定 企業為',
        'The setting for "Members can no longer delete issues" has been cleared for the': '已清除「成員無法刪除議題」設定 企業為',
        'Members can no longer delete issues in any organizations in the': '成員無法在任何組織中刪除議題 企業為',
        'Members can now delete issues in all the organizations in the': '成員現在可在所有組織中刪除議題 企業為',
        'The "Allow forking of private repositories" setting has been cleared on the': '已清除「允許分叉私人儲存庫」設定 企業為',
        'Enabled forking of private repositories in all organizations in the': '已允許所有組織分叉私人儲存庫 企業為',
        'Set value of custom property': '已設定自訂屬性值',
        'Removed value of custom property': '已移除自訂屬性值',
        'Updated Advanced Security access policy to': '已將進階安全性存取原則更新為',
        'Verify public key failed for': '公開金鑰驗證失敗 公開金鑰為',
        'key is invalid. You must supply a key in OpenSSH public key format in': '金鑰無效。必須提供 OpenSSH 公開金鑰格式的金鑰 儲存庫為',
        'permission for': '的權限 儲存庫為',
        from: '從',
        'team to the': '團隊至組織',
        'from the': '從團隊',
        'to the': '至',
        'repository with admin permission': '儲存庫 授予管理員權限',
        'repository with admin permission.': '儲存庫 授予管理員權限。',
        'a merge setting': '一項合併設定',
        team: '團隊',
        for: '適用對象為',
        in: '位於',
        on: '所在儲存庫為',
        the: '企業',
        'with value': '值為',
        'and state': '狀態為',
        'Created an IP allow list entry for the': '已建立 IP 允許清單項目 企業為',
        'Updated an IP allow list entry for the': '已更新 IP 允許清單項目 企業為',
        'Deleted an IP allow list entry for the': '已刪除 IP 允許清單項目 企業為',
        'Enabled IP allow list configuration for GitHub Apps installed on organizations in':
          '已為下列企業組織中安裝的 GitHub 應用程式啟用 IP 允許清單設定',
        'Changed the base repository permission setting from': '已將儲存庫基本權限從',
        'for all organizations in the': '套用至所有組織 所屬企業為',
        'enterprise from': '企業 原則原為',
        Removed: '已移除',
        'from being a billing manager of the': '的帳務管理員身分 所屬企業為',
        'as a billing manager of the': '為帳務管理員 所屬企業為',
        'Updated Codespaces Enterprise Account policy to be enabled for all organizations': '已將程式碼空間企業帳號原則設為對所有組織啟用',
        'Updated Codespaces Enterprise Account policy to be disabled for all organizations': '已將程式碼空間企業帳號原則設為對所有組織停用',
        'the creation of public, private, and internal repositories by organization members in the':
          '組織成員建立公開、私人和內部儲存庫 所屬企業為',
        'the creation of only private and internal repositories by organization members in the':
          '組織成員建立僅私人和內部儲存庫 所屬企業為',
        'the creation of only public and internal repositories by organization members in the': '組織成員建立僅公開和內部儲存庫 所屬企業為',
        'the creation of only public and private repositories by organization members in the': '組織成員建立僅公開和私人儲存庫 所屬企業為',
        'the creation of only public repositories by organization members in the': '組織成員建立僅公開儲存庫 所屬企業為',
        'the creation of only private repositories by organization members in the': '組織成員建立僅私人儲存庫 所屬企業為',
        'the creation of only internal repositories by organization members in the': '組織成員建立僅內部儲存庫 所屬企業為',
        'Updated Advanced Security access policy to allow access for all child entities for': '已允許所有子實體使用進階安全性功能的企業為',
        'Updated Advanced Security access policy to allow access for selected child entities for':
          '已允許選取的子實體使用進階安全性功能的企業為',
        'Members can now create and use deploy keys to repositories in all the organizations in the':
          '成員現在可為下列企業所有組織的儲存庫建立和使用部署金鑰',
        'enterprise.': '企業。',
        'The trial period has started for the': '已開始試用',
        'Added the': '已將組織',
        'organization to the': '新增至企業',
        'enterprise through an organization to enterprise upgrade.': '，此次變更是因為組織升級為企業。',
        'Created the': '建立了',
        'Cost Center with ID': '成本中心 ID 為',
        was: '曾為',
        enterprise: '企業',
        'Members can no longer create and use deploy keys to repositories in all the organizations in the':
          '成員已無法為下列企業所有組織的儲存庫建立和使用部署金鑰'
      }
    ],
    [
      'form[action$="/settings/audit-log/streams"] button.select-menu-item',
      {
        'Amazon S3': 'Amazon S3 物件儲存',
        Datadog: 'Datadog 監控平台',
        Splunk: 'Splunk 資料平台'
      }
    ],
    [
      '.entry-details-table th',
      {
        openssh_public_key: 'OpenSSH 公開金鑰',
        domain: '網域',
        state: '狀態',
        custom_pattern: '自訂模式',
        completed_at: '完成時間',
        custom_pattern_name: '自訂模式名稱',
        custom_pattern_scope: '自訂模式範圍',
        source: '來源',
        started_at: '開始時間',
        type: '類型',
        query_suite: '查詢套件',
        threat_model: '威脅模型',
        active: '已啟用',
        project_id: '專案 ID',
        project_kind: '專案種類',
        project_name: '專案名稱',
        public_project: '公開專案',
        fingerprint: '指紋',
        read_only: '唯讀',
        title: '標題',
        environment_id: '環境 ID',
        new_value: '新值',
        old_value: '舊值',
        value: '值',
        new_repo_base_role: '新的儲存庫基本角色',
        new_repo_permission: '新的儲存庫權限',
        old_permissions: '原有權限',
        old_repo_base_role: '原有儲存庫基本角色',
        old_repo_permission: '原有儲存庫權限',
        new_project_base_role: '新的專案基本角色',
        old_project_base_role: '原專案基本角色',
        team: '團隊',
        team_type: '團隊類型',
        repository_security_configuration_failure_reason: '儲存庫安全性設定失敗原因',
        repository_security_configuration_state: '儲存庫安全性設定狀態',
        reason: '原因',
        remove_existing_unaffiliated_users: '移除現有未關聯使用者',
        users_removed_count: '已移除的使用者數',
        ip_allow_list_entry: 'IP 允許清單項目',
        actor_is_agent: '參與者是代理',
        organization_upgrade: '組織升級',
        permissions: '權限',
        invitation_id: '邀請識別碼',
        alert_numbers: '警示編號',
        commit_oid: '提交 OID',
        ref: '參照',
        trigger_id: '觸發程序識別碼',
        access_level: '存取層級',
        members: '成員',
        actions: '動作',
        checks: '檢查',
        contents: '內容',
        issues: '議題',
        metadata: '中繼資料',
        packages: '套件',
        pull_requests: '拉取請求',
        statuses: '狀態',
        vulnerability_alerts: '弱點警示',
        workflows: '工作流程'
      }
    ],
    [
      '.entry-details-table td',
      {
        organization: '組織',
        public_and_internal: '公開和內部',
        unverified: '未驗證',
        private_internal: '私人和內部',
        public_internal: '公開和內部',
        public_private: '公開和私人',
        maintain: '維護',
        moderate: '審核',
        triage: '分類',
        enterprise: '企業',
        default: '預設',
        extended: '延伸',
        remote: '遠端',
        remote_and_local: '遠端與本機',
        mixed: '混合',
        'custom-pattern-backfill': '自訂模式回填',
        MemexProject: '專案',
        stay_in_enterprise: '保留在企業中',
        remove_from_enterprise: '從企業中移除',
        all: '全部',
        none: '無',
        code_security_only: '僅程式碼安全性',
        secret_protection_only: '僅機密保護',
        read: '讀取',
        write: '寫入',
        project_admin: '專案管理員',
        project_writer: '專案寫入者',
        project_reader: '專案讀取者',
        repo_archived: '儲存庫已封存',
        form: '表單'
      }
    ]
  ],
  inline: [
    ['Modified the org-level custom pattern {} in the {} organization', '已修改組織層級自訂模式 {} 所屬組織為 {}'],
    ['Canceled {}’s invitation to the {} organization', '已取消邀請 {} 加入組織 {}'],
    ['Code scanning alerts {} were created', '已建立程式碼掃描警示 {}'],
    ['Added {} to the {} organization with {} permission', '已將 {} 新增至組織 {} 並授與{}權限'],
    [
      'Dependabot can now read contents from all {} repositories for the {} organization',
      'Dependabot 現在可以讀取所有{}儲存庫的內容 所屬組織為 {}'
    ],
    ['Repositories were automatically added to the {} integration.', '儲存庫已自動新增至 {} 整合。'],
    ['The {} app was installed automatically.', '已自動安裝 {} 應用程式。'],
    ['Published the org-level custom pattern {} in the {} organization', '已發佈組織級自訂模式 {} 所屬組織為 {}'],
    ['Created the org-level custom pattern {} in the {} organization', '已建立組織級自訂模式 {} 所屬組織為 {}'],
    ['Deleted the repo-level custom pattern {} in {}', '已刪除儲存庫級自訂模式 {} 所屬儲存庫為 {}'],
    [
      'Enabled Standard AI Scan for code scanning alerts on eligible repositories in {}',
      '已為 {} 中符合資格的儲存庫啟用程式碼掃描警示的標準 AI 掃描'
    ],
    [
      'Enabled scanning inactive repositories for code scanning alerts on eligible repositories in {}',
      '已為 {} 中符合資格的非使用中儲存庫啟用程式碼掃描警示的掃描'
    ],
    [
      /^Created announcement for the ([\w.-]+) organization with message "([\s\S]*)", dismissibility \{\}, and expiration date \{\}$/,
      '已為組織 $1 建立公告，訊息為「$2」，可關閉：{}，到期日：{}'
    ],

    ['Added {} team to the {} organization', '已將團隊 {} 新增至組織 {}'],
    ['Blocked {} on the {} repository', '已封鎖 {} 所屬儲存庫為 {}'],
    [
      'Enabled IP allow list configuration for GitHub Apps installed on organizations in {}',
      '已為 {} 組織中安裝的 GitHub 應用程式啟用 IP 允許清單設定'
    ],
    ['Created an IP allow list entry for the {} with value {} and state {}', '已建立 IP 允許清單項目 適用於 {} 值為 {} 狀態為 {}'],
    ['Updated an IP allow list entry for the {} with value {} and state {}', '已更新 IP 允許清單項目 適用於 {} 值為 {} 狀態為 {}'],
    ['Deleted an IP allow list entry for the {} with value {} and state {}', '已刪除 IP 允許清單項目 適用於 {} 值為 {} 狀態為 {}'],
    ['the {} enterprise', '企業 {}'],
    ['{} enterprise', '企業 {}'],
    ['Enabled the push protection for the repo-level custom pattern {} in {}', '已啟用儲存庫層級自訂模式的推送保護 {} 所屬儲存庫為 {}'],
    ['Disabled the push protection for the repo-level custom pattern {} in {}', '已停用儲存庫層級自訂模式的推送保護 {} 所屬儲存庫為 {}'],
    ['Published the repo-level custom pattern {} in {}', '已發佈儲存庫層級自訂模式 {} 所屬儲存庫為 {}'],
    ['Modified the repo-level custom pattern {} in {}', '已修改儲存庫層級自訂模式 {} 所屬儲存庫為 {}'],
    ['Created the repo-level custom pattern {} in {}', '已建立儲存庫層級自訂模式 {} 所屬儲存庫為 {}'],
    ['A secret scanning scan was completed for {}', '已完成機密掃描 儲存庫為 {}'],
    ['Updated default setup configuration for code scanning on {}', '已更新程式碼掃描的預設設定 儲存庫為 {}'],
    ['Updated authorized users and teams for Dependabot alerts on {}', '已更新 Dependabot 警示的授權使用者與團隊 儲存庫為 {}'],
    ['Enabled protected alert dismissal of code scanning alerts on {}', '已啟用程式碼掃描警示的受保護關閉 儲存庫為 {}'],
    ['Disabled protected alert dismissal of code scanning alerts on {}', '已停用程式碼掃描警示的受保護關閉 儲存庫為 {}'],
    ['Enabled secret scanning push protection delegated bypass for {}', '已啟用機密掃描推送保護的委派略過 儲存庫為 {}'],
    ['Disabled secret scanning push protection delegated bypass for {}', '已停用機密掃描推送保護的委派略過 儲存庫為 {}'],
    ['Enabled secret scanning AI detection for {}', '已啟用機密掃描 AI 偵測 儲存庫為 {}'],
    ['Disabled secret scanning AI detection for {}', '已停用機密掃描 AI 偵測 儲存庫為 {}'],
    ['Enabled default setup for code scanning on {}', '已啟用程式碼掃描的預設設定 儲存庫為 {}'],
    ['Enabled code security for {}', '已啟用程式碼安全性 儲存庫為 {}'],
    ['Enabled secret scanning non-provider patterns for {}', '已啟用機密掃描的非提供者模式 儲存庫為 {}'],
    ['Enabled secret scanning extended metadata for {}', '已啟用機密掃描延伸中繼資料 儲存庫為 {}'],
    ['Enabled secret scanning automatic validity checks for {}', '已啟用機密掃描自動有效性檢查 儲存庫為 {}'],
    ['Enabled Dependabot security updates for {}', '已啟用 Dependabot 安全性更新 儲存庫為 {}'],
    ['Enabled Dependabot Vulnerability alerts for {}', '已啟用 Dependabot 弱點警示 儲存庫為 {}'],
    [
      'Disabled Dependabot Vulnerability alerts for {} because the repository was archived',
      '已停用 {} 的 Dependabot 弱點警示 因為該儲存庫已封存'
    ],
    [
      'Disabled Dependabot Vulnerability alerts for {} because the repository was unarchived',
      '已停用 {} 的 Dependabot 弱點警示 因為該儲存庫已取消封存'
    ],
    [
      'Enabled Dependabot Vulnerability alerts for {} because the repository was unarchived',
      '已啟用 {} 的 Dependabot 弱點警示 因為該儲存庫已取消封存'
    ],
    ['Enabled dependency graph for {}', '已啟用相依性圖表 儲存庫為 {}'],
    ['Enabled secret scanning push protection for {}', '已啟用機密掃描推送保護 儲存庫為 {}'],
    ['Enabled secret scanning for {}', '已啟用機密掃描 儲存庫為 {}'],
    ['Changed GitHub Pages visibility to private {}', '已將 GitHub Pages 可見性改為私人 儲存庫為 {}'],
    ['Changed GitHub Pages visibility to public {}', '已將 GitHub Pages 可見性改為公開 儲存庫為 {}'],
    ['Updated AI Scan policy to allowed for {}', '已將 AI 掃描原則設為允許 企業為 {}'],
    ['Updated Advanced Security access policy to allow access for {}', '已將進階安全性原則設為允許存取 適用對象為 {}'],
    ['Updated Advanced Security access policy to deny access for {}', '已將進階安全性原則設為拒絕存取 適用對象為 {}'],
    ['The base repository permission setting has been cleared for the {} enterprise.', '已清除儲存庫基本權限設定 企業為 {}。'],
    [
      'The setting for "Members can create repositories" has been cleared for the {} enterprise.',
      '已清除「成員可建立儲存庫」設定 企業為 {}。'
    ],
    [
      'The setting for "Members can no longer delete or transfer repositories" has been cleared for the {} enterprise.',
      '已清除「成員無法刪除或移轉儲存庫」設定 企業為 {}。'
    ],
    [
      'The setting for "Members can no longer delete issues" has been cleared for the {} enterprise.',
      '已清除「成員無法刪除議題」設定 企業為 {}。'
    ],
    ['Members can no longer delete issues in any organizations in the {} enterprise.', '成員無法在任何組織中刪除議題 企業為 {}。'],
    ['Members can now delete issues in all the organizations in the {} enterprise.', '成員現在可在所有組織中刪除議題 企業為 {}。'],
    [
      'The "Allow forking of private repositories" setting has been cleared on the {} enterprise.',
      '已清除「允許分叉私人儲存庫」設定 企業為 {}。'
    ],
    ['Enabled forking of private repositories in all organizations in the {} enterprise.', '已允許所有組織分叉私人儲存庫 企業為 {}。'],
    [
      '{} the creation of public, private, and internal repositories by organization members in the {} enterprise.',
      '{}組織成員建立公開、私人和內部儲存庫 所屬企業為 {}。'
    ],
    [
      '{} the creation of only private and internal repositories by organization members in the {} enterprise.',
      '{}組織成員建立僅私人和內部儲存庫 所屬企業為 {}。'
    ],
    [
      '{} the creation of only public and internal repositories by organization members in the {} enterprise.',
      '{}組織成員建立僅公開和內部儲存庫 所屬企業為 {}。'
    ],
    [
      '{} the creation of only public and private repositories by organization members in the {} enterprise.',
      '{}組織成員建立僅公開和私人儲存庫 所屬企業為 {}。'
    ],
    [
      '{} the creation of only public repositories by organization members in the {} enterprise.',
      '{}組織成員建立僅公開儲存庫 所屬企業為 {}。'
    ],
    [
      '{} the creation of only private repositories by organization members in the {} enterprise.',
      '{}組織成員建立僅私人儲存庫 所屬企業為 {}。'
    ],
    [
      '{} the creation of only internal repositories by organization members in the {} enterprise.',
      '{}組織成員建立僅內部儲存庫 所屬企業為 {}。'
    ],
    ['Set value of custom property {} on {}', '已設定自訂屬性 {} 的值 儲存庫為 {}'],
    ['Removed value of custom property {} on {}', '已移除自訂屬性 {} 的值 儲存庫為 {}'],
    ['Updated {} permission for {} from {} to {}', '已更新 {} 在 {} 的權限 從 {} 改為 {}'],
    ['Gave {} access to {} with read permission', '已授予 {} 對 {} 的讀取權限'],
    ['Added {} to the {} repository with admin permission', '已將 {} 新增至儲存庫 {} 並授予管理員權限'],
    ['Added {} to the {} team', '已將 {} 新增至團隊 {}'],
    ['Removed {} from the {} team', '已將 {} 移出團隊 {}'],
    ['Removed {} from being a billing manager of the {} enterprise', '已移除 {} 在企業 {} 的帳務管理員身分'],
    ['Added {} as a billing manager of the {} enterprise', '已將 {} 新增為企業 {} 的帳務管理員'],
    ['Updated Code Quality entity policy to {} for {}', '已將程式碼品質實體政策設為 {} 適用對象為 {}'],
    ['Updated Advanced Security access policy to {} for {}', '已將進階安全性存取原則設為 {} 適用對象為 {}'],
    [
      'Changed the base repository permission setting from {} to {} for all organizations in the {} enterprise.',
      '已將儲存庫基本權限從 {} 改為 {} 套用至企業 {} 的所有組織。'
    ],
    [
      /^([\w-]+) (enabled|disabled) App-delegated credential authorization for the \{\} enterprise$/,
      (_, actor: string, state: string) => actor + (state === 'enabled' ? ' 已啟用' : ' 已停用') + '企業 {} 的應用程式委派認證授權'
    ],
    [
      /^([\w-]+) updated the unaffiliated users policy for the \{\} enterprise from \{\} to \{\}$/,
      '$1 已更新企業 {} 的未關聯使用者原則 從 {} 改為 {}'
    ],
    [
      'Updated Advanced Security access policy to allow access for all child entities for {}',
      '已將企業 {} 的進階安全性存取範圍設為所有子實體'
    ],
    [
      'Updated Advanced Security access policy to allow access for selected child entities for {}',
      '已將企業 {} 的進階安全性存取範圍設為選取的子實體'
    ],
    [
      'Members can now create and use deploy keys to repositories in all the organizations in the {} enterprise.',
      '成員現在可以為企業 {} 旗下所有組織的儲存庫建立和使用部署金鑰。'
    ],
    [
      'Members can no longer create and use deploy keys to repositories in all the organizations in the {} enterprise.',
      '成員已無法為企業 {} 旗下各組織的儲存庫建立和使用部署金鑰。'
    ],
    ['The trial period has started for the {} enterprise.', '企業 {} 的試用期已開始。'],
    [
      'Added the {} organization to the {} enterprise through an organization to enterprise upgrade.',
      '透過將組織升級為企業，已將組織 {} 新增至企業 {}。'
    ],
    ['Created the {} enterprise', '建立了企業 {}']
  ],
  regexp: [
    [/^by ([\w-]+)\.$/, '執行者 $1。'],

    [
      /^Enable API request events to be streamed via audit log streaming\. These events have a retention period of (\d[\d,]*) hours?\.$/,
      '允許透過稽核記錄串流傳送 API 要求事件。這些事件會保留 $1 小時。'
    ]
  ]
} satisfies PageDictionary
