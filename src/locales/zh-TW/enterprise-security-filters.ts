import type { PageDictionary } from '../../core/types'
import { alertFilterDescriptions, epssHints } from './enterprise/security'
import { alertValueLabels } from '../shared/enterprise-alert-filters'

const groupLabels = {
  'code scanning alerts': '程式碼掃描警示',
  'code scanning default setup': '程式碼掃描預設設定',
  'code scanning pull request alerts': '拉取請求程式碼掃描警示',
  'code scanning ai scan for pull requests': '拉取請求 AI 掃描',
  'Repository Visibility': '儲存庫可見度',
  'secret scanning alerts': '機密掃描警示',
  'secret scanning push protection': '機密掃描推送保護',
  'code scanning': '程式碼掃描',
  'secret scanning': '機密掃描'
}

// 自动补全的限定符与说明分开匹配，避免把同名的软件包、团队或仓库当成提示。
const qualifierLabels: Readonly<Record<string, string>> = {
  'resolution:': '解決方式：',
  'severity:': '嚴重性：',
  'package:': '套件：',
  'ecosystem:': '生態系統：',
  'has:': '包含：',
  'scope:': '相依性範圍：',
  'relationship:': '相依關係：',
  'reachability:': '可達性：',
  'assignee:': '負責人：',
  'epss_percentage:': 'EPSS 百分比：',
  'vulnerability_scope:': '弱點範圍：',
  'org:': '組織：',
  'artifact-registry-url:': '成品登錄庫網址：',
  'artifact-registry:': '成品登錄庫：',
  'runtime-risk:': '執行階段風險：',
  'repo:': '儲存庫：',
  'team:': '團隊：',
  'topic:': '主題：',
  'sort:': '排序：'
}
const legacySuggestion = ':is(.js-navigation-item, [role="option"])[data-value$=":"]'
const alertQualifiers: Readonly<Record<string, string>> = { ...qualifierLabels, 'is:': '狀態：' }
const valueLabels = alertValueLabels(alertQualifiers, alertFilterDescriptions)

const exclusionNames: Readonly<Record<string, string>> = {
  repo: '儲存庫',
  team: '團隊',
  severity: '嚴重性',
  scope: '相依項目範圍',
  package: '套件',
  ecosystem: '生態系統',
  relationship: '相依關係',
  'artifact-registry-url': '成品登錄網址',
  'artifact-registry': '成品登錄'
}

