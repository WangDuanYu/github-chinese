import type { PageDictionary } from '../../../core/types'

const qualifiers: Readonly<Record<string, string>> = {
  'branch:': '分支：',
  'pr:': '拉取請求：',
  'ref:': '參照：',
  'path:': '路徑：',
  'language:': '語言：',
  'ecosystem:': '生態系統：',
  'package:': '套件：',
  'is:': '狀態：',
  'tool:': '工具：',
  'rule:': '規則：',
  'tag:': '標籤：',
  'autofilter:': '自動篩選：',
  'has:': '包含：',
  'no:': '不含：',
  'secret-type:': '機密類型：',
  'provider:': '提供者：',
  'resolution:': '解決方式：',
  'sort:': '排序：',
  'team:': '團隊：',
  'topic:': '主題：',
  'repo:': '儲存庫：',
  'assignee:': '負責人：',
  'campaign:': '活動：',
  'results:': '結果：',
  'validity:': '有效性：',
  'bypassed:': '已略過：',
  'location:': '位置：',
  'artifact-registry:': '成品登錄：',
  'artifact-registry-url:': '成品登錄 URL：',
  'runtime-risk:': '執行階段風險：',
  'severity:': '嚴重性：'
}
const descriptions: Readonly<Record<string, string>> = {
  'filter by open/closed state': '依未解決或已關閉狀態篩選',
  'filter by tool': '依工具篩選',
  'filter by branch name': '依分支名稱篩選',
  'filter by pr number': '依拉取請求編號篩選',
  'filter by ref (e.g. branches/tags)': '依參照篩選（如分支或標籤）',
  'filter by rule': '依規則篩選',
  'filter by rule tag': '依規則標籤篩選',
  'filter by severity': '依嚴重性篩選',
  'sort by': '排序方式',
  'only show alerts in application code': '僅顯示應用程式碼中的警示',
  'filter by closure reason': '依關閉原因篩選',
  'filter by file path (e.g. lib/crypto or *_test.js)': '依檔案路徑篩選（如 lib/crypto 或 *_test.js）',
  'filter by language': '依語言篩選',
  'filter by assignee': '依負責人篩選',
  'filter by presence of a property': '依屬性是否存在篩選',
  'filter by absence of a property': '依缺少的屬性篩選',
  'critical, high, moderate, low': '重大、高、中、低',
  'filter by package name': '依套件名稱篩選',
  'newest, oldest, severity': '最新、最舊、嚴重性',
  'All dismissed': '全部已解除',
  'False positive': '誤判',
  'Used in tests': '用於測試',
  "Won't fix": '不予修正',
  Mitigated: '已緩解',
  Fixed: '已修正',
  'assignee, metadata presence': '負責人、中繼資料是否存在',
  assignee: '負責人',
  team: '團隊',
  'repo-topic': '儲存庫主題',
  username: '使用者名稱',
  'filter by team name': '依團隊名稱篩選',
  'filter by repository topic': '依儲存庫主題篩選',
  'flter by repository topic': '依儲存庫主題篩選',
  'filter by artifact registry': '依成品登錄篩選',
  'filter by artifact registry URL': '依成品登錄 URL 篩選',
  'filter by runtime risk level': '依執行階段風險等級篩選',
  'open, closed, publicly-leaked, multi-repository':
    '未解決 (open)、已關閉 (closed)、已公開外洩 (publicly-leaked)、多個儲存庫 (multi-repository)',
  'provider-pattern, custom-pattern': '提供者模式 (provider-pattern)、自訂模式 (custom-pattern)',
  'revoked, false-positive, used-in-tests, wont-fix, pattern-edited, pattern-deleted, hidden-by-config':
    '已撤銷 (revoked)、誤判 (false-positive)、用於測試 (used-in-tests)、不予修正 (wont-fix)、模式已編輯 (pattern-edited)、模式已刪除 (pattern-deleted)、由設定隱藏 (hidden-by-config)',
  'created-desc, created-asc, updated-desc, updated-asc':
    '建立時間遞減 (created-desc)、建立時間遞增 (created-asc)、更新時間遞減 (updated-desc)、更新時間遞增 (updated-asc)',
  'open, closed, none': '進行中 (open)、已關閉 (closed)、無 (none)',
  'default, generic': '預設 (default)、一般 (generic)',
  'active, inactive, unknown': '有效 (active)、無效 (inactive)、未知 (unknown)',
  'true, false': '是 (true)、否 (false)',
  'repository, commit-metadata, commit-comments, issues, pull-requests, discussions, wiki, actions-logs':
    '儲存庫 (repository)、提交中繼資料 (commit-metadata)、提交留言 (commit-comments)、議題 (issues)、拉取請求 (pull-requests)、討論 (discussions)、Wiki (wiki)、動作記錄 (actions-logs)'
}
const values: Readonly<Record<string, string>> = {
  'tool:"AI Scan"': '工具：「AI 掃描」',
  'tool:"Al Scan"': '工具：「AI 掃描」',
  'has:deployment': '包含：部署',
  'severity:critical': '嚴重性：嚴重',
  'severity:high': '嚴重性：高',
  'severity:moderate': '嚴重性：中',
  'severity:low': '嚴重性：低',
  'sort:newest': '排序：最新',
  'sort:oldest': '排序：最早',
  'sort:severity': '排序：嚴重性',
  'sort:created-asc:': '排序：建立時間遞增',
  'sort:updated-asc:': '排序：更新時間遞增',
  'is:open': '狀態：未解決',
  'is:closed': '狀態：已關閉',
  'is:publicly-leaked': '狀態：已公開外洩',
  'is:multi-repository': '狀態：多個儲存庫',
  'has:assignee': '包含：負責人',
  'has:tracking': '包含：追蹤議題',
  'has:owner-email': '包含：擁有者電子郵件',
  'has:owner-id': '包含：擁有者 ID',
  'has:owner-name': '包含：擁有者名稱',
  'has:secret-id': '包含：機密 ID',
  'has:secret-name': '包含：機密名稱',
  'has:secret-issued-date': '包含：機密核發日期',
  'has:secret-expiration-date': '包含：機密到期日期',
  'has:organization-name': '包含：組織名稱',
  'has:organization-id': '包含：組織 ID',
  'has:last-used-date': '包含：上次使用日期',
  'no:assignee': '不含：負責人',
  'no:tracking': '不含：追蹤議題',
  'secret-type:provider-pattern': '機密類型：提供者模式',
  'secret-type:custom-pattern': '機密類型：自訂模式',
  'resolution:dismissed': '解決方式：已解除',
  'resolution:revoked': '解決方式：已撤銷',
  'resolution:false-positive': '解決方式：誤判',
  'resolution:used-in-tests': '解決方式：用於測試',
  'resolution:wont-fix': '解決方式：不予修正',
  'resolution:mitigated': '解決方式：已緩解',
  'resolution:fixed': '解決方式：已修正',
  'resolution:pattern-edited': '解決方式：模式已編輯',
  'resolution:pattern-deleted': '解決方式：模式已刪除',
  'resolution:hidden-by-config': '解決方式：由設定隱藏',
  'sort:created-desc': '排序：建立時間遞減',
  'sort:created-asc': '排序：建立時間遞增',
  'sort:updated-desc': '排序：更新時間遞減',
  'sort:updated-asc': '排序：更新時間遞增',
  'campaign:open': '活動：進行中',
  'campaign:closed': '活動：已關閉',
  'campaign:none': '活動：無',
  'results:default': '結果：預設',
  'results:generic': '結果：一般',
  'validity:active': '有效性：有效',
  'validity:inactive': '有效性：無效',
  'validity:unknown': '有效性：未知',
  'bypassed:true': '已略過：是',
  'bypassed:false': '已略過：否',
  'location:repository': '位置：儲存庫',
  'location:commit-metadata': '位置：提交中繼資料',
  'location:commit-comments': '位置：提交留言',
  'location:issues': '位置：議題',
  'location:pull-requests': '位置：拉取請求',
  'location:discussions': '位置：討論',
  'location:wiki': '位置：Wiki',
  'location:actions-logs': '位置：動作記錄',
  'autofilter:true': '自動篩選：是',
  'autofilter:false': '自動篩選：否',
  'severity:error': '嚴重性：錯誤',
  'severity:warning': '嚴重性：警告',
  'severity:note': '嚴重性：提示',
  'severity:medium': '嚴重性：中',
  'artifact-registry:jfrog-artifactory': '成品登錄：JFrog Artifactory',
  'runtime-risk:critical-resource': '執行階段風險：關鍵資源',
  'runtime-risk:internet-exposed': '執行階段風險：暴露於網際網路',
  'runtime-risk:sensitive-data': '執行階段風險：敏感資料',
  'runtime-risk:lateral-movement': '執行階段風險：橫向移動'
}
const option =
  '.js-navigation-item[role="option"][data-value]:is([data-action*="code-scanning-alert-filter#"], [data-action*="secret-scanning-filter#"], [data-action*="repository-advisories-filter#"])'
