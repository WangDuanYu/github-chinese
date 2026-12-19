import type { PageDictionary } from '../../../core/types'

/** 个人访问令牌和组织赞助策略。 */
export default {
  scoped: {
    'Reducing the time limit on personal access tokens will affect the following organizations:':
      '縮短個人存取權杖的有效期限上限將影響下列組織：',
    'Organization administrators can restrict or permit access via personal access tokens (classic).':
      '組織管理員可以限制或允許透過個人存取權杖（傳統）存取。',
    'Personal access tokens (classic) will no longer have access to your enterprise.': '個人存取權杖（傳統）將無法再存取你的企業。',
    'Personal access tokens (classic) are now permitted to access your enterprise.': '現已允許個人存取權杖（傳統）存取你的企業。',
    'Set personal access token expiration': '設定個人存取權杖有效期限',
    'Organization administrators can restrict or permit access via fine-grained personal access tokens.':
      '組織管理員可以限制或允許透過精細個人存取權杖存取。',
    'Fine-grained personal access tokens will no longer have access to your enterprise.': '精細個人存取權杖將無法再存取你的企業。',
    'Fine-grained personal access tokens are now permitted to access your enterprise.': '現已允許精細個人存取權杖存取你的企業。',
    'All organizations can now choose whether to require administrator approval of fine-grained personal access tokens. By default, approval is required.':
      '現在所有組織都可以選擇是否要求管理員核准精細個人存取權杖。預設需要核准。',
    'All organizations will require review and approval of member requests for fine-grained personal access tokens that target that organization.':
      '所有組織都必須審查並核准成員針對該組織提出的精細個人存取權杖申請。',
    'Fine-grained personal access tokens that target organizations in your enterprise will not require approval. Organization administrators cannot override this setting.':
      '以企業內組織為目標的精細個人存取權杖無須核准。組織管理員無法覆寫此設定。',
    'Personal access token policies': '個人存取權杖政策',
    'By default, organizations can enable access to resources using fine-grained access tokens.':
      '根據預設，組織可允許使用精細存取權杖存取資源。',
    'Allow organizations to configure access requirements': '允許組織設定存取需求',
    'This allows an organization administrator to restrict or permit access via fine-grained personal access tokens.':
      '組織管理員可以限制或允許透過精細個人存取權杖存取。',
    'This prevents access to organization resources from members using a fine-grained personal access token. Organization administrators cannot disable this restriction.':
      '禁止成員使用精細個人存取權杖存取組織資源。組織管理員無法取消這項限制。',
    'This allows access to organization resources from members using a fine-grained personal access token. Organization administrators cannot override this setting.':
      '允許成員使用精細個人存取權杖存取組織資源。組織管理員無法覆寫這項設定。',
    'By default, organization administrators must approve the use of each personal access token with access to that organization.':
      '根據預設，每個可存取組織的個人存取權杖都須經該組織的管理員核准才能使用。',
    'Allow organizations to configure approval requirements': '允許組織設定核准需求',
    'This allows an organization administrator to enable or disable the approval process for fine-grained personal access tokens.':
      '組織管理員可啟用或停用精細個人存取權杖的核准流程。',
    'Require organizations to use the approval flow': '要求組織使用核准流程',
    'This requires all organization members to get approval for their fine-grained personal access tokens that access any organization in your enterprise. Organization administrators cannot disable the approval flow.':
      '所有組織成員使用精細個人存取權杖存取企業內任何組織前，都必須取得核准。組織管理員無法停用核准流程。',
    'Disable the approval flow in all organizations': '在所有組織中停用核准流程',
    'This disables the approval requirement in all of the organizations in your enterprise. Organization members will be able to create fine-grained personal access tokens that target your organizations without providing a justification or getting approval.':
      '停用企業內所有組織的核准需求。組織成員可以建立以這些組織為目標的精細個人存取權杖，無須提供理由或取得核准。',
    administrators: '管理員',
    "Enterprise owners often use personal access tokens to configure user provisioning (SCIM) and other long-lived automations. If your enterprise owners have automation set up that hasn't been moved to a GitHub App yet, you may want to exempt them from this policy.":
      '企業擁有者常用個人存取權杖設定使用者佈建（SCIM）及其他長期執行的自動化作業。若企業擁有者尚未將自動化作業移轉至 GitHub 應用程式，可考慮讓他們不受此政策限制。',
    'By default, personal access tokens (classic) can access content owned by your enterprise via the GitHub API or Git over HTTPS. This includes both public and private resources such as repositories.':
      '根據預設，個人存取權杖（傳統）可透過 GitHub API 或經由 HTTPS 的 Git 存取企業擁有的內容，包括儲存庫等公開和私人資源。',
    'Allow organizations to configure personal access tokens (classic) access requirements': '允許組織設定個人存取權杖（傳統）的存取需求',
    'Set a maximum lifetime for personal access tokens (classic)': '設定個人存取權杖（傳統）的最長有效期限',
    'Give your organizations the ability to sponsor projects on GitHub. If you disable sponsorships for an organization their current sponsorships will be canceled and they will not be able to create new sponsorships.':
      '允許組織在 GitHub 上贊助專案。若停用某個組織的贊助功能，現有贊助會取消，該組織也無法建立新贊助。',
    'Add organization': '新增組織',
    'No organizations have been granted permission to create sponsorships.': '尚未授予任何組織建立贊助的權限。',
    'Search organizations by login': '依登入名稱搜尋組織',
    'Enable sponsorships': '啟用贊助',
    'Could not update sponsorships policy for the given organization.': '無法更新指定組織的贊助政策。'
  },
  regexp: [[/^(\d[\d,]*) days? → (\d[\d,]*) days?$/, '$1 天 → $2 天']]
} satisfies PageDictionary
