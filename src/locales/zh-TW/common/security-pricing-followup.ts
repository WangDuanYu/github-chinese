import type { PageDictionary } from '../../../core/types'

/** 安全產品、開源贊助與定價公開頁：實際頁面新增內容及完整 FAQ。 */
export default {
  static: {
    'Navigation menu. Current page: Code Security': '導覽功能表。目前頁面：程式碼安全性',
    'Navigation menu. Current page: Secret Protection': '導覽功能表。目前頁面：機密保護',
    'Find vulnerabilities in any language with CodeQL and AI Scan, then hand the alerts to Copilot, one at a time or straight from your backlog.':
      '使用 CodeQL 和 AI 掃描尋找任何語言中的漏洞，再逐一將警示交給 Copilot，或直接從待辦事項中指派。',
    'Reduction in mean time to remediate': '平均修復時間的降幅',
    'Vulnerabilities fixed in six months': '六個月內修復的漏洞數量',
    'Developer hours saved': '節省的開發工時',
    'Find vulnerabilities in any language': '尋找任何語言中的漏洞',
    "CodeQL catches known patterns fast and at low cost, with the same answer every run. AI Scan goes where rules can't reach, including languages CodeQL doesn't cover and risks unique to AI applications.":
      'CodeQL 以較低成本快速識別已知模式，每次執行都會得出一致結果。AI 掃描可涵蓋規則無法觸及的領域，包括 CodeQL 尚未涵蓋的語言和 AI 應用程式特有的風險。',
    'Hand the alert to Copilot': '將警示交給 Copilot',
    'Assign one alert or up to 25 to Copilot. It explores the codebase, makes the change, and opens a draft pull request for a developer to review.':
      '可將單一警示或最多 25 個警示指派給 Copilot。它會探索程式碼基底、修改程式碼，並建立草稿拉取請求供開發人員審查。',
    'Learn about agentic autofix': '瞭解代理自動修復',
    'Scan the code that merged before anyone checked it, then work down the backlog with security campaigns and agentic autofix.':
      '掃描未經檢查就已合併的程式碼，再透過安全性活動和代理自動修復逐步處理累積問題。',
    'Make security the default': '讓安全性成為預設選擇',
    'Apply security settings to every repository with one configuration, and use rulesets to stop merges that add high-severity alerts. Track coverage in security overview.':
      '透過一份組態將安全性設定套用至所有儲存庫，並使用規則集阻止引入高嚴重性警示的合併。在安全性概觀中追蹤涵蓋情況。',
    'Learn how to enable security at scale': '瞭解如何大規模啟用安全性功能',
    'Evaluate exposure to application vulnerabilities and leaked secrets': '要評估程式碼基底面臨的應用程式漏洞和機密外洩風險',
    'in your codebase with our free risk assessment tool.': '，可使用我們的免費風險評估工具。',
    'GitHub Code Security helps developers secure their code without slowing down. CodeQL and AI Scan find vulnerabilities, Copilot fixes them, and dependency review and security campaigns keep risk from piling up, all inside the GitHub workflow.':
      'GitHub 程式碼安全性協助開發人員保護程式碼，同時維持開發速度。CodeQL 和 AI 掃描尋找漏洞，Copilot 負責修復，相依性審查和安全性活動防止風險累積，所有操作都在 GitHub 工作流程中完成。',
    'What is AI Scan?': '什麼是 AI 掃描？',
    "AI Scan uses AI to find vulnerabilities, including in languages CodeQL doesn't support. It reviews every pull request (generally available) and scans whole repositories on demand (public preview). Repository findings become code scanning alerts that you track, assign, and fix like any other. AI Scan is off by default: an admin turns it on in code scanning settings, and anyone with code scanning write access can then start a repository scan.":
      'AI 掃描運用 AI 尋找漏洞，也支援 CodeQL 尚未支援的語言。它會審查每個拉取請求（已正式推出），並可依需求掃描整個儲存庫（公開預覽版）。儲存庫中的發現會轉為程式碼掃描警示，你可以像處理其他警示一樣追蹤、指派和修復。AI 掃描預設關閉：管理員在程式碼掃描設定中啟用後，任何具有程式碼掃描寫入權限的人都可以啟動儲存庫掃描。',
    'Can Code Security find vulnerabilities in AI applications?': '程式碼安全性能否尋找 AI 應用程式中的漏洞？',
    'Yes. Code scanning for AI applications (public preview) reviews pull requests for risks unique to AI apps and agents: indirect prompt injection, sensitive information disclosure, and excessive agency. It flags code paths where untrusted content can reach a model with access to tools or data, and explains how to fix them. Turn it on in code scanning settings.':
      '可以。適用於 AI 應用程式的程式碼掃描（公開預覽版）會審查拉取請求，尋找 AI 應用程式和代理特有的風險：間接提示注入、敏感資訊外洩和過度自主權限。它會標示允許不受信任內容傳入可存取工具或資料的模型的程式碼路徑，並說明修復方法。可在程式碼掃描設定中啟用。',
    'Developer pushes scanned with push protection in 2025': '2025 年透過推送保護掃描的開發人員推送次數',
    'Repositories protected with secret scanning in 2025': '2025 年受機密掃描保護的儲存庫數量',
    'Detect secrets in pull requests, issues, and more, even in public repos outside your enterprise. Enriched metadata like validity checks help prioritize active threats.':
      '偵測拉取請求、議題等位置中的機密，甚至包括企業外部的公開儲存庫。有效性檢查等豐富的中繼資料可協助優先處理仍然有效的威脅。',
    'Broaden coverage with AI-detection': '透過 AI 偵測擴大涵蓋範圍',
    "GitHub’s purpose-built AI model finds elusive secrets like passwords with surrounding code context. It's precise, fast, and trustworthy enough to run in push protection—adding another layer of protection for your enterprise.":
      'GitHub 專門建置的 AI 模型結合周圍程式碼上下文，找出密碼等難以察覺的機密。它準確、快速且足夠可靠，可用於推送保護，為企業再添一層保障。',
    'How does secret scanning detect secrets?': '機密掃描如何偵測機密？',
    'GitHub secret scanning detects provider, generic, and custom organization-defined secret types. Provider secrets are tied to a specific secret issuer from GitHub’s secret scanning partnership program. Generic secrets aren’t tied to a specific provider and use both traditional regex and AI-based methods. AI-detected secrets use a purpose-built, fine-tuned model to detect secrets without a recognizable format, optimized for recall and precision.':
      'GitHub 機密掃描可偵測提供者機密、通用機密，以及組織自訂的機密類型。提供者機密與 GitHub 機密掃描合作夥伴計畫中的特定機密發行者關聯。通用機密不關聯特定提供者，使用傳統規則運算式和以 AI 為基礎的方法偵測。AI 偵測使用經過專門建置與微調的模型，尋找沒有可辨識格式的機密，並針對召回率與精確度最佳化。',
    'What is public monitoring?': '什麼是公開監控？',
    'Public monitoring extends visibility beyond the repositories you control by identifying secrets leaked anywhere across public GitHub and attributing them back to your enterprise using GitHub-specific signals such as enterprise membership and verified domains.':
      '公開監控可識別 GitHub 公開區域中任何位置外洩的機密，並運用企業成員資格和已驗證網域等 GitHub 特有訊號，將機密關聯回你的企業，讓可見範圍超越你所控制的儲存庫。',
    'Comprehensive website security and health monitoring with performance analysis': '完整的網站安全性與健康情況監控及效能分析',
    'Web-Check provides real-time monitoring for uptime, speed, and user experience, trusted by businesses like Amazon, Shopify, and Airbnb.':
      'Web-Check 即時監控可用性、速度和使用者體驗，深受 Amazon、Shopify 和 Airbnb 等企業信賴。',
    'Intuitive, open-source interface for native GenAI applications': '適用於原生生成式 AI 應用程式的直覺式開源介面',
    'OpenWebUI simplifies the development of interactive GenAI apps using LLMs, used by developers at companies like Microsoft, IBM, and GitHub.':
      'OpenWebUI 簡化了使用大型語言模型開發互動式生成式 AI 應用程式的過程，Microsoft、IBM 和 GitHub 等公司的開發人員都在使用。',
    'A command line tool and library for transferring data with URL syntax': '使用 URL 語法傳輸資料的命令列工具與程式庫',
    'cURL is included in almost every modern device–smartphones, cars, TVs, laptops, servers, consoles, printers, and beyond.':
      '幾乎所有現代裝置都包含 cURL，包括智慧型手機、汽車、電視、筆記型電腦、伺服器、遊戲主機、印表機等。',
    'GitHub plans and pricing': 'GitHub 方案與定價',
    'Plans & Pricing': '方案與定價',
    'Try the Copilot-powered platform': '試用 Copilot 驅動的平台',
    "We get it, there's a lot you can do with GitHub. That's why we've packed all of it into a single risk-free trial that includes GitHub Enterprise, Copilot, and Advanced Security.":
      '我們知道，GitHub 可以協助你完成許多工作。因此，我們將所有功能整合為一次無風險試用，涵蓋 GitHub 企業版、Copilot 和進階安全性。',
    'Compare plans': '比較方案',
    'Includes:': '包含：',
    'Everything from Free, plus:': '包含免費版的所有功能，另有：',
    'AI-powered development, governed at enterprise scale': 'AI 驅動的開發，支援企業規模的治理',
    'Everything from Team, plus:': '包含團隊版的所有功能，另有：',
    'GitHub Copilot access': 'GitHub Copilot 使用權限',
    'Agent governance': '代理治理',
    'Additional add-ons': '更多附加產品',
    'Get started for free with up to 2,000 completions per month.': '免費開始使用，每月最多提供 2,000 次程式碼補全。',
    'Get expert help for Enterprise Cloud and Enterprise—any hour your team needs it.': '隨時為你的團隊提供企業雲端和企業版的專家協助。',
    'Code Security and Secret Protection together, to find and fix vulnerabilities and leaked secrets.':
      '結合程式碼安全性和機密保護，尋找並修復漏洞及機密外洩。',
    'Starting at $0.18 per hour of compute and $0.07 per GB of storage.': '運算費用每小時 0.18 美元起，儲存費用每 GB 0.07 美元起。',
    'GitHub sandbox': 'GitHub 沙箱',
    'Run Copilot agent workflows in isolated, resumable cloud environments.': '在隔離且可繼續執行的雲端環境中執行 Copilot 代理工作流程。',
    'See pricing details': '查看定價詳細資料',
    'Git Large File Storage': 'Git 大型檔案儲存體',
    '$5 per month for 50 GB bandwidth and 50 GB of storage.': '每月 5 美元，包含 50 GB 頻寬和 50 GB 儲存空間。',
    'Fix maintainability and reliability issues in pull requests, and enforce standards with rulesets.':
      '修復拉取請求中的可維護性和可靠性問題，並透過規則集強制執行標準。',
    'Find vulnerabilities with CodeQL and AI Scan, then assign alerts to Copilot to fix.':
      '使用 CodeQL 和 AI 掃描尋找漏洞，再將警示指派給 Copilot 修復。',
    "Detect exposed credentials with AI, and block secrets before they're pushed.": '使用 AI 偵測外洩的認證資訊，並在推送前阻止機密外洩。',
    'Used by more than 90% of the Fortune 100': '超過 90% 的財星百大企業都在使用',
    'Grupo Boticário increases developer productivity by 94% with Copilot': 'Grupo Boticário 透過 Copilot 將開發人員生產力提高 94%',
    'AI-detected secrets for alerts': '使用 AI 偵測機密並產生警示',
    'Use AI to detect unstructured secrets, like passwords, across your repositories.': '使用 AI 在各個儲存庫中偵測密碼等非結構化機密。',
    'AI-detected secrets in push protection': '推送保護中的 AI 機密偵測',
    'Use AI to block unstructured secrets at push before they reach your repository.': '使用 AI 在推送時阻止非結構化機密進入儲存庫。',
    'We love people who are changing the world': '我們支持改變世界的人',
    'Open source teams': '開源團隊',
    'If you manage multiple contributors, there’s a free option. We also run GitHub Sponsors, where we help fund your work.':
      '如果你管理多位貢獻者，可以選擇免費方案。我們也營運 GitHub 贊助，協助你的工作獲得資助。',
    'Students and teachers': '學生和教師',
    'We’ve partnered with industry leaders to give students and teachers free access to the best developer tools—for the school year and beyond.':
      '我們與業界領先企業合作，讓學生和教師在學年期間及之後都能免費使用優質的開發工具。',
    'Work for a government-recognized nonprofit, association, or 501(c)(3)? Get a discounted Organization on us.':
      '在政府認可的非營利組織、協會或 501(c)(3) 組織工作？可享組織方案優惠。'
  },
  contextual: [
    [
      'react-app[app-name="landing-pages"][initial-path="/security/advanced-security/code-security"]',
      { '100K+': '10 萬+', '1.5M': '150 萬' }
    ],
    [
      'react-app[app-name="landing-pages"][initial-path="/security/advanced-security/secret-protection"]',
      { '1B+': '10 億+', '91M': '9100 萬' }
    ],
    ['react-app[app-name="landing-pages"][initial-path="/open-source/sponsors"]', { '$40M+': '4000 萬美元+', '4.2K+': '4200+' }],
    ['react-app[app-name="landing-pages"][initial-path="/pricing"]', { '2GB': '2 GB', '50GB': '50 GB' }],
    // 比较表由客户端追加完整 displayPrice，不属于顶部 PricingOptions__price 卡片。
    [
      'react-app[app-name="landing-pages"][initial-path="/pricing"] [data-testid="FeatureComparisonTable"]',
      {
        '$0 USD': '0 美元',
        '$4 USD': '4 美元',
        '$21 USD': '21 美元',
        '$4 USD per user/month': '每位使用者每月 4 美元',
        '$21 USD per user/month': '每位使用者每月 21 美元',
        'per user/month': '每位使用者每月'
      }
    ]
  ]
} satisfies PageDictionary
