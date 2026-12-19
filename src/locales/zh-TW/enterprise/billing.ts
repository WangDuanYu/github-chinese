import type { PageDictionary } from '../../../core/types'
import { DATE_SOURCE, translateDate } from '../helpers'
import { BILLING_FULL_DATE_SOURCE, USAGE_SERIES_SOURCE, billingDate, groupedBy, usageSeriesName } from '../settings-account/billing'

/** 企业计费、用量、席位和成本中心。 */
export default {
  scoped: {
    'Top organization this month': '本月使用量最多的組織',
    'Show usage breakdown': '顯示使用量明細',
    'Hide usage breakdown': '隱藏使用量明細',
    "Organizations and repositories aren't supported": '不支援組織和儲存庫',
    'The AI credit included usage cap only supports users and teams. Remove any organizations or repositories, or turn off the cap, before saving.':
      '內含 AI 額度使用上限僅支援使用者和團隊。儲存前，請移除所有組織和儲存庫，或關閉此上限。',
    'Delete cost center': '刪除成本中心',
    'Once deleted, usage and spend incurred by resources included in this cost center will be attributed to your enterprise account.':
      '刪除後，此成本中心所含資源產生的使用量和支出將歸入企業帳號。',
    'Edit Cost Center': '編輯成本中心',
    'Edit cost center': '編輯成本中心',
    'Sandbox usage grouped by skus': '依 SKU 分組的沙箱使用量',
    'Included AI credits consumed by selected user.': '所選使用者消耗的內含 AI 點數。',
    'Showing currently applied usage and credits for your enterprise.': '顯示企業目前已套用的使用量和抵用額度。',
    'Metered usage grouped by cost centers': '依成本中心分組的計量使用量',
    'Group by: Cost centers': '分組依據：成本中心',
    'Cost Center': '成本中心',
    'This product is currently in a free trial period.': '此產品目前在免費試用期內。',
    'Licenses will be shown here once billing starts.': '開始計費後，這裡會顯示授權。',
    'Code Security usage': '程式碼安全性使用量',
    'Secret Protection usage': '機密保護使用量',
    'Enterprise usage': '企業版使用量',
    'Total spend on Enterprise for the selected timeframe, excluding applicable discounts.':
      '所選期間內企業版的總支出，尚未扣除適用的折扣。',
    'View current and past pricing information': '查看目前和過去的定價資訊',
    'Usage grouped by users': '依使用者分組的使用量',
    'Usage grouped by products': '依產品分組的使用量',
    'Usage grouped by organizations': '依組織分組的使用量',
    'Usage grouped by cost centers': '依成本中心分組的使用量',
    'Included AI credits consumed by users in your account.': '帳號中使用者消耗的內含 AI 點數。',
    'to track Copilot usage. Your past usage in premium request units for the selected timeframe is available via the AI usage report, premium request analytics API, and the metered usage report.':
      '來追蹤 Copilot 使用量。你可以透過 AI 使用量報告、進階請求分析 API 和計量使用量報告，查看所選期間內以進階請求為單位的過去使用量。',
    'View metered usage': '查看計量使用量',
    'License history': '授權記錄',
    'Daily snapshots of license additions and removals to monitor usage over time.': '每天記錄授權的增減情形，以便追蹤使用量變化。',
    'Effective date': '生效日期',
    'Performed by': '操作人員',
    'View detail': '檢視詳細資料',
    'Performed on': '操作日期',
    'Effective on:': '生效日期：',
    'Performed on:': '操作日期：',
    each: '每個',
    'Disable Advanced Security for this enterprise': '為此企業停用進階安全性',
    'Organizations and repositories will be blocked from enabling Advanced Security features in private and internal repositories':
      '組織和儲存庫將無法為私人和內部儲存庫啟用進階安全性功能',
    'To allow enablement in the future, you must update the policy under Advanced Security policies.':
      '如要在日後允許啟用，請在「進階安全性政策」下更新政策。',
    'Advanced Security has been disabled and is not available for enablement in this enterprise. Your billing will continue through the end of the current billing cycle.':
      '已停用進階安全性，此企業目前無法啟用這項功能。系統會繼續計費，直到目前的計費週期結束。',
    'GHEC usage': 'GitHub 企業雲端版使用量',
    'GHEC usage grouped by skus': '依 SKU 分組的 GitHub 企業雲端版使用量',
    'No repositories match this search': '沒有符合搜尋條件的儲存庫',
    'If you require invoices,': '若需要發票，',
    'Add billing contact': '新增帳務聯絡人',
    'Add billing contact email': '新增帳務聯絡人電子郵件地址',
    'Email does not look like an email address': '電子郵件地址格式不正確',
    'Remove email contact': '移除電子郵件聯絡人',
    'Successfully removed email from billing recipients.': '已從帳務通知收件人清單中移除這個電子郵件地址。',
    'Payment History': '付款記錄',
    'Cost Centers': '成本中心',
    'New Cost Center': '新增成本中心',
    'Estimated next payment': '預估下次付款金額',
    'Actions custom image storage': '動作自訂映像儲存空間',
    'Open organization usage options': '開啟組織用量選項',
    '查看全部 repository usage': '查看所有儲存庫的用量',
    '查看全部 组织 usage': '查看所有組織的用量',
    'View all repository usage': '查看所有儲存庫的用量',
    'View all organization usage': '查看所有組織的用量',
    'View all organizations usage': '查看所有組織的用量',
    'Al usage': 'AI 用量',
    'Includes amounts spent for organizations and repositories across all services.': '包含組織和儲存庫在所有服務上的支出。',
    'View current and past pricing information.': '查看目前與過去的定價資訊。',
    'Timeframe:': '時間範圍：',
    'Filter by user, model, organization or cost center': '依使用者、模型、組織或成本中心篩選',
    'About Enterprise Cloud consumed licenses': '關於企業雲端版已使用的授權',
    'Organization members and outside collaborators consume enterprise licenses.': '組織成員及外部協作者會佔用企業授權。',
    "You don't have any server licenses or instances. Download a new license in the Enterprise Server license keys section.":
      '你還沒有伺服器授權或執行個體。請在企業伺服器版授權金鑰區段下載新的授權。',
    'View Al usage': '查看 AI 用量',
    'View AI usage': '查看 AI 用量',
    'Cost centers allow enterprises to logically group metered usage and optionally to charge that usage to specific Azure subscriptions.':
      '企業可使用成本中心將計量用量分組，並選擇是否將費用計入特定的 Azure 訂用帳戶。',
    'No cost centers created': '尚未建立成本中心',
    'Create cost centers to track spending and bill separately for a group of organizations and repositories within your enterprise.':
      '建立成本中心，即可追蹤企業內一組組織和儲存庫的支出並分開計費。',
    'New cost center': '新增成本中心',
    '新建 cost center': '新增成本中心',
    '新增 cost center': '新增成本中心',
    'Cost center name': '成本中心名稱',
    'Provide a unique identifier for the cost center.': '請提供成本中心的唯一識別碼。',
    'enterprise teams': '企業團隊',
    'Select enterprise teams': '選取企業團隊',
    'Select the enterprise teams to include in this cost center. You can only add/remove the enterprise teams that you have access to.':
      '選取要納入此成本中心的企業團隊。你只能新增或移除有權存取的企業團隊。',
    'Search enterprise teams': '搜尋企業團隊',
    'No enterprise teams match this search': '沒有符合搜尋條件的企業團隊',
    'Set caps on each cost center so usage stops at the included credits your licenses already cover.':
      '為每個成本中心設定上限，用完授權內含的額度後即停止使用。',
    'AI credit included usage cap': '內含 AI 額度用量上限',
    'Caps included usage at the total AI credits that come with the Copilot licenses attributed to this cost center.':
      '將內含用量上限設為歸屬此成本中心的 Copilot 授權所含的 AI 額度總和。',
    'Create cost center': '建立成本中心',
    'Unable to save cost center with no name': '無法儲存未命名的成本中心',
    'Track spending using budgets': '使用預算追蹤支出',
    'You can create budgets to track your spending on products like Actions and Copilot for an organization, repository, cost center or the entire enterprise.':
      '你可以為組織、儲存庫、成本中心或整個企業建立預算，追蹤 Actions 和 Copilot 等產品的支出。',
    'This is a paid feature and is not included as part of your trial.': '這是付費功能，不包含在試用版中。',
    'Learn more about budgets': '進一步瞭解預算',
    'Billing Cycle': '計費週期',
    'This enterprise is': '此企業',
    'billed monthly': '按月計費',
    'To complete your purchase of GitHub Enterprise, enter your payment information below and click':
      '若要完成 GitHub 企業版購買程序，請在下方輸入付款資訊，然後按一下',
    'Add billing information for your account in order to add shipping information.': '請先為帳戶新增帳單資訊，再新增配送資訊。',
    'Add billing and shipping information for your account in order to add a payment method.':
      '請先為帳戶新增帳單和配送資訊，再新增付款方式。',
    'You are about to remove the billing information for this account.': '你即將移除此帳戶的帳單資訊。',
    'Add an email address to receive billing notifications regarding payments and budget threshold alerts.':
      '新增電子郵件地址以接收付款通知和預算閾值警示。',
    'Email contacts': '電子郵件聯絡人',
    'No marketplace apps installed by any organization yet': '尚無組織安裝市集應用程式',
    'No sponsorships created by any organization yet': '尚無組織建立贊助'
  },
  regexp: [
    [
      new RegExp(
        String.raw`^(${USAGE_SERIES_SOURCE}|[\w.-]+) (${BILLING_FULL_DATE_SOURCE}), Gross: (N/A|\$[\d,.]+) Billed: (N/A|\$[\d,.]+) Discount: (N/A|\$[\d,.]+)\.$`
      ),
      (_, series: string, date: string, gross: string, billed: string, discount: string) =>
        `${usageSeriesName(series)} ${billingDate(date)}，總額：${gross === 'N/A' ? '不適用' : gross} 計費：${billed === 'N/A' ? '不適用' : billed} 折扣：${discount === 'N/A' ? '不適用' : discount}。`
    ],
    [
      new RegExp('^Usage for (' + DATE_SOURCE + ') - (' + DATE_SOURCE + ')\\.$'),
      (_, from: string, to: string) => {
        const start = billingDate(from),
          end = billingDate(to)
        return (!start.includes('年') ? (end.match(/^\d{4}年/)?.[0] ?? '') : '') + start + ' - ' + end + '的使用量。'
      }
    ],
    [
      new RegExp('^((?:Actions (?:Linux|Windows|macOS))|[\\w.-]+(?:/[\\w.-]+)?) (' + BILLING_FULL_DATE_SOURCE + ')$'),
      (_, series: string, date: string) => usageSeriesName(series) + ' ' + billingDate(date)
    ],
    [
      /^none usage grouped by (organizations|repositories|users|products|cost centers|skus)$/,
      (_, group: string) => groupedBy(group) + '的未指派使用量'
    ],
    [/^(\d[\d,]*(?:\.\d+)?) minutes?$/, '$1 分鐘'],
    [/^Showing (\d[\d,]*) of (\d[\d,]*) enterprise teams?$/, '已顯示 $1 個企業團隊，共 $2 個'],
    [/^(\d[\d,]*) (?:active) cost centers?$/, '$1 個使用中的成本中心'],
    [/^(\d[\d,]*) (?:deleted|删除了|已删除|已刪除) cost centers?$/, '$1 個已刪除成本中心'],
    [/^(\d[\d,]*) Enterprise Teams?$/, '$1 個企業團隊'],
    [/^(\d[\d,]*) Repositories$/, '$1 個儲存庫'],
    [/^(\d[\d,]*) Users?$/, '$1 個使用者'],
    [/^Remove ([\w.-]+(?:\/[\w.-]+)?)$/, '移除 $1'],
    [
      /^Cost center '(.+)' saved successfully! Resource updates are processed in the background and may take a few minutes to complete\.$/,
      '成本中心「$1」已儲存！資源更新將在背景處理，可能需要幾分鐘才能完成。'
    ],
    [/^(?:Actions 自定义映像存储|Actions 自訂映像儲存空間)$/, '動作自訂映像儲存空間'],
    [/^(\d[\d,]*(?:\.\d+)?) GiB included Actions custom image storage$/, '包含 $1 GiB 的動作自訂映像儲存空間'],
    [/^(\d{4}) \(All times in UTC\)$/, '$1 年（所有時間均為 UTC）'],

    [new RegExp(`^Effective on: (${DATE_SOURCE})$`), (_, date: string) => `生效日期：${translateDate(date)}`],
    [new RegExp(`^Performed on: (${DATE_SOURCE})$`), (_, date: string) => `操作日期：${translateDate(date)}`],
    [
      /^Based on (\d[\d,]*(?:\.\d+)?) additional AI credits? beyond your included usage across Code Security and Deep Security Research\.$/,
      '依程式碼安全性和深度安全性研究超出內含使用量的 $1 AI 點數計算。'
    ],
    [
      /^Based on (\d[\d,]*(?:\.\d+)?) additional AI credits? beyond your included Secret Protection usage\.$/,
      '依機密保護超出內含使用量的 $1 AI 點數計算。'
    ],
    [/^(?:Added|已添加|已新增) (\d[\d,]*) licenses?$/, '已新增 $1 個授權'],
    [/^(?:Removed|已移除) (\d[\d,]*) licenses?$/, '已移除 $1 個授權'],
    [/^(\d[\d,]*) Enterprise licenses?$/, '$1 個企業版授權'],
    [/^(\$\d[\d,]*(?:\.\d+)?)\/user per month$/, '每位使用者每月 $1'],
    [
      /^Select the (organizations?|组织|組織) to include in this cost center\. You can only add\/remove the \1 that you have access to\.$/,
      '選取要納入此成本中心的組織。你只能新增或移除有權存取的組織。'
    ],
    [
      /^Select the (repositor(?:y|ies)|存储库|儲存庫) to include in this cost center\. You can only add\/remove the \1 that you have access to\.$/,
      '選取要納入此成本中心的儲存庫。你只能新增或移除有權存取的儲存庫。'
    ],
    [/^Showing (\d[\d,]*) of (\d[\d,]*) organizations?$/, '已顯示 $1 個組織，共 $2 個'],
    [/^Showing (\d[\d,]*) of (\d[\d,]*) repositor(?:y|ies)$/, '已顯示 $1 個儲存庫，共 $2 個'],
    [/^Email ([^\s@]+@[^\s@]+) added as a billing recipient\.$/, '已將 $1 新增為帳務通知收件人。'],
    [/^Are you sure you want to remove \(([^\s@]+@[^\s@]+)\) from the billing contacts\?$/, '確定要從帳務聯絡人中移除 $1 嗎？'],
    [/^(\d[\d,]*(?:\.\d+)?) GiB used \/ (\d[\d,]*(?:\.\d+)?) GiB included$/, '已使用 $1 GiB / 內含 $2 GiB'],
    [
      /^Set the resources that will be a part of this cost center\. A maximum of (\d[\d,]*) resources? can be added or removed at a time\.$/,
      '設定此成本中心包含的資源。每次最多可以新增或移除 $1 項資源。'
    ],
    [/^\. ?If you require invoices,$/, '。若需要發票，'],
    [
      /^Primary contacts can['’]t be removed\. Set ?another email contact as primary ?instead\.$/,
      '無法移除主要聯絡人。請先將其他電子郵件聯絡人設為主要聯絡人。'
    ],
    [/^(.+?) \| Cost Centers$/, '$1 | 成本中心'],
    [
      new RegExp(`^Estimated next payment due for the (${DATE_SOURCE}) [-–] (${DATE_SOURCE}) billing cycle\\.$`),
      (_, start: string, end: string) => {
        const from = translateDate(start),
          to = translateDate(end)
        if (!from || !to) return undefined
        const sameYear = !from.includes('年') && to.includes('年')
        return `${sameYear ? to.slice(0, 5) : ''}${from}至${sameYear ? to.slice(5) : to}計費週期的預估下次付款金額。`
      }
    ],
    [new RegExp(`^The next billing date is (${DATE_SOURCE})\\.$`), (_, date: string) => `下次計費日期為 ${translateDate(date)}。`]
  ],
  inline: [
    ['Showing {#} of {#} enterprise team', '已顯示 {#}/{#} 個企業團隊'],
    ['Showing {#} of {#} enterprise teams', '已顯示 {#}/{#} 個企業團隊'],
    ['{#} Enterprise license', '{#} 個企業版授權'],
    ['{#} Enterprise licenses', '{#} 個企業版授權'],
    ['Showing {#} of {#} organizations', '已顯示 {#}/{#} 個組織'],
    ['Showing {#} of {#} organization', '已顯示 {#}/{#} 個組織'],
    ['Added {#} licenses', '已新增 {#} 個授權'],
    ['Added {#} license', '已新增 {#} 個授權'],
    ['Removed {#} licenses', '已移除 {#} 個授權'],
    ['Removed {#} license', '已移除 {#} 個授權'],
    [
      'Select the {} to include in this cost center. You can only add/remove the {} that you have access to.',
      '選取要納入此成本中心的{}。你只能新增或移除有權存取的{}。'
    ],
    ['Email {} added as a billing recipient.', '已將 {} 新增為帳務通知收件人。'],
    ['Are you sure you want to remove ({}) from the billing contacts?', '確定要從帳務聯絡人中移除 {} 嗎？']
  ],
  contextual: [
    ['nav[aria-label="Breadcrumbs"], h1, h2', { 'cost center': '成本中心' }],
    ['td, [role="cell"], [role="gridcell"], [data-testid="list-row"], [data-component="ListItem"]', { system: '系統' }]
  ]
} satisfies PageDictionary