export default {
  regexp: [
    [/^Property: (.{1,100})$/, '屬性：$1'],
    [/^(-?)props\.([^:\s]{1,100}):$/, (_, exclude: string, name: string) => `${exclude ? '排除屬性' : '屬性'} ${name}：`],
    [/^Custom property: (.{1,100})$/, '自訂屬性：$1'],
    [
      /^(Include|Exclude) by (.{1,100}) property$/,
      (_, action: string, name: string) => `依 ${name} 屬性${action === 'Include' ? '包含' : '排除'}`
    ],
    [
      /^Exclude (repo|team|severity|scope|package|ecosystem|relationship|artifact-registry-url|artifact-registry)$/,
      (_, name: string) => '排除' + exclusionNames[name]
    ]
  ],
  // 比较符可能将 EPSS 说明分成多个相邻文本节点，整句匹配时也要能查到。
  scoped: epssHints,
  attributeRules: [
    [
      legacySuggestion,
      'aria-label',
      /^(-?)props\.([^:\s]{1,100}):(?: (?:Custom property: .{1,100}|(?:Include|Exclude) by .{1,100} property))?$/,
      (_, exclude: string, name: string) => `${exclude ? '排除屬性' : '屬性'} ${name}：`
    ],
    [
      '.js-navigation-item[role="option"][data-value]',
      'aria-label',
      /^([a-z_-]+:[a-z_-]+)(?: undefined)?$/,
      (_, value) => (Object.hasOwn(valueLabels, value) ? valueLabels[value] : undefined)
    ],
    [
      legacySuggestion,
      'aria-label',
      /^([a-z_-]+:)(?: (.+))?$/,
      (_, key, description) => {
        if (!Object.hasOwn(alertQualifiers, key)) return undefined
        if (!description) return alertQualifiers[key]
        return Object.hasOwn(alertFilterDescriptions, description)
          ? alertQualifiers[key]! + alertFilterDescriptions[description]!
          : undefined
      }
    ]
  ],
  contextual: [
    ['.js-navigation-item[role="option"][data-value] > .text-bold', valueLabels],
    [legacySuggestion + ', .js-navigation-item:has(.autocomplete-text-qualifier)', alertQualifiers],
    [
      ':is([role="option"], .js-navigation-item, [data-value]) .autocomplete-text-qualifier, ' +
        legacySuggestion +
        ' > .text-bold + .color-fg-muted',
      alertFilterDescriptions
    ],
    [
      'h1, h2, h3, h4, [role="heading"], [data-component="ActionList.GroupHeading"], .QueryBuilder-sectionTitle, .ActionList-sectionDivider-title, [class*="ActionList-GroupHeading"]',
      groupLabels
    ],
    // 覆盖范围、风险及警报页的筛选建议。只改菜单文字，保留可编辑的查询表达式和数据属性。
    [
      ':is([role="listbox"], [data-target="query-builder.resultsList"]) [role="option"], [data-telemetry-action="shared.filter.select_suggestion"]',
      {
        ...groupLabels,
        ...qualifierLabels,
        true: '是',
        'Show Archived Repos': '顯示已封存的儲存庫',
        'archived:': '封存狀態：',
        'Filter by archived repositories': '依儲存庫封存狀態篩選',
        'code-scanning-alerts:': '程式碼掃描警示：',
        'Filter by code scanning alerts enablement': '依程式碼掃描警示的啟用狀態篩選',
        'code-scanning-default-setup:': '程式碼掃描預設設定：',
        'Filter by code scanning default setup enablement': '依程式碼掃描預設設定的啟用狀態篩選',
        'code-scanning-pull-request-alerts:': '拉取請求程式碼掃描警示：',
        'Filter by code scanning pull request alerts enablement': '依拉取請求程式碼掃描警示的啟用狀態篩選',
        'code-scanning-ai-scan-pr-scan:': '拉取請求 AI 掃描：',
        'Filter by code scanning ai scan for pull requests enablement': '依拉取請求 AI 掃描的啟用狀態篩選',
        'dependabot-alerts:': 'Dependabot 警示：',
        'Filter by Dependabot alerts enablement': '依 Dependabot 警示的啟用狀態篩選',
        'dependabot-security-updates:': 'Dependabot 安全性更新：',
        'Filter by Dependabot security updates enablement': '依 Dependabot 安全性更新的啟用狀態篩選',
        'is:': '可見度：',
        'Include by repository visibility': '依儲存庫可見度納入',
        '-is:': '排除可見度：',
        'Exclude by repository visibility': '依儲存庫可見度排除',
        'Include by repository name': '依儲存庫名稱納入',
        '-repo:': '排除儲存庫：',
        'Exclude by repository name': '依儲存庫名稱排除',
        'owner:': '擁有者：',
        'Include by owner name': '依擁有者名稱納入',
        '-owner:': '排除擁有者：',
        'Exclude by owner name': '依擁有者名稱排除',
        'secret-scanning-alerts:': '機密掃描警示：',
        'Filter by secret scanning alerts enablement': '依機密掃描警示的啟用狀態篩選',
        'secret-scanning-push-protection:': '機密掃描推送保護：',
        'Filter by secret scanning push protection enablement': '依機密掃描推送保護的啟用狀態篩選',
        'Include by team name': '依團隊名稱納入',
        '-team:': '排除團隊：',
        'Exclude by team name': '依團隊名稱排除',
        'Include by repository topic': '依儲存庫主題納入',
        '-topic:': '排除主題：',
        'Exclude by repository topic': '依儲存庫主題排除',
        false: '否',
        'Show Active Repos': '顯示使用中的儲存庫',
        'Feature is enabled': '功能已啟用',
        'not-enabled': '未啟用',
        'Feature is not enabled': '功能未啟用',
        eligible: '符合資格',
        'Feature is eligible to be enabled': '符合啟用此功能的資格',
        'not-eligible': '不符合資格',
        'Feature is not eligible to be enabled': '不符合啟用此功能的資格',
        public: '公開',
        private: '私人',
        internal: '內部',
        'last-updated': '上次更新',
        repos: '儲存庫',
        'Include by code scanning enablement state or number of alerts': '依程式碼掃描啟用狀態或警示數量納入',
        'Include by Dependabot enablement state or number of alerts': '依 Dependabot 啟用狀態或警示數量納入',
        'Include by secret scanning enablement state or number of alerts': '依機密掃描啟用狀態或警示數量納入',
        'has-severity:': '具有嚴重性：',
        'Include if repo has an alert with a particular severity': '納入含有特定嚴重性警示的儲存庫',
        '-has-severity:': '排除嚴重性：',
        'Exclude if repo has an alert with a particular severity': '排除含有特定嚴重性警示的儲存庫',
        'Specific number of alerts': '指定警示數量',
        'Number of alerts greater than N': '警示數量大於 N',
        'Number of alerts greater than or equal to N': '警示數量大於或等於 N',
        'Number of alerts less than N': '警示數量小於 N',
        'Number of alerts less than or equal to N': '警示數量小於或等於 N',
        'The feature is enabled': '此功能已啟用',
        'The feature is not enabled': '此功能未啟用',
        informational: '資訊'
      }
    ]
  ]
} satisfies PageDictionary
