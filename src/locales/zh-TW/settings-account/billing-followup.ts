import type { PageDictionary } from '../../../core/types'
import { groupedBy } from './billing'

const NUMBER = '((?:\\d{1,3}(?:,\\d{3})+|\\d+)(?:\\.\\d+)?)'
const GROUP = '(?:[Pp]roducts?|SKUs?|skus?|[Rr]epositor(?:y|ies)|[Mm]odels?|[Oo]rganizations?|[Uu]sers?|[Cc]ost centers?)'
const MONTH_LABELS: Readonly<Record<string, string>> = {
  Jan: '1月',
  January: '1月',
  Feb: '2月',
  February: '2月',
  Mar: '3月',
  March: '3月',
  Apr: '4月',
  April: '4月',
  May: '5月',
  Jun: '6月',
  June: '6月',
  Jul: '7月',
  July: '7月',
  Aug: '8月',
  August: '8月',
  Sep: '9月',
  Sept: '9月',
  September: '9月',
  Oct: '10月',
  October: '10月',
  Nov: '11月',
  November: '11月',
  Dec: '12月',
  December: '12月'
}

/** 帳務使用量、單位與電子郵件警示補漏；保留數值精度及儲存庫識別。 */
export default {
  static: {
    'Get AI Usage Report': '取得 AI 使用量報告',
    'AI credits included with your plan, reset monthly. Enable additional usage to continue with pay-as-you-go credits once your run out of your included usage.':
      '方案包含的 AI 點數每月重設。啟用額外使用量，在所含使用量用盡後繼續使用隨用隨付的點數。',
    'Additional usage budget': '額外使用量預算',
    'Cap your maximum spend on additional pay-as-you-go usage when you run out of AI credits included with your plan.':
      '為方案包含的 AI 點數用盡後的額外隨用隨付使用量設定最高支出限額。',
    'Entering amount as $0 disables additional usage': '將金額設為 $0 會停用額外使用量',
    'Code Security AI Credits': '程式碼安全性 AI 點數',
    'Included usage:': '包含的使用量：',
    'Overage:': '超額：',
    'Daily usage': '每日使用量',
    'Monthly usage': '每月使用量',
    '(All times in UTC)': '（所有時間均為 UTC）',
    'Accessing historical usage': '查看歷史使用量',
    'GitHub now uses': 'GitHub 現已使用',
    'to track Copilot usage. Your past usage in premium request units for the selected timeframe is available via the AI usage report.':
      '來追蹤 Copilot 使用量。所選時間範圍內以進階請求單位計量的歷史使用量，可透過 AI 使用量報告查看。',
    'Turn on included usage email alerts': '開啟包含的使用量電子郵件警示',
    'Turn off included usage email alerts': '關閉包含的使用量電子郵件警示',
    'This includes Actions, Git LFS, Packages, and Sandbox': '包含動作、Git LFS、套件和沙箱',
    'Email alerts will be sent when included usage reaches 90% and 100%.': '包含的使用量達到 90% 和 100% 時將傳送電子郵件警示。',
    'Email alerts will no longer be sent when included usage reaches 90% and 100%.':
      '包含的使用量達到 90% 和 100% 時將不再傳送電子郵件警示。',
    'No budgets to show': '沒有可顯示的預算'
  },
  inline: [
    ['{} minutes', '{} 分鐘'],
    ['{} gigabyte-hours', '{} GB·小時'],
    ['{} ai-units', '{} AI 單位'],
    ['{} hours', '{} 小時'],
    ['{} gigabyte-months', '{} GB·月']
  ],
  contextual: [
    [
      'react-app[app-name="billing-app"]',
      {
        Category: '類別',
        Spend: '支出',
        Month: '月',
        Months: '月'
      }
    ],
    [
      // 图表数据表格通过 Portal 挂在 billing-app 之外，仅翻译列标题，保留模型名称。
      'body:has(react-app[app-name="billing-app"]) #__primerPortalRoot__ [data-component="Dialog"][role="dialog"] [data-component="Table.Container"][class*="ChartCardTableContainer__"] th[data-component="Table.Header"][scope="col"]',
      { Category: '類別' }
    ],
    [
      'react-app[app-name="billing-app"] svg.highcharts-root .highcharts-xaxis-labels, react-app[app-name="billing-app"] [data-testid="usage-table"] [data-testid="identifier-td"]',
      MONTH_LABELS
    ],
    [
      // 每月使用情况的悬浮提示将月份放在 foreignObject 中，不属于坐标轴或数据表格。
      'react-app[app-name="billing-app"]:has(button[data-telemetry-action="billing.ai_usage.view_time"][aria-pressed="true"]) svg.highcharts-root .highcharts-tooltip foreignObject > div > div:first-child',
      MONTH_LABELS
    ],
    [
      // 图表数据表格通过 Portal 挂到 billing-app 外；仅月份视图的行标题属于日期，不处理模型分类。
      'body:has(react-app[app-name="billing-app"]):has(button[data-telemetry-action="billing.ai_usage.view_time"][aria-pressed="true"]) #__primerPortalRoot__ [data-component="Dialog"][role="dialog"] [data-component="Table.Container"][class*="ChartCardTableContainer__"] table[data-component="Table"] th[data-component="Table.Cell"][scope="row"][role="rowheader"]',
      MONTH_LABELS
    ]
  ],
  regexp: [
    [new RegExp('^' + NUMBER + ' minutes?$'), '$1 分鐘'],
    [new RegExp('^' + NUMBER + ' hours?$'), '$1 小時'],
    [new RegExp('^' + NUMBER + ' gigabyte-hours?$'), '$1 GB·小時'],
    [new RegExp('^' + NUMBER + ' gigabyte-months?$'), '$1 GB·月'],
    [new RegExp('^' + NUMBER + ' ai-units?$'), '$1 AI 單位'],
    [new RegExp('^' + NUMBER + ' compute-sec$'), '$1 運算秒'],
    [new RegExp('^' + NUMBER + ' GB-sec$'), '$1 GB·秒'],
    [/^\/ (\$\d[\d,]*(?:\.\d+)?) budget$/, '/ $1 預算'],
    [/^(\d{4}) \(All times in UTC\)$/, '$1年（所有時間均為 UTC）'],
    [new RegExp('^' + NUMBER + ' credits?$'), '$1 點數'],
    [new RegExp('^' + NUMBER + ' GB-months?$'), '$1 GB·月'],
    [/^Actions (Linux|Windows|macOS) (\d+)-core usage$/, '動作 $1 $2 核心使用量'],
    [
      new RegExp('^([A-Za-z0-9][A-Za-z0-9-]*/[A-Za-z0-9_.-]+) usage grouped by (' + GROUP + ')$'),
      (_, repository, group) => groupedBy(group) + '的 ' + repository + ' 使用量'
    ]
  ]
} satisfies PageDictionary
