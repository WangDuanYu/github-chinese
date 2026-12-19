import type { PageDictionary } from '../../../core/types'
import { timeActionRules, ZONE_SOURCE } from '../../shared/helpers'
import { formatDate, isLocalZone, joinCjk, MONTH_SOURCE, relativeTime, TIME_SOURCE, translateTime } from '../helpers'

/**
 * 时间与日期：相对时间、日期、带时刻的完整时间（title / aria-label），以及时间元素前后的片段。
 * 写法：3 天前、2026年10月26日、2026年10月26日 下午 8:03、10月19日 上午 7:05。
 * 时刻与繁体 Intl（浏览器按 lang="zh-TW" 渲染的时间元素）一致：上午 / 下午 + 12 小时制，小时不补零；
 * 时区与浏览器本地时区相同时不写，不同时放在末尾方括号里（上午 10:03 [PDT]）。
 */

const MONTHS: ReadonlyMap<string, number> = new Map(
  ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'].map((name, index) => [name, index + 1])
)

/** 月份名 → 数字；MONTH_SOURCE 匹配到的名称一定能换算 */
function monthOf(name: string): number {
  const month = MONTHS.get(name.slice(0, 3).toLowerCase())
  if (month === undefined) throw new Error(`未知月份：${name}`)
  return month
}

/** 年月日 → 2026年10月26日；缺年 → 10月26日 */
function dateOf(month: string, day: string, year: string): string {
  return formatDate(year ? Number(year) : undefined, monthOf(month), Number(day))
}

/** 月份与年 → 2024年1月（January 2024） */
export function formatMonthYear(month: string, year: string): string {
  return formatDate(Number(year), monthOf(month), undefined)
}

/** 小时换成 24 小时制：8 PM → 20，12 AM → 0；没有 AM / PM 时原样 */
function hour24Of(hour: string, meridiem: string): number {
  const value = Number(hour)
  return meridiem ? (value % 12) + (meridiem.toUpperCase() === 'PM' ? 12 : 0) : value
}

/**
 * 时刻：上午 / 下午 + 12 小时制，小时不补零（8:33 PM → 下午 8:33，12:05 AM → 上午 12:05）；
 * 原文没有 AM / PM 时按 24 小时制换算（02:03 → 上午 2:03，14:03 → 下午 2:03）
 */
export function formatClock(hour: string, minute: string, meridiem = ''): string {
  const value = Number(hour)
  const afternoon = meridiem ? meridiem.toUpperCase() === 'PM' : value >= 12
  return `${afternoon ? '下午' : '上午'} ${value % 12 || 12}:${minute}`
}

/** React 评论菜单等处的 aria-label 时间：7:05 AM today / 3:00 AM on July 1 / 3:00 AM on July 1, 2025 */
export const ARIA_DATE_SOURCE = `\\d{1,2}:[0-5]\\d [AP]M (?:today|yesterday|on ${MONTH_SOURCE} \\d{1,2}(?:, \\d{4})?)`
const ARIA_DATE_RE = new RegExp(`^(\\d{1,2}):([0-5]\\d) ([AP]M) (?:(today|yesterday)|on (${MONTH_SOURCE}) (\\d{1,2})(?:, (\\d{4}))?)$`)

/** 7:05 AM on October 19 → 10月19日 上午 7:05；7:05 AM today → 今天 上午 7:05 */
export function translateAriaDate(text: string): string {
  const match = ARIA_DATE_RE.exec(text)
  if (!match) throw new Error(`无法解析时间：${text}`)
  const [, hour, minute, meridiem, named, month, day, year] = match
  const date = named ? (named === 'today' ? '今天' : '昨天') : dateOf(month!, day!, year ?? '')
  return `${date} ${formatClock(hour!, minute!, meridiem)}`
}

