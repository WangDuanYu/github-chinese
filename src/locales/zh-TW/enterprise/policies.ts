import type { PageDictionary } from '../../../core/types'
import { policyDeleteLabels } from '../../shared/helpers'
import { runnerSteps } from '../repo-settings/actions'

const basePermissions: Readonly<Record<string, string>> = { 'No permission': '無權限', Read: '讀取', Write: '寫入', Admin: '管理員' }

// 只在策略参与者控件内翻译内置角色和应用。自定义参与者名称由删除提示保留原样。
export const policyActors = {
  'Organization admin': '組織管理員',
  'Repository admin': '儲存庫管理員',
  Maintain: '維護',
  Write: '寫入',
  'Enterprise owners': '企業擁有者',
  'Enterprise App Manager': '企業應用程式管理員',
  'Enterprise App Manage': '企業應用程式管理員',
  'Enterprise Open-Source License Manager': '企業開放原始碼授權管理員',
  'Enterprise Security Manager': '企業安全性管理員',
  'Repository migrations': '儲存庫移轉',
  'Copilot code review': 'Copilot 程式碼檢閱',
  'Copilot Code Review': 'Copilot 程式碼檢閱',
  'Copilot cloud agent': 'Copilot 雲端代理',
  'Copilot Cloud Agent': 'Copilot 雲端代理',
  'GitHub Code Quality Agent': 'GitHub 程式碼品質代理',
  'GitHub Agentic Autofix': 'GitHub 代理自動修正',
  'GitHub Merge Queue': 'GitHub 合併佇列',
  Automation: '自動化',
  'GitHub iOS Agents': 'GitHub iOS 代理',
  'GitHub Android Agents': 'GitHub Android 代理',
  'GitHub Copilot Android': 'GitHub Copilot Android 版',
  'GitHub Copilot iOS': 'GitHub Copilot iOS 版',
  'Copilot Dreamer': 'Copilot 夢想家'
}
const removeActor = policyDeleteLabels(policyActors, '刪除')

