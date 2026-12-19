import { DATE_SOURCE, translateDate } from '../helpers'
import type { PageDictionary } from '../../../core/types'

// 同时保留筛选框提示中两种拼写的原始查询值。
const dismissalReasons =
  '無暇修正 (no-bandwidth)、風險可容忍 (tolerable-risk)、不準確 (inaccurate)、未使用 (not-used)、已修正 (fixed)、已自動解除 (auto-dismissed)'

export const epssHints = {
  'CVE exploitation likelihood. n, >n, <n, >=n, <=n, or range n.n, where n is a number from 0.0 to 1.0 (New)':
    'CVE 遭利用的可能性。輸入 n、>n、<n、>=n、<=n 或範圍 n.n，其中 n 為 0.0 到 1.0 之間的數字（新增）',
  'CVE exploitation likelihood. n, >n, <n, >=n, <=n, or range n..n, where n is a number from 0.0 to 1.0 (New)':
    'CVE 遭利用的可能性。輸入 n、>n、<n、>=n、<=n 或範圍 n..n，其中 n 為 0.0 到 1.0 之間的數字（新增）',
  'CVE exploitation likelihood. `n`, `>n`, `<n`, `>=n`, `<=n`, or range `n..n`, where `n` is a number from 0.0 to 1.0 (New)':
    'CVE 遭利用的可能性。輸入 `n`、`>n`、`<n`、`>=n`、`<=n` 或範圍 `n..n`，其中 `n` 為 0.0 到 1.0 之間的數字（新增）'
}

export const alertFilterDescriptions: Readonly<Record<string, string>> = {
  ...epssHints,
  'fix-started, no-bandwidth, tolerable-risk, inaccurate, not-used, fixed, auto-dismissed': '已開始修正 (fix-started)、' + dismissalReasons,
  'fx-started, no-bandwidth, tolerable-risk, inaccurate, not-used, fixed, auto-dismissed': '已開始修正 (fx-started)、' + dismissalReasons,
  'critical, high, moderate, low': '重大 (critical)、高 (high)、中 (moderate)、低 (low)',
  'package-name': '套件名稱',
  'ecosystem-name': '生態系統名稱',
  'most-important, newest, oldest, severity, manifest-path, package-name, epss-percentage':
    '最重要 (most-important)、最新 (newest)、最早 (oldest)、嚴重性 (severity)、資訊清單路徑 (manifest-path)、套件名稱 (package-name)、EPSS 百分比 (epss-percentage)',
  'open, closed': '未解決 (open)、已關閉 (closed)',
  'patch, deployment': '修補程式 (patch)、部署 (deployment)',
  'runtime, development': '執行階段 (runtime)、開發 (development)',
  'direct, transitive': '直接相依 (direct)、間接相依 (transitive)',
  'reachable, potentially-reachable, unreachable, unavailable':
    '可達 (reachable)、可能可達 (potentially-reachable)、無法到達 (unreachable)、無法使用 (unavailable)',
  'team-name': '團隊名稱',
  'topic-name': '主題名稱',
  'filter by assignee': '依負責人篩選',
  'open_source, innersource': '開放原始碼 (open_source)、內部開源 (innersource)',
  'org-name': '組織名稱',
  'repo-name': '儲存庫名稱',
  'artifact-registry-url': '成品登錄庫網址',
  'artifact-registry': '成品登錄庫',
  'runtime-risk': '執行階段風險'
}