/** 经典页面的 aria-label 时间：07:51AM on October 16 / 05:49PM on December 22, 2024 */
export const COMPACT_DATE_SOURCE = `\\d{1,2}:[0-5]\\d[AP]M on ${MONTH_SOURCE} \\d{1,2}(?:, \\d{4})?`
const COMPACT_DATE_RE = new RegExp(`^(\\d{1,2}):([0-5]\\d)([AP]M) on (${MONTH_SOURCE}) (\\d{1,2})(?:, (\\d{4}))?$`)

/** 07:51AM on October 16 → 10月16日 上午 7:51 */
export function translateCompactDate(text: string): string {
  const match = COMPACT_DATE_RE.exec(text)
  if (!match) throw new Error(`无法解析时间：${text}`)
  const [, hour, minute, meridiem, month, day, year] = match
  return `${dateOf(month!, day!, year ?? '')} ${formatClock(hour!, minute!, meridiem)}`
}

/** 时长单位：Last 7 days → 最近 7 天、30 days → 30 天 */
const DURATION_UNITS: Readonly<Record<string, string>> = {
  second: '秒',
  minute: '分鐘',
  hour: '小時',
  day: '天',
  week: '週',
  month: '個月',
  year: '年'
}

/** 2 days → 2 天；1 month → 1 個月 */
function duration(amount: string, unit: string): string {
  return `${amount} ${DURATION_UNITS[unit.replace(/s$/, '')]!}`
}

/** 紧凑相对时间的单位：2d ago、1mo ago（m 为分钟，mo 为月） */
const MICRO_UNITS: Readonly<Record<string, Intl.RelativeTimeFormatUnit>> = {
  s: 'second',
  m: 'minute',
  h: 'hour',
  d: 'day',
  w: 'week',
  mo: 'month',
  y: 'year'
}

/**
 * 完整时间里的时区：GMT±h、GMT（零时区）、UTC，以及 en-US 给美洲时区用的缩写（PST、EDT、AKST、HAST 等）。
 * zh-TW Intl 照写缩写，只有夏威夷时间写法不同（en-US 的 HST 写作 HAST）；阿留申的 HAST / HADT 两边相同
 */
const ZONE_NAMES: Readonly<Record<string, string>> = { HST: 'HAST', HDT: 'HADT' }

/** 带时刻的完整时间：Oct 26, 2026, 10:03 AM GMT+8 / … PDT / on Oct 26, 2026, 10:03 AM / October 26, 2026 02:03 */
const DATETIME_RE = new RegExp(
  `^(?:on )?(${MONTH_SOURCE}) (\\d{1,2})(?:, (\\d{4}))?,? (\\d{1,2}):([0-5]\\d)(?: ?([AP]M))?(?: (${ZONE_SOURCE}))?$`
)

/** 复用完整时间解析，供状态横幅等含日期和时刻的句子使用。 */
export function translateDateTime(text: string): string {
  const match = DATETIME_RE.exec(text)
  if (!match) return translateTime(text)
  const [, month, day, year, hour, minute, meridiem, zone] = match
  return translateDateTimeParts(text, month!, day!, year ?? '', hour!, minute!, meridiem ?? '', zone ?? '')
}

function translateDateTimeParts(
  _: string,
  month: string,
  day: string,
  year: string,
  hour: string,
  minute: string,
  meridiem: string,
  zone: string
): string {
  const time = `${dateOf(month, day, year)} ${formatClock(hour, minute, meridiem)}`
  if (!zone) return time
  const local = isLocalZone(zone, year ? Number(year) : undefined, monthOf(month), Number(day), hour24Of(hour, meridiem), Number(minute))
  return local ? time : `${time} [${ZONE_NAMES[zone] ?? zone}]`
}

