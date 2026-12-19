import { atTime, RELATIVE_SOURCE, TIME_SOURCE, joinCjk, relativeTime, translateTime } from '../helpers'
import type { PageDictionary } from '../../../core/types'
import { BYPASS_ACTOR_ACTIONS_RULE, DEPENDABOT_RULES_REGEXP, DEPENDABOT_RULES_SCOPED } from '../org-settings/security'

/**
 * 存储库设置 · Advanced Security（代码安全与分析）：专用漏洞报告、依赖项关系图、自动依赖项提交、Dependabot、
 * 代码扫描（CodeQL 默认 / 高级设置、Copilot Autofix、检查运行失败阈值）、Secret Protection、警报访问权限；
 * Dependabot 规则页（/<owner>/<repo>/settings/dependabot_rules）。
 * 与组织设置共用的文字沿用 org-settings / settings-developer 的译法；Dependabot 规则页取用 org-settings/security.ts 的共用常量。
 * 产品名译法见 nav.ts 文件头：Advanced Security → 進階安全性、Secret Protection → 機密保護、Actions 运行器 → 動作執行器
 * （与 org-settings/security.ts 同一标签同译）、GitHub Actions → GitHub 動作、Copilot Autofix → Copilot 自動修正；
 * CodeQL、Dependabot 保留。
 * 术语：dependency → 相依（相依項目、相依性圖表），manifest → 資訊清單，ecosystem → 生態系，actor → 執行者，
 * bypass → 繞過，dismiss（警示）→ 解除，eligible → 符合資格，extended → 擴充，preset → 預設集，
 * severity level → 嚴重性層級，threshold → 門檻，check in → 簽入，self-hosted → 自架，credential → 認證資訊，
 * finding → 發現項目（同 security/code-scanning.ts）。
 */
