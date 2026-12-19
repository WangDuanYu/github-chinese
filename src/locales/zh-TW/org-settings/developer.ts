import { tableEntries } from '../../../core/table'
import type { PageDictionary } from '../../../core/types'
import apps from '../settings-developer/apps'
import permissions from '../settings-developer/permissions'
import { APP_DELIVERY_KEYS } from '../org-apps'

/**
 * 不从个人开发人员设置复用的原文：全站 static 或组织设置其他文件已收录且译文相同的（导航、Web 钩子、
 * IP 允许列表、机密和变量、角色等），以及组织设置页保留现有译法的（Required 为「必填」、Added 为「已新增」、all 语境不定）
 */
const NOT_REUSED: ReadonlySet<string> = new Set([
  // 全站 static
  'Discussion',
  // nav
  'Custom properties',
  'GitHub Apps',
  'Issue Fields',
  'OAuth Apps',
  'Pages',
  'Personal access tokens',
  'Webhooks',
  // webhooks
  'Custom property',
  'Deployments',
  'Meta',
  'Personal access token requests',
  'Personal access token request created, approved, denied, or cancelled.',
  'Secret',
  '(not recommended)',
  'not recommended',
  'Response',
  'Hook request and reponse',
  'Hook request and response',
  // security
  'Dependabot alerts',
  'IP allow list',
  'IP address or range in CIDR notation',
  'Short description of IP address or range',
  'Check IP address',
  // secrets、roles、privileges、actions、third-party
  'Secrets',
  'Variables',
  'Members',
  'Read',
  'No access',
  'write',
  'Installed on',
  // 保留组织设置页现有译法
  'Required',
  'Added',
  'all'
])

/** 个人开发人员设置的 scoped 词条去掉不复用的原文与 Web 钩子请求记录（组织应用设置页由 org-apps 叠加） */
function reuse(entries: readonly (readonly [string, string])[]): Record<string, string> {
  return Object.fromEntries(entries.filter(([key]) => !NOT_REUSED.has(key) && !APP_DELIVERY_KEYS.has(key)))
}

/** 交付耗时由 webhooks 收录 */
const appRules = (apps.regexp ?? []).filter(([pattern]) => !pattern.test('Completed in 1 second'))

/**
 * 组织开发人员设置（/organizations/<组织>/settings/apps、applications、publisher_verification…）：
 * 组织拥有的 GitHub 应用、OAuth 应用列表与发布者验证；注册表单、应用设置页、权限选择器与可订阅事件
 * 与个人开发人员设置同一组件，沿用 settings-developer 的 apps、permissions 词典（scoped 与正则），译法保持一致。
 */