/** 动作与时间构成的完整句型；槽位中的作者和时间仍保留原生节点。 */
const actions = timeActionRules(
  {
    Closed: '關閉',
    Merged: '合併',
    Reopened: '重新開啟',
    'opened this': '建立了此議題',
    'closed this': '關閉了此議題',
    'reopened this': '重新開啟了此議題',
    'locked this conversation': '鎖定了此對話',
    'unlocked this conversation': '解除鎖定此對話',
    'mentioned this': '提及了此項',
    Updated: '更新',
    updated: '更新',
    'Last updated': ['上次', '更新'],
    '· Updated': ['· ', '更新'],
    '• Updated': ['• ', '更新'],
    '• updated': ['• ', '更新'],
    '• subscribed': ['• ', '訂閱'],
    '· First unlocked': ['· 首次', '解鎖'],
    '· Unlocked': ['· ', '解鎖'],
    Requested: '提出請求',
    'Auto-deletes': '自動刪除',
    'Auto-delete': '自動刪除',
    Created: '建立',
    created: '建立',
    opened: '建立',
    Opened: '建立',
    authored: '撰寫',
    committed: '提交',
    pushed: '推送',
    commented: '留言',
    replied: '回覆',
    edited: '編輯',
    Edited: '編輯',
    'Last edited': ['上次', '編輯'],
    'released this': '發布',
    'tagged this': '加上標籤',
    'drafted this': '起草',
    Published: '發布',
    Released: '發布',
    Installed: '安裝',
    Added: '新增',
    'Added on': '新增',
    Invited: '邀請',
    Submitted: '提交',
    Deleted: '刪除',
    cached: '快取',
    'Last used': ['上次', '使用'],
    deployed: '部署',
    Started: '開始',
    succeeded: '成功',
    failed: '失敗',
    cancelled: '取消',
    skipped: '略過',
    completed: '完成',
    'timed out': '逾時',
    approved: '核准',
    rejected: '拒絕',
    passed: '通過',
    closed: '關閉',
    merged: '合併',
    'was closed': '關閉',
    'This pull request was merged': ['此拉取請求已', '合併'],
    'edited this page': '編輯了此頁面',
    'Dependency files checked': '檢查相依性檔案',
    'Last active': ['上次', '活躍'],
    Resets: '重置',
    Ends: '結束',
    Fixed: '修正',
    'Last scan': '完成上次掃描',
    'Next scan': '進行下次掃描',
    'Last accessed': ['上次', '存取'],
    'Last accessed on': ['上次', '存取'],
    'Last accessed -': ['上次', '存取'],
    'Registered -': '註冊',
    'Last used for authentication -': ['上次', '用於驗證'],
    'last edited': ['上次', '編輯'],
    published: '發布',
    posted: '發表',
    started: '發起',
    modified: '修改',
    Modified: '修改',
    revised: '修訂',
    renamed: '重新命名',
    'revised this gist': '修訂了此程式碼片段',
    'created this gist': '建立了此程式碼片段',
    'renamed this gist': '重新命名了此程式碼片段',
    'and pushed': ['並', '推送'],
    'authored and committed': '撰寫並提交',
    'deleted this content': '刪除了此內容',
    'changes requested': '要求變更',
    'previously suggested changes': ['先前', '建議變更'],
    'This package version was published': ['此套件版本已', '發布'],
    'was merged': '合併',
    'was opened': '建立',
    reopened: '重新開啟',
    fixed: '修正',
    dismissed: '駁回',
    'auto-dismissed': '自動駁回',
    reviewed: '審查',
    Reviewed: '審查',
    'previously approved': ['先前', '核准'],
    'previously commented': ['先前', '留言'],
    'previously reviewed': ['先前', '審查'],
    'previously recommended approval': ['先前', '建議核准'],
    'recommended approval': '建議核准',
    'commented on': '留言',
    asked: '提問',
    announced: '發布公告',
    Joined: '加入',
    'Joined on': '加入',
    archived: '封存',
    restored: '還原',
    'Completed on': '完成',
    'Due by': '截止',
    'Due on': '截止',
    'Starts on': '開始',
    'First detected': ['首次', '偵測到'],
    'was published': '發布',
    'You agreed to these terms': ['你', '同意了這些條款'],
    'Restriction ends': ['限制將', '結束'],
    'Free responses reset': ['免費額度將', '重設'],
    'Your installation was suspended by you on': ['你', '暫停了此安裝'],
    'Your request for Copilot Business was declined by an admin on': ['管理員', '拒絕了你的 Copilot 商務版申請'],
    'This was referenced': ['此項', '被參照'],
    'added at': '新增',
    'Created on': '建立',
    'Updated on': '更新',
    'Last updated on': ['上次', '更新'],
    'Last modified': ['上次', '修改'],
    'Last pushed': ['上次', '推送'],
    Expires: '到期',
    Expired: '到期',
    'Expires on': '到期',
    'Expires at': '到期',
    'Published on': '發布',
    released: '發布',
    joined: '加入',
    'was reopened': '重新開啟'
  },
  '於',
  translateDateTime
)