/** 企业安全概览、扫描指标、覆盖范围和风险。 */
export default {
  scoped: {
    Total: '總計',
    'Number of alerts': '警示數量',
    'Number of open alerts': '未解決的警示數',
    day: '天',
    days: '天',
    'Net alert activity': '警示淨變化',
    'Data unavailable': '資料無法使用',
    'No data exists for this metric with the given filters.': '目前篩選條件下沒有此指標的資料。',
    'AI Scan findings with an accepted autofix out of all findings with a suggested autofix':
      '所有提供自動修正建議的 AI 掃描問題中已採用自動修正的問題',
    'Organization repositories are only shown for organizations where you have permissions to fully manage code security.':
      '僅顯示你有權完整管理程式碼安全性的組織中的儲存庫。',
    'Repositories are shown only for organizations where you are an owner or security manager.':
      '僅顯示你擔任擁有者或安全性管理員的組織中的儲存庫。',
    'Secret scanning alerts are shown only for organizations where you are an owner or security manager.':
      '僅顯示你擔任擁有者或安全性管理員的組織中的機密掃描警示。',
    'No managed organizations.': '沒有可管理的組織。',
    'Only repositories where you have access to manage security products are shown on this page.':
      '此頁僅顯示你有權管理安全性產品的儲存庫。',
    'Learn more about viewing the coverage page': '深入瞭解如何檢視涵蓋範圍頁面',
    'Only repositories in organizations you can manage are shown on this page.': '此頁僅顯示你可以管理的組織中的儲存庫。',
    'Learn more about viewing the risk page': '深入瞭解如何檢視風險頁面',
    'Trends of security feature enablement across your enterprise.': '企業內安全性功能的啟用趨勢。',

    'Net resolve rate': '淨解決率',
    'Alert activity': '警示活動',
    'CodeQL alerts on pull requests': '拉取請求中的 CodeQL 警示',
    'CodeQL alerts fixed in pull requests': '在拉取請求中修正的 CodeQL 警示',
    'CodeQL pull request alerts fixed with autofix suggestions': '透過自動修正建議修正的 CodeQL 拉取請求警示',
    'AI Scan findings on pull requests': 'AI 掃描在拉取請求中發現的問題',
    'AI Scan findings': 'AI 掃描發現的問題',
    'AI Scan findings resolved': '已解決的 AI 掃描問題',
    'AI Scan findings with accepted autofix': '已採用自動修正的 AI 掃描問題',
    'Security center views navigation': '安全中心檢視導覽',
    Chart: '圖表',
    'Age of alerts': '警示存在時間',
    'Reopened alerts': '重新開啟的警示',
    'Secrets bypassed': '已略過的機密',
    'Impact analysis': '影響分析',
    'No code scanning alerts found': '找不到程式碼掃描警示',
    'There aren’t any secrets found yet': '尚未發現任何機密',
    'Search all repository coverages': '搜尋所有儲存庫的涵蓋範圍',
    'Search all repository risks': '搜尋所有儲存庫的風險',
    'Code scanning pull requests': '拉取請求程式碼掃描',
    Enablement: '啟用狀況',
    Licenses: '授權',
    enabled: '已啟用',
    'not enabled': '未啟用',
    affected: '受影響',
    unaffected: '未受影響',
    alerts: '則警示',
    'Most bypassed secret types': '略過次數最多的機密類型',
    'Repositories with most secrets bypassed': '略過機密保護次數最多的儲存庫',
    'Secret Scanning': '機密掃描',
    Metrics: '指標',
    Coverage: '涵蓋範圍',
    Risk: '風險',
    'Enablement Trends': '啟用趨勢',
    'Code Scanning Pull Requests': '拉取請求程式碼掃描',
    'Alert trends and insights across your enterprise.': '企業內的警示趨勢和分析。',
    'CodeQL: rule': 'CodeQL：規則',
    'Dependabot: ecosystem': 'Dependabot：生態系統',
    'Dependabot: package': 'Dependabot：套件',
    'Dependabot: scope': 'Dependabot：範圍',
    'Secret scanning: bypassed': '機密掃描：已繞過',
    'Secret scanning: provider': '機密掃描：提供者',
    'Secret scanning: secret type': '機密掃描：機密類型',
    'Secret scanning: validity': '機密掃描：有效性',
    'Third-party: rule': '第三方：規則',
    'All GitHub tools': '所有 GitHub 工具',
    'All third-party tools': '所有第三方工具',
    Detection: '偵測',
    Remediation: '修復',
    Prevention: '預防',
    'Open alerts over time': '未解決警示數量趨勢',
    'Add a repository to start scanning with Advanced Security': '新增儲存庫以開始使用進階安全性掃描',
    'Advanced Security finds and prevents security vulnerabilities in your code. To put it to work, create a repository or':
      '進階安全性能找出並預防程式碼中的安全性漏洞。請建立儲存庫或',
    'fork a demo repository': '分叉示範儲存庫',
    'to start scanning.': '以開始掃描。',
    'Learn more about Advanced Security': '進一步瞭解進階安全性',
    'Closed alerts over time': '已關閉警示數量趨勢',
    'Prevented vs. Introduced': '已阻擋與已引入的漏洞比較',
    'All data is in UTC (GMT) time.': '所有資料都使用 UTC（GMT）時間。',
    'Date range...': '日期範圍...',
    "Dependabot alerts track security vulnerabilities that apply to your repositories' dependencies. As alerts are created, they’ll appear here.":
      'Dependabot 警示會追蹤影響儲存庫相依性的安全性漏洞。建立的警示會顯示在這裡。',
    'Filter by team': '依團隊篩選',
    'No matching teams': '沒有符合的團隊',
    Reachability: '可達性',
    'Filter by reachability': '依可達性篩選',
    Unreachable: '無法到達',
    'Reachability unavailable': '沒有可用的可達性資訊',
    'Add a repository with code to an organization to see code scanning alerts.':
      '將含有程式碼的儲存庫新增至組織，即可查看程式碼掃描警示。',
    'Start by adding a repository to an organization and pushing code. Code scanning will automatically check for security vulnerabilities and help you find and fix issues early.':
      '請先在組織中新增儲存庫並推送程式碼。程式碼掃描會自動檢查安全性漏洞，協助你及早發現並修復問題。',
    'Add a repository to an organization': '將儲存庫新增至組織',
    'Read more on code scanning': '進一步瞭解程式碼掃描',
    'Add a repository with code to an organization to see secret scanning alerts.':
      '將含有程式碼的儲存庫新增至組織，即可查看機密掃描警示。',
    'Start by adding a repository to an organization and pushing code. Secret scanning will automatically check for security vulnerabilities and help you find and fix issues early.':
      '請先在組織中新增儲存庫並推送程式碼。機密掃描會自動檢查安全性漏洞，協助你及早發現並修復問題。',
    'Read more on secret scanning': '進一步瞭解機密掃描',
    'Code scanning on pull requests': '拉取請求中的程式碼掃描',
    'A report of vulnerabilities prevented by CodeQL and AI Scan, caught in pull requests that have been merged to all protected branches.':
      '這份報告彙整合併至各受保護分支的拉取請求中，由 CodeQL 和 AI 掃描找出並阻擋的漏洞。',
    'Alert state': '警示狀態',
    'CodeQL: Autofix status': 'CodeQL：自動修正狀態',
    Accepted: '已接受',
    'Not suggested': '未提供建議',
    'Alerts found': '找到的警示',
    'Total CodeQL alerts created in pull requests merged to all protected branches':
      '合併至所有受保護分支的拉取請求中建立的 CodeQL 警示總數',
    'Copilot Autofix suggestions': 'Copilot 自動修正建議',
    'Alerts fixed': '已修復的警示',
    'Alerts in pull requests': '拉取請求中的警示',
    State: '狀態',
    'Try modifying your filters to see the security impact on your organization.': '請試著調整篩選條件，查看對組織安全性的影響。',
    'Alerts fixed with autofix suggestions': '採用自動修正建議修復的警示',
    'Total alerts fixed with an accepted autofix out of all with a suggested autofix': '收到自動修正建議後採用建議修復的警示總數',
    'Most prevalent rules': '最常觸發的規則',
    'Remediation rates': '修復率',
    'Percentage of alerts with an available autofix suggestion that were remediated compared to those without an autofix suggestion.':
      '比較有自動修正建議與沒有建議的警示修復率。',
    'With autofix': '有自動修正建議',
    'Without autofix': '無自動修正建議',
    'Alert remediation rate (%)': '警示修復率（%）',
    'Mean time to remediate': '平均修復時間',
    'Average age of closed alerts (excludes alerts closed as false positives)': '已關閉警示的平均存續時間（不含因誤報而關閉的警示）',
    'Alert remediation time (hours)': '警示修復時間（小時）',
    'Total findings': '發現的問題總數',
    'AI Scan findings in pull requests': 'AI 掃描在拉取請求中發現的問題',
    'Findings with Autofix suggestions': '有自動修正建議的問題',
    'Findings resolved before merge': '合併前解決的問題',
    'Outcomes of findings with an Autofix suggestion': '有自動修正建議的問題處理結果',
    'Autofix applied': '已套用自動修正',
    'Merged unresolved': '合併時仍未解決',
    'Share of findings with an Autofix suggestion (%)': '有自動修正建議的問題比例（%）',
    'Outcomes of findings without an Autofix suggestion': '無自動修正建議的問題處理結果',
    'Fix applied': '已套用修正',
    'Share of findings without an Autofix suggestion (%)': '無自動修正建議的問題比例（%）',
    'Security coverage': '安全防護涵蓋範圍',
    'Security tool adoption across your organization.': '組織內安全性工具的採用情形。',
    'of repositories protected': '的儲存庫受到保護',
    Alerts: '警示',
    'Security updates': '安全性更新',
    'Pull request alerts': '拉取請求警示',
    'No repositories found.': '找不到儲存庫。',
    'Repository name': '儲存庫名稱',
    'clearing current search filters': '清除目前的搜尋篩選條件',
    'Enablement trends': '啟用趨勢',
    'Trends of security feature enablement across your organization.': '組織內安全性功能的啟用趨勢。',
    'Security risk': '安全性風險',
    'Open alert counts across your enterprise.': '企業內未解決的警示數量。',
    'of repositories affected': '的儲存庫受到影響',
    'Bypassed secrets': '繞過保護的機密',
    'Bypass requests': '繞過請求',
    requests: '個請求',
    'Mean time to response': '平均回應時間',
    minutes: '分鐘',
    'Average time to respond to bypass requests': '回應繞過請求的平均時間',
    Blocks: '阻擋次數',
    'All secrets pushed, including secrets bypassed and secrets fixed on block. Only secrets bypassed create alerts.':
      '推送涉及的所有機密，包含繞過保護的機密及遭阻擋後修正的機密。只有繞過保護的機密才會觸發警示。',
    'Most blocked secret types': '最常遭阻擋的機密類型',
    'No data': '沒有資料',
    'Try modifying your filters or clear your search.': '請試著調整篩選條件或清除搜尋內容。',
    'Repositories with most pushes blocked': '推送遭阻擋次數最多的儲存庫',
    Bypasses: '繞過次數',
    'Secrets pushed and bypassed. A user allowed this secret to be pushed and the secret was exposed in a repository.':
      '繞過保護後推送的機密。使用者允許推送此機密，導致機密在儲存庫中外洩。',
    'Bypass reason distribution': '繞過原因分布'
  },
  contextual: [
    // 限定在筛选建议的说明行，保留查询值和同名软件包。
    [
      ':is([role="listbox"] [role="option"], [data-target="query-builder.resultsList"] [role="option"], [data-telemetry-action="shared.filter.select_suggestion"]) ' +
        ':is([data-component="ActionList.Description"], [data-component="ActionList.Item.Description"], .QueryBuilder-ListItem-trailing, .ActionListItem-description, [class*="description__"])',
      alertFilterDescriptions
    ],
    [
      'th, [role="columnheader"], [role="grid"], [class*="DayOfWeek"], [class*="Weekday"]',
      {
        Su: '日',
        Mo: '一',
        Tu: '二',
        We: '三',
        Th: '四',
        Fr: '五',
        Sa: '六'
      }
    ]
  ],
  regexp: [
    [
      new RegExp('^(' + DATE_SOURCE + ') - (' + DATE_SOURCE + ')$'),
      (_, from: string, to: string) => translateDate(from) + ' - ' + translateDate(to)
    ],
    [/^< (\d[\d,]*) days$/, '少於 $1 天'],
    [/^(\d[\d,]*)\+ days$/, '$1 天以上'],
    [/^(\d[\d,]*) - (\d[\d,]*) days$/, '$1 - $2 天'],
    [/^(\d+(?:\.\d+)?%) enabled$/, '已啟用 $1'],
    [/^(\d+(?:\.\d+)?%) of pull request alerts have an autofix suggestion$/, '拉取請求中有 $1 的警示有自動修正建議'],
    [/^(\d+(?:\.\d+)?%) of alerts detected in pull requests were fixed$/, '拉取請求中偵測到的警示有 $1 已修復'],
    [/^of (\d[\d,]*)$/, '共 $1 項'],
    [/^(\d+(?:\.\d+)?%) of AI Scan findings have an Autofix suggestion$/, 'AI 掃描發現的問題中有 $1 有自動修正建議'],
    [/^(\d+(?:\.\d+)?%) of findings were resolved$/, '已解決 $1 的問題'],
    [/^(\d[\d,]*) total findings? with an Autofix suggestion$/, '共有 $1 個問題有自動修正建議'],
    [/^(\d[\d,]*) total findings? without an Autofix suggestion$/, '共有 $1 個問題沒有自動修正建議'],
    [/^(\d[\d,]*) enabled$/, '$1 個已啟用'],
    [/^(\d[\d,]*) not enabled$/, '$1 個未啟用'],
    [/^(\d[\d,]*) affected$/, '$1 個受影響'],
    [/^(\d[\d,]*) unaffected$/, '$1 個未受影響'],
    [/^(\d[\d,]*) alerts?$/, '$1 則警示'],
    [/^(\d[\d,]*) secrets? blocked successfully$/, '已成功阻擋推送 $1 個機密']
  ]
} satisfies PageDictionary
