import type { PageDictionary } from '../../../core/types'
import {
  DEPENDABOT_FILTER_SUGGESTION_SELECTOR,
  DEPENDABOT_FIXED_PACKAGE_LABEL_SELECTOR,
  DEPENDABOT_RESOLUTION_LABEL_SELECTOR
} from '../../dependabot-selectors'

/** 列表条目的动作（后接 <relative-time>）：警示的 opened 同议题作「建立」，dismiss 作「解除」，fix 作「修正」 */
const LIST_ACTION: Readonly<Record<string, string>> = {
  opened: '建立於',
  fixed: '修正於',
  dismissed: '解除於',
  'auto-dismissed': '自動解除於',
  closed: '關閉於',
  reopened: '重新開啟於'
}

const REACHABILITY: Readonly<Record<string, string>> = {
  Reachable: '可達',
  'Potentially reachable': '可能可達',
  Unreachable: '不可達',
  Unavailable: '無法取得'
}

/** 高级筛选限定符与搜索建议的界面名称；真实查询键、限定符值保持英文。 */
const FILTER_LABEL: Readonly<Record<string, string>> = {
  Relationship: '關係',
  Assignee: '負責人',
  'EPSS percentage': 'EPSS 百分比',
  Topic: '主題',
  'Vulnerability scope': '漏洞範圍',
  Has: '有',
  Text: '文字',
  Exclude: '排除'
}

/** 進階篩選器對話方塊中的運算子、值類型與篩選建議；查詢語法與值本身不在此表中。 */
const ADVANCED_FILTER_LABEL: Readonly<Record<string, string>> = {
  Text: '文字',
  'Filter values': '篩選值',
  'is one of': '是下列其中之一',
  'is not one of': '不是下列其中之一',
  is: '是',
  'is not': '不是',
  'equal to': '等於',
  'greater than': '大於',
  'greater than or equal to': '大於或等於',
  'less than': '小於',
  'less than or equal to': '小於或等於',
  between: '介於',
  Patch: '修補程式',
  'No assignee': '無負責人',
  'Has assignee': '有負責人'
}

/** 删除提示包含限定符、内部运算符名和原始值；只改写已知的界面名称。 */
const FILTER_FIELDS: Readonly<Record<string, string>> = {
  ...FILTER_LABEL,
  Is: '是',
  No: '無',
  Package: '套件',
  Ecosystem: '生態系統',
  Manifest: '資訊清單',
  Severity: '嚴重性',
  Scope: '範圍',
  'Closed as': '關閉原因',
  Location: '位置',
  Provider: '提供者',
  Resolution: '處理結果',
  'Secret Type': '機密類型',
  Validity: '有效性',
  Bypassed: '已略過',
  Campaign: '活動',
  Sort: '排序'
}

const FILTER_OPERATORS: Readonly<Record<string, string>> = {
  IsOneOf: '是下列其中之一',
  IsNotOneOf: '不是下列其中之一',
  Is: '是',
  IsNot: '不是',
  EqualTo: '等於',
  GreaterThan: '大於',
  GreaterThanOrEqualTo: '大於或等於',
  LessThan: '小於',
  LessThanOrEqualTo: '小於或等於',
  Between: '介於'
}

function filterName(map: Readonly<Record<string, string>>, name: string): string {
  return Object.hasOwn(map, name) ? map[name]! : name
}

function filterDescription(description: string): string {
  const match = /^([^,]+), ([^,]+),(.*)$/.exec(description)
  if (!match) return description
  const [, field, operator, value] = match
  return `${filterName(FILTER_FIELDS, field!)}，${filterName(FILTER_OPERATORS, operator!)}，${value}`
}

/** 搜索建议的读屏说明；只维护当前语言的译文。 */
const FILTER_SUGGESTION_ARIA = [
  ['Relationship, Filter, Filter by the dependency relationship', '關係，篩選器，依相依關係篩選'],
  [
    'EPSS percentage, Filter, Filter by the likelihood that a vulnerability will be exploited',
    'EPSS 百分比，篩選器，依漏洞遭利用的可能性篩選'
  ],
  ['Assignee, Filter, The assignee of the item', '負責人，篩選器，項目的負責人'],
  ['Topic, Filter, Filter by repository topic', '主題，篩選器，依儲存庫主題篩選'],
  [
    'Vulnerability scope, Filter, Filter by the repository visibility associated with the vulnerability',
    '漏洞範圍，篩選器，依與漏洞相關聯的儲存庫可見度篩選'
  ],
  ['Exclude', '排除']
] as const

