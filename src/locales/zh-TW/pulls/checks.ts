import type { PageDictionary } from '../../../core/types'
import { TRIGGER_EVENTS } from '../actions/format'
import { duration, DURATION_SOURCE } from './mergebox'

/** 检查 / 作业状态图标的无障碍名称：This check passed、This job was skipped */
const CHECK_RESULT: Readonly<Record<string, string>> = {
  passed: '已通過',
  succeeded: '已成功',
  failed: '失敗',
  'was skipped': '已略過',
  'was cancelled': '已取消',
  'was canceled': '已取消',
  'was neutral': '結果為中性',
  'timed out': '已逾時',
  'requires action': '需要採取動作',
  'is in progress': '進行中',
  'is queued': '已排入佇列',
  // Pending（检查）→ 待處理（与 actions、commits 词典的检查状态一致）
  'is pending': '待處理',
  'is waiting': '等待中',
  'is stale': '已過時',
  'had a startup failure': '啟動失敗'
}

const CHECK_RESULT_SOURCE = Object.keys(CHECK_RESULT).join('|')

const CHECK_SUBJECT: Readonly<Record<string, string>> = { check: '此檢查', job: '此作業' }

/** 注释计数：3 errors / 1 warning / 2 notices */
const ANNOTATION_UNIT: Readonly<Record<string, string>> = {
  error: '個錯誤',
  errors: '個錯誤',
  warning: '個警告',
  warnings: '個警告',
  notice: '個提示',
  notices: '個提示'
}

const ANNOTATION_PART = '\\d+ (?:error|warning|notice)s?'

/**
 * 2 errors and 6 notices → 2 個錯誤和 6 個提示；1 error, 2 warnings, and 3 notices → 1 個錯誤、2 個警告和 3 個提示。
 * 原文只有 and 时不加标点，与 actions 词典的注释计数同译
 */
function annotationCounts(text: string): string {
  const items = [...text.matchAll(/(\d+) ((?:error|warning|notice)s?)/g)].map(
    ([, count, unit]) => `${count} ${ANNOTATION_UNIT[unit!] ?? unit}`
  )
  if (items.length < 2) return items.join('')
  return `${items.slice(0, -1).join('、')}和 ${items.at(-1)}`
}

/**
 * “检查”标签页：检查套件列表、检查运行详细信息（状态、耗时、详细信息链接）、作业日志工具栏、注释、重新运行。
 * 作业日志的通用文字（Search logs、Set up job 等）由 actions 词典的 static 收录；
 * 这里补充 actions 词典放在 scoped、在拉取请求页不生效的短词。
 * 套件名、检查名、工作流程名是用户内容；仅按用户明确要求精确翻译固定安全检查名称。
 * annotation 按术语表作「標註」，与 actions 词典一致。
 */
