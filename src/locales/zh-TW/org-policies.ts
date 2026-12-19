import type { PageDictionary } from '../../core/types'
import { mergeDictionaries } from './helpers'
import reposFilter from './organization/repos-filter'

/** 策略页自有的词条：目标存储库的筛选提示与匹配计数 */
const policies = {
  static: {
    'Add a filter using the input to match repositories.': '使用輸入框新增篩選器以比對儲存庫。',
    'No filter added. Add a filter using the input to match repositories.': '未新增篩選器。使用輸入框新增篩選器以比對儲存庫。',
    'Use a different query.': '請嘗試其他查詢。',
    'additional GitHub Advanced Security': '額外的 GitHub 進階安全性',
    required: '必需',
    'Edit selected repositories': '編輯所選儲存庫',
    'Anyone with write access': '任何擁有寫入權限的人',
    'Create configuration': '建立設定',
    'Enabled with advanced setup allowed': '已啟用並允許使用進階設定',
    Labeled: '已加上標籤',
    'Default setup will use standard GitHub runners torun scans.': '預設設定會使用標準 GitHub 執行器執行掃描。',
    'Default setup will use standard GitHub runners to run scans.': '預設設定會使用標準 GitHub 執行器執行掃描。',
    'Default setup will use the labeled GitHub or self-hosted runners defined below.':
      '預設設定會使用下方指定的已加上標籤的 GitHub 執行器或自架執行器。',
    "Override and enable this feature on runnerslabeled 'dependency-submission'.":
      '在帶有「dependency-submission」標籤的執行器上覆寫並啟用此功能。',
    "Override and enable this feature on runners labeled 'dependency-submission'.":
      '在帶有「dependency-submission」標籤的執行器上覆寫並啟用此功能。',
    'Override existing repository settings and enablethis feature.': '覆寫現有儲存庫設定並啟用此功能。',
    'Override existing repository settings and enable this feature.': '覆寫現有儲存庫設定並啟用此功能。',
    'Override existing repository settings and disablethis feature.': '覆寫現有儲存庫設定並停用此功能。',
    'Override existing repository settings and disable this feature.': '覆寫現有儲存庫設定並停用此功能。',
    'Do not override existing repository settings forthis feature.': '不要覆寫此功能的現有儲存庫設定。',
    'Do not override existing repository settings for this feature.': '不要覆寫此功能的現有儲存庫設定。',
    'Override existing repository settings and enabledefault setup.': '覆寫現有儲存庫設定並啟用預設設定。',
    'Override existing repository settings and enable default setup.': '覆寫現有儲存庫設定並啟用預設設定。',
    'Override existing repository settings and enabledefault setup, unless advanced setup is alreadyenabled. Allow the repository to switch fromdefault to advanced setup.':
      '覆寫現有儲存庫設定並啟用預設設定，除非已啟用進階設定。允許儲存庫從預設設定切換為進階設定。',
    'Override existing repository settings and enable default setup, unless advanced setup is already enabled. Allow the repository to switch from default to advanced setup.':
      '覆寫現有儲存庫設定並啟用預設設定，除非已啟用進階設定。允許儲存庫從預設設定切換為進階設定。',
    'Override existing repository settings and disabledefault setup. This will not affect advanced setup.':
      '覆寫現有儲存庫設定並停用預設設定。這不會影響進階設定。',
    'Override existing repository settings and disable default setup. This will not affect advanced setup.':
      '覆寫現有儲存庫設定並停用預設設定。這不會影響進階設定。'
  },
  scoped: {
    'additional Secret Protection': '額外的機密保護',
    'additional Code Security': '額外的程式碼安全性',
    'Default setup': '預設設定',
    'existing repositories': '個現有儲存庫'
  },
  regexp: [
    [/^Select up to (\d[\d,]*) repositor(?:y|ies)\.$/, '最多可選取 $1 個儲存庫。'],
    [/^(\d[\d,]*) additional (?:Secret Protection|机密保护|機密保護) (?:licenses?|个许可证|個授權(?:條款)?) (?:required|必需|必要|需要)$/, '還需要 $1 個機密保護授權'],
    [/^(\d[\d,]*) additional (?:Code Security|代码安全|程式碼安全性) (?:licenses?|个许可证|個授權(?:條款)?) (?:required|必需|必要|需要)$/, '還需要 $1 個程式碼安全性授權'],
    [/^•\s*([\d,]+) available$/, '• $1 個可用'],
    [/^([\d,]+) existing repositories$/, '$1 個現有儲存庫'],
    [/^This will replace (.+) as the default configuration for newly created public repositories\.$/, '這將取代 $1，作為新建公開儲存庫的預設設定。'],
    [/^These settings will apply to\s*(\d+) existing repositories and all new repositories going forward\.$/, '這些設定將套用至$1 個現有儲存庫以及之後新增的所有儲存庫。'],
    [/^These settings will apply to\s*(\d+) existing repositories and all new private and internal repositories going forward\.$/, '這些設定將套用至$1 個現有儲存庫以及之後新增的所有私人和內部儲存庫。'],
    // 目标存储库计数：0 repositories matching（数量、名词、matching 是相邻文本节点，整体匹配）
    [/^([\d,]+) repositor(?:y|ies) matching$/, '$1 個符合的儲存庫'],
    [/^([\d,]+) repositor(?:y|ies)$/, '$1 個儲存庫']
  ],
  inline: [
    // 数字占据首个元素时，前面没有可写入译文的文本节点。
    [/^\{#\}additional Secret Protection licenses? required$/, '{#} 個機密保護授權待補足'],
    [/^\{#\}additional Code Security licenses? required$/, '{#} 個程式碼安全性授權待補足'],
    [/^\{#\}additional\{\}licenses? required$/, '{#} 個{}授權待補足'],
    ['These settings will apply to{} existing repositories and all new repositories going forward.', '這些設定將套用至{} 個現有儲存庫以及之後新增的所有儲存庫。'],
    ['These settings will apply to {} existing repositories and all new repositories going forward.', '這些設定將套用至 {} 個現有儲存庫以及之後新增的所有儲存庫。'],
    ['These settings will apply to{} existing repositories and all new private and internal repositories going forward.', '這些設定將套用至{} 個現有儲存庫以及之後新增的所有私人和內部儲存庫。'],
    ['These settings will apply to {} existing repositories and all new private and internal repositories going forward.', '這些設定將套用至 {} 個現有儲存庫以及之後新增的所有私人和內部儲存庫。']
  ]
} satisfies PageDictionary

/**
 * 组织设置中带目标存储库筛选框的页：存储库策略（settings/policies/*）、规则集与规则洞察（settings/rules/*）、
 * 安全配置（settings/security_products）、代码质量（settings/code-quality）、操作策略（settings/actions/rules/*），叠加在 org-settings 之上。
 * 目标存储库的筛选框与存储库列表的筛选框是同一组件，沿用 organization/repos-filter；
 * 只在本页面类型生效，避免宽泛的筛选规则影响其他组织设置页。
 */
export default mergeDictionaries(reposFilter, policies) satisfies PageDictionary