function dynamicValue(source: string): string | undefined {
  const match = /^(tool|branch|rule|tag|language|ecosystem):(\S.*)$/.exec(source)
  if (!match) return undefined
  return qualifiers[match[1] + ':']! + (match[1] === 'tool' && ['"AI Scan"', '"Al Scan"'].includes(match[2]!) ? '「AI 掃描」' : match[2])
}

/** 只改建议中的显示文字与读屏名称，不改 data-value、输入或自定义查询值。 */
export default {
  contextual: [
    [option + ' > .text-bold', { ...qualifiers, ...values }],
    [option + ' > .autocomplete-text-qualifier', descriptions]
  ],
  regexp: [
    [/^assignee:([a-zA-Z0-9][a-zA-Z0-9-]{0,38})$/, '負責人：$1'],
    [/^props\.([^:\s]{1,100}):([^\r\n]{0,100})$/, '屬性 $1：$2']
  ],
  attributeRules: [
    [option, 'aria-label', /^assignee:([a-zA-Z0-9][a-zA-Z0-9-]{0,38})(?: undefined)?$/, '負責人：$1'],
    [option, 'aria-label', /^props\.([^:\s]{1,100}):([^\r\n]{0,100})$/, '屬性 $1：$2'],
    [
      option,
      'aria-label',
      /^(.+?)(?: undefined)?$/,
      (_, source: string) => {
        const dynamic = dynamicValue(source)
        if (dynamic !== undefined) return dynamic
        if (Object.hasOwn(values, source)) return values[source]
        if (Object.hasOwn(qualifiers, source)) return qualifiers[source]
        const valueWithDescription = /^(\S+:\S+) (.+)$/.exec(source)
        if (
          valueWithDescription &&
          Object.hasOwn(values, valueWithDescription[1]!) &&
          Object.hasOwn(descriptions, valueWithDescription[2]!)
        ) {
          return values[valueWithDescription[1]!]! + '，' + descriptions[valueWithDescription[2]!]!
        }
        const split = /^(\S+:) (.+)$/.exec(source)
        if (!split || !Object.hasOwn(qualifiers, split[1]!)) return undefined
        return qualifiers[split[1]!]! + (Object.hasOwn(descriptions, split[2]!) ? descriptions[split[2]!]! : split[2]!)
      }
    ]
  ]
} satisfies PageDictionary
