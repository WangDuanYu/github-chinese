import type { PageDictionary } from '../../../core/types'
import { DATE_SOURCE, joinCjk, translateTime } from '../helpers'

/** 代理会话的状态 */
const SESSION_STATES: Readonly<Record<string, string>> = {
  Working: '工作中',
  'Ready for review': '可供審查',
  Done: '已完成',
  Failed: '失敗',
  Idle: '閒置',
  'Needs attention': '需要處理',
  'Timed out': '已逾時',
  Cancelled: '已取消',
  Queued: '已排入佇列',
  Unknown: '未知',
  Merged: '已合併',
  Closed: '已關閉',
  'Queued to merge': '已排入合併佇列'
}

/** 新版首页的分区名（自定义分区对话框的“更多选项”“显示”按钮） */
const SECTIONS: Readonly<Record<string, string>> = {
  'Agent sessions': '代理工作階段',
  'Pull requests': '拉取請求',
  Issues: '議題',
  Repositories: '儲存庫',
  Feed: '動態'
}

/**
 * 登录后首页 /、/dashboard 的框架与新版首页分区：
 * 仪表板上下文切换、左侧常用存储库与团队、右侧最新变更与探索存储库、
 * 代理会话 / 拉取请求 / 议题列表、反馈对话框，
 * 旧版首页的仪表板菜单与满意度反馈，组织仪表板的新成员提示。
 * Copilot 输入框见 composer.ts。
 */
