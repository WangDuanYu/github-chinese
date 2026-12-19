import type { PageDictionary } from '../../../core/types'

/** 企业资料、页脚和成员显示选项。 */
export default {
  scoped: {
    'Your old enterprise URL will stop working': '舊的企業網址將失效',
    'and we will not set up any redirects.': '，我們也不會設定任何重新導向。',
    'Profile name visibility setting updated.': '已更新個人檔案名稱的可見度設定。',
    'This action will permanently change your enterprise URL and cannot be undone.': '這項操作將永久變更企業網址，且無法復原。',
    'Before proceeding, understand what will happen:': '繼續之前，請先瞭解下列影響：',
    'Your old enterprise URL will stop working and we will not set up any redirects.': '舊的企業網址將失效，我們不會設定任何重新導向。',
    'This change may take several minutes to complete.': '這項變更可能需要幾分鐘才能完成。',
    'See our': '請參閱',
    'documentation on changing enterprise URLs': '變更企業網址的說明文件',
    'To confirm, type your current enterprise URL slug': '請輸入目前的企業網址識別名稱以確認',
    'Choose your new enterprise URL slug': '選擇新的企業網址識別名稱',
    "I understand this change is permanent and will affect my enterprise's URL, integrations, and access.":
      '我瞭解這項變更是永久性的，會影響企業的網址、整合和存取權限。',
    'Access to some organizations will be lost if you continue.': '如果繼續，你將失去部分組織的存取權限。',
    'If you cancel this trial, the following will happen:': '取消試用會有下列影響：',
    'Invited organizations will be reverted to their previous plan.': '受邀組織將恢復使用先前的方案。',
    'You and all administrators will lose access to the': '你和所有管理員都將無法存取',
    'You will lose access to organizations created as part of the trial.': '你將失去試用期間所建立組織的存取權限。',
    'transfer repositories to other organizations': '將儲存庫移轉至其他組織',
    'to avoid this.': '以免發生這種情況。',
    "I've read and understand the consequences of cancelling this trial.": '我已閱讀並瞭解取消這次試用的後果。',
    'Proceed to cancel trial': '繼續取消試用',
    'Got it. The profile has been updated.': '已更新個人檔案。',
    'Your enterprise URL is': '企業網址為',
    'Enterprise display name': '企業顯示名稱',
    'Required name used to refer to your enterprise around GitHub.': 'GitHub 各處用來代表企業的名稱，必填。',
    'Optional description of your enterprise.': '企業說明，選填。',
    'Website URL': '網站網址',
    'Optional URL of your enterprise website.': '企業網站網址，選填。',
    'Optional location of your enterprise.': '企業所在地，選填。',
    'Security contact email': '安全性聯絡人電子郵件地址',
    'Optional additional email address for security incident notifications. Notifications will also be sent to relevant technical stakeholders as determined by GitHub.':
      '用來接收安全性事件通知的額外電子郵件地址，選填。GitHub 也會通知其認定的相關技術人員。',
    'Update enterprise profile': '更新企業資料',
    'Member appearance': '成員顯示方式',
    'Profile name visibility': '個人檔案名稱顯示設定',
    "If enabled, members' profile names will be visible with their handles in places like repositories, issues, pull requests, and discussions.":
      '啟用後，儲存庫、議題、拉取請求及討論等處會同時顯示成員的個人檔案名稱和使用者名稱。',
    'Learn more about showing member profile names.': '進一步瞭解如何顯示成員的個人檔案名稱。',
    'Enable everywhere': '在所有組織中啟用',
    'Disable everywhere': '在所有組織中停用',
    'Let organizations decide': '由組織自行決定',
    'Owners can choose whether profile names are visible in their organization.': '組織擁有者可選擇是否在組織中顯示個人檔案名稱。',
    'Custom footer': '自訂頁尾',
    'e.g., About Us': '例如，關於我們',
    'Update footer': '更新頁尾',
    'Allow GitHub to use product usage data to provide members of your enterprise with personalized product guidance and recommendations.':
      '允許 GitHub 根據產品使用資料，為企業成員提供個人化的產品指引和建議。',
    'Allow members in your enterprise to request access to products, budget, or features.': '允許企業成員申請產品存取權、預算或功能。',
    'Show your enterprise members tips about enabled products and features.': '向企業成員顯示已啟用產品和功能的使用提示。',
    'Allow GitHub to contact members in your enterprise for research and feedback surveys.':
      '允許 GitHub 聯絡企業成員，邀請他們參與研究和意見調查。',
    'Change enterprise URL slug': '變更企業網址識別名稱',
    'Changing the enterprise URL slug can have unintended side effects.': '變更企業網址識別名稱可能會造成非預期的影響。',
    'Cancel trial': '取消試用',
    'Once you cancel this trial there is no going back. Please be certain.': '取消試用後將無法復原。請先確認。'
  },
  regexp: [
    [/^To confirm, type your current enterprise URL slug ([\w.-]+)$/, '請輸入目前的企業網址識別名稱 $1 以確認'],
    [/^Cancel trial for (.+)$/, '取消 $1 的試用'],
    [/^You and all administrators will lose access to the (.+?) enterprise\.$/, '你和所有管理員都將失去企業 $1 的存取權限。'],
    [
      /^Profile names are visible with handles in all organizations\. Cannot be disabled at ?the organization level\.$/,
      '所有組織都會同時顯示個人檔案名稱和使用者名稱。組織無法個別停用此設定。'
    ],
    [
      /^Profile names are not visible with handles\. Cannot be enabled at the ?organization layer\.$/,
      '使用者名稱旁不會顯示個人檔案名稱。組織無法個別啟用此設定。'
    ],
    [/^Link (\d+) title$/, '連結 $1 標題'],
    [/^Link (\d+) URL$/, '連結 $1 網址']
  ],
  inline: [
    ['To confirm, type your current enterprise URL slug {}', '請輸入目前的企業網址識別名稱 {} 以確認'],
    ['Cancel trial for {}', '取消 {} 的試用'],
    ['You and all administrators will lose access to the {} enterprise.', '你和所有管理員都將失去企業 {} 的存取權限。']
  ],
  contextual: [['[role="dialog"], dialog, form[action*="/cancel_trial"]', { 'enterprise.': '企業。' }]]
} satisfies PageDictionary
