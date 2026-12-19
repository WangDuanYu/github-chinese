import type { PageDictionary } from '../../../core/types'

/** 原生安全设置搜索建议；只改显示和读屏文字，查询语法及机器值保持原文。 */
const fields: Readonly<Record<string, string>> = {
  'severity:': '嚴重性：',
  'package:': '套件：',
  'ecosystem:': '生態系統：',
  'scope:': '範圍：',
  'manifest:': '資訊清單：',
  'cwe:': 'CWE：',
  'cve_id:': 'CVE ID：',
  'ghsa_id:': 'GHSA ID：',
  'epss:': 'EPSS：',
  'malware:': '惡意軟體：',
  'classification:': '分類：'
}
const descriptions: Readonly<Record<string, string>> = {
  'critical, high, moderate, low': '嚴重、高、中、低',
  'package-name': '套件名稱',
  'ecosystem-name': '生態系統名稱',
  'runtime, development': '執行階段、開發',
  'manifest-name': '資訊清單名稱',
  'cwe-number': 'CWE 編號',
  'cve-id': 'CVE ID',
  'ghsa-id': 'GHSA ID',
  'CVE exploitation likelihood. >n, <n, >=n, <=n, where n is a number from 0.0 to 1.0':
    'CVE 遭利用的可能性。>n、<n、>=n、<=n，其中 n 為 0.0 到 1.0 之間的數字',
  'CVE exploitation likelihood. `>n`, `<n`, `>=n`, `<=n`, where n is a number from 0.0 to 1.0':
    'CVE 遭利用的可能性。`>n`、`<n`、`>=n`、`<=n`，其中 n 為 0.0 到 1.0 之間的數字',
  'package, version': '套件、版本',
  'malware, vulnerability': '惡意軟體、弱點'
}
const values: Readonly<Record<string, string>> = {
  critical: '嚴重',
  high: '高',
  moderate: '中',
  low: '低',
  runtime: '執行階段',
  development: '開發',
  package: '套件',
  version: '版本',
  malware: '惡意軟體',
  vulnerability: '弱點'
}
const weaknesses: Readonly<Record<string, string>> = {
  'J2EE Misconfiguration: Data Transmission Without Encryption': 'J2EE 設定錯誤：未加密的資料傳輸',
  'J2EE Misconfiguration: Insufficient Session-ID Length': 'J2EE 設定錯誤：工作階段 ID 長度不足',
  'J2EE Misconfiguration: Missing Custom Error Page': 'J2EE 設定錯誤：缺少自訂錯誤頁面',
  'J2EE Misconfiguration: Entity Bean Declared Remote': 'J2EE 設定錯誤：將實體 Bean 宣告為遠端',
  'J2EE Misconfiguration: Weak Access Permissions for EJB Methods': 'J2EE 設定錯誤：EJB 方法的存取權限過弱',
  'ASP.NET Misconfiguration: Creating Debug Binary': 'ASP.NET 設定錯誤：建立偵錯二進位檔案',
  'ASP.NET Misconfiguration: Missing Custom Error Page': 'ASP.NET 設定錯誤：缺少自訂錯誤頁面',
  'ASP.NET Misconfiguration: Password in Configuration File': 'ASP.NET 設定錯誤：設定檔中包含密碼',
  'Compiler Removal of Code to Clear Buffers': '編譯器移除了清除緩衝區的程式碼',
  'External Control of System or Configuration Setting': '系統或組態設定受外部控制'
}
const patternFields: Readonly<Record<string, string>> = {
  'is:': '狀態：',
  'sort:': '排序：',
  'push-protection:': '推送保護：'
}
const patternDescriptions: Readonly<Record<string, string>> = {
  'published | unpublished': '已發佈 | 未發佈',
  'created-desc, created-asc, updated-desc, name': '建立時間遞減、建立時間遞增、更新時間遞減、名稱',
  'include-all, enabled, disabled': '包含全部、已啟用、已停用'
}
const patternValues: Readonly<Record<string, string>> = {
  'is:published': '狀態：已發佈',
  'is:unpublished': '狀態：未發佈',
  'sort:created-desc': '排序：建立時間遞減',
  'sort:created-asc': '排序：建立時間遞增',
  'sort:updated-desc': '排序：更新時間遞減',
  'sort:name': '排序：名稱',
  'push-protection:include-all': '推送保護：包含全部',
  'push-protection:enabled': '推送保護：已啟用',
  'push-protection:disabled': '推送保護：已停用'
}
const patternOption = '[role="option"][data-action*="custom-patterns-filter#"][data-value]'
const ruleOptions = '#rule-criteria-input-combobox-results [role="option"]'
const known = (map: Readonly<Record<string, string>>, text: string) => (Object.hasOwn(map, text) ? map[text] : undefined)

export default {
  contextual: [
    [patternOption + ' > .text-bold', { ...patternFields, ...patternValues }],
    [patternOption + ' > .autocomplete-text-qualifier', patternDescriptions],
    [ruleOptions + '[data-type="filter-result"] .ActionListItem-label', fields],
    [ruleOptions + '[data-type="filter-result"] .ActionListItem-description', descriptions],
    ...['severity', 'scope', 'malware', 'classification'].map(
      field =>
        [
          ruleOptions +
            '[data-type="filter-item"]:is([aria-label$=", autocomplete this ' +
            field +
            '"], [aria-label^="自動完成' +
            fields[field + ':'] +
            '"]) .ActionListItem-label',
          Object.fromEntries(
            Object.entries(values).filter(([name]) =>
              (
                ({
                  severity: ['critical', 'high', 'moderate', 'low'],
                  scope: ['runtime', 'development'],
                  malware: ['package', 'version'],
                  classification: ['malware', 'vulnerability']
                })[field] ?? []
              ).includes(name)
            )
          )
        ] as const
    ),
    [ruleOptions + '[data-type="filter-item"] .ActionListItem-description', weaknesses],
    ['query-builder:has(#rule-criteria-input-combobox) .QueryBuilder-sectionTitle', { 'EPSS values': 'EPSS 值', Classifications: '分類' }]
  ],
  attributeRules: [
    [
      patternOption,
      'aria-label',
      /^(.+?)(?: undefined)?$/,
      (_, text: string) => {
        const exact = known(patternValues, text) ?? known(patternFields, text)
        if (exact) return exact
        const split = /^(\S+:) (.+)$/.exec(text)
        const field = split && known(patternFields, split[1]!)
        const description = split && known(patternDescriptions, split[2]!)
        return field && description ? field + description : undefined
      }
    ],
    [
      ruleOptions + '[data-type="filter-result"]',
      'aria-label',
      /^([^,]+), (.+), filter$/,
      (_, field: string, description: string) => {
        const name = known(fields, field + ':'),
          detail = known(descriptions, description)
        return name && detail ? name + detail : undefined
      }
    ],
    [
      ruleOptions + '[data-type="filter-item"]',
      'aria-label',
      /^(.+), autocomplete this (severity|scope|malware|classification|epss)$/,
      (_, value: string, field: string) => {
        const name = known(values, value) ?? (field === 'epss' && ['>=', '>', '<', '<='].includes(value) ? value : undefined)
        return name && (field === 'epss' ? '自動完成 EPSS：' : '自動完成' + fields[field + ':']) + name
      }
    ],
    [
      ruleOptions + '[data-type="filter-item"]',
      'aria-label',
      /^(CWE-\d+), (.+), autocomplete this cwe$/,
      (_, id: string, name: string) => {
        const translated = known(weaknesses, name)
        return translated ? id + '，' + translated + '，自動完成 CWE' : undefined
      }
    ]
  ]
} satisfies PageDictionary
