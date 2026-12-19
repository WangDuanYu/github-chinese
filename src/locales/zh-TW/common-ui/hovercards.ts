import type { PageDictionary } from '../../../core/types'
import { PROFILE_TIME_OFFSET_RULE } from '../profile/sidebar'

/**
 * 悬停卡片：用户、组织、存储库、议题、拉取请求、讨论、提交的悬停卡片界面文字。
 * 卡片中的简介、所在地、正文摘要是用户内容，整块忽略；状态、计数、时间由其它子词典的通用规则翻译。
 * hovercard 译「懸浮資訊卡」，hover 动作译「懸停」。
 */

const REPO = '([\\w.-]+/[\\w.-]+)'

const ITEM_KINDS: Readonly<Record<string, string>> = {
  issue: '議題',
  'pull request': '拉取請求',
  discussion: '討論'
}

/** Opened this …：议题、拉取请求的 open 作「建立」（术语表），讨论与静态词条同作「發起」 */
const OPENED: Readonly<Record<string, string>> = {
  issue: '建立了',
  'pull request': '建立了',
  discussion: '發起了'
}

const PERIODS: Readonly<Record<string, string>> = {
  day: '一天',
  week: '一週',
  month: '一個月',
  year: '一年'
}

export default {
  static: {
    'Press escape to close this hovercard': '按 Esc 鍵關閉此懸浮資訊卡',
    'Joined GitHub this month': '本月加入 GitHub',
    'Hovercard is unavailable': '懸浮資訊卡無法使用',
    // 悬停卡片的无障碍名称（按卡片类型）
    Hovercard: '懸浮資訊卡',
    'User Hovercard': '使用者懸浮資訊卡',
    'Organization Hovercard': '組織懸浮資訊卡',
    'Team Hovercard': '團隊懸浮資訊卡',
    'Repository Hovercard': '儲存庫懸浮資訊卡',
    'Issue Hovercard': '議題懸浮資訊卡',
    'Pull Request Hovercard': '拉取請求懸浮資訊卡',
    'Discussion Hovercard': '討論懸浮資訊卡',
    'Commit Hovercard': '提交懸浮資訊卡',
    'Project Hovercard': '專案懸浮資訊卡',
    'Package Hovercard': '套件懸浮資訊卡',
    'Integration Hovercard': '整合懸浮資訊卡',
    'Copilot Hovercard': 'Copilot 懸浮資訊卡',
    'Automated Reviewer Hovercard': '自動審查者懸浮資訊卡',
    'Sponsors Hovercard': '贊助懸浮資訊卡',
    'Achievement Hovercard': '成就懸浮資訊卡',
    'Advisory Hovercard': '公告懸浮資訊卡',
    'CWE Hovercard': 'CWE 懸浮資訊卡',
    'Security Alert Hovercard': '安全性警示懸浮資訊卡',
    'Dependabot Alert Hovercard': 'Dependabot 警示懸浮資訊卡',
    // 用户卡片的区块名称（aria-label）
    'User avatar': '使用者頭像',
    'User login and name': '使用者名稱和姓名',
    'User bio': '使用者簡介',
    'User location': '使用者所在地',
    'User action buttons': '使用者動作按鈕',
    // PRO 徽章指 GitHub Pro 方案（术语表：專業版），与个人主页、个人资料设置一致
    'User pro badge': '專業版徽章',
    // 用户与当前页面的关系
    'Owns this repository': '擁有此儲存庫',
    'Committed to this repository': '曾提交至此儲存庫',
    'Opened this issue': '建立了此議題',
    'Opened this issue (their first ever)': '建立了此議題（其第一個議題）',
    'Opened this pull request': '建立了此拉取請求',
    'Opened this pull request (their first ever)': '建立了此拉取請求（其第一個拉取請求）',
    'Opened this discussion': '發起了此討論',
    'Started this discussion': '發起了此討論',
    'You left a review': '你送出了審查',
    'Left a review': '送出了審查',
    'Member of': '所屬組織',
    // 你与议题、拉取请求的关系
    'You opened this issue': '你建立了此議題',
    'You commented on this issue': '你在此議題中留言',
    'You are assigned to and commented on this issue': '你是此議題的負責人並留言',
    'You commented on and opened this issue': '你建立了此議題並留言',
    'You were mentioned on and commented on this issue': '你在此議題中被提及並留言',
    'You opened this pull request': '你建立了此拉取請求',
    'You commented on this pull request': '你在此拉取請求中留言',
    'You commented on and opened this pull request': '你建立了此拉取請求並留言',
    'You were mentioned on and commented on this pull request': '你在此拉取請求中被提及並留言',
    'You were mentioned on and opened this pull request': '你建立了此拉取請求並在其中被提及',
    'You are assigned to this pull request': '你是此拉取請求的負責人',
    'You are assigned to and opened this pull request': '你建立了此拉取請求且是其負責人',
    'This issue was marked as a duplicate of': '此議題已標示為重複項目且原議題為',
    // 关系行前的图标（aria-label 为图标名）
    'Git-commit': '提交',
    'Git-pull-request': '拉取請求',
    'Issue-opened': '議題',
    'Comment-discussion': '討論',
    // Answered N discussions in owner/repo 前的图标
    'Check-circle': '已回答',
    // 存储库卡片的星标、复刻图标
    star: '星號',
    fork: '分叉'
  },
  regexp: [
    PROFILE_TIME_OFFSET_RULE,
    [/^This pull request closes issue #(\d+)\.$/, '此拉取請求將關閉議題 #$1。'],
    [
      /^Committed to this repository in the past (day|week|month|year)$/,
      (_, period: string) => `過去${PERIODS[period]!}內曾提交至此儲存庫`
    ],
    [
      /^(?:Opened this (issue|pull request|discussion)|Started this (discussion)) \(their first in (@?[\w.-]+(?:\/[\w.-]+)?)\)$/,
      (_, openedKind: string, startedKind: string, target: string) => {
        const kind = openedKind || startedKind
        return `${OPENED[kind]!}此${ITEM_KINDS[kind]!}（在 ${target} 中的第一個${ITEM_KINDS[kind]!}）`
      }
    ],
    [
      /^Started (\d[\d,]*) discussions? in this repository(?: in the past (day|week|month|year))?$/,
      (_, count, period) => `${period ? `過去${PERIODS[period]!}內` : ''}在此儲存庫發起了 ${count} 個討論`
    ],
    [
      /^Answered (\d[\d,]*) discussions? in this repository(?: in the past (day|week|month|year))?$/,
      (_, count, period) => `${period ? `過去${PERIODS[period]!}內` : ''}在此儲存庫回答了 ${count} 個討論`
    ],
    [new RegExp(`^Started (\\d[\\d,]*) discussions? in ${REPO}$`), '在 $2 中發起了 $1 個討論'],
    [new RegExp(`^Answered (\\d[\\d,]*) discussions? in ${REPO}$`), '在 $2 中回答了 $1 個討論'],
    [/^Sponsor @([\w-]+)$/, '贊助 @$1'],
    [/^View all commits by ([\w.-]+(?:\[bot\])?)$/, '查看 $1 的所有提交']
  ],
  inline: [['This issue was marked as a duplicate of {}', '此議題已被標示為 {} 的重複項目']],
  // 用户简介、所在地、个人状态，议题 / 拉取请求 / 讨论的正文摘要与标题
  ignore: [
    '.markdown-body-short',
    '.js-hovercard-content .dashboard-break-word',
    '.js-hovercard-content address',
    '.js-hovercard-content .user-status-message-wrapper'
  ]
} satisfies PageDictionary
