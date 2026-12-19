import type { PageDictionary } from '../../../core/types'
import { formatDate } from '../helpers'
import { translateDuration } from './pulse'

const METRICS = 'react-app[app-name="copilot-metrics-insights-repo"]'
const MONTHS: Readonly<Record<string, string>> = Object.fromEntries(
  ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month, index) => [
    month,
    formatDate(undefined, index + 1, undefined)
  ])
)
const REVIEW: Readonly<Record<string, string>> = { 'Max review': '最高強度審查', 'Balanced review': '平衡審查', 'Lite review': '輕量審查' }
const CATEGORY: Readonly<Record<string, string>> = {
  Concurrency: '並行性',
  Performance: '效能',
  'Codebase conventions': '程式碼庫慣例',
  'Test coverage': '測試涵蓋率',
  'Discrepancy with pr description': '與 PR 描述不符'
}

/** 存储库洞察概览（/:owner/:repo/insights）：拉取请求吞吐量与 Copilot 代码审查指标。 */
export default {
  attributeRules: [
    [
      `${METRICS} svg.highcharts-root [role="img"]`,
      'aria-label',
      /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec), (No value|[\d,]+(?:\.\d+)?%)\. (Max review|Balanced review|Lite review)\.$/,
      (_, month, value, review) => `${MONTHS[month]}，${value === 'No value' ? '無數值' : value}。${REVIEW[review]}。`
    ],
    [
      `${METRICS} svg.highcharts-root [role="img"]`,
      'aria-label',
      /^(Codebase conventions|Test coverage|Discrepancy with pr description|Concurrency|Performance), ([\d,]+)\. Addressed comments\.$/,
      (_, category, count) => `${CATEGORY[category]}，${count}。已處理的留言。`
    ]
  ],
  static: {
    'Share of Copilot review comments that developers acted on.': '開發人員已處理的 Copilot 審查留言比例。',
    'Share of high-severity comments that developers acted on.': '開發人員已處理的高嚴重性留言比例。',
    'Copilot-reviewed PRs with no later human request for changes.': '經 Copilot 審查後沒有收到人工變更要求的 PR。',
    'PRs that merged without receiving feedback from Copilot.': '未收到 Copilot 意見反應就已合併的 PR。',
    'Change in address rate by review effort, over the last six months.': '過去六個月依審查強度區分的處理率變化。',
    'Top categories of addressed comments for the selected period.': '所選時段內已處理留言的主要類別。',
    'No data is available for this metric in the selected period.': '所選時段內沒有此指標的資料。',
    'Address rate across severity levels.': '不同嚴重性等級的處理率。',
    'Address rate by depth of review effort.': '依審查深度區分的處理率。',
    'Address rate by customization type.': '依自訂類型區分的處理率。',
    'Repository insights': '存放庫見解',
    'Repo insights': '存放庫見解',
    'How efficiently work moves through the repository, measured by pull request throughput and median time to merge.':
      '透過拉取請求輸送量和合併耗時中位數衡量工作在存放庫中的推進效率。',
    'No pull request data to show for this time period.': '此時段內沒有可顯示的拉取請求資料。',
    'How developers act on Copilot code review feedback, across evaluated review comments.':
      '開發人員如何處理評估範圍內的 Copilot 程式碼檢閱留言意見反應。',
    'No Copilot code review data to show for this time period.': '此時段內沒有可顯示的 Copilot 程式碼檢閱資料。',
    'About Copilot code review metrics': '關於 Copilot 程式碼檢閱計量',
    'How to use these insights': '如何使用這些見解',
    'Understand how Copilot code review is working in this repository: how often it reviews pull requests, which feedback developers address, and which comment categories appear most often. Address rate metrics are automated estimates and exclude comments the evaluator could not classify, so treat comparisons as directional rather than causal.':
      '瞭解 Copilot 程式碼檢閱在此存放庫中的運作情形：檢閱拉取請求的頻率、開發人員處理了哪些意見反應，以及最常出現的留言類別。處理率計量為自動估算值，不包含評估工具無法分類的留言，因此比較結果僅可作為趨勢參考而非因果依據。',
    'Learn about Copilot code review': '瞭解 Copilot 程式碼檢閱',
    'Pull request throughput': '拉取請求輸送量',
    'Total PRs merged for the week, with daily breakdown.': '本週合併的 PR 總數，按天細分。',
    'Median time to merge': '合併耗時中位數',
    'Weekly trend for median time taken between opening and merging PRs.': '從建立到合併 PR 所需時間中位數的每週趨勢。'
  },
  scoped: {
    Concurrency: '並行性',
    Performance: '效能',
    'Overall address rate': '整體處理率',
    'Not enough data': '資料不足',
    'High-severity address rate': '高嚴重性處理率',
    'No human follow-up request': '無後續人工變更要求',
    PRs: 'PR',
    'No Copilot-reviewed PRs': '沒有經 Copilot 審查的 PR',
    'Merged without Copilot review': '未經 Copilot 審查即合併',
    'Automatic review is off': '自動審查已關閉',
    'Address rate over time': '處理率趨勢',
    'Max review': '最高強度審查',
    'Balanced review': '平衡審查',
    'Lite review': '輕量審查',
    'Address rate': '處理率',
    'Addressed comments by category': '依類別區分的已處理留言',
    'Error message': '錯誤訊息',
    'Operational implications': '運作影響',
    'Api design': 'API 設計',
    'Best practices': '最佳做法',
    'All other categories': '所有其他類別',
    'Codebase conventions': '程式碼庫慣例',
    'Test coverage': '測試涵蓋率',
    'Discrepancy with pr description': '與 PR 描述不符',
    'Discrepancy with pr…': '與 PR 描述不符',
    'Discrepancy with pr...': '與 PR 描述不符',
    'Addressed comments': '已處理的留言',
    'Addressed comments:': '已處理的留言：',
    'Max review:': '最高強度審查：',
    'Balanced review:': '平衡審查：',
    'Lite review:': '輕量審查：',
    'No data available': '沒有可用資料',
    'Feedback severity': '意見反應嚴重性',
    'Review effort': '審查強度',
    Customization: '自訂',
    Max: '最高',
    Balanced: '平衡',
    Lite: '輕量',
    'Agent skills': '代理技能',
    'Custom instructions': '自訂指令',
    'No customization': '無自訂',
    'No data found': '找不到資料',
    'PRs merged': '已合併的 PR',
    'merged ·': '已合併 ·',
    'PRs merged ·': '個 PR 已合併 ·',
    'PRs merged:': '已合併的 PR：',
    'Merge time (days)': '合併耗時（天）',
    'Median time to merge:': '合併耗時中位數：'
  },
  regexp: [
    [/^([\d,]+(?:\.\d+)?)% of Copilot-reviewed PRs$/, '$1% 的 Copilot 已審查 PR'],
    [/^([\d,]+(?:\.\d+)?)% of merged PRs$/, '$1% 的已合併 PR'],
    [/^([\d,]+) of ([\d,]+) comments$/, '$2 則留言中的 $1 則'],
    // 图表说明的两个数字可能在同一文本节点，也可能分别在 span 中。
    [
      /^(?:([\d,]+) )?PRs? merged · ([\d,]+) opened$/,
      (_, merged, opened) => `${merged ? `${merged} ` : ''}個 PR 已合併 · ${opened} 個已建立`
    ],
    [/^PR merged · ([\d,]+)$/, '已合併的 PR · $1'],
    [/^PRs merged: ([\d,]+)$/, '已合併的 PR：$1'],
    [/^Median time to merge: ([\d,]+(?:\.\d+)?) days?$/, (_, amount) => `合併耗時中位數：${translateDuration(amount, 'day')}`],
    // 提示框的耗时在独立 strong 中，保留小数精度。
    [/^([\d,]+(?:\.\d+)?) days?$/, (_, amount) => translateDuration(amount, 'day')]
  ],
  // 懸浮框的月份獨立於橫軸；僅在此官方指標應用程式的 Highcharts 提示框中譯出。
  contextual: [[`${METRICS} svg.highcharts-root .highcharts-tooltip`, MONTHS]],
  inline: [
    ['{} of Copilot-reviewed PRs', '{} 的 Copilot 已審查 PR'],
    ['{} of merged PRs', '{} 的已合併 PR']
  ]
} satisfies PageDictionary