export default {
  static: {
    // GitHub 应用、OAuth 应用列表
    'No Organization Owned Apps': '沒有組織擁有的應用程式',
    'Url must be a valid URL': '網址必須是有效的網址',
    'our help documentation': '我們的說明文件',
    'Pending transfer requests': '待處理的轉移請求',
    'Application transfer requested by': '轉移申請人',
    'organization restricts the applications that may access its data. This application currently has limited, read-only access to this organization’s public data.':
      '組織限制了可存取其資料的應用程式。此應用程式目前僅能以唯讀方式存取該組織的公開資料。',
    'Completing this transfer will remove these restrictions for the': '完成此次轉移後下列應用程式將不再受這些限制',
    'Display name': '顯示名稱',
    Place: '地點',
    Email: '電子郵件',
    'Verified email': '已驗證的電子郵件',
    'Valid profile picture, display name, location and verified email': '有效的個人資料圖片、顯示名稱、地點和已驗證的電子郵件',
    'Either organization name, profile picture, email or location is not provided': '尚未提供組織名稱、個人資料圖片、電子郵件或地點',
    'Two-factor authentication enabled': '已啟用雙重驗證',
    'Edit Security': '編輯安全性設定',
    'Domain verification': '網域驗證',
    'Verify ownership of your domains and get a "verified" badge on the organization profile.':
      '驗證你對網域的擁有權，即可在組織個人資料上取得「已驗證」徽章。',
    'Request Verification': '申請驗證',
    'You can request verification once all the items are checked.': '所有項目皆通過檢查後，即可申請驗證。',
    'Access usage, budgets, cost centers, and payment information, and download GitHub Enterprise Server licenses for the enterprise':
      '存取企業的用量、預算、成本中心和付款資訊，並下載 GitHub Enterprise Server 授權',
    'Search for teams or users by login or full name': '依登入名稱或全名搜尋團隊或使用者',
    'Search by team, username or full name': '依團隊、使用者名稱或全名搜尋',
    "Can't grant permission to that person": '無法授予該人員權限',
    'Do you want to develop an App that uses the GitHub API? Register an App to generate OAuth tokens.':
      '想開發使用 GitHub API 的應用程式嗎？註冊應用程式以產生 OAuth 權杖。',
    'Want to build something that integrates with and extends GitHub? Register a new GitHub App to get started developing on the GitHub API.':
      '想建置能與 GitHub 整合並擴充 GitHub 的工具嗎？註冊新的 GitHub 應用程式以開始使用 GitHub API 開發。',

    // 发布者验证
    'There must be 1 or more GitHub/OAuth App registered by the organization to request publisher verification':
      '組織至少須註冊 1 個 GitHub/OAuth 應用程式才能申請發行者驗證',
    'You can request publisher verification for your organization. A': '你可以為組織申請發行者驗證。驗證後，你在市集中發布的應用程式將加上',
    'badge will be added to your apps published in the marketplace, recognizing that apps and other published materials were created by you.':
      '徽章，表示這些應用程式和其他發布的內容是由你建立的。',
    'Learn more about publisher verification.': '瞭解發行者驗證。'
  },
  scoped: {
    ...reuse(tableEntries(apps.scoped)),
    ...reuse(tableEntries(permissions.scoped)),
    // 权限名 Watching：settings-developer 不放进 scoped（个人设置由 settings-account 收录），
    // 本区按权限名译「關注」，与权限名拼接（移除關注）一致
    Watching: '關注'
  },
  inline: [
    ...(apps.inline ?? []),
    ['{} has {#} pending application transfer request. You can review those below.', '{} 有 {#} 個待處理的應用程式轉移請求。你可以在下方檢視。'],
    ['{} has {#} pending application transfer requests. You can review those below.', '{} 有 {#} 個待處理的應用程式轉移請求。你可以在下方檢視。'],
    [
      /^Your organization has third-party application restrictions enabled\. After transferring (.+?), it will no longer be able to access your organization['’]s resources\. For more information on third-party application restrictions and re-enabling access, see \{\}(\.?)$/,
      (_, app: string, dot: string) => `你的組織已啟用第三方應用程式限制。轉移 ${app} 後，此應用程式將無法再存取你組織的資源。有關第三方應用程式限制及重新啟用存取權的資訊，請參閱 {}${dot ? '。' : ''}`
    ],
    [
      'Your organization has third-party application restrictions enabled. After transferring {#}, it will no longer be able to access your organization’s resources. For more information on third-party application restrictions and re-enabling access, see {}',
      '你的組織已啟用第三方應用程式限制。轉移 {#} 後，此應用程式將無法再存取你組織的資源。有關第三方應用程式限制及重新啟用存取權的資訊，請參閱 {}'
    ],
    [
      "Your organization has third-party application restrictions enabled. After transferring {#}, it will no longer be able to access your organization's resources. For more information on third-party application restrictions and re-enabling access, see {}",
      '你的組織已啟用第三方應用程式限制。轉移 {#} 後，此應用程式將無法再存取你組織的資源。有關第三方應用程式限制及重新啟用存取權的資訊，請參閱 {}'
    ],
    [
      'The {} organization restricts the applications that may access its data. This application currently has limited, read-only access to this organization’s public data.',
      '{} 組織限制了可存取其資料的應用程式。此應用程式目前僅能以唯讀方式存取該組織的公開資料。'
    ],
    [
      'Completing this transfer will remove these restrictions for the {} application.',
      '完成此次轉移後，{} 應用程式將不再受這些限制。'
    ]
  ],
  regexp: [
    ...appRules,
    ...(permissions.regexp ?? []),
    [
      /^Your organization has third-party application restrictions enabled\. After transferring ([\w.-]+), it will no longer be able to access your organization’s resources\. For more information on third-party application restrictions and re-enabling access, see (.+?)(\.?)$/,
      (_, app: string, help: string, period: string) => `你的組織已啟用第三方應用程式限制。轉移 ${app} 後，此應用程式將無法再存取你組織的資源。有關第三方應用程式限制及重新啟用存取權的資訊，請參閱 ${help}${period ? '。' : ''}`
    ],
    [
      /^Your organization has third-party application restrictions enabled\. After transferring ([\w.-]+), it will no longer be able to access your organization’s resources\. For more information on third-party application restrictions and re-enabling access, see$/,
      '你的組織已啟用第三方應用程式限制。轉移 $1 後，此應用程式將無法再存取你組織的資源。有關第三方應用程式限制及重新啟用存取權的資訊，請參閱'
    ],
    [/^has (\d+) pending application transfer requests?\. You can review those below\.$/, '有 $1 個待處理的應用程式轉移請求。你可以在下方檢視。'],
    [/^These people can manage settings, permissions and webhooks for (.+)\.$/, '這些人員可以管理 $1 的設定、權限和 Web 鉤子。']
  ]
} satisfies PageDictionary