export default {
  static: {
    // 简介
    "Advanced Security features help keep your repository secure and updated. By enabling these features, you're granting us permission to perform read-only analysis on your repository.":
      '進階安全性功能可協助你的儲存庫保持安全和最新。啟用這些功能即表示你授權我們對儲存庫執行唯讀分析。',
    'Advanced Security features help keep your repository secure and updated. By enabling these features, you’re granting us permission to perform read-only analysis on your repository.':
      '進階安全性功能可協助你的儲存庫保持安全和最新。啟用這些功能即表示你授權我們對儲存庫執行唯讀分析。',
    "Advanced Security features help keep your repository secure and updated. By enabling these features, you're granting us permission to perform read-only analysis on your repository. Unarchive your repository to access additional features.":
      '進階安全性功能可協助你的儲存庫保持安全和最新。啟用這些功能即表示你授權我們對儲存庫執行唯讀分析。取消封存儲存庫以使用更多功能。',
    'Advanced Security features help keep your repository secure and updated. By enabling these features, you’re granting us permission to perform read-only analysis on your repository. Unarchive your repository to access additional features.':
      '進階安全性功能可協助你的儲存庫保持安全和最新。啟用這些功能即表示你授權我們對儲存庫執行唯讀分析。取消封存儲存庫以使用更多功能。',
    "Security and analysis features help keep your repository secure and updated. By enabling these features, you're granting us permission to perform read-only analysis on your repository.":
      '安全性和分析功能可協助你的儲存庫保持安全和最新。啟用這些功能即表示你授權我們對儲存庫執行唯讀分析。',
    'Security and analysis features help keep your repository secure and updated. By enabling these features, you’re granting us permission to perform read-only analysis on your repository.':
      '安全性和分析功能可協助你的儲存庫保持安全和最新。啟用這些功能即表示你授權我們對儲存庫執行唯讀分析。',

    // 私下回报漏洞、相依性图表
    'Allow your community to privately report potential security vulnerabilities to maintainers and repository owners.':
      '允許社群向維護者和儲存庫擁有者私下回報潛在的安全性漏洞。',
    'Learn more about private vulnerability reporting': '瞭解私下回報漏洞',
    'Enable private vulnerability reporting': '啟用私下回報漏洞',
    'Submission requirements': '提交要求',
    'Require a CWE assignment': '要求指派 CWE',
    'Require at least one CWE before submission.': '提交前至少需要指派一個 CWE。',
    'Daily advisory limit': '每日公告數量上限',
    'Limit how many private vulnerability reports this repository can receive per day.': '限制此儲存庫每天可接收的私下漏洞回報數量。',
    'Trusted reporters': '受信任的回報者',
    'Find a trusted reporter...': '尋找受信任的回報者...',
    'Find a trusted reporter': '尋找受信任的回報者',
    'Add trusted reporter': '新增受信任的回報者',
    'Trusted reporter added.': '已新增受信任的回報者。',
    'Trusted reporter removed.': '已移除受信任的回報者。',
    'Understand your dependencies.': '瞭解你的相依項目。',
    'Dependency Scanning': '相依性掃描',
    // 「Understand the packages this repository depends on and secure its」+「software supply chain」
    'Understand the packages this repository depends on and secure its': '瞭解此儲存庫相依的套件並保護其',
    'software supply chain': '軟體供應鏈',
    'Learn more about software supply chain security (opens in a new tab)': '瞭解軟體供應鏈安全性（在新分頁中開啟）',
    "Identify and understand your project's dependencies.": '識別並瞭解專案的相依項目。',
    'Identify and understand your project’s dependencies.': '識別並瞭解專案的相依項目。',
    'Disabling the dependency graph will also disable Dependabot alerts and Dependabot security updates.':
      '停用相依性圖表也會停用 Dependabot 警示和 Dependabot 安全性更新。',
    'Disabling the dependency graph will also disable Dependabot alerts.': '停用相依性圖表也會停用 Dependabot 警示。',
    // 与 insights/dependency-graph.ts 的「相依性提交 API」一致
    'Automatic dependency submission': '自動相依性提交',
    'Automatically detect and report build-time dependencies for select ecosystems.': '自動偵測並回報部分生態系的建置階段相依項目。',
    'Use standard GitHub runners': '使用標準 GitHub 執行器',
    'Enabled for labeled runners': '已為帶有標籤的執行器啟用',
    "Use runners labeled with 'dependency-submission'": '使用帶有「dependency-submission」標籤的執行器',
    'No runners with this label assigned to repository': '儲存庫未指派帶有此標籤的執行器',

    // Dependabot
    'Keep your dependencies secure and up-to-date.': '讓相依項目保持安全和最新。',
    // 后接「Dependabot」链接：with 改作判断句「…的工具是」+「Dependabot」；原文无标点，译文不加
    'Keep your dependencies secure and up-to-date with': '讓相依項目保持安全和最新的工具是',
    'Learn more about Dependabot': '瞭解 Dependabot',
    'Learn more about Dependabot (opens in a new tab)': '瞭解 Dependabot（在新分頁中開啟）',
    'Receive alerts when vulnerabilities are detected in your dependencies.': '在相依項目中偵測到漏洞時接收警示。',
    'Receive alerts when malware is detected in your dependencies.': '在相依項目中偵測到惡意軟體時接收警示。',
    'Dependabot auto-triage rules': 'Dependabot 自動分類規則',
    'Define rules for security updates and auto-dismissals on Dependabot alerts.': '為 Dependabot 警示的安全性更新和自動解除定義規則。',
    "Dependabot alerts needs the dependency graph to be enabled, so we'll turn that on too.":
      'Dependabot 警示需要啟用相依性圖表，因此我們也會一併開啟。',
    'Dependabot alerts needs the dependency graph to be enabled, so we’ll turn that on too.':
      'Dependabot 警示需要啟用相依性圖表，因此我們也會一併開啟。',
    // 拉取请求语境的动词 open → 建立
    'Automatically open pull requests for alerts with a patch.': '自動為有修補程式的警示建立拉取請求。',
    'Group security updates into one pull request per package manager and manifest directory. For advanced configuration, disable this setting and use dependabot.yml.':
      '將安全性更新依套件管理員和資訊清單目錄分組，每組合併為一個拉取請求。如需進階設定，請停用此設定並使用 dependabot.yml。',
    // 「Automatically open dependency update pull requests by」+「configuring dependabot.yml」：by 译作「…的方法是」
    'Automatically open dependency update pull requests by': '自動建立相依項目更新拉取請求的方法是',
    'configuring dependabot.yml': '設定 dependabot.yml',
    'Create dependabot.yml': '建立 dependabot.yml',
    'Edit dependabot.yml': '編輯 dependabot.yml',
    'Receive alerts for vulnerabilities that affect your dependencies and manually generate Dependabot pull requests to resolve these vulnerabilities.':
      '接收影響相依項目的漏洞警示，並手動產生 Dependabot 拉取請求來解決這些漏洞。',
    'Configure alert notifications': '設定警示通知',
    'Create your own custom rules and manage alert presets.': '建立自訂規則並管理警示預設集。',
    'Review and manage alert presets.': '查看並管理警示預設集。',
    // 「Dependabot rules」行的齿轮按钮（组织安全设置页同用此条）
    'Configure Dependabot rules': '設定 Dependabot 規則',
    // 警示列表的 open 作「未解決」
    'Enabling this option will result in Dependabot automatically attempting to open pull requests to resolve every open Dependabot alert with an available patch.':
      '啟用此選項後，Dependabot 會自動嘗試建立拉取請求，以解決每個有可用修補程式的未解決 Dependabot 警示。',
    'Enabling this option will result in Dependabot automatically attempting to open pull requests to resolve every open Dependabot alert with an available patch. If you would like more specific configuration options, leave this disabled and use':
      '啟用此選項後，Dependabot 會自動嘗試建立拉取請求，以解決每個有可用修補程式的未解決 Dependabot 警示。如需更具體的設定選項，請保持停用並使用',
    "Dependabot security updates needs the dependency graph and Dependabot alerts to be enabled, so we'll turn them on too.":
      'Dependabot 安全性更新需要啟用相依性圖表和 Dependabot 警示，因此我們也會一併開啟。',
    'Dependabot security updates needs the dependency graph and Dependabot alerts to be enabled, so we’ll turn them on too.':
      'Dependabot 安全性更新需要啟用相依性圖表和 Dependabot 警示，因此我們也會一併開啟。',
    "Dependabot security updates needs Dependabot alerts to be enabled, so we'll turn that on too.":
      'Dependabot 安全性更新需要啟用 Dependabot 警示，因此我們也會一併開啟。',
    'Dependabot security updates needs Dependabot alerts to be enabled, so we’ll turn that on too.':
      'Dependabot 安全性更新需要啟用 Dependabot 警示，因此我們也會一併開啟。',
    // 末尾「 -」后接「learn more here」链接，照原文保留
    'Groups all available updates that resolve a Dependabot alert into one pull request (per package manager and directory of requirement manifests). This option may be overridden by group rules specified in dependabot.yml -':
      '將所有可解決 Dependabot 警示的可用更新合併為一個拉取請求（依套件管理員和需求資訊清單目錄分組）。dependabot.yml 中指定的分組規則可能會覆寫此選項 -',
    "Grouped security updates needs the dependency graph, Dependabot alerts and Dependabot security updates to be enabled, so we'll turn them on too":
      '分組安全性更新需要啟用相依性圖表、Dependabot 警示和 Dependabot 安全性更新，因此我們也會一併開啟',
    'Grouped security updates needs the dependency graph, Dependabot alerts and Dependabot security updates to be enabled, so we’ll turn them on too':
      '分組安全性更新需要啟用相依性圖表、Dependabot 警示和 Dependabot 安全性更新，因此我們也會一併開啟',
    "Grouped security updates needs Dependabot alerts and Dependabot security updates to be enabled, so we'll turn them on too.":
      '分組安全性更新需要啟用 Dependabot 警示和 Dependabot 安全性更新，因此我們也會一併開啟。',
    'Grouped security updates needs Dependabot alerts and Dependabot security updates to be enabled, so we’ll turn them on too.':
      '分組安全性更新需要啟用 Dependabot 警示和 Dependabot 安全性更新，因此我們也會一併開啟。',
    "Grouped security updates needs Dependabot security updates to be enabled, so we'll turn that on too.":
      '分組安全性更新需要啟用 Dependabot 安全性更新，因此我們也會一併開啟。',
    'Grouped security updates needs Dependabot security updates to be enabled, so we’ll turn that on too.':
      '分組安全性更新需要啟用 Dependabot 安全性更新，因此我們也會一併開啟。',
    'Allow Dependabot to open pull requests automatically to keep your dependencies up-to-date when new versions are available.':
      '允許 Dependabot 在有新版本時自動建立拉取請求，讓相依項目保持最新。',
    'Learn more about configuring a dependabot.yml file': '瞭解如何設定 dependabot.yml 檔案',
    'Learn more about configuring a dependabot.yml file.': '瞭解如何設定 dependabot.yml 檔案。',
    'Learn more about Dependabot.': '瞭解 Dependabot。',
    'Run Dependabot security and version updates on Actions runners.': '在動作執行器上執行 Dependabot 安全性更新和版本更新。',
    'Run Dependabot security and version updates on self-hosted Actions runners.':
      '在自架動作執行器上執行 Dependabot 安全性更新和版本更新。',

    // 代码扫描
    'Code scanning with GitHub Actions is not available for this repository.': '此儲存庫無法使用透過 GitHub 動作執行的程式碼掃描。',
    // 后接「enable it」与「submit code scanning results externally using the API」链接
    'GitHub Actions is disabled on this repository because it is a fork. To use code scanning please':
      '此儲存庫是分叉，因此已停用 GitHub 動作。若要使用程式碼掃描，請',
    'GitHub Actions is disabled on this repository by an enterprise or organization policy. To use code scanning, please ask your organization administrator to enable Actions, or':
      '企業或組織政策已在此儲存庫停用 GitHub 動作。若要使用程式碼掃描，請要求組織管理員啟用 GitHub 動作，或',
    // submit 作「送出」，与 commit（提交）分开
    'submit code scanning results externally using the API': '使用 API 從外部送出程式碼掃描結果',
    'Prevent direct alert dismissals': '禁止直接解除警示',
    'Actors must submit requests to dismiss an alert. This can impact pull requests requiring code scanning dismissal to merge.':
      '執行者必須送出請求才能解除警示。這可能會影響需要解除程式碼掃描警示才能合併的拉取請求。',
    'CodeQL analysis': 'CodeQL 分析',
    'Identify vulnerabilities and errors with CodeQL for eligible repositories.': '使用 CodeQL 為符合資格的儲存庫識別漏洞和錯誤。',
    'Last scan': '上次掃描',
    'CodeQL will automatically find the best configuration for your repository.': 'CodeQL 會自動為你的儲存庫找出最佳設定。',
    'Languages detected in this repository are not compatible with this setup type at this time. Use the advanced setup instead.':
      '此儲存庫中偵測到的語言目前與此設定類型不相容。請改用進階設定。',
    'Customize your CodeQL configuration via a YAML file checked into the repository.': '透過簽入儲存庫的 YAML 檔案自訂 CodeQL 設定。',
    'Not supported': '不支援',
    'Languages on this repository are not compatible with this feature. Learn more about': '此儲存庫中的語言與此功能不相容。瞭解',
    'supported languages and frameworks': '支援的語言和架構',
    'CodeQL default configuration': 'CodeQL 預設設定',
    'These languages were detected on the default branch of this repository.': '在此儲存庫的預設分支上偵測到這些語言。',
    'Select one or more languages detected on the default branch for CodeQL to scan.':
      '選取預設分支上偵測到的一或多種語言，供 CodeQL 掃描。',
    '* These languages may require a custom build configuration for a successful setup.': '* 這些語言可能需要自訂建置組態才能成功設定。',
    'Scan settings': '掃描設定',
    'Adjust the CodeQL scanning strategy to suit the needs of this application': '調整 CodeQL 掃描策略以滿足此應用程式的需求',
    'Select the runner used for default setup.': '選取預設設定使用的執行器。',
    'Select the group of CodeQL queries to run against your code': '選取要對你的程式碼執行的 CodeQL 查詢群組',
    'Threat model': '威脅模型',
    'Select the sources of tainted data that may pose a risk to this application.': '選取可能對此應用程式構成風險的污點資料來源。',
    'Remote and local sources': '遠端與本機來源',
    'Remote sources': '遠端來源',
    'For applications that do not trust data from remote sources such as the network': '適用於不信任網路等遠端來源資料的應用程式',
    'For applications that do not trust data from local sources such as files or CLI commands':
      '適用於不信任檔案或 CLI 命令等本機來源資料的應用程式',
    'No CodeQL supported languages to scan in this repository': '此儲存庫中沒有 CodeQL 支援掃描的語言',
    // 「CodeQL will automatically perform the first scan when it detects」+「a supported language」+「on the default branch.」
    'CodeQL will automatically perform the first scan when it detects': 'CodeQL 在預設分支上偵測到',
    'a supported language': '支援的語言',
    'CodeQL high-precision queries.': 'CodeQL 高精確度查詢。',
    'Queries from the default suite, plus lower severity and precision queries.': '預設套件中的查詢，以及嚴重性和精確度較低的查詢。',
    'This is the runner default setup will use to run': '這是預設設定執行時將使用的執行器',
    'Loading runner info...': '正在載入執行器資訊...',
    'Loading runner info…': '正在載入執行器資訊…',
    'Scan events': '掃描事件',
    'These events will trigger a new scan.': '這些事件會觸發新的掃描。',
    // 后接分支名或「protected branches」
    'On push and pull requests to': '推送和拉取請求至',
    'On a weekly schedule': '每週排程',
    'Next scan of': '下次掃描',
    'Enable CodeQL': '啟用 CodeQL',
    'Enabling CodeQL...': '正在啟用 CodeQL...',
    'Enabling CodeQL…': '正在啟用 CodeQL…',
    'View setup log': '查看設定記錄',
    // 前半句与 nav.ts 的「Repository settings saved.」同译
    'Repository settings saved. This initial setup might take a while because CodeQL will perform a full scan of the repository.':
      '儲存庫設定已儲存。CodeQL 會對儲存庫執行完整掃描，因此首次設定可能需要一段時間。',
    'View last scan log': '查看上次掃描記錄',
    'View Code Scanning alerts': '查看程式碼掃描警示',
    'View CodeQL configuration': '查看 CodeQL 設定',
    'View CodeQL workflow': '查看 CodeQL 工作流程',
    'Switch to advanced': '切換到進階設定',
    'Switch to default': '切換到預設設定',
    'Overriding an existing advanced setup': '覆寫現有進階設定',
    'Switch to a CodeQL workflow?': '切換到 CodeQL 工作流程？',
    'To switch to a workflow-based configuration, we must disable CodeQL first. CodeQL will stop analyzing code and resume once a valid workflow file is committed to the repository.':
      '若要切換到以工作流程為基礎的設定，我們必須先停用 CodeQL。CodeQL 會停止分析程式碼，待有效的工作流程檔案提交到儲存庫後再繼續。',
    'Disable CodeQL': '停用 CodeQL',
    'Disable CodeQL?': '停用 CodeQL？',
    // 后接「manually re-enabled to resume previous analyses」链接；警示状态 open 作「未解決」，close as fixed 作「關閉並標示為已修正」
    'CodeQL will stop analyzing code from this repository. Existing alerts will remain open; you can dismiss them but not close them as fixed, as CodeQL needs to be enabled for that to happen. Existing CodeQL Actions workflows on this repository must be':
      'CodeQL 會停止分析此儲存庫的程式碼。現有警示會維持未解決；你可以解除這些警示，但無法將其關閉並標示為已修正，因為這需要啟用 CodeQL。此儲存庫中現有的 CodeQL 動作工作流程必須',
    'manually re-enabled to resume previous analyses': '手動重新啟用才能繼續先前的分析',
    'Other tools': '其他工具',
    'Add any third-party code scanning tool.': '新增任何第三方程式碼掃描工具。',
    'Explore workflows': '探索工作流程',
    'Suggest fixes for CodeQL alerts using AI. CodeQL default or advanced setup must be enabled for this feature to work. Learn more about the':
      '使用 AI 為 CodeQL 警示建議修正。必須啟用 CodeQL 預設或進階設定，此功能才能運作。瞭解',
    'limitations of autofix code suggestions': '自動修正程式碼建議的限制',
    'Copilot Autofix enablement': 'Copilot 自動修正啟用狀態',
    // credits 作「點數」
    'Assign code scanning alerts to Copilot to create a fix and open a pull request. This feature consumes AI credits.':
      '將程式碼掃描警示指派給 Copilot 以產生修正並建立拉取請求。此功能會耗用 AI 點數。',
    'Agentic autofix enablement': '代理式自動修正啟用狀態',
    'AI Scan': 'AI 掃描',
    'Identify code security findings using AI.': '使用 AI 識別程式碼安全性發現項目。',
    'Identify code security findings using AI. All features consume AI credits.':
      '使用 AI 識別程式碼安全性發現項目。所有功能都會耗用 AI 點數。',
    'Learn more about AI scan': '瞭解 AI 掃描',
    'AI Scan for pull requests': '拉取請求 AI 掃描',
    'Generate security findings for non-CodeQL languages using AI.': '使用 AI 為 CodeQL 不支援的語言產生安全性發現項目。',
    'AI Scan for pull requests enablement': '拉取請求 AI 掃描啟用狀態',
    'AI Scan for repositories': '儲存庫 AI 掃描',
    'Weekly scan': '每週掃描',
    'AI Scan for repositories enablement': '儲存庫 AI 掃描啟用狀態',
    'Scan this repository with AI for additional security findings. Only scans the default branch.':
      '使用 AI 掃描此儲存庫，找出更多安全性發現項目。僅掃描預設分支。',
    'Scan for AI applications': '掃描 AI 應用程式',
    'Scan for AI applications enablement': '掃描 AI 應用程式啟用狀態',
    'Find risks such as indirect prompt injection in AI applications and agents, in any language. Only scans pull requests.':
      '找出 AI 應用程式與代理中的間接提示注入等風險，不限語言。僅掃描拉取請求。',
    'Copilot Autofix for third-party tools': '第三方工具的 Copilot 自動修正',
    'Suggest fixes for third-party alerts using AI. Ensure that these tools are properly configured or that an analysis is uploaded for this feature to work. Learn more about the':
      '使用 AI 為第三方警示建議修正。請確認這些工具已正確設定或已上傳分析，此功能才能運作。瞭解',
    'limitations of autofix code suggestions for third party tools': '第三方工具自動修正程式碼建議的限制',
    'Check runs failure threshold': '檢查執行失敗門檻',
    'Select the alert severity level for code scanning check runs to fail.': '選擇會導致程式碼掃描檢查執行失敗的警示嚴重性層級。',
    'Create a branch ruleset': '建立分支規則集',
    // 「Create a branch ruleset」链接 +「to prevent a branch from merging when these checks fail.」
    'to prevent a branch from merging when these checks fail.': '以在這些檢查失敗時阻止分支合併。',
    'Security alert severity level:': '安全性警示嚴重性層級：',
    // 严重性 Critical 作「重大」
    'Only critical': '僅重大',
    'Standard alert severity level:': '標準警示嚴重性層級：',
    'Only errors': '僅錯誤',
    'Errors and warnings': '錯誤和警告',
    'Code Scanning alert severity settings saved.': '已儲存程式碼掃描警示嚴重性設定。',

    // 机密保护
    'GitHub will always send alerts to partners for detected secrets in public repositories.':
      'GitHub 一律會將公開儲存庫中偵測到的機密警示傳送給合作夥伴。',
    'Continuously monitor this repository to prevent secret exposures and protect credentials. GitHub will always send alerts to partners for detected secrets in public repositories.':
      '持續監控此儲存庫以防止機密外洩並保護認證資訊。GitHub 一律會將公開儲存庫中偵測到的機密警示傳送給合作夥伴。',
    'Token scanning enabled': '已啟用權杖掃描',
    'Disable Secret Protection': '停用機密保護',
    'This will disable Secret Protection for your repository.': '這會為你的儲存庫停用機密保護。',
    'Disable secret scanning alerts': '停用機密掃描警示',
    'Learn more about partner patterns': '瞭解合作夥伴模式',
    'Enable Secret Protection': '啟用機密保護',
    'This will enable Secret Protection for your repository.': '這會為你的儲存庫啟用機密保護。',
    'Enable secret scanning alerts': '啟用機密掃描警示',
    'No additional licenses will be consumed.': '不會額外耗用授權。',
    'Receive alerts on GitHub for detected secrets, keys, or other tokens.': '在 GitHub 上接收偵測到的機密、金鑰或其他權杖的警示。',
    'Custom patterns': '自訂模式',

    // 警示存取权
    'Access to alerts': '警示存取權',
    // 后接「notification settings」链接与句号：「…詳見」+「通知設定」+「。」
    "Admins, users, and teams in the list below have permission to view and manage code scanning, Dependabot, or secret scanning alerts. These users may be notified when a new vulnerability is found in one of this repository's dependencies and when a secret or key is checked in. They will also see additional details when viewing Dependabot security updates. Individuals can manage how they receive these alerts in their":
      '下方清單中的管理員、使用者和團隊有權查看並管理程式碼掃描、Dependabot 或機密掃描警示。在此儲存庫的相依項目中發現新漏洞或有機密、金鑰被簽入時，這些使用者可能會收到通知。他們查看 Dependabot 安全性更新時也會看到更多詳細資料。個人可以管理自己接收這些警示的方式，詳見',
    'Admins, users, and teams in the list below have permission to view and manage code scanning, Dependabot, or secret scanning alerts. These users may be notified when a new vulnerability is found in one of this repository’s dependencies and when a secret or key is checked in. They will also see additional details when viewing Dependabot security updates. Individuals can manage how they receive these alerts in their':
      '下方清單中的管理員、使用者和團隊有權查看並管理程式碼掃描、Dependabot 或機密掃描警示。在此儲存庫的相依項目中發現新漏洞或有機密、金鑰被簽入時，這些使用者可能會收到通知。他們查看 Dependabot 安全性更新時也會看到更多詳細資料。個人可以管理自己接收這些警示的方式，詳見',
    'Choose the people or teams you would like to grant access': '選擇要授予存取權的人員或團隊',
    'You have reached the maximum number of people and teams you can add.': '已達到可新增的人員和團隊數量上限。',
    'Remove one or more to continue adding others.': '移除一或多個後才能繼續新增。',
    'People and teams with access': '具有存取權的人員和團隊',
    'Organization administrators, repository administrators, and teams with the security manager role':
      '組織管理員、儲存庫管理員和具有安全性管理員角色的團隊',
    'These members always see code scanning, Dependabot, and secret scanning alerts.':
      '這些成員一律可以看到程式碼掃描、Dependabot 和機密掃描警示。'
  },
  scoped: {
    'Edit pattern': '編輯模式',
    'Delete pattern': '刪除模式',
    Unpublished: '未發佈',
    'Repository settings updated. This might take a while because CodeQL will perform a full scan of the repository.':
      '已更新儲存庫設定。CodeQL 將完整掃描儲存庫，因此可能需要一些時間。',
    'This repository has no available runner labels.': '此儲存庫沒有可用的執行器標籤。',
    'Expression cannot be blank': '運算式不得空白',
    'A pattern with this name already exists in this repository.': '此儲存庫已有同名模式。',
    'Unpublished pattern': '未發佈的模式',
    'Dry run': '試執行',
    'Total matches': '符合項目總數',
    'Expecting something? Try changing your secret format': '未得到預期結果？請嘗試變更機密格式',
    'Discard this pattern': '捨棄此模式',
    'Once you discard this pattern, dry run results will be lost.': '捨棄此模式後，試執行結果將遺失。',
    'Discard pattern': '捨棄模式',
    'Are you sure you want to discard this pattern?': '確定要捨棄此模式嗎？',
    'Discarding this pattern will also discard its dry run results.': '捨棄此模式也會捨棄其試執行結果。',
    'Yes, discard this pattern': '是，捨棄此模式',
    'Showing all time activity.': '顯示所有時間的活動。',
    'View open alerts': '檢視未解決的警示',
    'View closed alerts': '檢視已關閉的警示',
    'Closed as false positive': '已以誤判關閉',
    'View false positive alerts': '檢視誤判警示',
    'Push protection insights': '推送保護深入解析',
    'Push protection is disabled. Enable it at the bottom of this page to view metrics.': '推送保護已停用。請在此頁底部啟用以檢視計量。',
    'Push Protection': '推送保護',
    'Block commits containing this custom pattern. Learn more about push protection.': '封鎖含有此自訂模式的提交。深入瞭解推送保護。',
    'Block commits containing this custom pattern.': '封鎖含有此自訂模式的提交。',
    'Learn more about push protection.': '深入瞭解推送保護。',
    'Publish changes': '發佈變更',
    'Published. Any alerts no longer matching the updated pattern will be closed.': '已發佈。不再符合更新後模式的警示將會關閉。',
    'Settings updated': '設定已更新',
    'All secrets blocked': '已封鎖的所有機密',
    'Blocks across all edits of this pattern': '此模式所有編輯版本的封鎖次數',
    'Successful blocks': '成功封鎖',
    "Blocks not bypassed don't create alerts": '未遭略過的封鎖不會建立警示',
    'Bypassed alerts': '已略過的警示',
    'Are you sure you want to delete this pattern?': '確定要刪除此模式嗎？',
    'custom pattern from this repository. If this pattern created alerts, choose whether to delete or close them.':
      '自訂模式。若此模式建立過警示，請選擇刪除或關閉這些警示。',
    'Delete all alerts associated with the pattern': '刪除與此模式相關的所有警示',
    'Alerts will not be accessible, not appear in overview counts and will not be recoverable.':
      '警示將無法存取、不會計入總覽數量，且無法復原。',
    'Close alerts associated with the pattern as resolved': '將與此模式相關的警示關閉為已解決',
    'Alerts will be accessible and appear in overview counts. You will no longer have the option to delete those alerts.':
      '警示仍可存取並計入總覽數量。你將無法再刪除這些警示。',
    'Yes, delete this pattern': '是，刪除此模式',
    'Block AI-detected secrets': '阻擋 AI 偵測到的機密',
    "Use AI to block pushes containing secrets that don't match known patterns. This feature":
      '使用 AI 阻擋含有不符合已知模式機密的推送。此功能',
    'consumes AI credits': '會消耗 AI 額度',
    'Your repository cannot consume AI credits.': '此儲存庫無法使用 AI 額度。',
    '(read-only)': '（唯讀）',
    'Validity checks:': '有效性檢查：',
    'Extended metadata:': '延伸中繼資料：',
    'Generic patterns:': '通用模式：',
    'Push protection:': '推送保護：',
    'Dependency graph:': '相依性關係圖：',
    'Dependabot alerts:': 'Dependabot 警示：',
    'Dependabot security updates:': 'Dependabot 安全性更新：',
    'extended metadata about a secret': '機密的延伸中繼資料',
    'Modifications to some settings have been blocked by organization administrators.': '組織管理員已禁止修改部分設定。',
    'Continuously monitor this repository to prevent secret exposures and protect credentials. Secret Protection features are':
      '持續監控此儲存庫，防止機密外洩並保護認證。機密保護功能的計費方式為',
    'across private and internal repositories.': '，涵蓋私有和內部儲存庫。',
    Automatically: '自動',
    'verify if a secret is valid': '驗證機密是否有效',
    'by sending it to the relevant partner.': '，方法是將其傳送給相關合作夥伴。',
    'Automatically check for': '自動檢查',
    'extended metadata about a secret by sending': '機密的延伸中繼資料並將',
    'it to the relevant partner.': '其傳送給相關合作夥伴。',
    'Scan for generic secrets using deterministic methods, including traditional pattern matching and regular expressions.':
      '使用確定性方法掃描通用機密，包括傳統模式比對和規則運算式。',
    'Learn more about generic patterns.': '深入了解通用模式。',
    'AI-detected secrets': 'AI 偵測到的機密',
    'Use AI to detect': '使用 AI 偵測',
    'additional generic secrets': '更多通用機密',
    'beyond what can be found using regular methods.': '，超出一般方法的偵測範圍。',
    'Actors must submit requests to dismiss an alert.': '執行者必須提交要求才能解除警示。',
    'Who can bypass push protection for secret scanning': '誰可以略過機密掃描的推送保護',
    'Grant specific roles or teams the ability to bypass push protection and review bypass requests. Everyone else will need to submit a request to bypass push protection.':
      '授予特定角色或團隊略過推送保護及審查略過要求的權限。其他人員需要提交要求才能略過推送保護。',
    'Learn more about bypass lists': '深入了解略過清單',
    'Grant approval privileges to at least one actor with custom roles or using the above list.':
      '請透過自訂角色或上方清單，將核准權限授與至少一位參與者。',
    'Create custom patterns with AI-generated regular expressions to detect secrets tailored to this repository.':
      '使用 AI 產生的規則運算式建立自訂模式，偵測此儲存庫特有的機密。',
    'Learn more about custom patterns': '進一步瞭解自訂模式',
    'There are no custom patterns for this repository': '此儲存庫沒有自訂模式',
    'Create a new pattern to scan for potential secrets in your repository': '建立模式以掃描儲存庫中可能存在的機密',
    'Learn more about Code Security billing.': '深入了解程式碼安全性計費。',
    'Blocked by organization': '已被組織封鎖',
    'Reachability analysis': '可達性分析',
    'Analyze whether vulnerable dependencies are': '分析存在弱點的相依性是否',
    reachable: '可到達',
    'and called by your code.': '並被你的程式碼呼叫。',
    'Alert dismissals require submitting a request to organization owners or security managers.':
      '關閉警示需要向組織擁有者或安全性管理員提交要求。',
    'Alert options saved': '警示選項已儲存',
    // 安全性分析頁：AI 掃描說明與 CodeQL 狀態錯誤連結會被元素拆開
    'All features': '所有功能',
    'consume AI credits.': '都會耗用 AI 點數。',
    'CodeQL is reporting errors. Check the': 'CodeQL 回報了錯誤。查看',
    'Trivy and zizmor are reporting errors. Check the': 'Trivy 和 zizmor 回報了錯誤。查看',
    'status page': '狀態頁',
    'for help.': '以取得說明。',
    // 代码扫描设置里单独出现的功能名（见 nav.ts 文件头）
    'Copilot Autofix': 'Copilot 自動修正',
    // 「To use code scanning please」+「enable it」+「or」+ …
    'enable it': '啟用它',
    'Setting up': '設定中',
    'Grouped security updates': '分組安全性更新',
    'learn more here': '在此瞭解詳情',
    'Dependabot version updates': 'Dependabot 版本更新',
    'Dependabot on Actions runners': '動作執行器上的 Dependabot',
    'Dependabot on self-hosted runners': '自架執行器上的 Dependabot',
    'Push protection': '推送保護',
    // 「Block pushes that contain」+ 链接「supported secrets」：阻挡推送作「阻擋」（封鎖只用于用户；与 org-settings/security.ts 一致）
    'Block pushes that contain': '阻擋推送中出現',
    'supported secrets': '支援的機密',
    'Validity checks': '有效性檢查',
    'Non-provider patterns': '非提供者模式',
    'Scan for generic passwords': '掃描通用密碼',
    'New pattern': '新增模式',
    'Default setup': '預設設定',
    'Advanced setup': '進階設定',
    'advanced setup': '進階設定',
    'Set up': '設定',
    Advanced: '進階',
    'Query suites': '查詢套件',
    // 「Group of queries」+「to run against your code.」（不加逗号）
    'Group of queries': '一組查詢',
    'to run against your code.': '用於對你的程式碼執行。',
    Extended: '擴充',
    'Runner type': '執行器類型',
    // 「Identify vulnerabilities and errors with」+ CodeQL +「for」+「eligible」+「repositories.」
    'Identify vulnerabilities and errors with': '使用',
    for: '為',
    eligible: '符合資格的',
    'repositories.': '儲存庫識別漏洞和錯誤。',
    // 「CodeQL will automatically perform the first scan when it detects」+ 链接 +「on the default branch.」
    'on the default branch.': '時會自動執行首次掃描。',
    'Protection rules': '保護規則',
    Any: '任何',
    On: '開啟',
    Off: '關閉',
    // 代码扫描警示严重性层级
    Warnings: '警告',
    Notes: '附註',
    // 「Block commits that contain」+ 链接「supported secrets」
    'Block commits that contain': '阻擋提交中出現',
    'notification settings': '通知設定',
    'Search for people or teams': '搜尋人員或團隊',

    // 推送保护的可绕过执行者（推送保护、规则集共用的绕过列表组件；译法同 org-settings/security.ts；原文无逗号，译文不加）
    'Push Protection will run and the selected actor(s) will be prompted to bypass': '推送保護會執行並向選取的執行者顯示繞過提示',
    'Push Protection will not run and no bypass prompt will be shown': '推送保護不會執行也不會顯示繞過提示',
    'No actors have been selected': '尚未選取執行者',
    'At least one actor is required.': '至少需要一個執行者。',
    'Bypass actors are managed by policy or security configuration': '可繞過的執行者由政策或安全性設定管理',
    'Bypass actors are managed by policy/security configuration.': '可繞過的執行者由政策/安全性設定管理。',
    'Search for bypass actors': '搜尋可繞過的執行者',
    'Adjust your search term to find other bypass actors': '調整搜尋字詞以尋找其他可繞過的執行者',
    'Actor is already added': '此執行者已加入',
    'Failed to fetch suggestions': '無法擷取建議',
    'Failed to update bypass actor.': '無法更新可繞過的執行者。',
    'Choose which roles and teams can bypass this ruleset': '選擇可以繞過此規則集的角色和團隊',

    // Dependabot 规则页（与组织设置共用；New rule、/ New rule、Rules 由 branches.ts、nav.ts 收录）
    ...DEPENDABOT_RULES_SCOPED,
    // 「Dismiss alerts」的期限选项（组织设置由 moderation.ts 收录，不放进共用常量）
    Indefinitely: '無限期',
    // CodeQL 預設設定說明中的文件連結，整句見 inline；技術設定值不作翻譯。
    'require a custom build configuration': '需要自訂建置組態',
    'group of CodeQL queries': 'CodeQL 查詢群組',
    'tainted data': '污點資料',
    // Dependabot 运行器类型：说明中的链接文字（整句见 inline）、编辑对话框的字段（同组织设置）
    'runner type': '執行器類型',
    'Runner label': '執行器標籤',
    'Runner group name': '執行器群組名稱',
    // Dependabot 篩選規則的說明：查詢運算子保留原文，解釋文字翻譯。
    'CVE exploitation likelihood. >n, <n, >=n, <=n, where n is a number from 0.0 to 1.0':
      'CVE 遭利用的可能性。>n、<n、>=n、<=n，其中 n 是 0.0 到 1.0 之間的數字'
  },
  regexp: [
    [/^(\d[\d,]*) patterns?$/, '$1 個模式'],
    [/^billed per (\d+)-day active committer$/, '依 $1 天內的活躍提交者計費'],
    [
      /^Code Security features are free for public repositories and billed for per (\d+)-day active committer for private and internal repositories\.$/,
      '程式碼安全性功能對公開儲存庫免費，私有和內部儲存庫則依 $1 天內的活躍提交者計費。'
    ],
    // 代码扫描：上次扫描 / 下次扫描时间
    [new RegExp(`^Last scan (${TIME_SOURCE})$`), (_, time: string) => atTime(time, '完成上次掃描')],
    [new RegExp(`^Next scan (${TIME_SOURCE})$`), (_, time: string) => atTime(time, '進行下次掃描')],
    // CodeQL 默认设置：语言选择（选中列表项作「選取」）
    [/^(\d+) of (\d+) languages? selected$/, '已選取 $2 種語言中的 $1 種'],
    // 推送保护绕过列表标题：「3 actors」「1 actor」（同 org-settings/security.ts；量词作「個」）
    [/^(\d+) actors?$/, '$1 個執行者'],
    // 绕过列表每行菜单按钮的读屏名称：「<名称> Bypass actor actions」（与组织设置共用）
    BYPASS_ACTOR_ACTIONS_RULE,
    // Dependabot 规则（与组织设置共用）；「Managed by <组织>」由 rulesets.ts 收录
    ...DEPENDABOT_RULES_REGEXP,
    // 私下回報漏洞：動態計數與移除按鈕中的使用者名稱照原文保留。
    [
      /^([\d,]+) trusted reporters?(?: \(([\d,]+) selected\))?$/,
      (_, count: string, selected: string | undefined) => `${count} 個受信任的回報者${selected ? `（已選取 ${selected} 個）` : ''}`
    ],
    [/^Remove ([\w-]+) from trusted reporters$/, '將 $1 從受信任的回報者中移除'],
    [
      new RegExp(`^Added (less than a minute ago|${RELATIVE_SOURCE})$`),
      (_, time: string) =>
        joinCjk(
          joinCjk('於', time === 'less than a minute ago' ? joinCjk('不到', relativeTime(-1, 'minute')) : translateTime(time)),
          '新增'
        )
    ]
  ],
  inline: [
    [
      'Rescan {} on a weekly schedule to find new issues. Each scan uses AI credits.',
      '每週重新掃描 {}，找出新問題。每次掃描都會消耗 AI 額度。'
    ],
    [
      'CodeQL will automatically perform the first scan when it detects {} on the default branch.',
      'CodeQL 在預設分支偵測到{}後，將自動執行首次掃描。'
    ],
    ['Added {}', '於 {}新增'],
    // 切换预设设定的警告：依次保留加粗的时间组件、进阶设定链接及预设设定的斜体强调。
    [
      'The last CodeQL analysis was {} via an {}. If you continue, {} setup will disable the advanced setup.',
      '上次 CodeQL 分析於{}透過{}執行。如果繼續，{}設定將停用進階設定。'
    ],
    // CodeQL 預設設定的實際宿主是帶文件連結的 span，保留連結節點及其目標。
    ['* These languages may {} for a successful setup.', '* 這些語言可能{}才能成功設定。'],
    ['Select the {} to run against your code', '選取要對你的程式碼執行的 {}'],
    ['Select the sources of {} that may pose a risk to this application.', '選取可能對此應用程式構成風險的{}來源。'],
    [
      'Automatically open pull requests for alerts with a patch. For advanced configuration, disable this setting and use {}.',
      '自動為有修補程式的警示建立拉取請求。如需進階設定，請停用此設定並使用{}。'
    ],
    // Dependabot 运行器类型：「Select the <a>runner type</a> used by …」「The <code>dependabot</code> label is used by default. …」
    ['Select the {} used by Dependabot for scans, versions and security updates.', '選擇 Dependabot 用於掃描、版本更新和安全性更新的{}。'],
    ['The {} label is used by default. Learn how to {}.', '預設使用 {} 標籤。瞭解如何{}。']
  ]
} satisfies PageDictionary