/**
 * Dependabot 警报：列表（筛选、提示、停用 / 重新整理状态）、详情（React 局部组件）、
 * 解除原因、可达性分析、安全更新。
 * 筛选框自动补全里的取值提示（fix-started, no-bandwidth… / package-name 等）是要输入的筛选值，不翻译。
 * 术语：dismiss（警示）→ 解除，fix → 修正，manifest → 資訊清單，lockfile → 鎖定檔，ecosystem → 生態系，
 * transitive / direct dependency → 間接 / 直接相依項目，reachability → 可達性，reach（动词）→ 觸及，
 * registry → 登錄庫，production → 正式環境，runtime → 執行階段，snooze → 延後，patch → 修補程式。
 */
export default {
  ignore: [DEPENDABOT_FIXED_PACKAGE_LABEL_SELECTOR],
  attributeRules: FILTER_SUGGESTION_ARIA.map(
    ([source, tw]) => [DEPENDABOT_FILTER_SUGGESTION_SELECTOR, 'aria-label', new RegExp(`^${source}$`), tw] as const
  ),
  static: {
    // 列表
    'Search all Dependabot alerts': '搜尋所有 Dependabot 警示',
    'Search Dependabot alerts': '搜尋 Dependabot 警示',
    'Search or filter alerts': '搜尋或篩選警示',
    'No open alerts': '沒有未解決的警示',
    'No closed alerts': '沒有已關閉的警示',
    'There are no closed Dependabot alerts for this repository.': '此儲存庫沒有已關閉的 Dependabot 警示。',
    'There are no open Malware alerts for this repository.': '此儲存庫沒有未解決的惡意軟體警示。',
    'There are no closed Malware alerts for this repository.': '此儲存庫沒有已關閉的惡意軟體警示。',
    'Dependabot could not run Bun to update your dependencies due to a configuration error':
      'Dependabot 因設定錯誤而無法執行 Bun 更新相依性',
    'Please review your Bun setup. Dependabot encountered the following error when running it:':
      '請檢查 Bun 設定。Dependabot 執行 Bun 時遇到下列錯誤：',
    'There are no open Dependabot alerts for this repository.': '此儲存庫沒有未解決的 Dependabot 警示。',
    Manifest: '資訊清單',
    'Manifest path': '資訊清單路徑',
    'Most important': '最重要',
    Runtime: '執行階段',
    'Patch available': '有修補程式',
    'Vulnerable function': '有漏洞的函式',
    Reachable: '可達',
    'Potentially reachable': '可能可達',
    '• Detected in': '• 偵測於',
    'Detected in': '偵測於',
    'Alert settings': '警示設定',
    'Manage repository vulnerability settings': '管理儲存庫漏洞設定',
    'Manage account notification settings': '管理帳號通知設定',
    'Manage account notifications': '管理帳號通知',
    'Manage Advanced Security': '管理進階安全性',
    'More Dependabot options': '更多 Dependabot 選項',
    'Manage Dependabot rules': '管理 Dependabot 規則',
    'Dependabot rules': 'Dependabot 規則',
    'Auto-triage rules': '自動分類規則',
    'Refresh Dependabot alerts': '重新整理 Dependabot 警示',
    "Reprocess your project's current dependency files.": '重新處理專案目前的相依性檔案。',
    'Reprocess your project’s current dependency files.': '重新處理專案目前的相依性檔案。',
    'Refresh queued, it may take several minutes to see changes reflected in your alerts.':
      '已排入重新整理佇列，警示可能需要幾分鐘才會反映變更。',
    'Refreshed recently, available again in about 1 hour.': '最近已重新整理，約 1 小時後可再次重新整理。',
    'Welcome to Dependabot alerts!': '歡迎使用 Dependabot 警示！',
    "Dependabot alerts track security vulnerabilities that apply to your repository's dependencies.":
      'Dependabot 警示會追蹤影響儲存庫相依項目的安全性漏洞。',
    'Dependabot alerts track security vulnerabilities that apply to your repository’s dependencies.':
      'Dependabot 警示會追蹤影響儲存庫相依項目的安全性漏洞。',
    "Dependabot alerts track security vulnerabilities that apply to your repository's dependencies. As alerts are created, they’ll appear here.":
      'Dependabot 警示會追蹤影響儲存庫相依項目的安全性漏洞。警示建立後會顯示在這裡。',
    "Dependabot alerts track security vulnerabilities that apply to your repository's dependencies. As alerts are created, they'll appear here.":
      'Dependabot 警示會追蹤影響儲存庫相依項目的安全性漏洞。警示建立後會顯示在這裡。',
    'Dependabot alerts track security vulnerabilities that apply to your repository’s dependencies. As alerts are created, they’ll appear here.':
      'Dependabot 警示會追蹤影響儲存庫相依項目的安全性漏洞。警示建立後會顯示在這裡。',

    // 未启用：To receive …, you must first enable Dependabot alerts in <this repository’s settings>.
    'Dependabot alerts are disabled.': 'Dependabot 警示已停用。',
    'To receive Dependabot alerts, you must first enable Dependabot alerts in':
      '若要接收 Dependabot 警示，必須先啟用 Dependabot 警示，前往',
    'Malware alerts are disabled.': '惡意軟體警示已停用。',
    'To receive Malware alerts, you must first enable Malware alerts in': '若要接收惡意軟體警示，必須先啟用惡意軟體警示，前往',
    'this repository’s settings': '此儲存庫的設定',
    "this repository's settings": '此儲存庫的設定',

    // 自动解除、自动分类横幅
    'Ignore the false alarms': '忽略誤報',
    'To help you focus on the alerts that matter, Dependabot now proactively dismisses low impact alerts. These alerts may only have limited effects (e.g. long-running builds or tests) or are unlikely to be exploitable.':
      '為了協助你專注於重要的警示，Dependabot 現在會主動解除低影響的警示。這些警示可能影響有限（例如建置或測試執行時間較長），或不太可能被利用。',
    'learn more about auto-dismissing alerts.': '瞭解自動解除警示。',
    'Auto-triage your alerts': '自動分類警示',
    'Control how Dependabot opens pull requests, ignores false positives and snoozes alerts. Rules can be enforced at the organization level. Free for open source and available for private repos through':
      '控制 Dependabot 建立拉取請求、忽略誤報和延後警示的方式。規則可在組織層級強制執行。開源專案可免費使用，私人儲存庫則可透過',
    'Learn more about auto-triage': '瞭解自動分類',

    // 搜索与筛选
    'CVE exploitation likelihood. `n`, `>n`, `<n`, `>=n`, `<=n`, or range `n..n`, where `n` is a number from 0.0 to 1.0':
      'CVE 遭利用的可能性。`n`、`>n`、`<n`、`>=n`、`<=n` 或範圍 `n..n`，其中 `n` 為 0.0 到 1.0 之間的數字',
    'Filter by resolution': '依處理結果篩選',
    'Filter by closed as': '依關閉原因篩選',
    'Clear resolution': '清除處理結果篩選器',
    'Filter by packages': '依套件篩選',
    'Filter by package': '依套件篩選',
    'Clear package filter': '清除套件篩選器',
    'Clear ecosystem filter': '清除生態系篩選器',
    'Filter by manifest': '依資訊清單篩選',
    'Clear manifest filter': '清除資訊清單篩選器',
    'Dismiss Alerts': '解除警示',
    'Select a reason to dismiss': '選擇解除原因',
    'Clear current search filters.': '清除目前的搜尋篩選器。',
    // 提示：Add <code>-has:patch</code> to see alerts without an available fix.
    'to see alerts without an available fix.': '以查看沒有可用修正的警示。',
    'to see alerts with calls to vulnerable functions.': '以查看呼叫了有漏洞函式的警示。',
    'See auto-dismissed alerts with': '使用以下條件查看自動解除的警示',
    'Find alerts on your dev dependencies using': '使用以下條件尋找開發相依項目的警示',

    // 解除原因（与 alerts.ts 的小写形式同译）
    'A fix has already been started': '已開始修正',
    'No bandwidth to fix this': '無暇修正',
    'Risk is tolerable to this project': '此專案可容忍此風險',
    'This alert is inaccurate or incorrect': '此警示不準確或有誤',
    'Vulnerable code is not actually used': '未實際使用有漏洞的程式碼',

    // 详情页头部：dismissed by <用户> <时间>
    'dismissed by': '解除者',
    'auto-dismissed by': '自動解除者',
    'to assign Dependabot alerts in this repository.': '以在此儲存庫中指派 Dependabot 警示。',

    // 修正建议与错误
    // The latest possible version that can be installed is <版本> because of the following conflicting dependency:
    'The latest possible version that can be installed is': '可安裝的最新版本為',
    'because of the following conflicting dependency:': '，原因是存在以下相衝突的相依項目：',
    'because of the following conflicting dependencies:': '，原因是存在以下相衝突的相依項目：',
    'The earliest fixed version is': '最早的修正版本為',
    'about troubleshooting Dependabot errors': '關於 Dependabot 錯誤的疑難排解',
    'Learn more about troubleshooting Dependabot errors': '了解 Dependabot 錯誤的疑難排解',
    // Transitive dependency <软件包> is introduced via <软件包>
    'is introduced via': '引入自',
    'or later. For example:': '或更新版本。例如：',
    'Update logs': '更新記錄',

    // 安全性更新
    'Create Dependabot security update': '建立 Dependabot 安全性更新',
    'Review security update': '審查安全性更新',
    'Dependabot is creating a security update to fix': 'Dependabot 正在建立安全性更新以修正',
    'Merging this pull request would fix': '合併此拉取請求將修正',
    'Learn more about Dependabot security updates': '瞭解 Dependabot 安全性更新',
    'Transitive dependency': '間接相依項目',
    'Direct dependency': '直接相依項目',
    'Related alerts': '相關警示',
    'Copy Package': '複製套件',
    'Copy Affected versions': '複製受影響的版本',
    'Copy Patched version': '複製已修補的版本',

    // 可达性分析：Prioritize this alert with signals like <severity>, <EPSS score>, or <…>.
    'Vulnerability metadata': '漏洞中繼資料',
    'Prioritize this alert with signals like': '依據以下訊號排定此警示的優先順序',
    'whether the code is deployed to production': '程式碼是否已部署到正式環境',
    'Your code reaches the vulnerable function.': '你的程式碼會觸及有漏洞的函式。',
    "Analysis couldn't confirm whether your code reaches the vulnerable function.": '分析無法確認你的程式碼是否會觸及有漏洞的函式。',
    "We couldn't determine reachability because of an error on our side. We're continually improving reachability analysis, so you should see fewer of these errors over time.":
      '我們這邊發生錯誤，因此無法判定可達性。我們持續改進可達性分析，此類錯誤會逐漸減少。',
    "We'll try again tomorrow as long as reachability analysis is enabled for this repository.":
      '只要此儲存庫仍啟用可達性分析，我們明天會再試一次。',
    'Reachability analysis needs a lockfile to know which version of this package is installed. Commit a lockfile to receive reachability results.':
      '可達性分析需要鎖定檔才能得知此套件安裝的是哪個版本。提交鎖定檔以取得可達性結果。',
    "Reachability can't be checked because GitHub hasn't identified which functions contain this vulnerability. When that information is added, this alert will be analyzed automatically.":
      'GitHub 尚未識別出哪些函式含有此漏洞，因此無法檢查可達性。新增該資訊後，將自動分析此警示。',
    "We didn't find a call to the vulnerable function in this manifest's directory, but we found a call in another directory in your repository.":
      '我們在此資訊清單所在的目錄中找不到對有漏洞函式的呼叫，但在儲存庫的另一個目錄中找到了呼叫。',
    "Right now, reachability analysis supports only JavaScript and TypeScript languages, so this alert wasn't analyzed.":
      '目前可達性分析僅支援 JavaScript 和 TypeScript 語言，因此未分析此警示。',
    "Reachability analysis didn't complete, so call paths aren't available.": '可達性分析未完成，因此無法提供呼叫路徑。',
    'About reachability': '關於可達性',
    // … from the public npm registry and from <private registries configured for Dependabot>.
    'Reachability analysis supports dependencies from the public npm registry and from': '可達性分析支援的相依項目來自公開 npm 登錄庫和',
    'private registries configured for Dependabot': '為 Dependabot 設定的私人登錄庫',
    // The <reachability analysis run> for this repository reached its time limit …
    'reachability analysis run': '可達性分析執行',
    'for this repository reached its time limit before it finished checking this alert. Each run reuses the work earlier runs completed, so a later run might finish checking it.':
      '在此儲存庫中尚未檢查完此警示就已達到時間上限。每次執行都會沿用先前執行已完成的工作，因此之後的執行可能會完成檢查。',
    "The reachability analysis run for this repository reached its time limit before it finished checking this alert. Each run reuses the work earlier runs completed, so a later run might finish checking it. We'll try again tomorrow as long as reachability analysis is enabled for this repository.":
      '此儲存庫的可達性分析執行在檢查完此警示前就已達到時間上限。每次執行都會沿用先前執行已完成的工作，因此之後的執行可能會完成檢查。只要此儲存庫仍啟用可達性分析，我們明天會再試一次。',
    // A call that chooses its function at runtime, such as <code>obj[name]()</code>, could reach …
    'A call that chooses its function at runtime, such as': '在執行階段才決定呼叫哪個函式的呼叫，例如',
    ", could reach the vulnerable function. The call is in your code or in one of your dependencies. Analysis reads code without running it, so it can't tell which function the call chooses.":
      '，可能會觸及有漏洞的函式。此呼叫位於你的程式碼或你的某個相依項目中。分析只讀取程式碼而不執行，因此無法判斷此呼叫會選擇哪個函式。',
    ', could reach the vulnerable function. The call is in your code or in one of your dependencies. Analysis reads code without running it, so it can’t tell which function the call chooses.':
      '，可能會觸及有漏洞的函式。此呼叫位於你的程式碼或你的某個相依項目中。分析只讀取程式碼而不執行，因此無法判斷此呼叫會選擇哪個函式。',

    // 导出 CSV 报告
    'Export CSV': '匯出 CSV',
    'Generating your report. Stay on this page to automatically download the report.': '正在產生報告。停留在此頁面將自動下載報告。',
    "Your report is being generated. You will receive an email when it's ready. Stay on this page to automatically download the report.":
      '正在產生報告。完成後你會收到電子郵件。停留在此頁面將自動下載報告。',
    'Your report is being generated. You will receive an email when it’s ready. Stay on this page to automatically download the report.':
      '正在產生報告。完成後你會收到電子郵件。停留在此頁面將自動下載報告。',
    "We couldn't generate your report. Please try again later. If the problem persists, please contact support.":
      '無法產生報告。請稍後再試。如果問題持續發生，請聯絡支援團隊。',
    'We couldn’t generate your report. Please try again later. If the problem persists, please contact support.':
      '無法產生報告。請稍後再試。如果問題持續發生，請聯絡支援團隊。',
    'Your report is ready and the download has started.': '報告已就緒，並已開始下載。',
    'Your report is ready and the download has started. An email with the report has also been sent to you.':
      '報告已就緒，並已開始下載。報告也已透過電子郵件寄給你。',
    'Something went wrong while exporting your data. Please try again later. If the problem persists, please contact support.':
      '匯出資料時發生錯誤。請稍後再試。如果問題持續發生，請聯絡支援團隊。'
  },
  scoped: {
    'Prioritize alerts with reachability analysis': '使用可到達性分析決定警示優先順序',
    'Turn on reachability analysis in your Code Security settings to see which vulnerable dependencies your code actually calls.':
      '在程式碼安全性設定中啟用可到達性分析，檢視程式碼實際呼叫了哪些存在弱點的相依性。',
    'Enable reachability': '啟用可到達性分析',
    // 其他区域也出现的同形文字，本区域内单独生效
    'Vulnerability found in your code': '在你的程式碼中發現漏洞',
    'Dependabot security updates': 'Dependabot 安全性更新',
    'Dependabot version updates': 'Dependabot 版本更新',
    'No options available': '沒有可用選項',
    'No options found': '找不到選項',
    'More options are available.': '還有更多選項。',
    'Runtime dependency': '執行階段相依項目',
    'Development dependency': '開發相依項目',
    EPSS: 'EPSS 分數',
    On: '位於',
    bot: '機器人',
    severity: '嚴重性',
    'Opt out': '選擇退出',
    // … available for private repos through <GitHub Advanced Security.>
    'GitHub Advanced Security.': 'GitHub 進階安全性使用。',
    // 列表筛选栏的关闭原因下拉按钮（与 Package、Ecosystem、Manifest 并列），作「關閉原因」；选单里的 fixed 作「已修正」
    'Closed as': '關閉原因',
    fixed: '已修正',
    Opened: '建立於',
    // dependabot opened this <时间>
    'opened this': '建立於',
    'View logs': '查看記錄',
    'Filter values': '篩選值',
    'Signed-in user': '已登入使用者'
  },
  contextual: [
    ['[role="dialog"]', ADVANCED_FILTER_LABEL],
    ['.advanced-filter-dialog-content', FILTER_FIELDS],
    ['[data-telemetry-action="shared.filter.select_operator"] [data-component="ActionList.Item.Label"]', ADVANCED_FILTER_LABEL],
    // 关闭原因菜单的可见名称与真实查询值分离；query / data-id 以及查询建议回显均不改写。
    [
      DEPENDABOT_RESOLUTION_LABEL_SELECTOR,
      {
        'Fix started': '已開始修正',
        'No bandwidth': '無暇修正',
        'Tolerable risk': '風險可容忍',
        Inaccurate: '不準確',
        'Not used': '未使用',
        Fixed: '已修正',
        'Auto-dismissed': '已自動解除'
      }
    ],
    [
      ':is([data-telemetry-action="shared.filter.select_qualifier"], [data-telemetry-action="shared.filter.add_filter"])[data-component="ActionList.Item"] [data-component="ActionList.Item.Label"]',
      FILTER_LABEL
    ],
    [`${DEPENDABOT_FILTER_SUGGESTION_SELECTOR} [data-component="ActionList.Item.Label"]`, FILTER_LABEL]
  ],
  regexp: [
    [/^Delete filter (\d+): (.+)$/, (_, number, description) => `刪除篩選器 ${number}：${filterDescription(description)}`],
    [
      /^(.+), (Qualifier|Operator) (\d+)$/,
      (_, name, type, number) =>
        `${filterName(type === 'Qualifier' ? FILTER_FIELDS : ADVANCED_FILTER_LABEL, name)}，${type === 'Qualifier' ? '限定符' : '運算子'} ${number}`
    ],
    [/^Enter a (text|number)$/, (_, type) => (type === 'text' ? '輸入文字' : '輸入數字')],
    [/^Dependabot alert #([0-9]+)$/, 'Dependabot 警示 #$1'],
    // 列表条目：#38 opened 3 days ago • Detected in …
    [/^#(\d+) (opened|fixed|dismissed|auto-dismissed|closed|reopened)$/, (_, number, action) => `#${number} ${LIST_ACTION[action]}`],
    // 详情页修正建议
    [/^Upgrade (\S+) to fix (\d+) Dependabot alerts? in (\S+)$/, '升級 $1 以修正 $3 中的 $2 個 Dependabot 警示'],
    // 警报数量、清单路径是链接时，软件包名仍在前缀文本内。
    [/^Upgrade (\S+) to fix$/, '升級 $1 以修正'],
    [/^Upgrade (\S+) to version (\S+) or later\. For example:$/, '將 $1 升級到 $2 或更新版本。例如：'],
    // 目标版本单独包在 text-mono span 内。
    [/^Upgrade (\S+) to version$/, '將 $1 升級到'],
    [/^Dependabot cannot update (\S+) to a non-vulnerable version$/, 'Dependabot 無法將 $1 更新到無漏洞的版本'],
    // 安全性更新进度：Dependabot is creating a security update to fix <3 Dependabot alerts> on …
    [/^([\d,]+) Dependabot alerts?$/, '$1 個 Dependabot 警示'],
    // 侧栏可达性标记的 aria-label（原文无引号）
    [
      /^Filter alerts by (Reachable|Potentially reachable|Unreachable|Unavailable) reachability$/,
      (_, title) => `篩選可達性為${REACHABILITY[title]}的警示`
    ],
    // 列表中软件包名和生态名与前缀位于同一个文本节点。
    [/^Detected in ([^\s()]+) \(([^()]+)\)$/, '偵測於 $1 ($2)'],
    [/^Started generating a security update for (\S+)\.$/, '已開始為 $1 產生安全性更新。'],
    [/^Creating a security update for (\S+)$/, '正在為 $1 建立安全性更新'],
    [
      /^Dependabot is creating a security update to fix ([\d,]+) Dependabot alerts? on (\S+) in (\S+)\.$/,
      'Dependabot 正在建立安全性更新以修正 $3 中 $2 的 $1 個 Dependabot 警示。'
    ]
  ],
  // 被元素拆开的整句；整句未命中时由 static 的片段兜底
  inline: [
    // 创建按钮把品牌名包在 hide-sm 元素里。
    ['Create {} security update', '建立 {} 安全性更新'],
    ['Started generating a security update for {}.', '已開始為 {} 產生安全性更新。'],
    ['Creating a security update for {}', '正在為下列套件建立安全性更新 {}'],
    // 警报数、软件包名和清单路径可分别是链接 / 行内元素，槽位顺序保持不变。
    ['Dependabot is creating a security update to fix {} on {} in {}.', 'Dependabot 正在建立安全性更新以修正 {}，涉及套件 {}，位於 {}。'],
    // 普通包名 / 路径捕获排除引擎的两个私用槽位字符，避免吞入其他元素。
    [
      /^Dependabot is creating a security update to fix\{\}on ([^\s\uE000\uE001]+) in ([^\s\uE000\uE001]+)\.$/,
      'Dependabot 正在建立安全性更新以修正 {}，涉及套件 $1，位於 $2。'
    ],
    [
      /^Dependabot is creating a security update to fix ([\d,]+) Dependabot alerts? on\{\}in ([^\s\uE000\uE001]+)\.$/,
      'Dependabot 正在建立安全性更新以修正 $1 個 Dependabot 警示，涉及套件 {}，位於 $2。'
    ],
    [
      /^Dependabot is creating a security update to fix ([\d,]+) Dependabot alerts? on ([^\s\uE000\uE001]+) in\{\}\.$/,
      'Dependabot 正在建立安全性更新以修正 $1 個 Dependabot 警示，涉及套件 $2，位於 {}。'
    ],
    [
      /^Dependabot is creating a security update to fix\{\}on\{\}in ([^\s\uE000\uE001]+)\.$/,
      'Dependabot 正在建立安全性更新以修正 {}，涉及套件 {}，位於 $1。'
    ],
    [
      /^Dependabot is creating a security update to fix\{\}on ([^\s\uE000\uE001]+) in\{\}\.$/,
      'Dependabot 正在建立安全性更新以修正 {}，涉及套件 $1，位於 {}。'
    ],
    [
      /^Dependabot is creating a security update to fix ([\d,]+) Dependabot alerts? on\{\}in\{\}\.$/,
      'Dependabot 正在建立安全性更新以修正 $1 個 Dependabot 警示，涉及套件 {}，位於 {}。'
    ],
    // 停用提示的設定連結：把“在設定中”放到“啟用”之前，同時保留原連結
    ['To receive Malware alerts, you must first enable Malware alerts in {}.', '若要接收惡意軟體警示，請先在{}中啟用惡意軟體警示。'],
    // 可达性分析：Prioritize this alert with signals like <a>severity</a>, <a>EPSS score</a>, or <a>…</a>.
    ['Prioritize this alert with signals like {}, {}, or {}.', '依據{}、{}或{}等訊號排定此警示的優先順序。']
  ]
} satisfies PageDictionary
