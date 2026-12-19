import type { PageDictionary } from '../../../core/types'
import { atTime, DATE_SOURCE, joinCjk, translateTime } from '../helpers'

const ALERT_SEVERITY: Readonly<Record<string, string>> = {
  critical: '重大',
  high: '高嚴重性',
  moderate: '中嚴重性',
  low: '低嚴重性'
}

/**
 * 依赖项关系图：依赖项（/network/dependencies）、被依赖（/network/dependents）、
 * Dependabot 更新（/network/updates）、依赖路径对话框、SBOM 导出、未启用状态。
 */
export default {
  static: {
    'Dependency graph': '相依性圖表',
    'Dependency Insights menu': '相依性洞察選單',
    Dependencies: '相依項目',
    Dependents: '被相依項目',
    'Network Dependents': '被相依項目',
    'Export SBOM': '匯出 SBOM',
    'Dependency files checked': '相依性檔案檢查於',
    'Tell us how to make the Dependency Graph work better for you with a few quick questions.':
      '回答幾個簡短問題，告訴我們如何讓相依性圖表更適合你。',

    // 依赖项列表（Direct / Transitive 作「直接」「間接」，同台湾通行的「直接相依」「間接相依」）
    'Search all dependencies': '搜尋所有相依項目',
    'Filter ecosystems': '篩選生態系',
    Ecosystems: '生態系',
    'Filter by ecosystem': '依生態系篩選',
    'Filter by ecosystem options': '依生態系篩選選項',
    'No ecosystems found.': '找不到生態系。',
    Transitive: '間接',
    Direct: '直接',
    'Learn more about SBOMS.': '瞭解 SBOM。',
    'Supported ecosystems will have transitivity labels on their packages.': '受支援的生態系會在套件上顯示直接/間接相依標籤。',
    'View transitive paths': '查看間接相依路徑',
    'You can view transitive paths for packages within supported ecosystems.': '你可以查看受支援生態系中套件的間接相依路徑。',
    'Show dependency options': '顯示相依項目選項',
    'No dependencies found.': '找不到相依項目。',
    'No dependencies matched your search.': '沒有與搜尋相符的相依項目。',
    'Clear your search': '清除搜尋',
    'or try a different search query.': '或嘗試其他搜尋字詞。',
    'Dependency file checks have': '相依性檔案檢查發現',
    'View Dependabot alert': '查看 Dependabot 警示',
    // To view your dependency graph, … define dependencies in <one of the supported manifest file types>, like …
    'To view your dependency graph, your repository must define dependencies in': '若要查看相依性圖表，儲存庫必須將相依項目定義在',
    'Detect additional dependencies with GitHub Actions': '使用 GitHub 動作偵測更多相依項目',
    // … GitHub Actions adds your dependencies using the <dependency submission API> so you can receive …
    'Not all dependencies are automatically detected for ecosystems like Gradle. GitHub Actions adds your dependencies using the':
      'Gradle 等生態系的相依項目並非都能自動偵測。GitHub 動作新增你的相依項目時使用',
    'so you can receive Dependabot alerts for known vulnerabilities.': '，讓你能收到已知漏洞的 Dependabot 警示。',
    'View in Marketplace': '在市集中查看',
    // These dependencies are defined in <owner/repo>’s manifest files, such as …
    'These dependencies are defined in': '這些相依項目定義在',
    '’s manifest files, such as': '的資訊清單檔案中，例如',
    "'s manifest files, such as": '的資訊清單檔案中，例如',
    'Dependencies defined in': '相依項目定義於',
    'Dependencies defined in these manifest files have known security vulnerabilities and should be updated:':
      '這些資訊清單檔案中定義的相依項目有已知的安全性漏洞，應予以更新：',
    'Known security vulnerability in': '已知的安全性漏洞位於',
    'Known vulnerability found': '發現已知漏洞',
    'update suggested:': '建議更新：',
    'Always verify the validity and compatibility of suggestions with your codebase.': '務必確認建議有效且與你的程式碼庫相容。',
    'What’s not been updated': '尚未更新的內容',
    "What's not been updated": '尚未更新的內容',

    // 未启用：The owner of this repository has not yet enabled … Once enabled, you can <track this repository’s dependencies>.
    'Dependency graph is disabled': '相依性圖表已停用',
    'The owner of this repository has not yet enabled the dependency graph. Once enabled, you can':
      '此儲存庫的擁有者尚未啟用相依性圖表。啟用後，你可以',
    'Dependency graph has not been enabled by an organization owner or a user with admin permissions for this repository. Once enabled, you can':
      '組織擁有者或具有此儲存庫管理員權限的使用者尚未啟用相依性圖表。啟用後，你可以',
    'track this repository’s dependencies': '追蹤此儲存庫的相依項目',
    "track this repository's dependencies": '追蹤此儲存庫的相依項目',
    'Learn more about how we use your data.': '瞭解我們如何使用你的資料。',
    'Learn more about how we use your data': '瞭解我們如何使用你的資料',
    'Enable the dependency graph': '啟用相依性圖表',
    // Track this repository’s <dependencies and sub-dependencies>
    'Track this repository’s': '追蹤此儲存庫的',
    "Track this repository's": '追蹤此儲存庫的',
    'dependencies and sub-dependencies': '相依項目和子相依項目',
    'is not enabled for this repository. Click on "Enable the dependency graph" below to enable it.':
      '未在此儲存庫中啟用。按一下下方的「啟用相依性圖表」以啟用。',
    // If you’d like to enable the <dependency graph> and <vulnerability alerting>, click on "Allow access" below …
    'If you’d like to enable the': '如果要啟用',
    "If you'd like to enable the": '如果要啟用',
    'click on "Allow access" below to enable it.': '按一下下方的「允許存取」以啟用。',
    ', click on "Allow access" below to enable it.': '，按一下下方的「允許存取」以啟用。',

    // 被依赖列表：Repositories that depend on <软件包>
    'Filter by Package': '依套件篩選',
    'Package:': '套件：',
    'Repositories that depend on': '相依於以下套件的儲存庫',
    'Repositories owned by': '儲存庫的擁有者為',
    'that depend on': '且相依於以下套件',
    Relationships: '相依關係',
    'Packages that depend on': '相依於以下套件的套件',
    'These counts are approximate and may not exactly match the dependents shown below.':
      '這些計數為近似值，可能與下方顯示的被相依項目不完全相符。',
    'Filter by Owner': '依擁有者篩選',
    'Filter by owner': '依擁有者篩選',
    'Filter by owner menu': '依擁有者篩選選單',
    'Filter by owner list': '依擁有者篩選清單',
    'Enter a user name': '輸入使用者名稱',
    'Filter by this user': '依此使用者篩選',
    'We haven’t found any dependents for this repository yet.': '尚未發現此儲存庫的被相依項目。',
    "We haven't found any dependents for this repository yet.": '尚未發現此儲存庫的被相依項目。',
    'We’ll keep looking!': '我們會繼續尋找！',
    "We'll keep looking!": '我們會繼續尋找！',
    'GitHub does not currently determine the dependents of private repositories': 'GitHub 目前不會判定私人儲存庫的被相依項目',

    // Dependabot 更新（/network/updates）
    'Enable Dependabot': '啟用 Dependabot',
    "Dependabot isn't enabled": '未啟用 Dependabot',
    'Dependabot isn’t enabled': '未啟用 Dependabot',
    "Dependabot isn't enabled on forks by default": '分叉預設不啟用 Dependabot',
    'Dependabot isn’t enabled on forks by default': '分叉預設不啟用 Dependabot',
    "Dependabot version updates aren't configured yet": '尚未設定 Dependabot 版本更新',
    'Dependabot version updates aren’t configured yet': '尚未設定 Dependabot 版本更新',
    'Dependabot creates pull requests to keep your dependencies up-to-date.': 'Dependabot 會建立拉取請求，讓你的相依項目保持最新。',
    'Create config file': '建立設定檔',
    'Recent update jobs': '最近的更新作業',
    // <Dependabot version updates> automatically keep your application up-to-date …
    'automatically keep your application up-to-date by periodically updating dependencies to their latest versions.':
      '會定期將相依項目更新到最新版本，讓你的應用程式自動保持最新。',
    'can also help keep dependencies updated.': '也能協助讓相依項目保持最新。',
    'Monitored dependency files': '受監控的相依性檔案',
    'Check for updates': '檢查更新',
    'Recent jobs': '最近的作業',
    'Update check processed': '更新檢查已處理',
    'No PRs affected': '沒有受影響的拉取請求',
    'Started checking for updated dependencies.': '已開始檢查相依項目更新。',
    'Running version update job now': '正在執行版本更新作業',
    'Dependabot update logs': 'Dependabot 更新記錄',
    'Dependabot update logs provide information on what we attempted to update and why. Logs will also show details of any errors or warnings that may have occurred.':
      'Dependabot 更新記錄提供我們嘗試更新的內容及原因等資訊。記錄也會詳細說明可能發生的錯誤或警告。',
    'Logs are retained according to your retention policy': '記錄會依你的保留原則保留',
    'Dependabot cannot open any more pull requests': 'Dependabot 無法再建立更多拉取請求',
    'Errored with the message "Dependabot cannot open any more pull requests"': '發生錯誤並顯示訊息「Dependabot 無法再建立更多拉取請求」'
  },
  scoped: {
    'Dependabot will open new pull requests once you merge or close the already open pull requests. You can also update this limit in the config file.':
      '合併或關閉現有拉取請求後，Dependabot 將建立新的拉取請求。也可以在設定檔中修改此上限。',
    'Troubleshoot Dependabot errors': '排解 Dependabot 錯誤',
    // 检查状态异步加载，提交哈希由独立链接承载；未知结构按片段兜底
    'Dependency file check in progress for commit': '正在檢查以下提交的相依性檔案',
    'for commit': '對應提交',
    // 链接文字含句末的「中」：…必須將相依項目定義在 <任一種支援的資訊清單檔案中>，例如 …
    'one of the supported manifest file types': '任一種支援的資訊清單檔案中',
    ', like': '，例如',
    'dependency submission API': '相依性提交 API',
    'dependency graph': '相依性圖表',
    'vulnerability alerting': '漏洞警示',
    'Allow access': '允許存取',
    'Dependabot version updates': 'Dependabot 版本更新',
    'Dependabot security updates': 'Dependabot 安全性更新',
    'view logs': '查看記錄',
    'View logs': '查看記錄',
    Finished: '已完成',
    'Running now': '正在執行',
    'Version update': '版本更新',
    'Update jobs': '更新作業',
    'Update details': '更新詳細資料',
    Affected: '受影響',
    'Logs are': '記錄會',
    retained: '保留',
    'according to your retention policy': '依你的保留原則',
    'Secret scanning': '機密掃描',
    // 生态系统筛选项（与 npm 并列）；产品名按用户规定译出，同 security 公告的生态系统选项
    'GitHub Actions': 'GitHub 動作'
  },
  inline: [
    [/^Errored with the message "\{\}" and (\d+) other errors?$/, '錯誤訊息為「{}」，另有 $1 個錯誤'],
    ['{} Dependency files checked {} for commit {}', '{} 於 {}檢查了相依性檔案 · 對應提交 {}'],
    ['Dependency files checked {} for commit {}', '於 {}檢查了相依性檔案 · 對應提交 {}'],
    // 保留策略说明中的 retained 是独立链接，译文将链接放在句末。
    ['Logs are {} according to your retention policy', '記錄會依你的保留原則{}'],
    ['Errored with the message "{}"', '發生錯誤並顯示訊息「{}」'],
    // 检测工具名由 strong 包装，日期与许可证同处尾部文本节点。
    [
      new RegExp(`^\\{\\} · \\{\\} · Detected by \\{\\} on (${DATE_SOURCE})(?: · (.+))?$`),
      (_, date, license) => `{} · {} · 由 {} ${atTime(date, '偵測')}${license ? ` · ${license}` : ''}`
    ],
    // 状态前可能带 SVG 图标；只调整文字，保留提交链接与时间元素
    ['{} Dependency file check in progress for commit {}…', '{} 正在檢查提交 {} 的相依性檔案…'],
    ['Dependency file check in progress for commit {}…', '正在檢查提交 {} 的相依性檔案…']
  ],
  regexp: [
    [/^Version update (\d+)$/, '版本更新 $1'],
    [/^The open pull request limit has been exceeded\. The current limit is: (\d+)\.$/, '已超過開啟的拉取請求上限。目前上限為 $1。'],
    [
      /^Errored with the message "Dependabot cannot open any more pull requests" and (\d+) other errors?$/,
      '錯誤訊息為「Dependabot 無法再建立更多拉取請求」，另有 $1 個錯誤'
    ],
    [
      new RegExp(`^Detected by dependabot on (${DATE_SOURCE})$`),
      (_, date) => joinCjk(joinCjk('Dependabot 於', translateTime(date)), '偵測到')
    ],
    [/^Dependency file checks? (?:has|have) ([\d,]+) errors?\.$/, '相依性檔案檢查發現 $1 個錯誤。'],
    [/^([\d,]+) errors?$/, '$1 個錯誤'],
    [
      /^([\d,]+) (critical|high|moderate|low)(?: · ([\d,]+) total)?$/,
      (_, count, severity, total) => `${count} 個${ALERT_SEVERITY[severity]}警示${total ? ` · 共 ${total} 個` : ''}`
    ],
    // 依赖条目元信息：· Detected automatically on Oct 18, 2026 · MIT
    [
      new RegExp(`^· Detected automatically on (${DATE_SOURCE})(?: · (.+))?$`),
      (_, date, license) => `${joinCjk(joinCjk('· 於', translateTime(date)), '自動偵測到')}${license ? ` · ${license}` : ''}`
    ],
    // 依赖路径对话框
    [/^Paths for (.+)$/, '$1 的路徑'],
    [/^Showing ([\d,]+) paths?\. Export SBOM to view all paths\.$/, '顯示 $1 條路徑。匯出 SBOM 以查看所有路徑。'],
    // 计数
    [/^([\d,]+) Total$/, '共 $1 個'],
    [/^([\d,]+) (Repositor(?:y|ies)|Packages?)$/, (_, count, kind) => `${count} 個${kind.startsWith('Repositor') ? '儲存庫' : '套件'}`],
    // 页面标题片段：Network Dependents · owner/repo · @scope/name repositories
    // 软件包名须像软件包名（@scope/name、小写开头，或含 . : /），避免误命中「12 repositories」「Public repositories」
    [
      /^(@[\w.-]+\/[\w.-]+|[a-z][\w.:/-]*|[A-Z0-9][\w-]*[.:/][\w.:/-]*) (repositories|packages)$/,
      (_, name, kind) => `相依於 ${name} 的${kind === 'repositories' ? '儲存庫' : '套件'}`
    ]
  ],
  ignore: [
    // 软件包名、清单文件路径
    'a[data-hovercard-type="dependendency_graph_package"]',
    'a[data-hovercard-type="dependency_graph_package"]',
    'a[data-test-selector="dg-repo-pkg-manifest"]',
    '#dependents .select-menu-item-text',
    '#dependents p[role="status"] > strong'
  ]
} satisfies PageDictionary
