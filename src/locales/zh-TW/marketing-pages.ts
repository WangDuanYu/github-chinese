import type { PageDictionary } from '../../core/types'
import expertServices from './common/expert-services'
import { mergeDictionaries } from './helpers'

/** GitHub 自有營銷落地頁：平臺、GitHub Desktop、GitHub Mobile 與專家服務。 */
const platformPages = {
  scoped: {
    'GitHub Platform · Repositories, Collaboration, and AI · GitHub': 'GitHub 平臺 · 存儲庫、協作與 AI · GitHub',
    'GitHub Platform': 'GitHub 平臺',
    'Repositories, Collaboration, and AI': '存儲庫、協作與 AI',
    'Repository hosting, code review, and collaboration.': '存儲庫託管、代碼審查與協作。',
    'Previous tab': '上一個標籤頁',
    'Next tab': '下一個標籤頁',
    Plan: '規劃',
    'Code Review': '代碼審查',
    Secure: '保護',
    Ship: '交付',
    'Turn ideas into Issues and track them with Projects.': '將想法轉化為議題，並通過項目跟蹤進度。',
    'Write code yourself or direct an agent to make changes in your repository.': '自行編寫代碼，或指揮智能體修改存儲庫。',
    'Discuss changes in pull requests and request a review from GitHub Copilot.': '在拉取請求中討論更改，並請求 GitHub Copilot 審查。',
    'Update vulnerable dependencies with Dependabot and address code scanning alerts with Copilot Autofix.':
      '使用 Dependabot 更新存在漏洞的依賴項，並通過 Copilot Autofix 處理代碼掃描警報。',
    'Run tests and deployments with GitHub Actions.': '使用 GitHub Actions 運行測試和部署。',
    'Keep the work around your code connected': '讓代碼相關工作保持互聯',
    Repositories: '存儲庫',
    'Keep code and history alongside the instructions, skills, and integrations agents use. Repository permissions define what they can access and change.':
      '將代碼和歷史記錄與智能體使用的指令、技能和集成放在一起。存儲庫權限決定智能體可以訪問和修改的內容。',
    'Learn to manage repos': '瞭解如何管理存儲庫',
    'Issues and Projects': '議題與項目',
    'Define work in Issues and track it in Projects. Assign an issue to Copilot when you want to delegate the work.':
      '在議題中定義工作，並在項目中跟蹤進度。需要委派工作時，可將議題分配給 Copilot。',
    'Watch the walkthrough': '觀看演示',
    'Pull requests and code review': '拉取請求與代碼審查',
    'Review changes with team feedback, checks, and approvals. Add agent reviews for broader coverage, then ask Copilot to address comments or failing checks.':
      '結合團隊反饋、檢查和批准來審查更改。添加智能體審查以擴大覆蓋範圍，再讓 Copilot 處理評論或失敗的檢查。',
    'Learn to manage PRs': '瞭解如何管理拉取請求',
    'Run automation from repository events and use workflow results as required checks before merge.':
      '根據存儲庫事件運行自動化，並在合併前將工作流結果作為必需檢查。',
    'Create an Actions workflow': '創建 Actions 工作流',
    'Set up agents for the way you work': '根據你的工作方式配置智能體',
    'Bring the agents you use': '接入你使用的智能體',
    'Use GitHub Copilot and third-party agents with repositories.': '在存儲庫中使用 GitHub Copilot 和第三方智能體。',
    'Explore GitHub Copilot': '探索 GitHub Copilot',
    'Connect agents to GitHub': '將智能體連接到 GitHub',
    'Give agents repository context through the GitHub MCP server, APIs, or CLI.':
      '通過 GitHub MCP 服務器、API 或 CLI 為智能體提供存儲庫上下文。',
    'Connect an agent': '連接智能體',
    'Find tools built for agents': '查找為智能體構建的工具',
    'Discover MCP servers, skills, and plugins hosted on GitHub, or publish your own in a repository.':
      '發現託管在 GitHub 上的 MCP 服務器、技能和插件，或在存儲庫中發佈自己的工具。',
    'Explore agent tools': '探索智能體工具',
    'Build with the open source community': '與開源社區共同構建',
    'Find projects to build on': '尋找可參與構建的項目',
    'Explore public repositories and packages. Review their code, history, dependencies, and licenses.':
      '探索公共存儲庫和軟件包，查看其代碼、歷史記錄、依賴項和許可證。',
    'Browse open source projects': '瀏覽開源項目',
    'Learn and collaborate in public': '在公開環境中學習與協作',
    'Follow issues and pull requests to see how projects evolve. Use Discussions to ask questions, share ideas, and connect with maintainers and contributors.':
      '關注議題和拉取請求，瞭解項目的發展過程。使用討論區提問、分享想法，並與維護者和貢獻者交流。',
    'Explore GitHub Discussions': '探索 GitHub 討論區',
    'Contribute to software you use': '為你使用的軟件作出貢獻',
    'Report issues, propose changes, and support the maintainers behind your dependencies.':
      '報告問題、提出更改，並支持你所依賴項目的維護者。',
    'Contribute to open source': '參與開源貢獻',
    '220M+ developers on GitHub': 'GitHub 上有超過 2 億 2 千萬名開發者',
    '800M+ public repositories': '超過 8 億個公共存儲庫',
    '1.9M open source contributions in the last year': '過去一年有 190 萬次開源貢獻',
    'Join the largest developer community in the world': '加入全球最大的開發者社區',
    'Explore more from GitHub': '探索更多 GitHub 內容',
    'AI coding agent with repository context': '具備存儲庫上下文的 AI 編碼智能體',
    'CI/CD and automation': 'CI/CD 與自動化',
    'Cloud development environments': '雲端開發環境',
    'Vulnerability detection and remediation': '漏洞檢測與修復',

    'GitHub Desktop | Simple collaboration from your desktop · GitHub': 'GitHub Desktop | 在桌面端輕鬆協作 · GitHub',
    'GitHub Desktop | Simple collaboration from your desktop': 'GitHub Desktop | 在桌面端輕鬆協作',
    'GitHub Desktop': 'GitHub Desktop',
    'Release Notes': '發行說明',
    Help: '幫助',
    'More GitHub Desktop': '瞭解更多 GitHub Desktop',
    'Experience Git without the struggle': '輕鬆使用 Git',
    "Whether you're new to Git or a seasoned user, GitHub Desktop simplifies your development workflow.":
      '無論你是 Git 新手還是經驗豐富的用戶，GitHub Desktop 都能簡化開發工作流。',
    'Download for Windows': '下載 Windows 版',
    'GitHub Desktop download options menu': 'GitHub Desktop 下載選項菜單',
    'The ultimate GUI Git client for streamlining and enhancing your local code management process':
      '強大的圖形化 Git 客戶端讓本地代碼管理更高效也更輕鬆',
    'The ultimate GUI Git client': '強大的圖形化 Git 客戶端',
    'Download for macOS (Apple Silicon)': '下載 macOS 版（Apple 晶片）',
    'for streamlining and enhancing your local code management process': '讓本地代碼管理更高效也更輕鬆',
    'GitHub Desktop is really one of the best 80/20 programs I have seen. It hides the details of git (which are irrelevant) and just lets you get on with your work.':
      'GitHub Desktop 確實是我見過最出色的 80/20 工具之一。它隱藏了 Git 中無關緊要的細節，讓你專注於手頭的工作。',
    'Review code changes with precision': '精準審查代碼更改',
    'Easily compare versions to catch every detail and ensure your code update is flawless.':
      '輕鬆比較不同版本，發現每個細節，確保代碼更新準確無誤。',
    'Read more about diff options': '詳細瞭解差異比較選項',
    'Drag and drop to cherry-pick, squash, or reorder commits': '拖放即可挑選、壓縮或重新排列提交',
    'Copy commits from one branch to another, combine multiple commits in your branch history, or alter your commit history with an intuitive drag and drop functionality unique to GitHub Desktop.':
      '使用 GitHub Desktop 獨有的直觀拖放功能，將提交複製到其他分支、合併分支歷史中的多個提交，或調整提交歷史。',
    'Options for managing commits in GitHub Desktop': 'GitHub Desktop 中的提交管理選項',
    'Stash your changes without committing them to a branch': '暫存更改而不將其提交到分支',
    'Save changes you’re not ready to commit yet, so you can stay efficient, flexible, and creative.':
      '保存尚未準備好提交的更改，讓工作保持高效、靈活並充滿創造力。',
    'Maintain flexibility and seamless management of your codebase': '靈活順暢地管理代碼庫',
    'Make adjustments to update messages, incorporate new changes, or revert to earlier states when needed.':
      '按需調整提交說明、納入新更改，或還原到先前狀態。',
    'Easily make changes to your project’s history with simple adjustments and reversals.': '通過簡單的調整和還原，輕鬆修改項目歷史記錄。',
    '“ G itHub Desktop is really one of the best 80/20 programs I have seen. It hides the details of git (which are irrelevant) and just lets you get on with your work.':
      '「GitHub Desktop 確實是我見過最出色的 80/20 工具之一。它隱藏了 Git 中無關緊要的細節，讓你專注於手頭的工作。',
    'Download now': '立即下載',
    'Focus on what matters instead of fighting with Git.': '專注於重要工作，不必再與 Git 糾纏。',
    "Whether you're new to Git or a seasoned user, GitHub Desktop enables collaboration from your desktop and can simplify your development workflow.":
      '無論你是 Git 新手還是經驗豐富的用戶，GitHub Desktop 都能讓你在桌面端協作，並簡化開發工作流。',
    'Get involved': '參與其中',
    'Community-supported for collaboration': '由社區支持的協作工具',
    'Check out our roadmap, contribute to projects, and help us make collaboration even easier.':
      '查看路線圖、參與項目，並幫助我們讓協作更加輕鬆。',
    'Contribute to the App': '為應用作出貢獻',
    'Try beta features and help improve future releases': '試用 Beta 功能並幫助改進未來版本',
    'Experience the latest features and bug fixes before they’re released.': '搶先體驗正式發佈前的最新功能和錯誤修復。',
    'Check out Beta': '瞭解 Beta 版',

    'GitHub Mobile · GitHub': 'GitHub 移動版 · GitHub',
    'GitHub Mobile': 'GitHub 移動版',
    'Build from anywhere with GitHub Mobile': '使用 GitHub 移動版隨時隨地構建',
    'Collaborate, monitor, and create on mobile with GitHub Copilot for a smarter workflow.':
      '在移動設備上藉助 GitHub Copilot 開展協作、跟蹤進度並創建內容，讓工作流更智能。',
    'Download for iOS': '下載 iOS 版',
    'GitHub Mobile download options menu': 'GitHub 移動版下載選項菜單',
    'Download for Android': '下載 Android 版',
    'GitHub Mobile effortlessly integrates into your day, simplifying collaboration anytime, anywhere.':
      'GitHub 移動版輕鬆融入日常生活，讓你隨時隨地簡化協作。',
    'Review pull requests with ease': '輕鬆審查拉取請求',
    'Whether you’re reviewing a bug fix or merging code, we’ve got you covered.': '無論是審查錯誤修復還是合併代碼，我們都能助你一臂之力。',
    "Whether you're reviewing a bug fix or merging code, we've got you covered.": '無論是審查錯誤修復還是合併代碼，我們都能助你一臂之力。',
    'From your daily commute to grabbing a coffee, unblock your team on the go.':
      '無論是在通勤途中還是喝咖啡時，都能隨時幫助團隊解除阻礙。',
    'Take your favorite agent on the go': '隨身使用你喜愛的智能體',
    'Start and assign tasks, review code, control agent sessions remotely, and collaborate with Copilot. All from your mobile device.':
      '直接通過移動設備啟動和分配任務、審查代碼、遠程控制智能體會話，並與 Copilot 協作。',
    'Stay up to date with notifications': '通過通知及時瞭解動態',
    'Stay informed on actions that require your attention from anywhere.': '無論身在何處，都能及時瞭解需要你處理的操作。',
    'Stay productive on the go': '隨時隨地保持高效',
    'Manage agent tasks in GitHub Mobile': '在 GitHub 移動版中管理智能體任務',
    'Manage your GitHub Copilot tasks in one place. Start new tasks, unblock work, and track progress on the go.':
      '在一處管理 GitHub Copilot 任務。隨時啟動新任務、解除工作阻礙並跟蹤進度。',
    'Put Copilot to work on your code review': '讓 Copilot 協助審查代碼',
    'Let Copilot code review analyze your pull requests and suggest improvements right from your phone. Catch bugs, ensure best practices, and boost code quality on the go.':
      '直接在手機上讓 Copilot 代碼審查分析拉取請求並提出改進建議。隨時發現錯誤、遵循最佳實踐並提升代碼質量。',
    'Turn issues into pull requests with Copilot': '使用 Copilot 將議題轉化為拉取請求',
    'Assign issues to Copilot and get a ready-to-review pull request. Use comments to refine, iterate, approve and merge—all directly within GitHub Mobile.':
      '將議題分配給 Copilot，即可獲得可供審查的拉取請求。直接在 GitHub 移動版中通過評論完善更改、反覆迭代、批准併合並。',
    'Converse with your copilot': '與 Copilot 對話',
    'Ask Copilot to break down complex coding concepts, guide you through unfamiliar codebases, provide insights into both public and your private repositories, and open a new pull request – all in natural language.':
      '用自然語言請 Copilot 講解複雜的編碼概念、引導你熟悉陌生代碼庫、分析公共和私有存儲庫，並創建新的拉取請求。',
    'Let’s build together on the go': '隨時隨地共同構建',
    'Join the global community of developers using GitHub Mobile to build and collaborate from anywhere.':
      '加入全球開發者社區，使用 GitHub 移動版隨時隨地構建和協作。',
    'Additional resources': '其他資源',
    'Keep up with the latest on GitHub Mobile': '瞭解 GitHub 移動版最新動態',
    'Stay up to date with GitHub Mobile blog posts.': '通過 GitHub 移動版博客文章瞭解最新動態。',
    'Read the blog': '閱讀博客',
    'Learn how to get the most out of GitHub Mobile': '瞭解如何充分使用 GitHub 移動版',
    'Triage, collaborate, and manage your work on GitHub from your mobile device.':
      '通過移動設備處理 GitHub 上的工作、開展協作並管理任務。',
    'Read the docs': '閱讀文檔',
    'How to start a Copilot cloud agent session on mobile': '如何在移動設備上啟動 Copilot 雲端智能體會話',
    'Start a cloud agent session from GitHub Mobile to delegate coding tasks and work on your projects wherever you are.':
      '通過 GitHub 移動版啟動雲端智能體會話，委派編碼任務並隨時隨地處理項目。',
    'Start a session': '啟動會話'
  }
} satisfies PageDictionary

export default mergeDictionaries(expertServices, platformPages) satisfies PageDictionary