export default {
  static: {
    'Code scanning results': '程式碼掃描結果',
    'Check suites': '檢查套件',
    'Check run summary': '檢查執行摘要',
    'Select a check to view from the sidebar': '從側邊欄選擇要查看的檢查',
    'Workflow runs completed with no jobs': '工作流程執行已完成且沒有作業',
    'Re-running checks...': '正在重新執行檢查...',
    'Re-running checks…': '正在重新執行檢查…',
    'This check run has no output.': '此檢查執行沒有輸出。'
  },
  scoped: {
    // 使用者明確指定的第三方檢查名稱；其他自訂檢查名保持原文。
    'Cursor Security Agent: Security Reviewer': 'Cursor 安全性代理：安全性審查者',
    'GitHub Advanced Security': 'GitHub 進階安全性',
    'GitHub Advanced Security / CodeQL': 'GitHub 進階安全性 / CodeQL',
    'GitHub Advanced Security / Trivy': 'GitHub 進階安全性 / Trivy',
    'GitHub Advanced Security / zizmor': 'GitHub 進階安全性 / zizmor',
    'View all branch alerts.': '查看所有分支警示。',
    'View all branch alerts': '查看所有分支警示',
    'No secrets detected': '未偵測到機密',
    'Included in': '包含於',
    'Cannot update this protected ref.': '無法更新此受保護的參照。',
    'All CLA requirements met.': '已滿足所有 CLA 要求。',
    'on:': '適用於：',
    // 运行状态（小写）
    queued: '已排入佇列',
    'in progress': '進行中',
    requested: '已請求',
    waiting: '等待中',
    pending: '待處理',
    // 检查运行头部、作业标题后接时间：completed <时间> in 30s、succeeded <时间> in 1m 41s（与 actions 词典同译）
    completed: '完成於',
    succeeded: '成功於',
    failed: '失敗於',
    cancelled: '取消於',
    // 重新运行
    'Re-run': '重新執行',
    'Re-run checks': '重新執行檢查',
    'Re-run all checks': '重新執行所有檢查',
    'Re-run failed checks': '重新執行失敗的檢查',
    'Re-run all jobs': '重新執行所有作業',
    'Re-run failed jobs': '重新執行失敗的作業',
    'Re-run jobs': '重新執行作業',
    // 运行详细信息与作业日志
    Summary: '摘要',
    Jobs: '作業',
    'Run details': '執行詳細資料',
    Usage: '使用量',
    'Workflow file': '工作流程檔案',
    Annotations: '標註',
    'Set up job': '設定作業',
    'Complete job': '完成作業',
    'Search logs': '搜尋記錄',
    'View raw logs': '查看原始記錄',
    'Show timestamps': '顯示時間戳記',
    'Go to next result': '前往下一個結果',
    'Go to previous result': '前往上一個結果'
  },
  contextual: [
    // 检查结果说明，前方成功耗时由独立子节点呈现；自定义检查名称不在此区域。
    [
      '[class*="titleDescription__"]',
      {
        // Vercel 的結果說明與分隔符、成功圖示可能共用同一個文字節點。
        '— Deployment has completed': '— 部署已完成',
        '— No unresolved feedback': '— 沒有未解決的意見回饋',
        '✅ No unresolved feedback': '✅ 沒有未解決的意見回饋',
        '— ✅ No unresolved feedback': '— ✅ 沒有未解決的意見回饋',
        'No dependency changes': '沒有相依性變更',
        '— No dependency changes': '— 沒有相依性變更',
        'Not Found': '找不到',
        '— Not Found': '— 找不到',
        Finished: '已完成',
        '— Finished': '— 已完成',
        'Review paused': '審查已暫停',
        '— Review paused': '— 審查已暫停',
        '— Waiting to run this check...': '— 正在等待執行此檢查...',
        '— Waiting to run this check…': '— 正在等待執行此檢查…',
        'Read the Docs build succeeded!': 'Read the Docs 建置成功！',
        '— Read the Docs build succeeded!': '— Read the Docs 建置成功！',
        'Project Report: Success': '專案報告：成功',
        '— Project Report: Success': '— 專案報告：成功',
        '— Completed successfully': '— 已成功完成',
        '— ✅ Completed successfully': '— ✅ 已成功完成'
      }
    ],
    // 原生操作失敗橫幅的伺服器錯誤，不把同名的使用者標題或檢查名稱當成介面文字。
    ['[role="alert"]:has([data-banner-title])', { 'Not Found': '找不到' }]
  ],
  inline: [
    [
      /^\{\}: Code scanning cannot determine the alerts introduced by this pull request, because (\d+) configurations? present on\{\}(?:was|were) not found:$/,
      '{}：程式碼掃描無法判定此拉取請求引入的警示，因為找不到 {} 上存在的 $1 個組態：'
    ],
    ['Actions workflow ({})', '動作工作流程（{}）'],
    // CodeQL 检查摘要的前导状态 span 即使为空也保留；不截取任意工具日志。
    [/^\{\}— (\d+) configurations? not found$/, '{} — 找不到 $1 個組態']
  ],
  regexp: [
    // 第三方檢查的固定結果範本；數量、使用者名稱、PR 編號與平台識別碼保留。
    [
      /^(— )?Package: added (\d[\d,]*), removed (\d[\d,]*), changed (\d[\d,]*) — Rebuild: linux (\d[\d,]*), darwin (\d[\d,]*)$/,
      (_, prefix, added, removed, changed, linux, darwin) =>
        `${prefix}套件：新增 ${added}，移除 ${removed}，變更 ${changed} — 重新建置：linux ${linux}，darwin ${darwin}`
    ],
    [/^(— )?Found (\d[\d,]*) merged PRs? by ([A-Za-z0-9-]+(?:\[bot\])?)\.$/, '$1找到 $3 的 $2 個已合併拉取請求。'],
    [/^(— )?Pull Request #(\d+) Alerts: Skipped$/, '$1拉取請求 #$2 警示：已跳過'],
    // VS Code 檢查的固定輸出標題；核准數量由檢查服務動態提供。
    [
      /^(— )?Awaiting approvals \((\d+)\/(\d+)\)$/,
      (_, prefix, received, required) => `${prefix || ''}正在等待核准（${received}/${required}）`
    ],
    [/^Attested by @([\w-]+(?:\[bot\])?) \(Entra sign-in\)$/, '由 @$1 證明（Entra 登入）'],
    [/^on: (dynamic|pull_request(?:_target)?|push)$/, (_, event) => `針對：${TRIGGER_EVENTS[event.replaceAll('_', ' ')]}`],
    [/^(\d+) errors? \/ (\d+) warnings?$/, '$1 個錯誤 / $2 個警告'],
    // 第三方检查的作业名是用户内容，只翻译后缀状态。
    [/^(.+) succeeded( with issues)?$/, (_, name, warnings) => `${name} 已成功${warnings ? '但存在問題' : ''}`],
    // 检查摘要也可能不包含前导状态槽位，保留原文的破折号。
    [/^(— )?(\d+) configurations? not found$/, (_, prefix, count) => `${prefix ?? ''}找不到 ${count} 個組態`],
    [
      new RegExp(`^This (check|job) (${CHECK_RESULT_SOURCE})$`),
      (_, subject, result) => `${CHECK_SUBJECT[subject] ?? subject}${CHECK_RESULT[result] ?? result}`
    ],
    // 耗时：completed 9 minutes ago in 30s（与 actions 词典同译「耗時」）
    [new RegExp(`^in (${DURATION_SOURCE})$`), (_, time) => `耗時 ${duration(time)}`],
    // 第三方检查的详细信息链接
    [/^View more details on (.+)$/, '在 $1 上查看更多詳細資料'],
    // 注释计数：3 errors、2 errors and 6 notices
    [new RegExp(`^${ANNOTATION_PART}(?:(?:,| and|, and) ${ANNOTATION_PART}){0,2}$`), (match: string) => annotationCounts(match)],
    // 注释内容（GitHub 生成，与 actions 词典同译；原文只有句号，不加逗号）
    [/^Process completed with exit code (-?\d+)\.$/, '處理程序以結束碼 $1 完成。']
  ]
} satisfies PageDictionary
