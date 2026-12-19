import type { PageDictionary } from '../../../core/types'
import { mergeDictionaries } from '../helpers'
import customPatterns from '../secret-patterns'

const enterpriseSettingValue = 'div:has(> div > .advanced-filter-item-qualifier .octicon-globe) > div > .advanced-filter-item-value'

/** 高级安全、机密保护、依赖项和代码质量策略。 */
export default mergeDictionaries(customPatterns, {
  contextual: [
    // 高级筛选器选中后的按钮与值列表独立于“添加筛选器”菜单。
    ['button[data-telemetry-action="shared.filter.open_qualifier_menu"] [data-component="text"]', { 'GitHub default': 'GitHub 預設' }],
    [enterpriseSettingValue + ' [data-component="text"]', { 'GitHub default': 'GitHub 預設' }],
    [
      'body:has(.advanced-filter-item-qualifier .octicon-globe):has(.advanced-filter-item-value[aria-expanded="true"]) [data-component="SelectPanel"] [role="listbox"][aria-multiselectable="true"] [role="option"] [data-component="ActionList.Item.Label"]',
      { 'GitHub default': 'GitHub 預設' }
    ],
    [
      '[role="menuitem"][data-telemetry-action="shared.filter.add_filter"] [data-component="ActionList.Item.Label"]',
      { 'GitHub default': 'GitHub 預設' }
    ],
    [
      '[role="menuitemradio"][data-telemetry-action="security.push_protection.inherit"] [data-component="Label"]',
      { 'GitHub default': 'GitHub 預設' }
    ],
    [
      '[role="menuitemradio"][data-telemetry-action="shared.filter.select_qualifier"] [data-component="ActionList.Item.Label"]',
      { 'GitHub default': 'GitHub 預設' }
    ],
    ['[data-testid="inherited-setting"]', { 'GitHub default': 'GitHub 預設' }],
    [
      '[role="menuitemradio"][data-telemetry-action="security.push_protection.inherit"] [data-component="ActionList.Item.Label"]',
      { 'GitHub default': 'GitHub 預設' }
    ],
    ['#pattern-configs-filter-results [data-component="ActionList.Item.Label"]', { 'GitHub default': 'GitHub 預設' }],
    ['a[data-telemetry-action="security.push_protection.select_native_tab"] [data-component="text"]', { Native: '原生' }],
    ['th[data-component="Table.Header"][role="columnheader"]', { 'GitHub default': 'GitHub 預設' }]
  ],
  attributeRules: [
    ['#pattern-configs-filter-results [role="option"]', 'aria-label', /^GitHub default, Filter$/, 'GitHub 預設，篩選器'],
    [
      'button[data-telemetry-action="shared.filter.open_qualifier_menu"]',
      'aria-label',
      /^GitHub default, Qualifier (\d+)$/,
      'GitHub 預設，限定詞 $1'
    ],
    [enterpriseSettingValue, 'aria-label', /^GitHub default, Value (\d+)$/, 'GitHub 預設，值 $1']
  ],
  scoped: {
    'Pattern configurations filter': '模式設定篩選器',
    'Exclude name': '排除名稱',
    'Exclude github-default': '排除 GitHub 預設',
    'Exclude organization-setting': '排除組織設定',
    'Advanced security': '進階安全性',
    'Configure push protection enablement by pattern. Passwords detected with AI are not supported.':
      '依模式設定推送保護的啟用狀態。不支援 AI 偵測到的密碼。',
    'Alert total': '警示總數',
    'False positives': '誤判',
    'Bypass rate': '略過率',
    "This state may changebased on GitHub's recommendations": '此狀態可能會依據 GitHub 的建議變更',
    "This state may change based on GitHub's recommendations": '此狀態可能會依據 GitHub 的建議變更',
    'Apply changes': '套用變更',
    'Show configuration': '檢視設定',
    'Pattern configuration': '模式設定',
    'Table selector navigation': '表格選擇器導覽',
    'Set organization permissions': '設定組織權限',
    'Code Security only': '僅限程式碼安全性',
    'Organization can only enable Code Security features and consume Code Security licenses.':
      '組織只能啟用程式碼安全性功能並使用程式碼安全性授權。',
    'Select organizations (': '選取組織 (',
    'All plans': '所有方案',
    'Organization can enable all Advanced Security features and consume Secret Protection and Code Security licenses.':
      '組織可以啟用所有進階安全性功能，並使用機密保護和程式碼安全性授權。',
    'Secret Protection only': '僅限機密保護',
    'Organization can only enable Secret Protection features and consume Secret Protection licenses.':
      '組織只能啟用機密保護功能並使用機密保護授權。',
    'Learn more about defining custom patterns': '深入了解如何定義自訂模式',
    'Expression cannot be blank': '運算式不能空白',
    'Where do you want to perform this dry run?': '要在哪裡執行這次試執行？',
    'Limited to repositories with secret scanning enabled': '僅限已啟用機密掃描的儲存庫',
    'Add repository for dry run': '新增要試執行的儲存庫',
    Run: '執行',
    'Blocking AI-detected secrets is currently unavailable at the enterprise level. This status reflects enterprise billing only. Organization and repository budgets may also affect blocking.':
      '企業層級目前無法封鎖 AI 偵測到的機密。此狀態僅反映企業的計費情形，組織和儲存庫預算也可能影響封鎖功能。',
    'Block commits that contain supported secrets.': '封鎖包含支援的機密類型的提交。',
    'Actors with privileges can bypass push protection and approve bypass requests.':
      '具備相關權限的參與者可以略過推送保護並核准略過請求。',
    'Block repository owners and/or organization owners from changing enabled or disabled features. Not set features can still be modified.':
      '禁止儲存庫擁有者或組織擁有者變更已啟用或已停用的功能。尚未設定的功能仍可修改。',
    'Repository and organization owners can make changes to their security settings.': '儲存庫和組織擁有者可以變更其安全性設定。',
    'Block repository owners from changing settings.': '禁止儲存庫擁有者變更設定。',
    'Enforce for repository and organization owners': '對儲存庫和組織擁有者強制執行',
    'Block repository and organization owners from changing settings.': '禁止儲存庫和組織擁有者變更設定。',
    'limitations of autofix': '自動修正的限制',
    'Policy changes saved.': '已儲存政策變更。',
    'Search organizations...': '搜尋組織…',
    'No organizations found.': '找不到組織。',
    Available: '可用',
    'Code Quality can be enabled for this organization.': '此組織可以啟用程式碼品質。',
    'Code Quality cannot be enabled for this organization.': '此組織無法啟用程式碼品質。',
    Availability: '可用性',
    'Advanced Security policies': '進階安全性政策',
    'Select which Advanced Security plan(s) organizations are allowed to use. Changing access doesn’t enable or disable Advanced Security features in repositories.':
      '選擇組織可以使用的進階安全性方案。變更存取權限不會開啟或關閉儲存庫中的進階安全性功能。',
    'Enable Advanced Security with configurations': '透過設定啟用進階安全性',
    'Allow for all organizations': '允許所有組織使用',
    'All organizations may enable GitHub Advanced Security for their repositories.': '所有組織都能為其儲存庫啟用 GitHub 進階安全性。',
    'Allow for selected organizations': '僅允許選取的組織使用',
    'Only selected organizations may enable GitHub Advanced Security for their repositories.':
      '只有選取的組織能為其儲存庫啟用 GitHub 進階安全性。',
    'No organization may enable GitHub Advanced Security for their repositories.': '所有組織都無法為其儲存庫啟用 GitHub 進階安全性。',
    'Repository admins can enable or disable Secret Protection': '儲存庫管理員可以啟用或停用機密保護',
    'By allowing this policy, repository admins can choose to enable or disable secret scanning, push protection, and validity checks on organization-owned repositories.':
      '允許這項政策後，儲存庫管理員可為組織擁有的儲存庫啟用或停用機密掃描、推送保護和有效性檢查。',
    'Secret scanning for Actions workflow logs': '掃描 Actions 工作流程記錄中的機密',
    'Scan GitHub Actions workflow logs for secrets in all repositories with secret scanning enabled.':
      '在所有已啟用機密掃描的儲存庫中，掃描 GitHub Actions 工作流程記錄中的機密。',
    'Workflow logs are scanned for secrets.': '掃描工作流程記錄中的機密。',
    'Workflow logs are not scanned for secrets.': '不掃描工作流程記錄中的機密。',
    'AI detection in secret scanning': '機密掃描中的 AI 偵測',
    'By allowing this policy, repository admins can choose to enable or disable AI detection to find additional patterns on organization-owned repositories. Changing this policy does not enable or disable AI detection.':
      '允許這項政策後，儲存庫管理員可在組織的儲存庫啟用或停用 AI 偵測，以找出更多模式。變更這項政策不會啟用或停用 AI 偵測。',
    'Repository admins can enable or disable GitHub Code Security': '儲存庫管理員可以啟用或停用 GitHub 程式碼安全性',
    'By allowing this policy, repository admins can choose to enable or disable GitHub Code Security on organization-owned repositories.':
      '允許這項政策後，儲存庫管理員可為組織的儲存庫啟用或停用 GitHub 程式碼安全性。',
    'By allowing this policy, organization and repository admins can choose to enable or disable Copilot Autofix to suggest AI-generated fixes for code scanning alerts found by CodeQL. Learn more about the':
      '允許這項政策後，組織和儲存庫管理員可啟用或停用 Copilot 自動修正，為 CodeQL 找出的程式碼掃描警示提供 AI 產生的修正建議。進一步瞭解',
    'By allowing this policy, organization and repository admins can choose to enable or disable Agentic autofix in order to assign code scanning alerts to Copilot to create a fix and open a pull request. This feature consumes AI credits. Learn more about the':
      '允許這項政策後，組織和儲存庫管理員可啟用或停用代理程式自動修正，將程式碼掃描警示指派給 Copilot，由它修正並開啟拉取請求。此功能會消耗 AI 額度。進一步瞭解',
    'If allowed, organization admins can enable or disable AI Scan features. If not allowed, organization admins cannot enable or disable any AI Scan features and AI Scan becomes disabled on all organizations and repositories.':
      '若允許，組織管理員可啟用或停用 AI 掃描功能。若不允許，組織管理員將無法變更這些功能，所有組織和儲存庫都會停用 AI 掃描。',
    'Enable or disable Dependabot alerts by repository admins': '由儲存庫管理員啟用或停用 Dependabot 警示',
    'If allowed, repository admins can enable or disable Dependabot alerts. If not allowed, repository admins cannot enable or disable Dependabot alerts.':
      '若允許，儲存庫管理員可啟用或停用 Dependabot 警示。若不允許，則無法變更此設定。',
    'Grant Dependabot access to repositories': '授予 Dependabot 儲存庫存取權',
    'To update dependencies, Dependabot accesses all public and selected internal or private repositories. The contents of these repositories become visible to all users in your organization. If needed, use private registries for more restricted access.':
      '為了更新相依性，Dependabot 會存取所有公開儲存庫和選取的內部或私人儲存庫。組織中的所有使用者都能看到這些儲存庫的內容。如需更嚴格的存取限制，請使用私人套件庫。',
    'Default access:': '預設存取權：',
    'Public + Internal': '公開和內部',
    'Dependabot Default Repository Access': 'Dependabot 預設儲存庫存取權',
    'Dependabot can only access public repositories.': 'Dependabot 只能存取公開儲存庫。',
    'Dependabot can access public and internal repositories.': 'Dependabot 可存取公開和內部儲存庫。',
    'Dependency Insights': '相依性分析',
    'Dependency Insights provides a place to view all the packages that repositories depend on, including aggregated information about security advisories and licenses.':
      '相依性分析可讓你集中查看儲存庫相依的所有套件，以及安全性公告與授權條款的彙整資訊。',
    "our organizations' current settings are shown below. If you change this setting to": '下方顯示組織目前的設定。如果將這項設定變更為',
    'Organization members can view dependency insights.': '組織成員可查看相依性分析。',
    'Organization members cannot view dependency insights.': '組織成員無法查看相依性分析。',
    'Secret Protection custom patterns': '機密保護自訂模式',
    'Learn more about custom patterns': '進一步瞭解自訂模式',
    'There are no custom patterns for this enterprise': '此企業沒有自訂模式',
    'Create a new pattern to scan for potential secrets in your repository': '建立模式以掃描儲存庫中可能存在的機密',
    'The Code Quality policy does not turn off Code Quality where it is already enabled. See':
      '程式碼品質政策不會關閉已啟用的程式碼品質功能。請參閱',
    'documentation on how to disable Code Quality at scale': '如何大量停用程式碼品質的說明文件',
    'All organizations can enable Code Quality.': '所有組織皆可啟用程式碼品質。',
    'Only selected organizations can enable Code Quality.': '只有選取的組織能啟用程式碼品質。',
    'Code Quality is not available for any organizations.': '所有組織皆無法使用程式碼品質。',
    'Repository admin policy': '儲存庫管理員政策',
    'Repository Admins can Enable or Disable GitHub Code Quality.': '儲存庫管理員可啟用或停用 GitHub 程式碼品質。',
    'By allowing this policy, repository admins can choose to enable or disable GitHub Code Quality on organization-owned repositories.':
      '允許這項政策後，儲存庫管理員可為組織的儲存庫啟用或停用 GitHub 程式碼品質。',
    'All repositories:': '所有儲存庫：',
    'Repository admins can enable or disable GitHub Code Quality.': '儲存庫管理員可啟用或停用 GitHub 程式碼品質。',
    'Repository admins cannot enable or disable GitHub Code Quality.': '儲存庫管理員無法啟用或停用 GitHub 程式碼品質。'
  },
  regexp: [
    [/^Organization will not be able to enable any ?Advanced Security features\.$/, '組織將無法啟用任何進階安全性功能。'],
    [/^Select organizations \((\d[\d,]*)\)$/, '選取組織 ($1)'],
    [/^-? ?Finding matches(?:\.{2,3}|…)$/, '正在尋找相符項目…'],
    [/^(\d[\d,]*) of (\d[\d,]*) repositor(?:y|ies) selected$/, '已選取 $1 個儲存庫，共 $2 個'],

    [/^Repository admins can enable or disable ?secret scanning and push protection\.$/, '儲存庫管理員可以啟用或停用機密掃描和推送保護。'],
    [
      /^Repository admins cannot enable or disable ?secret scanning and push protection\.$/,
      '儲存庫管理員無法啟用或停用機密掃描和推送保護。'
    ],
    [/^Repository admins can enable or disable ?A[Il] ?detection\.$/, '儲存庫管理員可以啟用或停用 AI 偵測。'],
    [/^Repository admins cannot enable or disable ?A[Il] ?detection\.$/, '儲存庫管理員無法啟用或停用 AI 偵測。'],
    [/^Repository admins can enable or disable ?GitHub ?Code Security\.$/, '儲存庫管理員可以啟用或停用 GitHub 程式碼安全性。'],
    [/^Repository admins cannot enable or disable ?GitHub ?Code Security\.$/, '儲存庫管理員無法啟用或停用 GitHub 程式碼安全性。'],
    [
      /^Organization and repository admins can choose ?to enable or disable Copilot Autofix\.$/,
      '組織和儲存庫管理員可啟用或停用 Copilot 自動修正。'
    ],
    [
      /^Organization and repository admins cannot ?enable or disable Copilot Autofix\.$/,
      '組織和儲存庫管理員無法啟用或停用 Copilot 自動修正。'
    ],
    [
      /^Organization and repository admins can choose ?to enable or disable Agentic autofix\.$/,
      '組織和儲存庫管理員可啟用或停用代理程式自動修正。'
    ],
    [/^Organization and repository admins cannot ?enable Agentic autofix\.$/, '組織和儲存庫管理員無法啟用代理程式自動修正。'],
    [/^Organization and repository admins can choose ?to enable or disable A[Il] Scan\.$/, '組織和儲存庫管理員可啟用或停用 AI 掃描。'],
    [/^Organization and repository admins cannot ?enable or disable A[Il] Scan\.$/, '組織和儲存庫管理員無法啟用或停用 AI 掃描。'],
    [/^Repository admins can enable or disable ?Dependabot alerts\.$/, '儲存庫管理員可以啟用或停用 Dependabot 警示。'],
    [/^Repository admins cannot enable or disable ?Dependabot alerts\.$/, '儲存庫管理員無法啟用或停用 Dependabot 警示。'],
    [/^Organizations choose their own Dependabot ?default repository access level\.$/, '各組織自行選擇 Dependabot 的預設儲存庫存取層級。'],
    [/^Organizations allow Dependabot to only access ?public repositories\.$/, '各組織僅允許 Dependabot 存取公開儲存庫。'],
    [/^Organizations allow Dependabot to access public ?and internal repositories\.$/, '各組織允許 Dependabot 存取公開和內部儲存庫。'],
    [/^Organizations choose whether to allow members ?to view dependency insights\.$/, '各組織自行決定是否允許成員查看相依性分析。'],
    [/^Organizations always allow members to view ?dependency insights\.$/, '各組織一律允許成員查看相依性分析。'],
    [/^Organizations never allow members to view ?dependency insights\.?$/, '各組織一律不允許成員查看相依性分析'],
    [
      /^Any custom patterns you define for the enterprise will be used only for repositories with GitHub Secret Protection enabled\. You can define up to (\d[\d,]*) patterns?\.$/,
      '為企業定義的自訂模式只會套用至已啟用 GitHub 機密保護的儲存庫。最多可定義 $1 個模式。'
    ]
  ],
  inline: [[/^\{#\}of\{#\}repositor(?:y|ies) selected$/, '{#}/{#} 個儲存庫已選取']]
}) satisfies PageDictionary
