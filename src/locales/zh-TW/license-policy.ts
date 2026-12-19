import type { PageDictionary } from '../../core/types'
import { LICENSE_NAMES } from './code/licenses'
import { atTime, TIME_SOURCE } from './helpers'
import { catalog } from './license-policy/catalog'

// 允许列表将添加日期和完整许可证名放在同一文本节点，选择器则单独展示名称。
const licenseNames: Readonly<Record<string, string>> = { ...LICENSE_NAMES, ...catalog }

function addedLicense(date: string, separator: string, name: string): string | undefined {
  if (!Object.hasOwn(licenseNames, name)) return undefined
  return `${atTime(date, '新增')} ${separator} ${licenseNames[name]}`
}

const groups: Readonly<Record<string, string>> = {
  Permissive: '寬鬆型',
  Copyleft: '著佐權',
  'Non-commercial': '非商業用途',
  'Public domain': '公共領域',
  'Copyleft limited': '有限著佐權',
  'Free restricted': '限制免費使用',
  Unknown: '未知',
  'Source available': '原始碼可用',
  'Proprietary free': '免費專屬軟體',
  'Safe for most': '多數情況下安全',
  'High risk': '高風險',
  'Review recommended': '建議審查'
}

/** 企业许可证合规策略、允许列表和许可证选择器。 */
export default {
  scoped: {
    'No licenses match your filter': '沒有符合篩選條件的授權條款',
    'License Policy': '授權條款政策',
    'This policy is a composite of your enterprise policy and amendments granted to your repository. Only amendments specific to your repository can be managed on this page.':
      '此政策由企業政策和授予此儲存庫的修訂組成。此頁面只能管理針對該儲存庫的修訂。',
    'Dependencies with these licenses can be used without review.': '使用這些授權條款的相依性無需審查即可使用。',
    'Allowed packages': '允許的套件',
    'These packages can be used without review.': '這些套件無需審查即可使用。',
    'No changes to revert.': '沒有可還原的變更。',
    'No changes made.': '未做任何變更。',
    'License policy changes have been saved.': '已儲存授權條款政策變更。',
    'Search or filter licenses': '搜尋或篩選授權條款',
    'Search or filter': '搜尋或篩選',
    ...groups,
    Governance: '治理',
    'License compliance will only apply to repositories with GitHub Advanced Security and license policy enforcement enabled across all organizations in this enterprise.':
      '授權條款合規性檢查只適用於此企業各組織中已啟用 GitHub 進階安全性且強制執行授權條款政策的儲存庫。',
    'Learn more about license policies': '進一步瞭解授權條款政策',
    'Define which licenses and packages can be used in your enterprise without review.': '指定企業中不必經過審查即可使用的授權條款和套件。',
    'Default policy': '預設政策',
    'Assign who can manage the license policy for your enterprise.': '指定誰可以管理企業的授權條款政策。',
    'Enterprise license manager': '企業授權條款管理員',
    'Grants access to all organizations. Grants the ability to manage license compliance policies and requests for an enterprise and all its organizations':
      '授予所有組織的存取權，並允許管理企業及旗下所有組織的授權條款合規政策與請求',
    'Branch rulesets are used to enable and enforce license compliance results before pull requests can be merged.':
      '透過分支規則集啟用授權條款合規性檢查，並要求通過檢查後才能合併拉取請求。',
    'Code rulesets': '程式碼規則集',
    'Use branch rulesets to scan and block pull requests from merging non-compliance licenses':
      '使用分支規則集掃描並阻止合併含有不合規授權條款的拉取請求',
    'Edit license policy': '編輯授權條款政策',
    'This license policy will apply to repositories targeted by a branch protection ruleset with the "Require license compliance results before merging" rule.':
      '這項授權條款政策適用於分支保護規則集中「合併前必須通過授權條款合規性檢查」規則涵蓋的儲存庫。',
    'Learn more about license policies.': '進一步瞭解授權條款政策。',
    Licenses: '授權條款',
    'Allowed licenses': '允許的授權條款',
    'Dependencies with these licenses can be used in all repositories in your enterprise without review.':
      '企業的所有儲存庫皆可使用採用這些授權條款的相依套件，不必經過審查。',
    'Licenses on this list can be used in all repositories without review': '所有儲存庫皆可免審使用這份清單中的授權條款',
    'Add licenses to this list using SPDX identifiers': '使用 SPDX 識別碼將授權條款新增至這份清單',
    'Add licenses': '新增授權條款',
    'Select from list': '從清單中選取',
    'Manual input': '手動輸入',
    'Select licenses to allow': '選取要允許的授權條款',
    'Add licenses manually': '手動新增授權條款',
    'Enter valid SPDX license identifiers': '輸入有效的 SPDX 授權條款識別碼',
    'Separate each license identifier on its own line': '每行輸入一個授權條款識別碼',
    'View failed licenses': '查看新增失敗的授權條款',
    'Invalid SPDX identifiers. Correct each identifier to add licenses to the policy.':
      'SPDX 識別碼無效。請修正各識別碼，以將授權條款新增至政策。',
    'These packages can be used in all repositories in your enterprise without review.':
      '企業中的所有儲存庫皆可使用這些套件，不必經過審查。',
    'Allowed packages will appear here': '允許的套件會顯示在這裡',
    'Allow packages when you want to permit use of a package without adding its license to the policy':
      '可單獨允許使用套件而不將其授權條款新增至政策',
    'Add private package': '新增私人套件',
    'Matching packages with no detected license will be allowed': '允許使用符合條件且未偵測到授權條款的套件',
    'Only applies to packages with no detected license': '僅適用於未偵測到授權條款的套件',
    'Select ecosystem': '選取生態系統',
    'Match a package name or group of packages using up to one * character.': '最多可使用一個 * 字元來比對套件名稱或一組套件。',
    'Example:': '範例：',
    'Please select an ecosystem': '請選取生態系統',
    'Search licenses': '搜尋授權條款',
    'Items will be filtered as you type': '輸入時會自動篩選項目',
    'License policy': '授權條款政策',
    'License policy navigation': '授權條款政策導覽',
    'Allowed licenses management': '管理允許的授權條款',
    'Package exceptions management': '管理套件例外',
    'Package exceptions list': '套件例外清單',
    'Select all list items: Package exceptions list': '選取套件例外清單中的所有項目',
    'Feature Release Label: Preview': '功能發佈標籤：預覽',
    'License policy navigation navigation': '授權條款政策導覽',
    'Allowed licenses list': '允許的授權條款清單',
    'Select all list items: Allowed licenses list': '選取允許的授權條款清單中的所有項目',
    'Policy name': '政策名稱',
    'Revert changes': '還原變更'
  },
  // SPDX 标识符用于搜索和手动输入，部分标识符与说明同名。
  ignore: [
    '[role="treeitem"]:not([aria-level="1"]):not([aria-expanded]):not(:has([role="group"])) [data-component="ActionList.Item.Label"]',
    '[role="option"][data-component="ActionList.Item"]:has([data-component="ActionList.Description"]) [data-component="ActionList.Item.Label"]'
  ],
  contextual: [
    [
      ':is([role="treeitem"], [role="option"]) [data-component="ActionList.Description"], [data-testid="list-row"] [data-testid="list-row-description"], [data-component="ListItem.Description"]',
      licenseNames
    ]
  ],
  inline: [
    [/^Added \{\} ([•·]) (.+)$/, (_, separator: string, name: string) => addedLicense('{}', separator, name)],
    [/^Added \{\} ([•·]) \{\}$/, '於 {}新增 $1 {}'],
    [
      new RegExp(`^Added (${TIME_SOURCE}) ([•·]) \\{\\}$`),
      (_, date: string, separator: string) => `${atTime(date, '新增')} ${separator} {}`
    ],
    [/^\{#\} licenses? selected$/, '{#} 份授權條款已選取'],
    [/^\{#\} licenses? found$/, '{#} 份符合條件的授權條款'],
    [/^\{#\} packages? found$/, '{#} 個符合條件的套件'],
    [/^\{#\} licenses? · \{#\} packages?$/, '{#} 份授權條款 · {#} 個套件'],
    [/^\{#\} licenses? failed to be added through manual input\.$/, '{#} 份手動輸入的授權條款無法新增。']
  ],
  regexp: [
    [
      new RegExp(`^Added (${TIME_SOURCE}) ([•·]) (.+)$`),
      (_, date: string, separator: string, name: string) => addedLicense(date, separator, name)
    ],
    [
      /^(Selected\. )?([A-Za-z0-9.+-]+)\. More information available below\.$/,
      (_, selected: string, id: string) => `${selected ? '已選取。' : ''}${id}。下方有更多資訊。`
    ],
    [/^Select: ([A-Za-z0-9.+-]+)$/, '選取：$1'],
    [/^(\d[\d,]*) licenses? · (\d[\d,]*) packages?$/, '$1 份授權條款 · $2 個套件'],
    [/^(\d[\d,]*) licenses?$/, '$1 份授權條款'],
    [/^(\d[\d,]*) packages?$/, '$1 個套件'],
    [/^(\d[\d,]*) licenses? selected$/, '已選取 $1 份授權條款'],
    [/^(\d[\d,]*) licenses? failed to be added through manual input\.$/, '手動輸入的授權條款中有 $1 份無法新增。'],
    [/^Pattern must contain at least (\d[\d,]*) non-\* characters?$/, '模式必須至少包含 $1 個非 * 字元'],
    [/^unsaved changes?$/, '項尚未儲存的變更'],
    [/^(\d[\d,]*) unsaved changes?$/, '$1 項尚未儲存的變更'],
    [/^of (\d[\d,]*) selected$/, '項已選取，共 $1 項'],
    [/^(\d[\d,]*) of (\d[\d,]*) selected$/, '已選取 $1 項，共 $2 項'],
    [/^(\d[\d,]*) list items? of (\d[\d,]*) selected$/, '已選取 $1 個清單項目，共 $2 項'],
    [/^(\d[\d,]*) packages? found$/, '找到 $1 個套件'],
    [/^(\d[\d,]*) licenses? found$/, '找到 $1 份授權條款'],
    [
      /^(Permissive|Copyleft|Non-commercial|Public domain|Copyleft limited|Free restricted|Unknown|Source available|Proprietary free), (Safe for most|High risk|Review recommended)\. (\d[\d,]*) selected\.$/,
      (_, category: string, risk: string, count: string) => `${groups[category]}，${groups[risk]}。已選取 ${count} 份授權條款。`
    ]
  ]
} satisfies PageDictionary
