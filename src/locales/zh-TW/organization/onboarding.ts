import type { PageDictionary } from '../../../core/types'
import { DATE_SOURCE, translateDate, formatDate } from '../helpers'

/** 組織入門、邀請和成員狀態；顯示名稱可以包含空格，使用者名稱和自訂名稱保持原樣。 */
export default {
  scoped: {
    'Some invalid users were selected. Members who have been granted membership through an enterprise team cannot be converted to outside collaborators.':
      '選取了部分無效使用者。透過企業團隊取得成員身分的成員無法轉換為外部共同作業者。',
    'Can see every member and non-secret team in the organization.': '可以查看組織中的所有成員和非秘密團隊。',
    'Can see every member and non-secret team in the organization': '可以查看組織中的所有成員和非秘密團隊',
    'No verified or approved domain email': '沒有已驗證或已核准網域的電子郵件地址',
    'Membership:': '成員身分：',
    'on this repository': '在此儲存庫中',
    'GitHub · Where software is built': 'GitHub · 打造軟體的平台',
    'Edit invitation': '編輯邀請',
    'You can invite an existing member of your enterprise without using a seat .': '你可以邀請企業的現有成員，無須使用名額。',
    'You can invite an existing member of your enterprise without using a seat.': '你可以邀請企業的現有成員，無須使用名額。',
    'The demo repository for your task could not be created. Please try again later.': '無法建立工作的示範儲存庫。請稍後再試。',
    'Members can see all other members, and can be granted access to repositories.': '成員可以查看其他所有成員，並可獲授儲存庫存取權。',
    'Sending invitation...': '正在傳送邀請...',
    'Updating invitation...': '正在更新邀請...',
    'No verified domain email': '沒有已驗證網域的電子郵件地址',
    'Two-factor security required': '需要雙因素安全驗證',
    'enterprise team.': '企業團隊。',
    'is required to enable two-factor authentication for their account by': '必須為其帳號啟用雙因素驗證 截止時間為',
    'their access will be restricted': '其存取權將受限',
    'their access will be restricted.': '其存取權將受限。',
    '2FA requirements for GitHub contributors.': 'GitHub 參與者的雙因素驗證要求。'
  },
  regexp: [
    [/^Made ([\w-]+) an owner\.$/, '已將 $1 設為擁有者。'],
    [/^invitation to ([\w.-]+)$/, '加入 $1 的邀請'],
    [/^Granted by direct assignment and (.+?) team$/, '透過直接指派和 $1 團隊授與'],
    [/^Granted by (.+?) team$/, '透過 $1 團隊授與'],
    [/^([\w-]+)(?:['’]|&#39;)s access for ([\w.-]+)$/, '$1 在 $2 的存取權限'],
    [
      new RegExp('^Posted to ([\\w.-]+) on (' + DATE_SOURCE + ')$'),
      (_, org: string, date: string) => translateDate(date) + '發布到 ' + org
    ],
    [
      /^There (?:are|is) (\d[\d,]*) licenses? remaining\.( You can invite an existing member of your enterprise without using a seat ?\.)?$/,
      (_, count: string, explanation?: string) =>
        '還剩 ' + count + ' 個授權。' + (explanation ? '你可以邀請企業的現有成員，無須使用名額。' : '')
    ],
    [/^Invite ((?!(?:a|an|the|members?|people|someone|users?|collaborators?)(?: | to))[^\n]{1,100}) to ([\w.-]+)$/, '邀請 $1 加入 $2'],
    [
      /^\. As an owner, you can give ([^\n]{1,100}) a different role and pick different teams for them\.$/,
      '。身為擁有者，你可以為 $1 變更角色並選擇其他團隊。'
    ],
    [
      /^You['’]ve invited ([^\n]{1,100}) to ([\w.-]+)! They['’]ll be receiving an email shortly\. They can also visit (https:\/\/github\.com\/[\w.-]+) to accept the invitation\.$/,
      '已邀請 $1 加入 $2！對方很快會收到電子郵件。也可以前往 $3 接受邀請。'
    ],
    [/^You['’]ve successfully updated ([^\n]{1,100})['’]s invitation\.$/, '已更新 $1 的邀請。'],
    [/^You['’]ve canceled ([^\n]{1,100})['’]s invitation to ([\w.-]+)\.$/, '已取消邀請 $1 加入 $2。'],
    [/^Membership via (\d[\d,]*) sources:$/, '成員身分來自 $1 個來源：'],
    [
      /^Once active after (\d{4}-\d{2}-\d{2}), they will have (\d+) days to enable two-factor authentication before$/,
      (_, date: string, days: string) =>
        formatDate(...(date.split('-').map(Number) as [number, number, number])) +
        '之後開始活動時，須在 ' +
        days +
        ' 天內啟用雙因素驗證，否則'
    ]
  ],
  contextual: [['.member-list-item, .table-list-item', { by: '邀請者' }]]
} satisfies PageDictionary