export default {
  static: {
    'Public monitoring adds alerts for generic patterns': '公開監控新增通用模式警示',
    'Secret scanning adds a detector for Confluent': '機密掃描新增 Confluent 偵測器',
    'Secret scanning adds Anthropic and Baseten detectors': '機密掃描新增 Anthropic 和 Baseten 偵測器',
    'Automations cron trigger and more in Copilot for JetBrains': 'JetBrains 版 Copilot 新增自動化 cron 觸發條件等功能',
    'Secret scanning adds CrowdStrike and GoDaddy detectors': '機密掃描新增 CrowdStrike 和 GoDaddy 偵測器',
    'GitHub Apps now trust Actions workflows as credentials': 'GitHub 應用程式現在信任 Actions 工作流程作為憑證',
    'Gemini Helium in GitHub Copilot': 'GitHub Copilot 中的 Gemini Helium',
    'AI Scan adds alerts for weak and classical cryptography': 'AI 掃描新增針對弱式加密與傳統密碼學的警示',
    'Corrected VS Code agent counts in Copilot usage metrics': '已修正 Copilot 使用量指標中的 VS Code 代理程式計數',
    'GitHub Copilot app versions now available in the usage metrics API': '使用量指標 API 現已提供 GitHub Copilot 應用程式版本',
    'List GitHub Code Quality findings with the GitHub MCP server': '使用 GitHub MCP 伺服器列出 GitHub 程式碼品質發現的問題',
    'Rerun checks and manage reviews from pull request Overview': '在拉取請求總覽頁重新執行檢查並管理審查',
    'Start using Copilot': '開始使用 Copilot',
    'Set up Copilot in the app, your editor, or the terminal. Then customize how agents work.':
      '在應用程式、編輯器或終端機中設定 Copilot，然後自訂代理的工作方式。',
    'Try the GitHub Copilot app': '試用 GitHub Copilot 應用程式',
    'Connect your IDE and CLI': '連接你的 IDE 和 CLI',
    'Assign agents a task': '向代理指派工作',
    'Customize agents': '自訂代理',
    'From issue to merge, in one app': '從議題到合併，盡在一個應用程式中',
    'Start from an issue, prompt, or PR. Then review, fix, and merge work across repos from one app.':
      '從議題、提示詞或提取要求開始，然後在一個應用程式中審查、修復和合併跨儲存庫的工作。',
    'Download for macOS (Silicon)': '下載 macOS（Apple 晶片）版',
    'Copilot works where you work': 'Copilot 隨處協助你工作',
    'Work in your CLI, build in your IDE, and ship on GitHub. Copilot runs across your entire toolchain.':
      '在 CLI 中工作，在 IDE 中建置，在 GitHub 上交付。Copilot 涵蓋你的整個工具鏈。',
    'Set up where you work': '在你的工作環境中設定',
    'Setup in CLI': '在 CLI 中設定',
    'Set up in IDE': '在 IDE 中設定',
    'Copy the Copilot CLI install command': '複製 Copilot CLI 安裝命令',
    'Delegate work to an agent': '將工作委派給代理',
    'Plan a well-scoped change, delegate the work to an agent, and review the results.':
      '規劃範圍明確的變更，將工作委派給代理，然後審查結果。',
    'Start with agents': '開始使用代理',
    'Configure agents for your workflow': '為你的工作流程設定代理',
    'Create custom agents with project-specific skills and context,': '使用專案專屬技能和上下文建立自訂代理，',
    'connect MCPs': '連接 MCP 伺服器',
    'third-party agents': '第三方代理',
    'Dependabot self-hosted runners will require Docker 23+': 'Dependabot 自架執行器將要求使用 Docker 23 以上版本',
    'Dependabot alerts now pause on inactive repositories': 'Dependabot 警示現在會在不活躍的儲存庫中暫停',
    'Manage custom pattern dry runs via REST API': '透過 REST API 管理自訂模式的試執行',
    'Secret scanning for GitHub Actions workflow logs is generally available': 'GitHub Actions 工作流程記錄的機密掃描現已正式推出',
    'Work with Word, Excel and PowerPoint files in the GitHub Copilot app':
      '在 GitHub Copilot 應用程式中處理 Word、Excel 和 PowerPoint 檔案',
    'CodeQL 2.27.5/6 improves precision and updates bundled JDK': 'CodeQL 2.27.5/6 提高精確度並更新隨附的 JDK',
    'GitHub Copilot server-to-server authentication is now generally available': 'GitHub Copilot 伺服器對伺服器驗證現已正式推出',
    'Pull request Overview updates for comments and reviews': '拉取請求概觀頁的留言與審查更新',
    'Copilot code review: Dependency vulnerability and license compliance scans': 'Copilot 程式碼審查：相依性弱點與授權條款遵循掃描',
    'Focused issue timeline in public preview': '聚焦議題時間軸現已開放公開預覽',
    'Deprecating redirect URI fragments for OAuth and GitHub Apps': '淘汰 OAuth 與 GitHub 應用程式的重新導向 URI 片段',
    'Automation and more in GitHub Copilot for JetBrains': '適用於 JetBrains 的 GitHub Copilot 新增自動化等功能',
    'GitHub Code Quality enablement and disablement fixes': 'GitHub 程式碼品質啟用與停用問題修正',
    'Per-model token breakdown in the AI usage REST API': 'AI 使用量 REST API 中新增依模型分類的額度明細',
    'Billing usage report API limited to the past 24 months': '帳單使用量報告 API 現在僅支援查詢過去 24 個月',
    'Usage reports now include a user ID column': '使用量報告現已包含使用者 ID 欄',
    'pull_request_target enforcement begins December 2': 'pull_request_target 強制執行將於 12 月 2 日開始',
    'Copilot usage metrics API adds user pull request activity': 'Copilot 使用量指標 API 新增使用者拉取請求活動資料',
    'GitHub Copilot in VS Code, November 2026 releases': 'GitHub Copilot 在 VS Code 中的 2026 年 11 月版本更新',
    'Repository code coverage view is now in public preview': '儲存庫程式碼涵蓋率檢視現已開放公開預覽',
    'Billing contact email verification is now available': '帳單聯絡電子郵件驗證現已推出',
    'New GitHub Apps and OAuth apps require expiring user tokens': '新的 GitHub 應用程式和 OAuth 應用程式必須使用會到期的使用者權杖',
    'Severity filters for GitHub Copilot code review': 'GitHub Copilot 程式碼審查的嚴重性篩選器',
    'Improvements to GitHub Copilot usage reporting': 'GitHub Copilot 使用量報告改進',
    'GPT-6.3 Astra in GitHub Copilot': 'GitHub Copilot 中的 GPT-6.3 Astra',
    'Image generation in GitHub Copilot is generally available': 'GitHub Copilot 的圖片生成功能現已正式推出',
    'Issue statuses and repository boards preview improvements': '議題狀態與儲存庫看板預覽改進',
    'Programmatic tool calling in GitHub Copilot': 'GitHub Copilot 中的程式化工具呼叫',
    'Decision models in GitHub Copilot': 'GitHub Copilot 中的決策模型',
    'Issue artifacts are now generally available': '議題成品現已全面開放',
    'GitHub Desktop 4.0: Copilot-assisted and per-account commits': 'GitHub Desktop 4.0：Copilot 輔助提交與依帳戶區分的提交',
    'View and remove organization access to your npm packages': '檢視並移除組織對你 npm 套件的存取權',
    // 仪表板上下文切换
    'Switch dashboard context': '切換儀表板帳號',
    // 新版首页侧栏：上下文区域的读屏名称（切换菜单、常用存储库图标的读屏名称见 scoped）
    'Account context': '帳號情境',
    'Manage organizations': '管理組織',
    'Create organization': '建立組織',
    'Try the new dashboard experience': '試用新版儀表板',
    'Switch to classic dashboard': '切換到傳統儀表板',

    // 新版儀表板側邊欄：主頁切換
    'Make Home your homepage': '將首頁設為主頁',
    'Make Feed your homepage': '將動態設為主頁',
    'Pin your homepage': '釘選主頁',
    'Choose whether github.com opens to Home or Feed. Select the pin next to either one.':
      '選擇 github.com 開啟時顯示首頁或動態。選取其中一項旁的釘選圖示。',

    // 左侧栏：常用存储库、团队、最近活动
    'Top Repositories': '常用儲存庫',
    'Your teams': '你的團隊',
    'You don’t belong to any teams yet!': '你尚未加入任何團隊！',
    "You don't belong to any teams yet!": '你尚未加入任何團隊！',
    'When you take actions across GitHub, we’ll provide links to that activity here.': '你在 GitHub 上的活動連結會顯示在這裡。',
    'Create your first project': '建立你的第一個專案',
    'Ready to start building? Create a repository for a new idea or bring over an existing repository to keep contributing to it.':
      '準備好開始開發了嗎？為新點子建立儲存庫，或匯入現有儲存庫繼續貢獻。',

    // 右侧栏：最新变更、探索存储库
    'Latest changes': '最新變更',
    'View changelog →': '查看變更記錄 →',
    'Email notification fixes on github.com': 'github.com 的電子郵件通知修正',
    'Claude Opus 5.6 and Claude Sonnet 5.6 in GitHub Copilot': 'GitHub Copilot 中的 Claude Opus 5.6 和 Claude Sonnet 5.6',
    'Issue timeline preview on by default and draft issue status': '議題時間軸預覽預設開啟並新增草稿議題狀態',
    'GPT-Ada is now in private preview for GitHub Copilot': 'GPT-Ada 現已在 GitHub Copilot 中開放私人預覽',
    'Secret scanning reduces false positives for Slack': '機密掃描減少 Slack 誤報',
    'Issue statuses and repository boards are in public preview': '議題狀態和儲存庫看板現已開放公開預覽',
    'More predictable notifications on GitHub.com': 'GitHub.com 的通知更加可預測',
    'Copilot code review billing will default to the organization': 'Copilot 程式碼審查將預設向組織計費',
    // 右上角使用者選單：功能預覽
    'Colorblind themes': '色盲主題',
    'Varying by gender and geography, color blindness can affect on average 8% of men and up to 0.5% of women. Our previous colorblind theme has been split into two new themes:':
      '色盲受性別和地理位置影響，平均可能影響 8% 的男性，以及最多 0.5% 的女性。我們先前的色盲主題已拆分為兩個新主題：',
    'Light/dark Protanopia & Deuteranopia for red/green color blindness.': '適用於紅綠色盲的淺色／深色紅色盲與綠色盲主題。',
    'Light/dark Tritanopia for blue/yellow color blindness.': '適用於藍黃色盲的淺色／深色藍黃色盲主題。',
    'Quickly navigate and jump between your organizations or repositories and search recent issues, pull requests, projects and more with the new command palette. You can also execute time saving commands all without lifting your fingers off the keyboard!':
      '使用新的命令選擇區，在組織或儲存庫之間快速導覽和跳轉，並搜尋最近的議題、拉取請求、專案等。你也可以執行節省時間的命令，全程無需將手指移離鍵盤！',
    'To open the command palette:': '開啟命令選擇區：',
    'macOS: ⌘ k or ⌘ opt k': 'macOS：⌘ K 或 ⌘ Option K',
    'other: Ctrl k or Ctrl alt k': '其他系統：Ctrl K 或 Ctrl Alt K',
    'Organization administrators can apply custom instructions across all Copilot chats in github.com.':
      '組織管理員可以在 github.com 的所有 Copilot 聊天中套用自訂指示。',
    'Jupyter Notebook': 'Jupyter Notebook',
    'Enables rich diffs of Jupyter Notebooks in pull requests': '啟用拉取請求中 Jupyter Notebook 的豐富差異檢視',
    'Note: commenting on rich diff views of notebooks is not yet supported': '注意：目前尚不支援在 Notebook 豐富差異檢視中留言',
    'New Pull Requests Overview': '新的拉取請求概觀',
    'Try the new focused issue timeline that keeps comments and key events together. Find issues and pull requests that mention the issue in Mentioned in, and open Activity to search and filter the full issue history.':
      '試用新的精簡議題時間軸，集中顯示留言與關鍵事件。在「提及此議題」中尋找提及該議題的議題和拉取請求，開啟「活動」即可搜尋和篩選完整的議題歷程。',
    'Try the new pull request landing page, which replaces Conversation, and is designed to help you gain context faster and understand what actions you need to take next.':
      '試用新的拉取請求首頁。它取代「對話」，旨在協助你更快了解上下文，並掌握下一步需要執行的動作。',
    'Feature enabling the new Files Changed Page': '啟用新的已變更檔案頁面',
    'Performance improvement for reviewing large pull requests in the New Files Changed experience. When enabled, the new experience uses virtualization to reduces the number of DOM elements and event listeners the browser has to manage. This can significantly improve memory utilization and the responsiveness of the page.':
      '改善在新的「已變更檔案」體驗中審查大型拉取請求時的效能。啟用後，新體驗會使用虛擬化，減少瀏覽器需要管理的 DOM 元素和事件監聽器數量，從而顯著改善記憶體使用率和頁面回應速度。',
    'Note: this features only works when the New Files Changed Experience feature preview is enabled.':
      '注意：此功能僅在啟用「新的已變更檔案體驗」功能預覽後生效。',
    'New Repository Pull Requests Dashboard': '新的儲存庫拉取請求儀表板',
    'The updated repository pull requests page unifies the experience with the new sidebar view and enhanced search, making it easier to organize and find pull requests.':
      '更新後的儲存庫拉取請求頁面結合新的側邊欄檢視和增強搜尋，統一使用體驗，讓整理和尋找拉取請求更加容易。',
    'Slash commands make it easier to type more complex Markdown, such as tables, tasklists, and code blocks.':
      '斜線命令讓輸入表格、工作清單和程式碼區塊等複雜 Markdown 變得更加容易。',
    'Simply type / on Issues, PRs and Discussions to check out a list of available commands!':
      '只要在議題、PR 和討論中輸入 /，即可查看可用命令清單！',
    'Explore repositories': '探索儲存庫',
    'Explore more →': '探索更多 →',

    // 代理会话列表
    'Start an agent session to create new work or iterate on an existing project.': '開始代理工作階段，建立新工作或迭代現有專案。',
    'No sessions found. Create one by sending a prompt above.': '找不到工作階段。在上方傳送提示來建立。',
    // 名词 filter → 筛选器（分区菜单里的筛选选项）
    'No sessions found. Try a different filter, or': '找不到工作階段。試試其他篩選器，或',
    'start a session': '開始工作階段',
    'Unable to load agent tasks, try again later.': '無法載入代理任務，請稍後再試。',
    'Agent sessions options': '代理工作階段選項',
    'Agent sessions to include': '要包含的代理工作階段',
    'Agent sessions status filter': '代理工作階段狀態篩選器',
    'Open session in VS Code': '在 VS Code 中開啟工作階段',

    // 拉取请求与议题列表
    'Pull request options': '拉取請求選項',
    'Pull requests to include': '要包含的拉取請求',
    'Unable to load pull requests, try again later.': '無法載入拉取請求，請稍後再試。',
    'No pull requests found, try a different filter.': '找不到拉取請求，試試其他篩選器。',
    'Open pull request in VS Code': '在 VS Code 中開啟拉取請求',
    'Unable to load issues, try again later.': '無法載入議題，請稍後再試。',
    'No issues found, try a different filter.': '找不到議題，試試其他篩選器。',
    'Assigned to Copilot': '已指派給 Copilot',
    // 产品名按用户要求译成中文：Copilot Chat → Copilot 聊天（.harvest/scratch/followups/product-names.md）
    'Open in Copilot Chat': '在 Copilot 聊天中開啟',
    'Number of results': '結果數量',
    'Maximum age of results': '結果時間範圍',
    'No maximum': '不限',

    // 反馈对话框（句末的隐私政策链接与句号单独成节点）
    'Tell us your feedback on the new dashboard experience': '告訴我們你對新版儀表板的意見回饋',
    'Please don’t include sensitive, confidential, or personal data. Your feedback helps us improve our services in line with our':
      '請勿包含敏感、機密或個人資料。你的意見回饋將用於改善我們的服務，並遵循我們的',

    // 新版首页：分区列表与自定义分区对话框（section 译“區段”，与 code/blob 的“區段”一致）
    'Error loading repositories': '載入儲存庫時發生錯誤',
    'Issue actions': '議題動作',
    'Hide section': '隱藏區段',
    'At least one section must remain visible': '至少須保留一個可見區段',

    // 旧版首页：仪表板菜单、新版预览、满意度反馈对话框
    'Dashboard menu': '儀表板選單',
    'Dashboard preview options': '儀表板預覽選項',
    'Try the new dashboard': '試用新版儀表板',
    'Give dashboard feedback': '提供儀表板意見回饋',
    'How satisfied are you with this dashboard?': '你對此儀表板的滿意度如何？',
    'What can we improve?': '我們有哪些地方可以改進？',
    'Thanks for sharing your dashboard feedback.': '感謝你提供儀表板意見回饋。',
    // 标签页标题段
    'GitHub Dashboard': 'GitHub 儀表板',

    // 组织仪表板：新成员提示（句子被组织名、用户名链接拆开；括号内是用户名，用半角括号）
    'You’ve been added to the': '你已加入',
    "You've been added to the": '你已加入',
    'Here are some quick tips for a first-time organization member.': '以下是給組織新成員的幾個小提示。',
    'Use the switch context button in the upper left corner of this page to switch between your personal context (':
      '使用此頁面左上角的帳號切換按鈕，在你的個人帳號 (',
    ') and organizations you are a member of.': ') 和你所屬的組織之間切換。',
    'After you switch contexts you’ll see an organization-focused dashboard that lists out organization repositories and activities.':
      '切換帳號後，你會看到以組織為主的儀表板，其中列出組織的儲存庫和活動。',
    "After you switch contexts you'll see an organization-focused dashboard that lists out organization repositories and activities.":
      '切換帳號後，你會看到以組織為主的儀表板，其中列出組織的儲存庫和活動。',
    'Go to organization dashboard': '前往組織儀表板',
    'Return to your personal dashboard': '返回你的個人儀表板',
    'View organization': '查看組織',
    "Browse organization's repositories": '瀏覽組織的儲存庫',
    'Browse organization’s repositories': '瀏覽組織的儲存庫',
    'See all owners': '查看所有擁有者',
    'View your teams': '查看你的團隊',
    'View and create teams': '查看並建立團隊',
    'Member statuses': '成員狀態'
  },
  scoped: {
    'Download GitHub Enterprise Server licenses with the REST API': '透過 REST API 下載 GitHub 企業伺服器授權',
    'New IP ranges for GitHub Enterprise Importer': 'GitHub 企業匯入工具的新 IP 位址範圍',
    'MCP Apps in the GitHub Copilot app': 'GitHub Copilot 應用程式中的 MCP 應用程式',
    'On-demand secret scanning expands to VS Code Chat': '隨選機密掃描擴展至 VS Code 聊天',
    'Secret scanning adds detectors for Datadog and Siemens': '機密掃描新增 Datadog 與 Siemens 偵測器',
    'Weekly scheduled AI scans for repositories': '為儲存庫安排每週定期 AI 掃描',
    'Package firewall now supports Python packages': '套件防火牆現已支援 Python 套件',
    'npm to end direct publishing with bypass-2FA tokens': 'npm 將停止支援使用 bypass-2FA 權杖直接發佈',
    // 组织仪表板的所有者提示
    'You’re an owner of the': '你是以下組織的擁有者',
    'Here are some quick tips for an organization owner:': '以下是給組織擁有者的一些快速提示：',
    'Use the dropdown in the upper left corner of this page to switch between your personal context (':
      '使用頁面左上角的下拉選單，在你的個人空間（',
    ') and this organization.': '）與此組織之間切換。',
    'Create teams and add users to control access to your organization’s repositories. There’s no limit, so create as many as you need!':
      '建立團隊並新增使用者，以控制對組織儲存庫的存取。團隊數量不限，可依需求建立！',
    'Control your organization’s': '你可以管理組織的',
    'billing information': '帳單資訊',
    ', public profile, and other settings using the “Organization settings” section under your personal Settings, which you will find at the top right of your screen.':
      '、公開資料等設定。請從螢幕右上角進入個人設定，找到「組織設定」。',
    'Add repositories to this organization by using the “New repository” button to the right. Using the “fork” button on a repository, you’ll be given the option to fork the repository into this organization.':
      '使用右側的「新增儲存庫」按鈕向組織新增儲存庫。使用儲存庫上的「分叉」按鈕時，可以選擇將儲存庫分叉到此組織。',
    'This box will disappear when you add people or repositories to your organization.': '向組織新增人員或儲存庫後，此提示框將消失。',
    ', or use': '，或使用',
    On: '開',
    Off: '關',
    // 左侧栏
    'Recent activity': '最近活動',
    'Switch back': '切換回舊版',
    // 上下文切换菜单、常用存储库图标的读屏名称
    dashboards: '儀表板',
    Repository: '儲存庫',

    // 分区列表：“查看全部”后的读屏文字、筛选菜单（分区标题“Agent sessions”、时间范围由全局词条翻译）
    sessions: '工作階段',
    issues: '議題',
    'pull requests': '拉取請求',
    Active: '使用中',
    Authored: '我建立的',
    Mentioned: '提及我的',
    'Review requested': '請求我審查的',
    Reviewed: '我審查過的',
    'Assigned to me': '指派給我的',
    'Involves me': '與我有關',
    'Issues to include': '要包含的議題',
    // 会话时间前缀：Started + <relative-time>
    Started: '開始於',
    // 留言数后的读屏文字
    comment: '則留言',
    comments: '則留言',

    // 旧版首页：满意度评分
    'Very dissatisfied': '非常不滿意',
    Dissatisfied: '不滿意',
    Satisfied: '滿意',
    'Very satisfied': '非常滿意',

    // 新版首页：自定义分区对话框（“Assign to Copilot”“Hidden”由全局词条翻译）
    Visible: '已顯示',
    'Move up': '上移',
    'Move down': '下移',

    // 组织仪表板：Welcome to the / You’ve been added to the + <组织> + organization!
    'Welcome to the': '歡迎加入',
    'organization!': '組織！'
  },
  inline: [
    ['You’re an owner of the {} organization!', '你是 {} 組織的擁有者！'],
    ["You're an owner of the {} organization!", '你是 {} 組織的擁有者！']
  ],
  regexp: [
    // 更新日志标题里的日期可变，模型名保持原文。
    [new RegExp(`^(.+) deprecated on (${DATE_SOURCE})$`), (_, model, date) => `${model} ${joinCjk('已於', translateTime(date))}淘汰`],
    // 上下文切换按钮
    [/^Switch dashboard: (.+)$/, '切換儀表板：$1'],
    // 新版首页侧栏的上下文切换按钮（读屏名称）：Go to octocat dashboard
    [/^Go to (?!(?:the|your|my) )([A-Za-z\d][\w-]*) dashboard$/, '前往 $1 的儀表板'],
    // 拉取请求 / 议题条目说明：owner/repo#12 · Opened by octocat · Updated + <relative-time>
    // 拉取请求与议题条目共用同一模板（IssueListItem / PullRequestListItem），无法区分；
    // 拉取请求、议题的动词 open 都作“建立”（GLOSSARY.zh-TW pull request、Open 行）
    [
      /^(\S+#\d+) · Opened by (\S+) · (Updated|Created)$/,
      (_, ref, author, label) => `${ref} · 由 ${author} 建立 · ${label === 'Updated' ? '更新於' : '建立於'}`
    ],
    // 代理会话条目说明：<relative-time> · 2 revisions · Ready for review
    [
      /^· (?:([\d,]+) revisions · )?(Working|Ready for review|Done|Failed|Idle|Needs attention|Timed out|Cancelled|Queued|Unknown|Merged|Closed|Queued to merge)$/,
      (_, revisions, state) => `· ${revisions ? `${revisions} 次修訂 · ` : ''}${SESSION_STATES[state] ?? state}`
    ],
    [/^(\S+) · Initializing session\.\.\.$/, '$1 · 正在初始化工作階段...'],
    // 反馈字数
    [/^Please keep your feedback within ([\d,]+) characters or less\.$/, '意見回饋請控制在 $1 個字元以內。'],
    // 自定义分区对话框：More options for Agent sessions / Show Agent sessions
    [/^More options for (.+)$/, (_, section) => (SECTIONS[section] ? `${SECTIONS[section]}的更多選項` : `${section} 的更多選項`)],
    [new RegExp(`^Show (${Object.keys(SECTIONS).join('|')})$`), (_, section) => `顯示${SECTIONS[section] ?? section}`],
    // 组织仪表板
    [/^You[’']re an owner of the (\S+) organization!$/, '你是 $1 組織的擁有者！'],
    [/^Create a repository for (\S+)$/, '為 $1 建立儲存庫'],
    [/^Edit (\S+)[’']s settings$/, '編輯 $1 的設定'],
    // 组织的 profile 作“組織資料”（GLOSSARY.zh-TW profile 行），这里只写“公開資料”
    [/^Check out (\S+)[’']s public profile$/, '查看 $1 的公開資料'],
    // 顶部提示：接受 / 拒绝继任者邀请后跳转到首页（删除储存库后的提示由 common-ui 全站覆盖）
    [/^You are now the designated successor for @?([\w-]+)[’']s account\.$/, '你現在是 $1 帳號的指定繼任者。'],
    [/^You have declined to become the designated successor for @?([\w-]+)[’']s account\.$/, '你已拒絕成為 $1 帳號的指定繼任者。']
  ],
  ignore: [
    // 分区列表中的议题、拉取请求、会话标题，以及标题截断时显示完整标题的提示框
    'a[class*="ItemTitle__"] [class*="ItemTitleInner__"]',
    'a[class*="ItemTitle__"] + [class*="prc-TooltipV2-Tooltip-"]'
  ]
} satisfies PageDictionary
