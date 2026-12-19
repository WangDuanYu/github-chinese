import type { PageDictionary } from '../../core/types'
import { mergeDictionaries, translateDate, DATE_SOURCE } from './helpers'
import securityReports from './enterprise/security'

const severities: Readonly<Record<string, string>> = { critical: '嚴重', high: '高', moderate: '中等', low: '低' }
const funnelFilter =
  '(?:has:patch|severity:(?:critical|high|moderate|low)(?:,(?:critical|high|moderate|low))*|epss_percentage:(?:[<>]=?|=)?\\d+(?:\\.\\d+)?)'
function translateFunnelFilter(value: string): string {
  if (value === 'has:patch') return '有可用修補程式'
  if (value.startsWith('severity:'))
    return (
      '嚴重性：' +
      value
        .slice(9)
        .split(',')
        .map(name => severities[name])
        .join('、')
    )
  return 'EPSS 百分比：' + value.slice('epss_percentage:'.length)
}

/** 组织安全中心复用企业安全图表和动态计数。 */
export default mergeDictionaries(securityReports, {
  scoped: {
    'Average age of open alerts': '未解決警示的平均存在時間',
    'Total open alerts that were reopened during the period': '此期間重新開啟的未解決警示總數',
    'Top 10 repositories and vulnerabilities that pose the biggest impact on your application security.':
      '對應用程式安全影響最大的前 10 個儲存庫和弱點。',
    'SAST vulnerabilities': '靜態應用程式安全測試弱點',
    'Common Weakness Enumerator': '通用弱點列舉',
    'Average age of closed alerts (excludes alerts closed as false positive)': '已關閉警示的平均存在時間（不含以誤判關閉的警示）',
    'Percentage of closed alerts to newly created alerts': '已關閉警示相對於新建警示的百分比',
    'View All Branches CodeQL report': '檢視所有分支的 CodeQL 報告',
    'Total CodeQL vulnerabilities fixed in pull requests before they are merged into the main branch':
      '在拉取請求合併至主分支前修正的 CodeQL 弱點總數',
    'Total CodeQL vulnerabilities fixed with an accepted autofix out of all with a suggested autofix':
      '所有提供自動修正建議的 CodeQL 弱點中透過採用自動修正而修正的總數',
    'Code scanning enabled': '已啟用程式碼掃描',
    'Date Picker': '日期選擇器',
    'Go to previous month': '移至上個月',
    'Go to next month': '移至下個月',
    'Select a start date from the grid.': '從日曆中選擇開始日期。',
    'Select an end date from the grid.': '從日曆中選擇結束日期。',
    'organization settings': '組織設定',
    'Alert trends and insights across your organization.': '組織內的警示趨勢與分析。',
    'Quality dashboard': '品質儀表板',
    Campaigns: '活動',
    'Data from': '資料來自',
    'accessible repositories': '可存取的儲存庫',
    accessible: '可存取',
    'only.': '。',
    'Alerts, security updates': '警示、安全性更新',
    'Alerts, pull request alerts, default setup': '警示、提取要求警示、預設設定',
    'Alerts, push protection': '警示、推送保護',
    Age: '存續時間',
    'To start monitoring Code quality across the repositories in this organization, enable Code quality in your':
      '若要監控此組織各儲存庫的程式碼品質，請在下列位置啟用程式碼品質',
    'organization settings.': '組織設定。',
    'Learn how to enable Code quality.': '了解如何啟用程式碼品質。',
    'Accelerate the remediation of alerts.': '加快修復警示。',
    'No campaigns available': '目前沒有活動',
    'Security campaigns help teams remediate security alerts.': '安全性活動可協助團隊修復安全性警示。',
    'Learn more about security campaigns': '深入了解安全性活動',
    Secrets: '機密',
    'No secrets found': '找不到機密',
    "to view all of this organization's secret alerts.": '以檢視此組織的所有機密警示。',
    'A report of vulnerabilities by Dependabot.': 'Dependabot 弱點報告。',
    'Alert prioritization': '警示優先順序',
    'Most vulnerabilities': '弱點最多',
    'Configure funnel categories': '設定漏斗類別',
    'Configure funnel order': '設定漏斗順序',
    Relationship: '相依關係',
    'Artifact registry URL': '成品登錄庫 URL',
    'Artifact registry': '成品登錄庫',
    Indirect: '間接相依',
    'The percentage of repositories with Dependabot enabled.': '已啟用 Dependabot 的儲存庫百分比。',
    'Repositories enabled (%)': '已啟用的儲存庫 (%)',
    'Dependabot enabled': '已啟用 Dependabot',
    'Security updates enabled': '已啟用安全性更新',
    'The percentage of repositories with at least one code scanning analysis.': '至少有一次程式碼掃描分析的儲存庫百分比。',
    'The percentage of repositories with secret scanning enabled.': '已啟用機密掃描的儲存庫百分比。',
    'Secret scanning enabled': '已啟用機密掃描',
    'Push protection enabled': '已啟用推送保護',
    'Open alert counts across your organization.': '組織內尚未解決的警示數量。'
  },
  inline: [['Data from {} repositories only.', '資料僅來自{}的儲存庫。']],
  regexp: [
    [new RegExp(`^(${funnelFilter})$`), (_, value: string) => translateFunnelFilter(value)],
    [
      new RegExp(`^(Move|Advanced move) (${funnelFilter})$`),
      (_, action: string, value: string) => (action === 'Move' ? '移動' : '進階移動') + translateFunnelFilter(value)
    ],
    [/^Choose period\.\.\. Currently selected: Last (\d+) days$/, '選擇時間範圍... 目前選擇：最近 $1 天'],
    [
      /^Bypass requests (open|approved|rejected|cancelled)$/,
      (_, state: string) => ({ open: '未解決', approved: '已核准', rejected: '已拒絕', cancelled: '已取消' })[state] + '的略過請求'
    ],
    [
      new RegExp(
        `^(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday), (${DATE_SOURCE}) \\((Start of selected range|Inside selected range|End of selected range)\\)$`
      ),
      (_, date: string, state: string) =>
        translateDate(date) +
        '（' +
        { 'Start of selected range': '所選範圍的開始', 'Inside selected range': '在所選範圍內', 'End of selected range': '所選範圍的結束' }[
          state
        ] +
        '）'
    ],
    [
      new RegExp(`^(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday), (${DATE_SOURCE})$`),
      (_, date: string) => translateDate(date)
    ],
    [/^Alerts closed in the last (\d+) days$/, '最近 $1 天關閉的警示'],
    [/^(\d[\d,]*) fixed with Dependabot$/, '透過 Dependabot 修復 $1 則'],
    [/^(\d[\d,]*) manually dismissed$/, '手動解除 $1 則'],
    [/^(\d[\d,]*) auto-dismissed$/, '自動解除 $1 則'],
    [/^View all (NaN|\d[\d,]*) alerts$/, '檢視全部 $1 則警示'],
    [new RegExp(`^as of (${DATE_SOURCE})$`), (_, date: string) => '截至 ' + translateDate(date)]
  ]
}) satisfies PageDictionary
