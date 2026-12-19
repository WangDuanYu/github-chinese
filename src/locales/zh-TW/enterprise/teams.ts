import type { PageDictionary } from '../../../core/types'

/** 企业团队的成员、组织、角色及设置。 */
export default {
  scoped: {
    'Name cannot be empty.': '名稱不能空白。',
    'Create Enterprise team': '建立企業團隊',
    'Team name available.': '團隊名稱可用。',
    'Your new team has been successfully created.': '已成功建立團隊。',
    'Your team has no members': '你的團隊還沒有成員',
    "Use the 'Add members' button below to add members and start building your team.": '使用下方的「新增成員」按鈕新增成員，開始組建團隊。',
    'Select members': '選取成員',
    'Search members': '搜尋成員',
    'Find a member...': '尋找成員…',
    'Find a member…': '尋找成員…',
    'More member actions': '更多成員動作',
    'Removed member might lose permissions to organizations or repositories.': '遭移除的成員可能會失去組織或儲存庫的存取權。',
    'Your team has been successfully updated.': '已成功更新團隊。',
    'We couldn’t find any matching members': '找不到相符的成員',
    'No members match your search criteria. Adjust your search or clear the filter to view all members.':
      '沒有成員符合你的搜尋條件。請調整搜尋條件或清除篩選器以檢視所有成員。',
    'Comfortable display density': '舒適的顯示密度',
    'Compact display density': '精簡的顯示密度',
    'Add organizations': '新增組織',
    'No more organizations to add': '沒有其他可新增的組織',
    'All organizations of your enterprise have been added to this team.': '企業中的所有組織皆已新增至此團隊。',
    'More organization actions': '更多組織動作',
    "We couldn't find any matching organizations": '找不到相符的組織',
    'No organization match your search criteria. Adjust your search or clear the filter to view all organizations.':
      '沒有組織符合你的搜尋條件。請調整搜尋條件或清除篩選器以檢視所有組織。',
    'You have no assigned roles': '尚未指派任何角色',
    'You can assign multiple enterprise roles to your team.': '你可以為團隊指派多個企業角色。',
    "This action cannot be undone and will remove this team's configuration, including its membership list and permission settings. This operation may take time depending on the number of users, organizations, and roles associated.":
      '這項動作無法復原，且會移除此團隊的設定，包括成員清單和權限設定。所需時間取決於關聯的使用者、組織和角色數量。',
    'Edit team': '編輯團隊',
    'Team picture': '團隊大頭貼',
    "You're about to delete": '你即將刪除',
    'You’re about to delete': '你即將刪除',
    'Please type': '請輸入',
    'to confirm': '以確認',
    'This operation may take time depending on the number of users, organizations, and roles associated.':
      '此作業可能需要一些時間，取決於關聯的使用者、組織和角色數量。',
    "This action cannot be undone and will remove this team's configuration, including its membership list and permission settings. Any access grants through the team will also be removed.":
      '此操作無法復原，將移除此團隊的設定，包括成員清單和權限設定。透過此團隊授予的所有存取權也將一併撤銷。',
    'Update team': '更新團隊',
    'Team organizations': '團隊組織',
    'Team roles': '團隊角色',
    'Enterprise team roles': '企業團隊角色',
    'Enterprise team members': '企業團隊成員',
    'Enterprise team organizations': '企業團隊組織',
    'Enterprise team details navigation': '企業團隊詳細資料導覽',
    'Create enterprise team': '建立企業團隊',
    'Edit enterprise team': '編輯企業團隊',
    'Edit Enterprise team': '編輯企業團隊',
    'New enterprise team': '新增企業團隊'
  },
  mergeText: [
    '.blankslate-heading, .blankslate-description, .blankslate > :is(h2, h3, p)',
    '[data-component="Blankslate.Heading"], [data-component="Blankslate.Description"], [class*="Blankslate-Heading"], [class*="Blankslate-Description"]'
  ],
  attributeRules: [[':is(dialog, [role="dialog"]) [role="region"]', 'aria-label', /^Time warning$/, '耗時提醒']],
  regexp: [
    [/^Your team has access to all organizations in (.+?)\.$/, '你的團隊可存取 $1 中的所有組織。'],
    [/^(\d[\d,]*) enterprise teams?$/, '$1 個企業團隊'],
    [/^You['’]re about to delete (\d[\d,]*) enterprise teams?$/, '你即將刪除 $1 個企業團隊'],
    [/^Please type (.+?) to confirm$/, '請輸入 $1 以確認'],
    [/^Select no more than (\d[\d,]*) members? per operation\.$/, '每次操作最多可選取 $1 位成員。'],
    [/^You['’]re about to remove (.+?) from the (.+?) team\.$/, '你即將從 $2 團隊移除 $1。']
  ],
  inline: [
    [/^You['’]re about to delete\{#\}enterprise teams?$/, '你即將刪除 {#} 個企業團隊'],
    ['Please type {} to confirm', '請輸入 {} 以確認'],
    [/^You['’]re about to remove\{\}from the\{\}team\.$/, '你即將取消 {} 在 {} 團隊中的成員資格。']
  ],
  contextual: [
    [
      'dialog, [role="dialog"]',
      { "You're about to remove": '你即將取消', 'from the': '在', 'team.': '團隊中的成員資格。', 'Time warning': '耗時提醒' }
    ]
  ]
} satisfies PageDictionary
