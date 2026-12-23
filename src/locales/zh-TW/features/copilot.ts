import type { PageDictionary } from '../../../core/types'

/** /features/copilot：产品介绍、使用方式、定价、常见问题与无障碍提示。 */
export default {
  scoped: {
    'Plans & pricing for every developer & team': '為每位開發者和團隊提供的方案與定價',
    'GitHub Copilot · Plans & pricing for every developer & team · GitHub': 'GitHub Copilot · 為每位開發者和團隊提供的方案與定價 · GitHub',
    // 比较表中的 React 文本节点及脚注会分别插入，不能只匹配整段。
    'GitHub Copilot is available on your favorite platforms:': '你可以在喜愛的平台上使用 GitHub Copilot：',
    'GitHub AI Credits': 'GitHub AI 點數',
    'Credits used when interacting with Copilot features.': '與 Copilot 功能互動時使用的點數。',
    'Agent mode, code review, Copilot in the cloud, Copilot CLI, and Copilot app consume GitHub AI Credits.':
      '代理模式、程式碼審查、雲端 Copilot、Copilot CLI 和 Copilot 應用程式會消耗 GitHub AI 點數。',
    'Free plan supports CLI and agent mode.': '免費版支援 CLI 和代理模式。',
    plan: '方案',
    'Limited chat and agent usage': '有限的聊天和代理用量',
    'Variable additional usage on top of your base.': '在基本點數之外的浮動額外用量。',
    'Flex allotments may change over time.': '彈性點數可能隨時間變動。',
    'Agent mode, code review, coding agent, Copilot CLI, and Copilot Chat use AI Credits, with usage varying by model. Model options may vary by feature.':
      '代理模式、程式碼審查、程式開發代理、Copilot CLI 和 Copilot 聊天會使用 AI 點數，用量因模型而異。模型選項可能依功能而異。',
    'Learn more about AI Credits': '瞭解 AI 點數',
    'Users who purchase Copilot Pro, Pro+, or Max through GitHub Mobile in-app purchase (IAP) can’t buy additional AI credits through GitHub Mobile.':
      '透過 GitHub 行動版 App 內購買 (IAP) 訂閱 Copilot 專業版、專業增強版或 Max 的使用者，無法透過 GitHub 行動版購買額外的 AI 點數。',
    'Runs on GitHub Actions and consumes Actions minutes.': '在 GitHub 動作上執行並使用動作分鐘數。',
    'Authentication with SAML single sign-on (SSO)': '使用 SAML 單一登入 (SSO) 驗證身分',
    'available for organizations using GitHub Enterprise Cloud.': '適用於使用 GitHub 企業雲端的組織。',
    Footnotes: '註腳',
    'Ai coding agent': 'AI 程式開發代理',
    'Move from a single task to a project spanning repositories without losing context. Bring in the tools you use, automate recurring work, and decide what ships.':
      '從單一任務延伸到跨儲存庫專案，同時保留完整脈絡。串接常用工具、自動處理例行工作，並決定交付哪些變更。',
    'Download for Windows (x64)': '下載 Windows 版（x64）',
    'GitHub Copilot App download options': 'GitHub Copilot 應用程式下載選項',
    'GitHub Copilot Desktop App': 'GitHub Copilot 桌面應用程式',
    'Install in CLI': '在 CLI 中安裝',
    'Copilot CLI install options': 'Copilot CLI 安裝選項',
    'GitHub Copilot in Visual Studio Code': 'Visual Studio Code 中的 GitHub Copilot',
    'Open in IDE': '在 IDE 中開啟',
    'More ways to get started with GitHub Copilot': '開始使用 GitHub Copilot 的更多方式',
    'Work with Copilot from task to merge': '與 Copilot 協作完成從任務到合併的完整流程',
    'Start from an issue or pull request': '從議題或拉取請求開始',
    'Open a Copilot session with the task, discussion, and repository context already connected.':
      '開啟 Copilot 工作階段，任務、討論與儲存庫脈絡皆已連結就緒。',
    'Run tasks in parallel': '平行執行任務',
    'Give each task its own session and track progress from one view.': '為每項任務建立獨立工作階段，在同一個檢視中追蹤進度。',
    'Explore agent delegation': '探索代理委派',
    'Continue work across surfaces': '跨介面繼續工作',
    'Let long-running tasks continue, then check progress or resume them from the Copilot app, CLI, editor, github.com, or GitHub Mobile.':
      '讓耗時任務持續執行，之後透過 Copilot 應用程式、CLI、編輯器、github.com 或 GitHub 行動版查看進度或繼續任務。',
    'Explore Copilot surfaces': '探索 Copilot 的使用介面',
    'Automate recurring work': '自動處理例行工作',
    'Run reusable agent tasks on demand, on a schedule, or from supported triggers.':
      '依需求、排程或支援的觸發程序執行可重複使用的代理任務。',
    'Create an automation': '建立自動化任務',
    'Review local changes': '審查本機變更',
    'Find code quality and security issues before opening a pull request, then ask Copilot to address the findings you choose.':
      '在建立拉取請求前找出程式碼品質與安全性問題，再讓 Copilot 處理你選定的問題。',
    'Review a change': '審查變更',
    'Review pull requests': '審查拉取請求',
    'Combine Copilot code review with team feedback and checks. Delegate follow-up changes to the Copilot cloud agent when needed.':
      '結合 Copilot 程式碼審查、團隊意見與檢查，必要時將後續變更委派給 Copilot 雲端代理。',
    'Explore Copilot code review': '探索 Copilot 程式碼審查',
    'Use the right model for each task': '為每項任務選用合適的模型',
    'Let Copilot choose': '讓 Copilot 選擇',
    'Match each task with one or more models, balancing quality, speed, and cost.': '為每項任務搭配一個或多個模型，兼顧品質、速度與成本。',
    'See how it works': '瞭解運作方式',
    'Choose your model': '選擇你的模型',
    'Select a specific model when you want direct control.': '需要直接控制時，可選擇特定模型。',
    'Explore available models': '探索可用模型',
    'Add cloud or local models': '新增雲端或本機模型',
    'Connect supported cloud model providers with your own API key, or run models locally with Ollama and Foundry Local.':
      '使用自己的 API 金鑰連接支援的雲端模型供應商，或透過 Ollama 和 Foundry Local 在本機執行模型。',
    'Connect your models': '連接你的模型',
    'Extend Copilot': '擴充 Copilot',
    'Start with your repository': '從你的儲存庫開始',
    'Use code, pull requests, issues, and search results to give Copilot context for the task.':
      '運用程式碼、拉取請求、議題與搜尋結果，為 Copilot 提供任務脈絡。',
    'Use repository context': '使用儲存庫脈絡',
    'Add your instructions': '新增你的指令',
    'Define coding standards and repeatable workflows with repository instructions and skills.':
      '透過儲存庫指令與技能定義程式開發標準及可重複使用的工作流程。',
    'Add instructions or skills': '新增指令或技能',
    'Connect your services': '連接你的服務',
    'Use Copilot Connectors to bring in data and tools from the services you already use.':
      '使用 Copilot 連接器串接常用服務中的資料與工具。',
    'Explore Copilot connectors': '探索 Copilot 連接器',
    'Find more tools': '尋找更多工具',
    'Discover MCP servers, skills, and plugins on GitHub, then add the ones you choose.':
      '在 GitHub 上探索 MCP 伺服器、技能與外掛程式，再加入所需工具。',
    'Discover tools': '探索工具',
    'Get the most out of GitHub Copilot': '充分運用 GitHub Copilot',
    'Get hands-on training with the Copilot App': '透過 Copilot 應用程式接受實作訓練',
    'Use cases': '使用情境',
    'See Copilot in action': '觀看 Copilot 實際示範',
    'Copilot use cases': 'Copilot 使用情境',
    'Explore the latest releases': '探索最新版本',
    'See the Changelog': '檢視更新記錄',
    Plans: '方案',
    'Take flight with GitHub Copilot': '使用 GitHub Copilot 開啟新篇章',
    'Pricing plans': '定價方案',
    'For individuals': '適合個人',
    'For businesses': '適合企業',
    'For getting started with GitHub Copilot.': '適合初次使用 GitHub Copilot。',
    USD: '美元',
    "What's included:": '包含內容：',
    '2,000 completions per month': '每月 2,000 次程式碼自動完成',
    'Access to Haiku 4.5, GPT-5 mini, and more': '可使用 Haiku 4.5、GPT-5 mini 等模型',
    'Community Support': '社群支援',
    'Access to Copilot Fusion Standard': '可使用 Copilot Fusion Standard',
    'No credit card required. Verified students have access to the GitHub Copilot Student plan.':
      '無需信用卡。通過驗證的學生可使用 GitHub Copilot 學生版方案。',
    'For everyday coding with agents in GitHub Copilot.': '適合透過 GitHub Copilot 代理完成日常程式開發。',
    'per user / month': '每位使用者／月',
    'per user per month': '每位使用者每月',
    'Everything in Free and:': '包含免費版的所有功能，另加：',
    'Access to Copilot in the cloud and code review': '可使用雲端 Copilot 和程式碼審查',
    Unlimited: '無限次',
    'code completion and next edit suggestions': '程式碼自動完成與下一個編輯建議',
    'Access to 3rd party agents (Claude Code and Codex)': '可使用第三方代理（Claude Code 和 Codex）',
    'Model selection': '模型選擇',
    '$15 monthly total credits for Pro': '專業版每月共 15 美元點數',
    'For more complex development with premium models.': '適合使用進階模型處理更複雜的開發工作。',
    'Everything in Pro and:': '包含專業版的所有功能，另加：',
    'Access to premium models, including Opus': '可使用 Opus 等進階模型',
    'Audit logs': '稽核記錄',
    '4x+ included usage than Pro': '內含用量超過專業版的 4 倍',
    '$70 monthly total credits for Pro+': '專業增強版每月共 70 美元點數',
    'Access to Copilot Fusion Standard, High, and Max': '可使用 Copilot Fusion Standard、High 和 Max',
    'For sustained, high-volume agent workflows with GitHub Copilot.': '適合透過 GitHub Copilot 持續執行高用量代理工作流程。',
    'Everything in Pro+ and:': '包含專業增強版的所有功能，另加：',
    'Priority access to new models and features': '優先使用新模型與新功能',
    '2.9x+ included usage than Pro+': '內含用量超過專業增強版的 2.9 倍',
    '$200 monthly total credits for Max': 'Max 每月共 200 美元點數',
    'Best value': '超值首選',
    'Compare all plan features': '比較所有方案功能',
    'Build what’s next': '打造未來',
    "Whether you're charged with scaling enterprise operations or boosting developer productivity, GitHub Copilot equips you to build what’s next.":
      '無論你負責擴大企業營運規模，或是提升開發人員生產力，GitHub Copilot 都能助你打造未來。',
    'Explore Copilot for Business': '探索 Copilot 商務版',
    General: '一般',
    'GitHub Copilot is an AI coding agent that helps you write, understand, and ship software. It helps you across every step of the software development lifecycle including exploring your codebase, planning your project, automating your workflows, reviewing your changes, and resolving merge conflicts.':
      'GitHub Copilot 是一款 AI 程式開發代理，可協助你撰寫、理解與交付軟體。它貫穿軟體開發生命週期的每個環節，包括探索程式碼基底、規劃專案、自動化工作流程、審查變更與解決合併衝突。',
    'Because Copilot is built into GitHub, it works within the development workflow you already use:':
      'Copilot 內建於 GitHub，可在你熟悉的開發工作流程中運作：',
    'Your code and its history.': '你的程式碼及其歷程記錄。',
    'The issues and pull requests you already use to track work.': '你已用於追蹤工作的議題與拉取請求。',
    'The automations you run in your repository.': '你在儲存庫中執行的自動化任務。',
    'A change can start as an issue, be picked up by an agent, return as a pull request, get reviewed for quality and security, and be merged. You and Copilot work on it in the same place, with the same context, instead of moving code into separate tools and back again.':
      '一項變更可以從議題開始，由代理接手並提交為拉取請求，經過品質與安全性審查後合併。你與 Copilot 在同一處、基於相同脈絡協作，無需在不同工具間來回搬移程式碼。',
    'What languages, IDEs, and surfaces does GitHub Copilot support?': 'GitHub Copilot 支援哪些語言、IDE 與使用介面？',
    'GitHub Copilot is trained on all languages that appear in public repositories.':
      'GitHub Copilot 的訓練資料涵蓋公開儲存庫中出現的所有語言。',
    'GitHub Copilot is available in multiple IDEs including Visual Studio Code, Visual Studio, JetBrains IDEs, XCode, Vim, Neovim, Zed, and Eclipse. GitHub Copilot is also available in the terminal/CLI, through the GitHub Copilot desktop app, on the web, on mobile, in Slack, and in Teams. You can easily start working on one surface and continue the same session on another. Learn more':
      'GitHub Copilot 可在多種 IDE 中使用，包括 Visual Studio Code、Visual Studio、JetBrains IDE、XCode、Vim、Neovim、Zed 和 Eclipse。也可在終端機／CLI、GitHub Copilot 桌面應用程式、網頁、行動裝置、Slack 和 Teams 中使用。你可以輕鬆地在一個介面中開始工作，再於另一個介面中繼續同一工作階段。瞭解更多請點選',
    here: '此處',
    'How can I get started using GitHub Copilot?': '如何開始使用 GitHub Copilot？',
    'You can find a plethora of resources on': '你可以在',
    'including quickstart guides for multiple surfaces and best practices. Our community has built':
      '中找到豐富的資源，包括多種使用介面的快速入門指南與最佳實務。我們的社群打造了',
    'to share reusable agents, skills, instructions, hooks, and tools built by developers to help you ship faster with Copilot. You can also find':
      '，分享開發人員建立的可重複使用代理、技能、指令、掛鉤與工具，協助你透過 Copilot 更快交付。你也可以參考',
    tutorials: '教學課程',
    'YouTube videos': 'YouTube 影片',
    'to help you get started today!': '，立即開始使用！',
    'What are GitHub AI Credits?': '什麼是 GitHub AI 點數？',
    'GitHub AI Credits are how you pay for AI usage in GitHub Copilot. Every plan includes a monthly allowance: 1 AI credit = $0.01 USD.':
      'GitHub AI 點數是你支付 GitHub Copilot AI 用量的方式。每個方案都包含每月點數：1 AI 點數 = 0.01 美元。',
    "You use credits when you chat with Copilot and work with agents. Code completions and next edit suggestions don't use credits. They remain unlimited with every paid plan.":
      '與 Copilot 聊天或使用代理時會消耗點數。程式碼自動完成與下一個編輯建議不會消耗點數，所有付費方案皆可無限次使用。',
    'How many credits an interaction uses depends on the model you choose and the complexity of the task. A quick question to a lightweight model costs a fraction of a credit. A longer agent session on a frontier model across many files costs more.':
      '每次互動消耗的點數取決於所選模型與任務複雜程度。向輕量模型提出簡短問題只需少量點數；使用前沿模型跨多個檔案執行較長的代理工作階段則會消耗更多。',
    'What are the differences between the Free, Pro, Pro+, Max, Business, and Enterprise plans?':
      '免費版、專業版、專業增強版、Max、商務版和企業版方案之間有何差異？',
    'GitHub Copilot has multiple offerings for organizations and individual developers. Key differences between the plans include total GitHub AI Credits and available models. To see more information and a comparison chart between plans, please see our':
      'GitHub Copilot 為組織與個人開發人員提供多種方案。主要差異在於 GitHub AI 點數總額與可用模型。如需詳細資訊與方案比較表，請參閱',
    'plans & pricing page': '方案與定價頁面',
    'What happens when I hit my usage limit?': '達到用量上限後會如何？',
    "When you've used your monthly allowance, you have a few options:": '用完每月點數後，你有以下幾種選擇：',
    'Wait for your next cycle. Your included allowance resets every month.': '等待下一個週期。方案內含的點數會每月重設。',
    'Keep working with paid usage. Set a dollar budget for additional usage and Copilot continues without interruption. Credits draw down at $0.01 each, so a $10 budget covers 1,000 credits.':
      '付費繼續使用。為額外用量設定美元預算，Copilot 即可不中斷地繼續工作。每點按 0.01 美元扣款，因此 10 美元預算可支付 1,000 點。',
    'Switch to a less expensive model. Lightweight models use fewer credits per interaction and stretch your remaining allowance further.':
      '切換至價格較低的模型。輕量模型每次互動消耗的點數較少，可讓剩餘點數使用更久。',
    "On GitHub Copilot Business and GitHub Copilot Enterprise, admins set usage limits and decide whether additional paid usage is allowed. If it isn't, Copilot pauses until the next cycle.":
      '在 GitHub Copilot 商務版和企業版中，管理員會設定用量上限，並決定是否允許額外付費用量。若不允許，Copilot 將暫停，直到下一個週期開始。',
    'You can track your usage and reset date in your Copilot settings, with alerts at 75%, 90%, and 100% of any configured budget.':
      '你可以在 Copilot 設定中追蹤用量與重設日期，並在達到任何已設定預算的 75%、90% 和 100% 時收到提醒。',
    'What is included in GitHub Copilot Free?': 'GitHub Copilot 免費版包含哪些內容？',
    "GitHub Copilot Free users are limited to 2,000 completions and access to entry level models per month. If you're on the Free plan, you can upgrade to Pro through your":
      'GitHub Copilot 免費版使用者每月最多可使用 2,000 次程式碼自動完成與入門級模型。若你正在使用免費版，可透過',
    'Copilot settings page': 'Copilot 設定頁面',
    'or directly on the': '或直接在',
    'Copilot marketing page': 'Copilot 產品介紹頁',
    'What personal data does GitHub Copilot process?': 'GitHub Copilot 會處理哪些個人資料？',
    'GitHub Copilot processes personal data based on how Copilot is accessed and used: whether via GitHub.com, mobile app, extensions, or one of various IDE extensions, or through features like suggestions for the command line interface (CLI), IDE code completions, or personalized chat on GitHub.com. The types of personal data processed may include:':
      'GitHub Copilot 會依存取與使用方式處理個人資料：無論透過 GitHub.com、行動應用程式、擴充功能或各類 IDE 擴充功能，或是透過命令列介面（CLI）建議、IDE 程式碼自動完成、GitHub.com 個人化聊天等功能。處理的個人資料類型可能包括：',
    'User Engagement Data:': '使用者互動資料：',
    'This includes pseudonymous identifiers captured on user interactions with Copilot, such as accepted or dismissed completions, error messages, system logs, and product usage metrics.':
      '包括使用者與 Copilot 互動時收集的假名識別碼，例如接受或略過的完成建議、錯誤訊息、系統記錄與產品使用指標。',
    'Prompts:': '提示：',
    "These are inputs for chat or code, along with context, sent to Copilot's AI to generate suggestions.":
      '這是傳送給 Copilot AI 以產生建議的聊天或程式碼輸入及其脈絡。',
    'Suggestions:': '建議：',
    'These are the AI-generated code lines or chat responses provided to users based on their prompts.':
      '這是 AI 根據使用者提示產生的程式碼行或聊天回覆。',
    'Feedback Data:': '意見反應資料：',
    'This comprises real-time user feedback, including reactions (e.g., thumbs up/down) and optional comments, along with feedback from support tickets.':
      '包括使用者的即時意見，例如回應（如讚／倒讚）、選填留言，以及支援單中的意見。',
    'How does GitHub use the Copilot data from Business and Enterprise Subscribers?':
      'GitHub 如何使用商務版與企業版訂閱者的 Copilot 資料？',
    'How GitHub uses Copilot data depends on how the user accesses Copilot and for what purpose. GitHub generally uses personal data to:':
      'GitHub 如何使用 Copilot 資料取決於使用者的存取方式與使用目的。GitHub 通常將個人資料用於：',
    "Deliver, maintain, and update the services as per the customer's configuration and usage, to ensure personalized experiences and recommendations":
      '依客戶的設定與使用情況提供、維護及更新服務，確保提供個人化體驗與推薦',
    "Troubleshoot, which involves preventing, detecting, resolving, and mitigating issues, including security incidents and product-related problems, by fixing software bugs and maintaining the online services' functionality and up-to-dateness":
      '透過修正軟體錯誤並維持線上服務功能正常且持續更新，預防、偵測、解決與減輕安全性事件及產品問題等故障',
    'Enhance user productivity, reliability, effectiveness, quality, privacy, accessibility, and security by keeping the service current and operational':
      '維持服務正常運作並持續更新，提升使用者的生產力、可靠性、有效性、品質、隱私、無障礙與安全性',
    'These practices are outlined in GitHub’s Data Protection Agreement (': '這些做法載於 GitHub 的資料保護協議（',
    'DPA)': 'DPA）',
    ', which details our data handling commitments to our data controller customers. GitHub also uses certain personal data with customer authorization under the DPA, for the following purposes:':
      '，其中詳述了我們對身為資料控管者的客戶所作出的資料處理承諾。在 DPA 授權下，GitHub 也會將特定個人資料用於以下用途：',
    'Billing and account management': '計費與帳戶管理',
    'To comply with and resolve legal obligations': '履行及處理法律義務',
    'For abuse detection, prevention, and protection, virus scanning, and scanning to detect violations of terms of service':
      '偵測、預防與防範濫用行為、掃描病毒，以及偵測違反服務條款的行為',
    'To generate summary reports for calculating employee commissions and partner incentives':
      '產生用於計算員工佣金與合作夥伴獎勵的摘要報告',
    'To produce aggregated reports for internal use and strategic planning, covering areas like forecasting, revenue analysis, capacity planning, and product strategy.':
      '產生供內部使用與策略規劃的彙總報告，涵蓋預測、營收分析、容量規劃與產品策略等領域。',
    'To learn more, read more at our': '如需瞭解更多，請造訪我們的',
    'Copilot Trust Center': 'Copilot 信任中心',
    'How does GitHub use the Copilot data from Individual (Free/Pro/Pro+) Subscribers?':
      'GitHub 如何使用個人訂閱者（免費版／專業版／專業增強版）的 Copilot 資料？',
    'GitHub uses the Copilot data from Individual subscribers for all the operational purposes described above for Business/Enterprise subscribers.':
      'GitHub 會將個人訂閱者的 Copilot 資料用於上述適用於商務版／企業版訂閱者的所有營運用途。',
    'In addition, for Individual subscribers only:': '此外，僅針對個人訂閱者：',
    'GitHub may use Copilot interaction data — including prompts (inputs),': 'GitHub 可能使用 Copilot 互動資料，包括提示（輸入）、',
    'uggestions (outputs), and code snippets generated during Copilot sessions — to train and improve AI models. This training helps improve code suggestions for all Copilot users.':
      '（輸出）以及 Copilot 工作階段中產生的程式碼片段，來訓練及改進 AI 模型。這種訓練有助於改善所有 Copilot 使用者的程式碼建議。',
    'Individual subscribers can opt out of having their data used for AI model training at any time through':
      '個人訂閱者可隨時透過以下網址選擇不將自己的資料用於 AI 模型訓練',
    '. Opting out does not affect your access to Copilot features.': '。退出不會影響你使用 Copilot 功能。',
    "For details on GitHub's data processing activities as a controller, particularly for Copilot Free, Copilot Pro, and Copilot Pro customers, refer to the":
      '如需瞭解 GitHub 作為資料控管者的資料處理活動，特別是面向 Copilot 免費版、專業版和專業版客戶的活動，請參閱',
    'GitHub Privacy Statement.': 'GitHub 隱私權聲明。',
    'Does GitHub Copilot support compliance with the GDPR and other data protection laws?':
      'GitHub Copilot 是否支援遵循 GDPR 與其他資料保護法律？',
    'Yes. GitHub and customers can enter a': '是的。GitHub 與客戶可以簽訂',
    'Data Protection Agreement': '資料保護協議',
    'that supports compliance with the GDPR and similar legislation.': '，以支援遵循 GDPR 與類似法律。',
    'Does GitHub Copilot ever output personal data?': 'GitHub Copilot 是否可能輸出個人資料？',
    "While we've designed GitHub Copilot with privacy in mind, the expansive definition of personal data under legislation like the EU’s General Data Protection Regulation (GDPR) means we can't guarantee it will never output such data. The Large Language Model (LLM) powering GitHub Copilot was trained on public code and there were instances in our tests where the tool made suggestions resembling personal data. These suggestions were typically synthesized and not tied to real individuals.":
      '雖然我們在設計 GitHub Copilot 時已考量隱私，但歐盟《一般資料保護規則》（GDPR）等法律對個人資料的定義十分廣泛，因此無法保證它絕不會輸出此類資料。GitHub Copilot 所使用的大型語言模型（LLM）以公開程式碼訓練，測試中曾出現類似個人資料的建議。這些建議通常是合成的，並未連結真實個人。',
    'How does Copilot allow users to access, alter or delete personal data?': 'Copilot 如何讓使用者存取、變更或刪除個人資料？',
    'These actions are available to Copilot users as described in the': 'Copilot 使用者可以依照以下聲明所述執行這些操作',
    'Responsible AI': '負責任的 AI',
    'What are the intellectual property considerations when using GitHub Copilot?': '使用 GitHub Copilot 時需要考量哪些智慧財產權問題？',
    'The primary IP considerations for GitHub Copilot relate to copyright. The model that powers Copilot is trained on a broad collection of publicly accessible code, which may include copyrighted code, and Copilot’s suggestions (in rare instances) may resemble the code its model was trained on. Here’s some basic information you should know about these considerations:':
      'GitHub Copilot 的主要智慧財產權考量與著作權有關。Copilot 所使用的模型以廣泛蒐集的公開程式碼訓練，其中可能包含受著作權保護的程式碼；Copilot 的建議在極少數情況下可能類似於訓練模型所用的程式碼。以下是你應瞭解的基本資訊：',
    'Copyright law permits the use of copyrighted works to train AI models: Countries around the world have provisions in their copyright laws that enable machines to learn, understand, extract patterns, and facts from copyrighted materials, including software code. For example, the European Union, Japan, and Singapore, have express provisions permitting machine learning to develop AI models. Other countries including Canada, India, and the United States also permit such training under their fair use/fair dealing provisions. GitHub Copilot’s AI model was trained with the use of code from GitHub’s public repositories—which are publicly accessible and within the scope of permissible copyright use.':
      '著作權法允許使用受著作權保護的作品訓練 AI 模型：世界各國的著作權法均有相關規定，允許機器從受著作權保護的材料（包括軟體程式碼）中學習、理解並擷取模式與事實。例如，歐盟、日本和新加坡明文允許透過機器學習開發 AI 模型。加拿大、印度與美國等國家也依合理使用／公平處理條款允許這類訓練。GitHub Copilot 的 AI 模型使用 GitHub 公開儲存庫中的程式碼訓練，這些程式碼可公開存取，且屬於允許的著作權使用範圍。',
    'What about copyright risk in suggestions? In rare instances (less than 1% based on GitHub’s research), suggestions from GitHub may match examples of code used to train GitHub’s AI model. Again, Copilot does not “look up” or “copy and paste” code, but is instead using context from a user’s workspace to synthesize and generate a suggestion.':
      '建議是否存在著作權風險？在極少數情況下（根據 GitHub 的研究，不到 1%），GitHub 的建議可能與訓練其 AI 模型所用的程式碼範例相符。再次強調，Copilot 不會「查詢」或「複製貼上」程式碼，而是運用使用者工作區的脈絡合成並產生建議。',
    'Our experience shows that matching suggestions are most likely to occur in two situations: (i) when there is little or no context in the code editor for Copilot’s model to synthesize, or (ii) when a matching suggestion represents a common approach or method. If a code suggestion matches existing code, there is risk that using that suggestion could trigger claims of copyright infringement, which would depend on the amount and nature of code used, and the context of how the code is used. In many ways, this is the same risk that arises when using any code that a developer does not originate, such as copying code from an online source, or reusing code from a library. That is why responsible organizations and developers recommend that users employ code scanning policies to identify and evaluate potential matching code.':
      '我們的經驗顯示，建議與現有程式碼相符最可能發生於兩種情況：（i）程式碼編輯器中幾乎沒有或完全沒有可供 Copilot 模型合成的脈絡；（ii）相符的建議屬於常見做法或方法。如果程式碼建議與現有程式碼相符，使用該建議可能引發著作權侵權主張，具體取決於所用程式碼的數量、性質及使用情境。這在許多方面與使用任何非開發人員原創程式碼的風險相同，例如從網路複製程式碼或重複使用程式庫中的程式碼。因此，負責任的組織與開發人員建議使用者採用程式碼掃描原則，識別並評估可能相符的程式碼。',
    'In Copilot, you can opt whether to allow Copilot to suggest code completions that match publicly available code on GitHub.com. For more information, see "':
      '在 Copilot 中，你可以選擇是否允許建議與 GitHub.com 上公開程式碼相符的程式碼自動完成。如需詳細資訊，請參閱「',
    'Configuring GitHub Copilot settings on GitHub.com': '在 GitHub.com 上設定 GitHub Copilot',
    '". If you have allowed suggestions that match public code, GitHub Copilot can provide you with details about the matching code when you accept such suggestions. Matching code does not necessarily mean copyright infringement, so it is ultimately up to the user to determine whether to use the suggestion, and what and who to attribute (along with other license compliance) in appropriate circumstances.':
      '」。如果你允許與公開程式碼相符的建議，GitHub Copilot 可在你接受此類建議時提供相符程式碼的詳細資訊。程式碼相符並不一定代表侵害著作權，因此，最終應由使用者決定是否使用建議，以及在適當情況下應註明哪些內容與作者（同時遵守其他授權條款要求）。',
    'Does GitHub Copilot include a filtering mechanism to mitigate risk?': 'GitHub Copilot 是否包含降低風險的篩選機制？',
    'Yes, GitHub Copilot does include an optional code referencing filter to detect and suppress certain suggestions that match public code on GitHub.':
      '是的，GitHub Copilot 提供選用的程式碼參照篩選器，用於偵測並抑制與 GitHub 公開程式碼相符的特定建議。',
    'GitHub has created a duplication detection filter to detect and suppress suggestions that contain code segments over a certain length that match public code on GitHub. This filter can be enabled by the administrator for your enterprise and it can apply for all organizations within your enterprise, or the administrator can defer control to individual organizations.':
      'GitHub 建立了重複偵測篩選器，用於偵測並抑制包含超過一定長度、且與 GitHub 公開程式碼相符片段的建議。企業管理員可啟用此篩選器，並套用至企業內所有組織，也可將控制權交給個別組織。',
    'With the filter enabled, Copilot checks code suggestions for matches or near-matches against public code on GitHub of 65 lexemes or more (on average,150 characters). If there is a match, the suggestion will not be shown to the user.':
      '啟用篩選器後，Copilot 會檢查程式碼建議是否與 GitHub 上 65 個或更多詞素（平均約 150 個字元）的公開程式碼相符或近似相符。若相符，該建議將不會顯示給使用者。',
    'GitHub Copilot also includes filters to block offensive language in the prompts and to avoid synthesizing suggestions in sensitive contexts. We continue to work on improving the filter system to more intelligently detect and remove offensive outputs. If you see offensive outputs, please report them directly to':
      'GitHub Copilot 也提供篩選器，阻擋提示中的冒犯性語言，並避免在敏感情境下合成建議。我們會持續改善篩選系統，更智慧地偵測與移除冒犯性輸出。如果你發現此類輸出，請直接回報至',
    'so that we can improve our safeguards. GitHub takes this challenge very seriously and we are committed to addressing it.':
      '，以便我們改善防護措施。GitHub 非常重視這項挑戰，並致力於解決。',
    'In addition to off-topic, harmful, and offensive output filters, GitHub Copilot also scans the outputs for vulnerable code.':
      '除了篩選離題、有害與冒犯性輸出，GitHub Copilot 也會掃描輸出中含有弱點的程式碼。',
    'Can GitHub Copilot introduce insecure code in its suggestions?': 'GitHub Copilot 是否可能在建議中引入不安全的程式碼？',
    'Public code may contain insecure coding patterns, bugs, or references to outdated APIs or idioms. When GitHub Copilot synthesizes code suggestions based on this data, it can also synthesize code that contains these undesirable patterns. Copilot has filters in place that either block or notify users of insecure code patterns that are detected in Copilot suggestions. These filters target the most common vulnerable coding patterns, including':
      '公開程式碼可能包含不安全的程式開發模式、錯誤，或對過時 API 與慣用寫法的參照。GitHub Copilot 依據這些資料合成程式碼建議時，也可能產生含有這些不良模式的程式碼。Copilot 的篩選器會阻擋建議中偵測到的不安全程式碼模式，或通知使用者。這些篩選器針對最常見的含有弱點程式開發模式，包括',
    'hardcoded credentials': '硬式編碼認證資訊',
    'SQL injections': 'SQL 注入',
    'path injections': '路徑注入',
    '. Additionally, in recent years we’ve provided tools such as GitHub Advanced Security, GitHub Actions, Dependabot, and CodeQL to open source projects to help improve code quality. Of course, you should always use GitHub Copilot together with good testing and code review practices and security tools, as well as your own judgment.':
      '。此外，近年來我們為開放原始碼專案提供了 GitHub 進階安全性、GitHub 動作、Dependabot 和 CodeQL 等工具，以協助提升程式碼品質。當然，你應始終結合良好的測試與程式碼審查實務、安全性工具及自身判斷來使用 GitHub Copilot。',
    'Is GitHub Copilot intended to fully automate code generation and replace developers?':
      'GitHub Copilot 是否旨在完全自動產生程式碼並取代開發人員？',
    'No. GitHub Copilot is a tool intended to make developers more efficient. It’s not intended to replace developers.':
      '不是。GitHub Copilot 是一款旨在提升開發人員效率的工具，並非用於取代開發人員。',
    'Developers should use exactly the same sorts of safeguards and diligence with Copilot’s suggestions as they would use with any third-party code.':
      '開發人員對待 Copilot 建議時，應採取與使用任何第三方程式碼時相同的防護措施，並保持同樣的謹慎。',
    'Practices such as rigorous functionality testing, code scanning, security testing, etc. should continue policies with Copilot’s suggestions. Moreover, you should make sure your code editor or editor does not automatically compile or run generated code before you review it.':
      '應對 Copilot 的建議持續執行嚴格的功能測試、程式碼掃描與安全性測試等實務。此外，應確保程式碼編輯器或編輯器不會在你審查前自動編譯或執行產生的程式碼。',
    'Does GitHub Copilot support accessibility features?': 'GitHub Copilot 是否支援無障礙功能？',
    'We are conducting internal testing of GitHub Copilot’s ease of use by developers with disabilities and working to ensure that GitHub Copilot is accessible to all developers. Learn more about accessibility at GitHub and view our detailed documentation on various accessibility topics and features, including instructions for using our products with screen readers and other assistive technologies at our':
      '我們正在內部測試身心障礙開發人員使用 GitHub Copilot 的便利性，並努力確保所有開發人員都能無障礙地使用 GitHub Copilot。若要瞭解 GitHub 的無障礙功能，並查看各類無障礙主題與功能的詳細文件（包括透過螢幕閱讀器與其他輔助技術使用產品的說明），請造訪我們的',
    'GitHub Accessibility website': 'GitHub 無障礙網站',
    'Will GitHub Copilot work as well using languages other than English?': '使用英語以外的語言時，GitHub Copilot 能同樣有效地運作嗎？',
    'Given public sources are predominantly in English, GitHub Copilot will likely work less well in scenarios where natural language prompts provided by the developer are not in English and/or are grammatically incorrect. Therefore, non-English speakers might experience a lower quality of service.':
      '由於公開來源主要為英語，當開發人員提供的自然語言提示不是英語或文法不正確時，GitHub Copilot 的效果可能較差。因此，非英語使用者可能體驗到較低的服務品質。',
    'Your AI coding agent': '你的 AI 程式開發代理',
    'Download for Windows (ARM)': '下載 Windows 版（ARM）',
    'Download for macOS (Intel)': '下載 macOS 版（Intel）',
    'Download for macOS (Silicon)': '下載 macOS 版（Apple 晶片）',
    'Download for Linux': '下載 Linux 版',
    'Install with npm': '使用 npm 安裝',
    'Install with script': '使用指令碼安裝',
    'Install with WinGet': '使用 WinGet 安裝',
    'Install with Homebrew': '使用 Homebrew 安裝',
    'For teams that want pooled credits and control.': '適合需要共用點數與控管的團隊。',
    'For org-wide rollout and larger pooled credits.': '適合在整個組織中部署，並共用更多點數。',
    'Everything in Business and:': '包含商務版的所有功能，另加：',
    'Access to cloud agent and code review': '可使用雲端代理和程式碼審查',
    'Access to 3rd party agents': '可使用第三方代理',
    '1,900 credits per user': '每位使用者 1,900 點',
    '2,000 more credits per user': '每位使用者額外獲得 2,000 點',
    'Unlimited code completion and next edit': '無限次程式碼自動完成與下一個編輯建議',
    'Web-based support': '線上支援',
    'IP indemnity and data privacy': '智慧財產權賠償保障與資料隱私',
    'Access control, budget control, and governance': '存取控制、預算控管與治理',
    'Access to broad model catalog': '可使用多樣模型',
    'Code review will incur Actions usage.': '程式碼審查會產生動作用量。',
    'Response times may vary during periods of high usage. Requests may be subject to rate limiting.':
      '高用量時段的回應時間可能不同。要求可能受到速率限制。',
    'Flex allotments will vary over time.': '彈性點數配額會隨時間變動。',
    // /features/copilot/plans#compare 比較表
    'Compare features': '比較功能',
    'Total GitHub AI Credits': 'GitHub AI 點數總額',
    'Credits used when interacting with Copilot features. Agent mode, code review, Copilot in the cloud, Copilot CLI, and Copilot app consume GitHub AI Credits. Free plan supports CLI and agent mode. Learn more':
      '與 Copilot 功能互動時使用的點數。代理模式、程式碼審查、雲端 Copilot、Copilot CLI 和 Copilot 應用程式會消耗 GitHub AI 點數。免費方案支援 CLI 和代理模式。深入瞭解',
    'Free plan': '免費方案',
    'Pro plan': '專業版方案',
    'Pro+ plan': '專業增強版方案',
    'Max plan': 'Max 方案',
    'Base credits': '基本點數',
    'Flex allotment': '彈性額度',
    'Variable additional usage on top of your base. Flex allotments may change over time.':
      '基本額度以外的可變額外用量。彈性額度可能隨時間變化。',
    'Not included': '不包含',
    Included: '包含',
    'Pooled usage': '共用用量',
    'Included AI credits are shared org-wide with admin controls for spending.': '包含的 AI 點數在整個組織中共用，並由管理員控制支出。',
    'Purchase additional GitHub AI Credits': '購買額外的 GitHub AI 點數',
    'Supported environments': '支援的環境',
    'Editors and IDEs': '編輯器和 IDE',
    'See all the supported editors': '查看所有支援的編輯器',
    'GitHub (including github.com and GitHub Mobile)': 'GitHub（包括 github.com 和 GitHub 行動版）',
    'Agent mode': '代理模式',
    'Agent mode use in VS Code, Visual Studio, JetBrains, Eclipse, and Xcode':
      '在 VS Code、Visual Studio、JetBrains、Eclipse 和 Xcode 中使用代理模式',
    'Integrates with MCP servers': '整合 MCP 伺服器',
    'Custom instructions and agents': '自訂指示和代理',
    'App modernization for Java and .NET': 'Java 和 .NET 應用程式現代化',
    'Assign work to Copilot and it creates a pull request': '將工作指派給 Copilot 由它建立拉取請求',
    'Code review': '程式碼審查',
    'Pull request reviews in GitHub': '在 GitHub 中審查拉取請求',
    'File diff reviews in code editors': '在程式碼編輯器中審查檔案差異',
    'Custom instructions with instructions.md': '使用 instructions.md 自訂指示',
    'Copilot in the cloud': '雲端 Copilot',
    'Assign work to Copilot to research, plan, and write code — with or without a pull request':
      '將研究、規劃和撰寫程式碼的工作指派給 Copilot，無論是否建立拉取請求',
    'Delegate tasks to third-party coding agents like Claude by Anthropic and OpenAI Codex (Preview)':
      '將工作委派給 Anthropic Claude 和 OpenAI Codex 等第三方程式碼代理（預覽版）',
    'Start and track issues from agents page or panel': '從代理頁面或面板建立並追蹤議題',
    'Start and track issues from code editors': '從程式碼編輯器建立並追蹤議題',
    'Start and track issues from third-party project management tools': '從第三方專案管理工具建立並追蹤議題',
    'Use Copilot from your terminal': '在終端機中使用 Copilot',
    'Delegate tasks to coding agents': '將工作委派給程式碼代理',
    'Make and commit code changes locally or on GitHub': '在本機或 GitHub 上修改並提交程式碼',
    'Programmatic mode': '程式設計模式',
    'Everyday work. Copilot Fusion selects one model for each task.': '日常工作。Copilot Fusion 會為每項工作選取一個模型。',
    'Substantial, well-scoped coding tasks, such as fixing a complex bug or making a change across several files, when additional model calls may be worth the extra time and AI credits.':
      '適合修正複雜錯誤或跨多個檔案修改程式碼等範圍明確的大型程式設計工作，此時額外呼叫模型可能值得投入更多時間和 AI 點數。',
    'Tasks requiring the deepest possible reasoning and most thorough analysis.': '需要最深層推理和最完整分析的工作。',
    'Not selectable by users. Only available in Visual Studio Code inline chat.':
      '使用者無法選取。僅在 Visual Studio Code 行內聊天中提供。',
    'Models in Copilot': 'Copilot 中的模型',
    'Available models': '可用模型',
    'Agent mode, code review, coding agent, Copilot CLI, and Copilot Chat use AI Credits, with usage varying by model. Model options may vary by feature. Learn more':
      '代理模式、程式碼審查、程式碼代理、Copilot CLI 和 Copilot Chat 會使用 AI 點數，實際用量依模型而異。模型選項可能因功能而異。深入瞭解',
    'Additional features': '其他功能',
    'Inline suggestions': '行內建議',
    'Copilot Spaces': 'Copilot 空間',
    'Built-in Office plugins for the GitHub Copilot app': 'GitHub Copilot 應用程式的內建 Office 外掛程式',
    'You can use the built-in Word, Excel, and PowerPoint plugins in the':
      '你可以在 GitHub Copilot 應用程式中使用內建的 Word、Excel 和 PowerPoint 外掛程式，',
    'to read and edit Microsoft 365 documents.': '讀取及編輯 Microsoft 365 文件。',
    'Policies and management': '原則和管理',
    'Public code filter with code referencing': '含程式碼參考的公用程式碼篩選器',
    'Enterprise-grade security': '企業級安全性',
    'IP indemnity': '智慧財產權賠償保障',
    'User management in github.com': 'github.com 中的使用者管理',
    'Usage metrics': '用量指標',
    'SAML SSO authentication': 'SAML 單一登入驗證',
    'Getting started': '開始使用',
    'Start using Copilot in your favorite platforms': '在你喜愛的平台中開始使用 Copilot',
    'Need human help? Let’s define how to propel your team into a new era.': '需要人工協助？讓我們一起定義如何推動你的團隊邁向新時代。',
    'Contact sales': '聯絡銷售團隊',
    'Frequently asked questions': '常見問題',
    Includes: '包含',
    'Play video': '播放影片',
    'Pause video': '暫停影片',
    'GitHub Copilot App download option: Windows x64': 'GitHub Copilot 應用程式下載選項：Windows x64',
    'GitHub Copilot App download option: Windows ARM': 'GitHub Copilot 應用程式下載選項：Windows ARM',
    'GitHub Copilot App download option: macOS Intel': 'GitHub Copilot 應用程式下載選項：macOS Intel',
    'GitHub Copilot App download option: macOS Silicon': 'GitHub Copilot 應用程式下載選項：macOS Apple 晶片',
    'GitHub Copilot App download option: Linux': 'GitHub Copilot 應用程式下載選項：Linux'
  },
  regexp: [
    [/^\$([\d,]+(?:\.\d+)?) per month$/, '每月 $1 美元'],
    [/^([\d,]+) per month$/, '每月 $1']
  ],
  // 原页误将 suggestions 的首字母单独加粗；仅在 FAQ 的相同结构中处理，不能全页翻译单字母。
  contextual: [['#faq p > b + b', { s: '建議' }]],
  inline: [
    [
      'Individual subscribers can opt out of having their data used for AI model training at any time through {}. Opting out does not affect your access to Copilot features.',
      '個人訂閱者可隨時透過 {} 選擇不將自己的資料用於 AI 模型訓練。退出不會影響你使用 Copilot 功能。'
    ],
    ['These actions are available to Copilot users as described in the {}.', 'Copilot 使用者可以依照 {}所述執行這些操作。'],
    [
      '{}GitHub may use Copilot interaction data — including prompts (inputs),{}uggestions (outputs), and code snippets generated during Copilot sessions — to train and improve AI models. This training helps improve code suggestions for all Copilot users.',
      '{}GitHub 可能使用 Copilot 互動資料，包括提示（輸入）、{}（輸出）以及 Copilot 工作階段中產生的程式碼片段，來訓練及改進 AI 模型。這種訓練有助於改善所有 Copilot 使用者的程式碼建議。'
    ]
  ]
} satisfies PageDictionary
