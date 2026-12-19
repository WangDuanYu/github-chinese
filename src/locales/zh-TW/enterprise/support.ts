import type { PageDictionary } from '../../../core/types'

/** 企业支持工单和合作伙伴授权。 */
export default {
  scoped: {
    'Add partner': '新增合作夥伴',
    'Allow specified members to view and comment on all enterprise tickets submitted to the':
      '允許指定成員查看及留言回覆提交至下列入口網站的所有企業支援單',
    'GitHub Support portal': 'GitHub 支援入口網站',
    'upload a support bundle': '上傳支援套件',
    'Search for a member to add': '搜尋要新增的成員',
    'Add support entitlement': '授予支援權限',
    'No users selected': '未選取使用者',
    'There aren’t any users selected for the support portal entitlement in this enterprise.': '尚未選取可存取此企業支援入口網站的使用者。',
    'Allow a partner to create and manage support tickets on behalf of this enterprise. This does not give the partner access to this enterprise or its existing tickets.':
      '允許合作夥伴代表此企業建立和管理支援單。這項權限不會讓合作夥伴存取企業或其現有的支援單。',
    'Select a partner': '選取合作夥伴',
    'No partners selected': '未選取合作夥伴',
    'There aren’t any partners approved to manage Support tickets for this enterprise.': '尚未核准任何合作夥伴管理此企業的支援單。',
    'Adding partner...': '正在新增合作夥伴...',
    'Added partner entitlement.': '已授予合作夥伴權限。',
    'Support partners': '支援合作夥伴',
    'Remove support partner?': '移除支援合作夥伴？',
    'will no longer be approved to create and manage support tickets on behalf of this enterprise. You can add this partner again later.':
      '將無法再代表此企業建立和管理支援單。你可以稍後重新新增這位合作夥伴。',
    'Remove partner': '移除合作夥伴',
    'Removing partner...': '正在移除合作夥伴...',
    'Removed partner entitlement.': '已撤銷合作夥伴權限。'
  },
  inline: [
    [
      'Allow specified members to view and comment on all enterprise tickets submitted to the {} or {}.',
      '允許指定成員查看及留言回覆提交至 {} 的所有企業支援單，或{}。'
    ],
    [
      'Allow specified members to view and comment on all enterprise tickets submitted to the {}',
      '允許指定成員查看及留言回覆提交至 {} 的所有企業支援單'
    ]
  ],
  regexp: [
    [
      /^Allow members to view and comment on all support tickets for this enterprise\. Enterprise administrators are automatically entitled in addition to the (\d[\d,]*) members? granted below\. Entitled members will need to either use a verified domain email that matches the ticket author or be CC['’]d on the ticket to be able to view and comment\.$/,
      '允許成員查看及留言回覆此企業的所有支援單。除了下方獲授權的 $1 位成員，企業管理員也會自動取得此權限。獲授權的成員必須使用與支援單提交者相符的已驗證網域電子郵件地址，或列為支援單的副本收件者，才能查看及留言回覆。'
    ],
    [/^(.+?) - GitHub Partner$/, '$1 - GitHub 合作夥伴'],
    [/^Remove (.+?)(?: - GitHub Partner)? as a support partner$/, '移除支援合作夥伴 $1']
  ]
} satisfies PageDictionary