export default {
  static: {
    // 时间元素前后的片段：Updated <relative-time>、octocat authored <relative-time>
    Updated: '更新於',
    updated: '更新於',
    on: '於',
    // 议题、拉取请求的 open 按术语表译「建立」：#123 opened <relative-time> by octocat
    opened: '建立於',
    authored: '撰寫於',
    committed: '提交於',
    edited: '已編輯',
    Edited: '已編輯',

    // 日期范围
    Today: '今天',
    Yesterday: '昨天',
    'Just now': '剛剛',
    'This week': '本週',
    'This month': '本月',
    'This year': '今年',
    'Last week': '上週',
    'Last month': '上個月',
    'Last year': '去年',
    'After today': '今天結束後',
    'After this week': '本週結束後',
    'After a month': '一個月後',
    // 个人状态的自动清除时间（Never / in 30 minutes / after today …），译「永不」
    Never: '永不'
  },
  timeInline: [
    actions.inline,
    [/^Last edited by \{\}\{\}$/, '由 {} 上次於 {}編輯'],
    [/^Created by \{\}\{\}$/, '由 {} 於 {}建立'],
    [/^Updated by \{\}\{\}$/, '由 {} 於 {}更新']
  ],
  regexp: [
    // 3 days ago、last week、Oct 26, 2026、on Jul 1
    [new RegExp(`^(${TIME_SOURCE})$`), (_, time: string) => translateTime(time)],
    // 紧凑格式：2d ago、1mo ago
    [/^(\d{1,4})(mo|[smhdwy]) ago$/, (_, amount: string, unit: string) => relativeTime(-Number(amount), MICRO_UNITS[unit]!)],
    actions.text,

    // 带时刻的完整时间：2026年10月26日 下午 8:33；时区不是本地时区时放在末尾方括号里（同繁体 Intl）
    [DATETIME_RE, translateDateTimeParts],
    [new RegExp(`^(${ARIA_DATE_SOURCE})$`), (_, date: string) => translateAriaDate(date)],
    [new RegExp(`^(${COMPACT_DATE_SOURCE})$`), (_, date: string) => translateCompactDate(date)],
    [
      /^(Today|Yesterday) at (\d{1,2}):([0-5]\d) ([AP]M)$/,
      (_, day: string, hour: string, minute: string, meridiem: string) =>
        `${day === 'Today' ? '今天' : '昨天'} ${formatClock(hour, minute, meridiem)}`
    ],

    // 时间范围：Last 7 days → 最近 7 天、Past 24 hours → 過去 24 小時
    [
      /^(Last|Past) (\d+) (hours?|days?|weeks?|months?|years?)$/,
      (_, range: string, amount: string, unit: string) => joinCjk(range === 'Last' ? '最近' : '過去', duration(amount, unit))
    ],
    // 独立时长：24 hours、30 days、1 week
    [/^(\d+) (seconds?|minutes?|hours?|days?|weeks?|months?|years?)$/, (_, amount: string, unit: string) => duration(amount, unit)],

    // 编辑历史
    [/^Edited (\d[\d,]*) times?$/, '已編輯 $1 次'],
    [/^edited by ([\w.-]+(?:\[bot\])?)$/, '由 $1 編輯']
  ]
} satisfies PageDictionary