/** 企業級組織政策：動作、成員權限、程式碼空間、專案及網路設定。 */
export default {
  contextual: [
    ['[data-telemetry-action="settings.actor_list.remove"] + [data-component="Tooltip"]', removeActor],
    [
      'body:has(form[action*="/settings/policies/"]) :is([data-component="AnchoredOverlay"], [role="dialog"], [role="menu"]) :is([role="option"], [role="menuitem"])',
      policyActors
    ],
    [
      'body:has(form[action*="/settings/policies/"]) :is([role="listbox"] [role="option"], [data-telemetry-action="shared.filter.select_suggestion"])',
      { name: '名稱', org: '組織' }
    ],
    runnerSteps
  ],
  scoped: {
    'New pull request policy': '新增拉取請求政策',
    'Your account does not have an eligible Copilot license. You can still manage enrollment policies for eligible pull request authors.':
      '你的帳號沒有符合資格的 Copilot 授權。你仍可為符合資格的拉取請求作者管理啟用政策。',
    'Pull request policies': '拉取請求政策',
    'Create runner group': '建立執行器群組',
    'New Runner Group': '新增執行器群組',
    'Update Runner Group': '更新執行器群組',
    'No pull request policies yet': '尚無拉取請求政策',
    'Provider patterns': '提供者模式',
    'Provider patterns, Generic patterns': '提供者模式、通用模式',
    'Provider patterns, Generic patterns, Custom patterns': '提供者模式、通用模式、自訂模式',
    'Generic patterns, Provider patterns': '通用模式、提供者模式',
    'Generic patterns, Custom patterns, Provider patterns': '通用模式、自訂模式、提供者模式',
    'Generic patterns, Provider patterns, Custom patterns': '通用模式、提供者模式、自訂模式',
    'Generic patterns, Custom patterns': '通用模式、自訂模式',
    'Custom patterns, Generic patterns, Provider patterns': '自訂模式、通用模式、提供者模式',
    'Custom patterns, Provider patterns': '自訂模式、提供者模式',
    'Custom patterns, Provider patterns, Generic patterns': '自訂模式、提供者模式、通用模式',
    'Organization administrators choose whether to allow issue deletes.': '由組織管理員決定是否允許刪除議題。',
    'Members with admin permissions will be able to delete issues.': '擁有管理權限的成員將能刪除議題。',
    'Members can now create public and internal repositories.': '成員現在可以建立公開和內部儲存庫。',
    'Members can now create internal repositories.': '成員現在可以建立內部儲存庫。',
    'Members can now create private and internal repositories.': '成員現在可以建立私人和內部儲存庫。',
    'Members can now create public repositories.': '成員現在可以建立公開儲存庫。',
    'Members can now create private repositories.': '成員現在可以建立私人儲存庫。',
    'Members can now create public and private repositories.': '成員現在可以建立公開和私人儲存庫。',
    'Organizations that match the matching pattern will be targeted by this policy.': '此政策將套用至符合比對模式的組織。',
    'Organizations that do not match the matching pattern will be targeted by this policy.': '此政策將套用至不符合比對模式的組織。',
    'The policy will be evaluated and the selected actor(s) will be prompted to bypass': '系統將評估此政策，並提示所選參與者是否要略過政策',
    'The policy will not be evaluated and no bypass prompt will be shown': '系統不會評估此政策或顯示略過政策的提示',
    'Expected pattern to be present': '必須提供模式',
    "Choose which severity levels of code quality findings block pull request merges. When Code Quality is enabled, merges wait for analysis to finish, and findings at or above the selected severity must be fixed or dismissed. If Code Quality isn't enabled on the repository, this rule has no effect.":
      '選擇哪些嚴重性等級的程式碼品質問題會阻止合併拉取請求。啟用程式碼品質後，須等分析完成才能合併，且必須修正或解除嚴重性達到或超過所選等級的問題。如果儲存庫未啟用程式碼品質，此規則不會生效。',
    'Require minimum code coverage': '要求最低程式碼涵蓋率',
    "Block pull request merges when line coverage is below a minimum or drops more than an allowed amount compared to the default branch. This rule doesn't wait for coverage uploads: if no coverage data exists for the latest commit, the merge isn't blocked. To make sure coverage is evaluated, make the status checks that upload coverage required. Changes must be merged through a pull request.":
      '如果行涵蓋率低於最低值，或相較於預設分支的降幅超過允許值，就會阻止合併拉取請求。此規則不會等待涵蓋率資料上傳。如果最新的提交沒有涵蓋率資料，就不會阻止合併。若要確保系統評估涵蓋率，請將上傳涵蓋率資料的狀態檢查設為必要。變更必須透過拉取請求合併。',
    'The lowest severity of code quality findings that must be fixed or dismissed before merging. "All" also includes findings without a severity.':
      '合併前必須修正或解除的程式碼品質問題的最低嚴重性等級。「全部」也包含未指定嚴重性的問題。',
    'You are about to change the base repository permission for organizations in this enterprise.':
      '你即將變更此企業中各組織的儲存庫基本權限。',
    'This may change the permissions for organization members to repositories in this enterprise.':
      '這可能會變更組織成員對此企業中儲存庫的權限。',
    'Repository forking policy updated.': '已更新儲存庫分叉政策。',
    'Organizations within this enterprise': '此企業內的組織',
    'Members can fork a repository to an organization within this enterprise.': '成員可以將儲存庫分叉到此企業內的組織。',
    'Within the same organization': '僅限同一組織',
    'Members can fork a repository only within the same organization (intra-org).': '成員只能在同一組織內分叉儲存庫。',
    'User accounts and within the same organization': '使用者帳號和同一組織',
    'Members can fork a repository to their user account or within the same organization.':
      '成員可以將儲存庫分叉到自己的使用者帳號或同一組織。',
    'User accounts and organizations within this enterprise': '使用者帳號和此企業內的組織',
    'Members can fork a repository to their user account or an organization within this enterprise.':
      '成員可以將儲存庫分叉到自己的使用者帳號或此企業內的組織。',
    'User accounts': '使用者帳號',
    'Members can fork a repository to their user account.': '成員可以將儲存庫分叉到自己的使用者帳號。',
    Everywhere: '任何位置',
    'Members can fork a repository to their user account or an organization, either inside or outside of this enterprise. Internal repositories can only be forked inside of this enterprise.':
      '成員可以將儲存庫分叉到自己的使用者帳號，或企業內外的組織。內部儲存庫只能在此企業內分叉。',
    "Your organizations' settings without the enterprise policy are shown below. If you adjust this setting with":
      '下方顯示未套用企業政策時各組織的設定。如果將此設定調整為',
    ', then the organizations will use the configuration outlined below.': '，各組織將使用下方列出的設定。',
    'Repository admins can now invite outside collaborators.': '儲存庫管理員現在可以邀請外部協作者。',
    'Private and internal repository forks are disabled and enforced for this enterprise.': '此企業已強制禁止分叉私人和內部儲存庫。',
    'Private and internal repository forks policy removed.': '已移除私人和內部儲存庫的分叉政策。',
    'Change base permission to "No policy"': '將基本權限變更為「無政策」',
    'The base repository permission policy is removed.': '已移除儲存庫基本權限政策。',
    'Users will be removed from the enterprise when removed from all organizations.': '使用者從所有組織中移除後，也會從企業中移除。',
    'Users will stay in the enterprise as unaffiliated users when removed from all organizations.':
      '使用者從所有組織中移除後，會以未隸屬組織的使用者身分留在企業中。',
    'Members can no longer create repositories.': '成員無法再建立儲存庫。',
    'Organization administrators can now change this setting for individual organizations.': '組織管理員現在可以為個別組織變更此設定。',
    'Members can now create public, private, and internal repositories.': '成員現在可以建立公開、私人和內部儲存庫。',
    'Repository admins will not be able to invite outside collaborators.': '儲存庫管理員將無法邀請外部協作者。',
    'Enterprise owners only can now invite outside collaborators.': '現在只有企業擁有者可以邀請外部協作者。',
    'Deploy key policy removed.': '已移除部署金鑰政策。',
    'Your organizations may have repositories that use deploy keys. Disabling the policy may break existing workflows.':
      '組織中可能有儲存庫正在使用部署金鑰。停用此政策可能會導致現有工作流程中斷。',
    "View organizations' deploy key usage": '檢視各組織的部署金鑰使用情形',
    'Existing deploy keys in organization repositories will disabled.': '組織儲存庫中現有的部署金鑰將停用。',
    'Existing deploy keys in organization repositories will be disabled.': '組織儲存庫中現有的部署金鑰將停用。',
    'Organizations choose whether to allow members with admin permissions to change repository visibilities.':
      '由各組織決定是否允許有管理權限的成員變更儲存庫可見度。',
    'Organizations always allow members with admin permissions to change repository visibilities.':
      '組織一律允許有管理權限的成員變更儲存庫可見度。',
    'Organizations never allow members with admin permissions to change repository visibilities.':
      '組織一律不允許有管理權限的成員變更儲存庫可見度。',
    'Members can change repository visibilities and this is enforced for this enterprise.': '此企業已強制允許成員變更儲存庫可見度。',
    'Policy removed for repository visibility change setting.': '已移除變更儲存庫可見度的政策。',
    'Members cannot change repository visibilities and this is enforced for this enterprise.': '此企業已強制禁止成員變更儲存庫可見度。',
    'Repository deletion': '刪除儲存庫',
    'Organization administrators choose whether to allow repository deletes and transfers.': '由組織管理員決定是否允許刪除及轉移儲存庫。',
    'Members with admin permissions will be able to delete or transfer repositories.': '擁有管理權限的成員將能刪除或轉移儲存庫。',
    'Update GitHub Codespaces settings?': '要更新 GitHub 程式碼空間設定嗎？',
    'This will enable codespaces for all organizations.': '這會為所有組織啟用程式碼空間。',
    'Your GitHub Codespaces access policy has been updated.': '已更新 GitHub 程式碼空間存取政策。',
    'Any codespaces associated with private or internal repositories in the unselected organizations will be deleted.':
      '系統將刪除未選取組織中與私人或內部儲存庫相關聯的所有程式碼空間。',
    'All codespaces from internal and private repositories within your enterprise will be deleted.':
      '系統將刪除企業內所有內部和私人儲存庫的程式碼空間。',
    'Evaluate this policy to trial policies and view insights': '評估此政策以試用政策並檢視深入解析',
    'Evaluate this policy to trial policies and viewinsights': '評估此政策以試用政策並檢視深入解析',
    'Organization targeting determines which repositories will be protected by this policy.': '組織範圍決定這項政策會保護哪些儲存庫。',
    'Require closed secret scanning alerts before merging': '合併前必須關閉機密掃描警示',
    'Which secret types should block merges.': '哪些機密類型應阻止合併。',
    'Custom patterns, Generic patterns': '自訂模式、通用模式',
    'Provider patterns, Custom patterns': '提供者模式、自訂模式',
    'Provider patterns, Custom patterns, Generic patterns': '提供者模式、自訂模式、通用模式',
    'Do not require workflows on creation': '建立時不要求執行工作流程',
    'Filter organization': '篩選組織',
    'Back to runners': '返回執行器清單',
    "View organizations' repository visibility change policy": '查看組織的儲存庫可見度變更政策',
    'Organization members with admin permissions can change repository visibilities.': '具有管理員權限的組織成員可以變更儲存庫的可見度。',
    'Only organization owners can change repository visibilities.': '只有組織擁有者可以變更儲存庫的可見度。',
    "View organizations' repository deletion and transfer policy": '查看組織的儲存庫刪除與移轉政策',
    'Organization members with admin permissions can delete or transfer repositories.': '具有管理員權限的組織成員可以刪除或移轉儲存庫。',
    'Only organization owners can delete or transfer repositories.': '只有組織擁有者可以刪除或移轉儲存庫。',
    'Repository issue deletion': '刪除儲存庫議題',
    "View organizations' issue deletion policy": '查看組織的議題刪除政策',
    'Organization members with admin permissions can delete issues.': '具有管理員權限的組織成員可以刪除議題。',
    'Only organization owners can delete issues.': '只有組織擁有者可以刪除議題。',
    'Repository branch renames': '重新命名儲存庫分支',
    'If enabled, members with admin permissions for the repository will be able to rename branches targeted by enterprise-level rulesets, provided the new branch name is still covered by those same rulesets or the repository admin has bypass permission. If disabled, only enterprise owners can rename such branches.':
      '啟用後，具有儲存庫管理員權限的成員可以重新命名受企業層級規則集約束的分支，前提是新分支名稱仍受原有全部規則集約束，或該管理員有略過規則的權限。停用後，只有企業擁有者可以重新命名這些分支。',
    'Repository admins can rename branches protected by enterprise rulesets, provided the new name preserves all ruleset coverage or the admin has bypass permission.':
      '如果新名稱仍受原有全部規則集約束，或管理員有略過規則的權限，儲存庫管理員就能重新命名受企業規則集保護的分支。',
    'Only enterprise owners can rename branches protected by enterprise rulesets.': '只有企業擁有者可以重新命名受企業規則集保護的分支。',
    'Organization members can create public repositories.': '組織成員可以建立公開儲存庫。',
    'Organization members can create private repositories.': '組織成員可以建立私人儲存庫。',
    'Internal repositories': '內部儲存庫',
    'Organization members can create internal repositories.': '組織成員可以建立內部儲存庫。',
    'Organization members cannot create repositories.': '組織成員無法建立儲存庫。',
    'Set organization access': '設定組織存取權限',
    'Selected organizations may control access to Codespaces': '選取的組織可以控制程式碼空間的存取權限',
    'Selected organizations won’t have access to Codespaces': '選取的組織將無法存取程式碼空間',
    'Allow enterprise actions and reusable workflows': '允許使用企業內部的動作和可重複使用的工作流程',
    '允许 enterprise 的操作和可复用工作流': '允許使用企業內部的動作和可重複使用的工作流程',
    '允許 enterprise 的動作和可重複使用的工作流程': '允許使用企業內部的動作和可重複使用的工作流程',
    'Allow enterprise, and select non-enterprise, actions and reusable workflows':
      '允許使用企業內部及選定的企業外部動作和可重複使用的工作流程',
    '允许 enterprise 的以及所选的非 enterprise 的操作和可复用工作流': '允許使用企業內部及選定的企業外部動作和可重複使用的工作流程',
    '允許 enterprise 以及選定的非 enterprise 動作和可重複使用的工作流程': '允許使用企業內部及選定的企業外部動作和可重複使用的工作流程',
    'Actions can be enabled for all organizations or only for specific organizations. If disabled, GitHub Actions cannot run.':
      '可以為所有組織或指定組織啟用 GitHub 動作。若停用，GitHub 動作將無法執行。',
    'Enable for all organizations': '為所有組織啟用',
    'Enable for specific organizations': '為指定組織啟用',
    'All organizations, including any created in the future, may use GitHub Actions.':
      '所有組織（包括今後建立的組織）都可以使用 GitHub 動作。',
    'All organizations, including any created inthe future, may use GitHub Actions.':
      '所有組織（包括今後建立的組織）都可以使用 GitHub 動作。',
    'All organizations, including any created in the future, may use GitHub Codespaces.':
      '所有組織（包括今後建立的組織）都可以使用 GitHub 程式碼空間。',
    'All organizations, including any created in the future, may use or create custom images.':
      '所有組織（包括今後建立的組織）都可以使用或建立自訂映像檔。',
    'Only specifically-selected organizations may use GitHub Actions.': '只有選定的組織可以使用 GitHub 動作。',
    'Enable for specific organizationsOnly specifically-selected organizations mayuse GitHub Actions.':
      '為指定組織啟用。只有選定的組織可以使用 GitHub 動作。',
    'No organizations may use GitHub Actions.': '沒有組織可以使用 GitHub 動作。',
    'Any action or reusable workflow defined in a repository within the enterprise can be used.':
      '可以使用企業內儲存庫中定義的任何動作或可重複使用的工作流程。',
    'Any action or reusable workflow that matches the specified criteria, plus those defined in a repository within the enterprise, can be used.':
      '可以使用符合指定條件的動作或可重複使用的工作流程，以及企業內儲存庫中定義的動作或工作流程。',
    'Choose which organizations are allowed to self manage self-hosted runners at the repository level.':
      '選擇哪些組織可以自行管理儲存庫層級的自架執行器。',
    'Disable for all organizations': '對所有組織停用',
    'Repository-level runners will be disabled across all organizations in your Enterprise.':
      '將在企業的所有組織中停用儲存庫級別的執行器。',
    'Choose if organizations are allowed to use standard hosted runner labels. If disabled, hosted runners can only be accessed via a runner group.':
      '選擇是否允許組織使用標準代管執行器標籤。若停用，只能透過執行器群組存取代管執行器。',
    'Choose which organizations are allowed to create custom images to be assigned to runners.':
      '選擇哪些組織可以建立自訂映像檔並指派給執行器。',
    'Only specifically-selected organizations may use or create custom images.': '只有選定的組織可以使用或建立自訂映像檔。',
    'Disabled for all organizations': '對所有組織停用',
    'No organization may use or create custom images.': '沒有組織可以使用或建立自訂映像檔。',
    'Custom images retention': '自訂映像檔保留期限',
    'Limits how many versions to store for every image. When this limit is exceeded, the oldest unused image version is deleted.':
      '限制每個映像檔保留的版本數。超出此限額時，將刪除最早且未使用的映像檔版本。',
    'Sets how long unused image versions are retained. When this policy is enforced, image versions not used for more than the specified number of days are deleted.':
      '設定未使用映像檔版本的保留期限。強制實施此政策後，超過指定天數未使用的映像檔版本將被刪除。',
    'Defines the maximum age for an image version. After this period, the image version will be disabled and will not be usable by runners.':
      '設定映像檔版本的最長存續時間。超過此期限後，該映像檔版本將被停用，執行器也無法使用。',
    'Hosted compute cloud providers': '代管運算雲提供者',
    'Choose whether jobs on GitHub-hosted runners in this enterprise run only on Azure, or may also run on other cloud providers GitHub uses for hosted compute. macOS runners are not affected.':
      '選擇此企業中的 GitHub 代管的執行器作業是僅在 Azure 上執行，還是也可以在 GitHub 用於代管運算的其他雲提供者上執行。此設定不影響 macOS 執行器。',
    'Azure only': '僅限 Azure',
    'Hosted jobs run only on Azure': '代管作業僅在 Azure 上執行',
    'Multi-cloud': '多雲',
    'Hosted jobs may run on any cloud provider GitHub uses, including Azure': '代管作業可以在 GitHub 使用的任何雲提供者上執行，包括 Azure',
    'Hosted jobs may run on any cloud providerGitHub uses, including Azure': '代管作業可以在 GitHub 使用的任何雲提供者上執行，包括 Azure',
    'Choose the default organization settings for checks, workflow runs, statuses, artifacts, and logs. Organizations can set a shorter duration, but not a longer one.':
      '為組織設定檢查、工作流程執行、狀態、成品和記錄的預設保留期限。組織只能縮短期限，不能延長。',
    'The maximum number of days checks, workflow runs, statuses, artifacts, and logs can be retained.':
      '檢查、工作流程執行、狀態、成品和記錄可保留的最長天數。',
    'All users that are not a member or owner of the repository and not a member of the organization will require approval to run workflows.':
      '非儲存庫成員或擁有者且非組織成員的所有使用者，都必須獲得核准才能執行工作流程。',
    'These settings apply to private and internal repositories. Organization and repository administrators will only be able to change the settings that are enabled here.':
      '這些設定適用於私人和內部儲存庫。組織和儲存庫管理員只能更改此處啟用的設定。',
    'Choose the default permissions granted to the GITHUB_TOKEN when running workflows in this enterprise. You can specify more granular permissions in the workflow using YAML.':
      '選擇此企業中的工作流程執行時授予 GITHUB_TOKEN 的預設權限。你可以在工作流程的 YAML 中指定更細化的權限。',
    'Organization and repository administrators will only be able to change the default permissions to a more restrictive setting.':
      '組織和儲存庫管理員只能將預設權限調整為限制更嚴格的設定。',
    'Host your own runners and customize the environment used to run jobs in your GitHub Actions workflows. Runners added to this enterprise can be used to process jobs in multiple repositories in your organizations.':
      '代管自己的執行器，並自訂 GitHub 動作工作流程作業的執行環境。新增到此企業的執行器可用於處理組織中多個儲存庫的作業。',
    'Not available on Trial plans': '試用方案不提供此功能',
    'Control access to your runners by specifying the organizations that are able to use your shared enterprise runners. New runners will be automatically assigned to the default group if no other group is specified.':
      '指定哪些組織可以使用共享企業執行器，以控制執行器的存取權限。若未指定其他組，新執行器會自動分配到預設群組。',
    'All organizations, excluding public repositories': '所有組織，不包括公開儲存庫',
    'Issuer claim': '頒發者聲明',
    'Customize the issuer (iss) claim in the OIDC token, used to identify the token provider.':
      '自訂 OIDC 權杖中的頒發者 (iss) 聲明，用於識別權杖提供者。',
    'Use enterprise-specific issuer URL': '使用企業專屬頒發者 URL',
    "When enabled, the issuer URL will include your enterprise's slug.": '啟用後，頒發者 URL 將包含企業代稱。',
    'Save issuer claim': '儲存頒發者聲明',
    'Unaffiliated users': '未隸屬組織的使用者',
    'Members can become': '成員從所有組織中移除後可以成為',
    'unaffiliated users': '未隸屬組織的使用者',
    "when they're removed from all organizations. Choose whether to keep them in the enterprise or remove them completely.":
      '。你可以選擇將這些使用者保留在企業中，或將他們完全移除。',
    'Remain in the enterprise': '保留在企業中',
    'Users stay in the enterprise as unaffiliated users when removed from all organizations.':
      '使用者從所有組織中移除後，仍會作為未隸屬組織的使用者留在企業中。',
    'Remove from the enterprise': '從企業中移除',
    'Users are removed from the enterprise when removed from all organizations.': '使用者從所有組織中移除後，也會從企業中移除。',
    'Remove unaffiliated users from the enterprise': '從企業中移除未隸屬組織的使用者',
    'Members losing organization membership will be removed from this enterprise. Any copilot licenses assigned to these members will also be removed.':
      '失去組織成員身分的成員將從此企業中移除。分配給這些成員的 Copilot 授權也會一併移除。',
    'Are you sure you want to continue?': '確定要繼續嗎？',
    'Update policy': '更新政策',
    'Base permissions to the organizations’ repositories apply to all members and excludes outside collaborators. Since organization members can have permissions from multiple sources, members and collaborators who have been granted a higher level of access than the base permissions will retain their higher permission privileges.':
      '組織儲存庫的基本權限適用於所有成員，但不包括外部協作者。由於組織成員的權限可能來自多個來源，已獲准高於基本權限的成員和協作者仍會保留較高權限。',
    'All organizations:': '所有組織：',
    'Organizations choose base repository permissions for their members.': '由組織選擇成員的儲存庫基本權限。',
    'Organization members will only be able to clone and pull public and internal repositories.':
      '組織成員只能複製和拉取公開及內部儲存庫。',
    'Organization members will be able to clone and pull all organization repositories.': '組織成員可以複製和拉取組織中的所有儲存庫。',
    'Organization members will be able to clone, pull, and push all organization repositories.':
      '組織成員可以複製、拉取和推送組織中的所有儲存庫。',
    'Organization members will be able to clone, pull, push, and add new collaborators to all organization repositories.':
      '組織成員可以複製、拉取、推送組織中的所有儲存庫，並新增協作者。',
    'Organization members can clone and pull all organization repositories.': '組織成員可以複製和拉取組織中的所有儲存庫。',
    'Organization members can clone, pull, and push all organization repositories.': '組織成員可以複製、拉取和推送組織中的所有儲存庫。',
    'Organization members can clone, pull, push, and add new collaborators to all organization repositories.':
      '組織成員可以複製、拉取、推送組織中的所有儲存庫，並新增協作者。',
    'Organization members with admin permissions can change project visibilities.': '具有管理員權限的組織成員可以更改專案的可見性。',
    'Organization members can fork private repositories.': '組織成員可以分叉私人儲存庫。',
    'Organization members can invite outside collaborators.': '組織成員可以邀請外部協作者。',
    'Organization members can only clone and pull public repositories.': '組織成員只能複製和拉取公開儲存庫。',
    'Organization members can only fork public repositories.': '組織成員只能分叉公開儲存庫。',
    'Organization owners can choose whether to allow members to create repositories.': '組織擁有者可以選擇是否允許成員建立儲存庫。',
    'Organization owners are allowed to create their own network configurations in their organizations.':
      '允許組織擁有者在自己的組織中建立網路設定。',
    'Organization owners cannot create their own network configurations and are restricted to using configurations created by the enterprise.':
      '組織擁有者無法自行建立網路設定，只能使用企業建立的設定。',
    'Organizations always allow private and internal repositories to be forked.': '組織始終允許分叉私人和內部儲存庫。',
    'Organizations can set their own deploy keys policy. New organizations will have the policy disabled by default.':
      '組織可以自行設定部署金鑰政策。新組織預設停用此政策。',
    'Organizations choose whether to allow organization projects.': '由組織選擇是否允許使用組織專案。',
    'Organizations choose whether to allow private and internal repositories to be forked.': '由組織選擇是否允許分叉私人和內部儲存庫。',
    'Organizations choose whether to allow project admin members to change project visibility.':
      '由組織選擇是否允許具有管理員權限的成員更改專案可見性。',
    'Organizations never allow private or internal repositories to be forked.': '組織始終禁止分叉私人和內部儲存庫。',
    'Organizations always allow project admin members to change project visibility.': '組織始終允許具有管理員權限的成員更改專案可見性。',
    'Organizations never allow project admin members to change project visibility.': '組織始終禁止具有管理員權限的成員更改專案可見性。',
    'Private repository forking': '私人儲存庫分叉',
    'Organization projects': '組織專案',
    "View organizations' base permissions policy": '查看組織基本權限政策',
    "View organizations' repository creation policy": '查看組織儲存庫建立政策',
    "View organizations' repository forking policy": '查看組織儲存庫分叉政策',
    "View organizations' outside collaborators policy": '查看組織外部協作者政策',
    'If enabled, members will be able to create repositories. Outside collaborators can never create repositories.':
      '啟用後，成員可以建立儲存庫。外部協作者始終無法建立儲存庫。',
    'Members will not be able to create repositories.': '成員將無法建立儲存庫。',
    'Members can create repositories': '成員可以建立儲存庫',
    'Members will only be allowed to create the specified types of repositories.': '成員只能建立指定類型的儲存庫。',
    'If enabled, forking is allowed on all private and internal repositories belonging to this enterprise. If disabled, forking is forbidden on all private and internal repositories belonging to this enterprise.':
      '啟用後，允許分叉此企業擁有的所有私人和內部儲存庫。停用後，禁止分叉這些儲存庫。',
    'outside collaborators': '外部協作者',
    'Choose the default branch name for new repositories belonging to this enterprise. You might want to change the default name due to different workflows, or because your integrations still require “master” as the default branch name. You can always change the':
      '選擇此企業中新建儲存庫的預設分支名稱。你可能需要根據不同工作流程，或因整合仍要求使用「master」作為預設分支名稱而更改此名稱。如有需要，',
    'Enforce across this enterprise': '在整個企業中強制執行',
    'default branch name': '預設分支名稱',
    'on individual repositories.': '也可以隨時為個別儲存庫另行設定。',
    'to repositories.': '加入儲存庫。',
    'Choose whether to enforce this default branch name across all organizations within this enterprise':
      '選擇是否在此企業的所有組織中強制使用此預設分支名稱',
    'Deploy keys use an SSH key to grant readonly or write access to a single repository. If you have a more complex project or want more fine-grain control over permissions, consider using a':
      '部署金鑰使用 SSH 金鑰授予對單一儲存庫的唯讀或寫入權限。如果專案較複雜，或需要更精細地控制權限，可以考慮使用',
    'GitHub App': 'GitHub 應用程式',
    'instead. Please note that': '。請注意，',
    'deploy keys': '部署金鑰',
    'are not protected by a passphrase and can be a security risk if your server is compromised.':
      '沒有複雜密碼保護；如果伺服器遭到入侵，可能會帶來安全風險。',
    'Creating and using deploy keys is not possible for any repository owned by the enterprise. Cloning public repositories will be unaffected by this policy.':
      '企業擁有的任何儲存庫都無法建立或使用部署金鑰。此政策不會影響複製公開儲存庫。',
    'Deploy keys are allowed to be created and used within the enterprise.': '允許在企業中建立和使用部署金鑰。',
    'Manage organization access to GitHub Codespaces': '管理組織對 GitHub 程式碼空間的存取權限',
    'Assign which organizations will have access to GitHub Codespaces inside your enterprise.':
      '指定企業中哪些組織可以存取 GitHub 程式碼空間。',
    'Only specifically-selected organizations and public repositories may use GitHub Codespaces.':
      '只有選定的組織和公開儲存庫可以使用 GitHub 程式碼空間。',
    'Only public repositories within this enterprise may use GitHub Codespaces.': '只有此企業中的公開儲存庫可以使用 GitHub 程式碼空間。',
    'Manage creation of network configurations for organizations': '管理組織網路設定的建立',
    'Projects policies': '專案政策',
    'Projects on GitHub help you organize and prioritize your work. You can create projects for specific feature work, comprehensive roadmaps, or even release checklists. These policy settings apply to all projects and for all organizations in this enterprise unless noted otherwise.':
      'GitHub 專案可協助你整理工作並排定優先順序。你可以為特定功能、全面路線圖或發布檢查清單建立專案。除非另有說明，這些政策設定適用於此企業中所有組織的所有專案。',
    'If enabled, members are allowed to create projects for all organizations in this enterprise. Members can create projects to organize and track issues from any organization owned repository.':
      '啟用後，成員可以為此企業中的所有組織建立專案，並整理和追蹤任一組織所擁有儲存庫中的議題。',
    'View your organizations’ current configurations': '查看組織目前的設定',
    "without the enterprise's policy.": '（不受企業政策約束）。',
    'the enterprise policy will override these values.': '企業政策將覆寫這些值。',
    'Organizations with organization projects enabled.': '已啟用組織專案的組織。',
    'Organizations with organization projects disabled.': '已停用組織專案的組織。',
    'Organizations always have organization projects enabled.': '組織始終啟用組織專案。',
    'Organizations never have organization projects enabled.': '組織始終停用組織專案。',
    'Project visibility change permission': '專案可見性更改權限',
    'If enabled, members with admin permissions on a project can make the project public or private in all organizations in this enterprise. If disabled, only organization owners can make the project public or private. All projects are created as private by default.':
      '啟用後，擁有專案管理員權限的成員可以在此企業的所有組織中將專案設為公開或私人。停用後，只有組織擁有者可以更改專案的公開或私人狀態。所有專案預設設為私人。',
    'Project visibility change': '專案可見性更改',
    'Only organization owners can change project visibilities.': '只有組織擁有者可以更改專案可見性。',
    'Bypass Requests': '繞過請求',
    'Exclude managed-by': '排除管理者',
    'Exclude value-type': '排除屬性類型',
    'Exclude required': '排除必填要求',
    'Has managed by': '具有管理者',
    'Has property type': '具有屬性類型',
    'Has required': '具有必填要求',
    'Has organization': '具有組織'
  },
  regexp: [
    [/^Manage runner group (.+)$/, '管理執行器群組 $1'],
    [/^(.+?)['’]s default branch name is already (\S+)\.$/, '$1 的預設分支名稱已是 $2。'],
    [/^(\d[\d,]*) organizations? selected$/, '已選取 $1 個組織'],
    [
      /^The base repository permission is set to "(No permission|Read|Write|Admin)" and is enforced for this enterprise\.$/,
      (_, role: string) => `此企業已強制將儲存庫基本權限設為「${basePermissions[role]}」。`
    ],
    [
      /^New repositories created in (.+?) will use (\S+) as their default branch\. Organizations will not be able to override this\.$/,
      '在 $1 中新建的儲存庫會使用 $2 作為預設分支。組織無法覆寫此設定。'
    ],
    [/^Are you sure you want to disable deploy keys for all organizations in (.+?)\?$/, '確定要為 $1 中的所有組織停用部署金鑰嗎？'],

    [/^(?:Delete include of|删除包含项|刪除包含項目) Default$/, '刪除包含項目「預設分支」'],
    [/^(?:Delete include of|删除包含项|刪除包含項目) All branches$/, '刪除包含項目「所有分支」'],
    [
      /^Your organizations' cur{1,2}ent settings are shown below\. If you change this settings? to$/,
      '下方顯示組織目前的設定。如果將此設定變更為'
    ]
  ],
  inline: [
    [/^\{\}['’]s default branch name is already\{\}\.$/, '{} 的預設分支名稱已是 {}。'],
    [/^\{#\}organizations? selected$/, '{#} 個組織已選取'],
    [
      'New repositories created in {} will use {} as their default branch. Organizations will not be able to override this.',
      '在 {} 中新建的儲存庫會使用 {} 作為預設分支。組織無法覆寫此設定。'
    ],
    ['Are you sure you want to disable deploy keys for all organizations in {}?', '確定要為 {} 中的所有組織停用部署金鑰嗎？']
  ]
} satisfies PageDictionary
