import type { PageDictionary } from '../../../core/types'

const PAGE = 'main:has(react-app[app-name="resources"][initial-path="/resources/articles/devops-tools-comparison"]) *'

/** /resources/articles/devops-tools-comparison：文章正文、比較表和 FAQ。 */
export default {
  scoped: {
    'How does GitHub compare to other DevOps tools?': 'GitHub 與其他 DevOps 工具相比如何？'
  },
  contextual: [
    [
      PAGE,
      {
        Articles: '文章',
        'Table of contents': '目錄',
        'Open table of contents': '開啟目錄',
        'GitHub vs. GitLab and other DevOps tools': 'GitHub 與 GitLab 及其他 DevOps 工具比較',
        "There are dozens of alternative DevOps tools from point solutions to full platforms. So how does GitHub compare? There are plenty of analyst reports that answer that question--but here's an overview to help you get started.":
          '從單點解決方案到完整平台，有數十種 DevOps 工具可供選擇。那麼 GitHub 與它們相比如何？雖然有許多分析報告回答了這個問題，這裡仍提供一份概覽，協助你快速了解。',
        'Home to 180M+ developers worldwide': '全球一億八千多萬名開發者的家園',
        'From open source projects to enterprise software built by the Fortune 100, GitHub is the home for software development. Join 180M+ developers building the future, together.':
          '從開放原始碼專案到財富 100 強企業打造的企業軟體，GitHub 都是軟體開發者的家園。加入超過 1.8 億名開發者，一起打造未來。',
        'Why teams choose GitHub': '團隊選擇 GitHub 的原因',
        'The gold standard for building software:': '打造軟體的業界標竿：',
        'Choosing GitHub means choosing the industry standard—ensuring developers spend their first day shipping code, not learning a new interface. Issues, pull requests, code review—all in the place your team already wants to work.':
          '選擇 GitHub 就是選擇業界標準，讓開發者到職第一天就能交付程式碼，而不必學習新的介面。議題、提取要求和程式碼審查都集中在團隊熟悉的平台上。',
        'Explore GitHub Enterprise': '探索 GitHub Enterprise',
        'Automation without the overhead:': '自動化，無須額外負擔：',
        'If you can dream it, Actions can ship it. Access thousands of pre-built CI/CD workflows to build, test, and deploy in minutes. Spend less time managing your pipeline and more time writing what matters.':
          '只要你想得到，Actions 就能協助交付。使用數千個預先建置的 CI/CD 工作流程，在幾分鐘內完成建置、測試和部署。減少管理管線的時間，把更多心力放在重要的程式碼上。',
        'Explore GitHub Actions': '探索 GitHub Actions',
        'Security at every step:': '每個步驟都安全：',
        'Secrets blocked at commit. Vulnerabilities flagged in pull requests. AI-powered fixes in real time. Security lives inside your workflow—so protection never becomes the reason your team slows down.':
          '在提交時封鎖機密資料，在提取要求中標示弱點，並即時提供 AI 修正建議。安全性融入工作流程，不會成為團隊放慢腳步的理由。',
        'Explore GitHub Advanced Security': '探索 GitHub Advanced Security',
        'Agents integrated across the SDLC:': '代理程式貫穿整個 SDLC：',
        "Whether you're planning your next project or delegating complex refactors to custom agents, GitHub Copilot handles the execution so your team can focus on the architecture of what’s next.":
          '無論你是在規劃下一個專案，或將複雜的重構工作交給自訂代理程式，GitHub Copilot 都會負責執行，讓團隊專注於下一步的架構設計。',
        'Explore GitHub Copilot': '探索 GitHub Copilot',
        'What our customers are saying': '客戶怎麼說',
        "GitHub keeps us up to speed with the industry's best tools. We want new hires to know GitHub is in our toolchain—it makes them excited to join us.":
          'GitHub 讓我們持續使用業界最好的工具。我們希望新進員工知道 GitHub 是我們工具鏈的一部分，這會讓他們更期待加入我們。',
        'Head of Emerging Tech -': '新興技術主管 -',
        "It's like night and day. It's the collaboration, it's the sharing, it's the community. It's all because of GitHub.":
          '這簡直有天壤之別。協作、分享和社群，一切都歸功於 GitHub。',
        'Director of Build Platform -': '建置平台總監 -',
        "One of the big benefits of using GitHub for CI/CD and security automation is that we don't have to build, deploy, or maintain additional tools.":
          '使用 GitHub 執行 CI/CD 和安全性自動化的一大好處是，我們不必建置、部署或維護額外工具。',
        'Software Engineer -': '軟體工程師 -',
        "We're a developer-first organization and we live and breathe GitHub. It's not just a developer platform for us.":
          '我們是以開發者為優先的組織，GitHub 已融入我們的日常工作。對我們來說，它不只是一個開發者平台。',
        'Chief Security Officer -': '資訊安全長 -',
        'GitHub vs GitLab': 'GitHub 與 GitLab 比較',
        'GitHub vs Bitbucket (Atlassian)': 'GitHub 與 Bitbucket (Atlassian) 比較',
        'GitHub vs Jenkins': 'GitHub 與 Jenkins 比較',
        'Use case': '使用情境',
        'Desktop, mobile, CLI': '桌面版、行動版、CLI',
        'Native desktop app': '原生桌面應用程式',
        'for macOS and Windows': '適用於 macOS 和 Windows',
        'Native mobile apps': '原生行動應用程式',
        '(iOS, Android)': '(iOS、Android)',
        'Full-featured GitHub CLI': '功能完整的 GitHub CLI',
        'Web-focused experience': '以 Web 為主的使用體驗',
        'No-native mobile app (third-party only)': '沒有原生行動應用程式（僅有第三方應用程式）',
        'GitLab CLI available': '提供 GitLab CLI',
        'Planning, tracking, and project management': '規劃、追蹤和專案管理',
        'GitHub Projects and Issues': 'GitHub Projects 和 Issues',
        'enable seamless planning and management': '讓規劃和管理無縫銜接',
        'Comparable native capabilities': '具備相近的原生功能',
        Collaboration: '協作',
        'Pull requests, Discussions, Code review': '提取要求、討論和程式碼審查',
        'for easy collaboration': '方便協作',
        'Application security': '應用程式安全性',
        "Native core capabilities based on GitHub's own IP with": '以 GitHub 自有智慧財產為基礎的原生核心功能，包括',
        'Integrations via SARIF format': '透過 SARIF 格式整合',
        'Native capabilities with GitLab Secure and GitLab Duo.': '透過 GitLab Secure 和 GitLab Duo 提供原生功能。',
        'Integrated DevSecOps platform with native scanners (SAST, DAST, Container Scanning) and AI vulnerability explanation':
          '整合式 DevSecOps 平台，提供原生掃描器 (SAST、DAST、容器掃描) 和 AI 弱點說明',
        'Automation and CI/CD': '自動化和 CI/CD',
        'GitHub Actions': 'GitHub Actions',
        'for CI/CD': '用於 CI/CD',
        'Tens of thousands of pre-built Actions (automations) available in': '提供數萬個預先建置的 Actions (自動化)，可在',
        'Integrated CI/CD with Auto DevOps': '透過 Auto DevOps 整合 CI/CD',
        'AI-powered development': 'AI 輔助開發',
        'AI powered development': 'AI 輔助開發',
        'Agent-native development with': '透過以下產品提供代理程式原生開發',
        'AI agents integrated across the SDLC': 'AI 代理程式整合至整個 SDLC',
        'Accessible through': '可透過以下方式使用',
        IDE: 'IDE',
        ', and': '和',
        'AI programming assistance with GitLab Duo': '透過 GitLab Duo 輔助 AI 程式設計',
        'AI assistance with Atlassian Intelligence/Rovo Dev for code review, PR summaries, and chat':
          '透過 Atlassian Intelligence/Rovo Dev 輔助程式碼審查、PR 摘要和聊天',
        'Less mature and comprehensive AI capabilities': 'AI 功能的成熟度和完整性較低',
        'Cloud development environments': '雲端開發環境',
        'Cloud-hosted developer environments with': '透過以下產品提供雲端代管的開發者環境',
        'Isolated environments via GitLab Workspaces': '透過 GitLab Workspaces 提供隔離環境',
        'No native cloud dev environment': '沒有原生雲端開發環境',
        'Third-party integrations': '第三方整合',
        'Platform security and compliance': '平台安全性與法規遵循',
        'Native capabilities': '原生功能',
        'Data residency': '資料落地',
        available: '可用',
        'See full certification inventory at': '請參閱完整認證清單',
        'GitLab Trust Center': 'GitLab 信任中心',
        'Atlassian certifications': 'Atlassian 認證',
        'Scalability and reliability': '延展性與可靠性',
        'Ntive capabilities': '原生功能',
        "Hosts the world's largest code graph with 180+ million developers": '託管全球最大的程式碼圖譜，擁有超過 1.8 億名開發者',
        '99.90% uptime guarantee SLA': '保證 99.90% 正常運作時間的 SLA',
        '50+ million registered users': '超過五千萬名註冊使用者',
        '15 million developers': '一千五百萬名開發者',
        'SLA available for Premium/Ultimate tiers (typically 99.5% - 99.9%)': 'Premium/Ultimate 方案提供 SLA (通常為 99.5%–99.9%)',
        '99.90% uptime SLA available for Premium, 99.95% for Enterprise': 'Premium 提供 99.90% 正常運作時間 SLA，Enterprise 提供 99.95%',
        Bitbucket: 'Bitbucket',
        'Sourcetree (desktop app) for macOS and Windows.': '適用於 macOS 和 Windows 的 Sourcetree (桌面應用程式)。',
        'No official native mobile app': '沒有官方原生行動應用程式',
        'No official native CLI': '沒有官方原生 CLI',
        'Designed to integrate deeply with Jira Software for advanced planning and tracking':
          '專為與 Jira Software 深度整合而設計以支援進階規劃和追蹤',
        'Separate licensing for Jira': 'Jira 需另外授權',
        'Native capabilities via Bitbucket Security (Secret scanning, etc.)': '透過 Bitbucket Security 提供原生功能 (機密掃描等)',
        'Third-party integrations for SAST/DAST': '透過第三方整合提供 SAST/DAST',
        'Comparable native capabilities via Bitbucket Pipelines': '透過 Bitbucket Pipelines 提供相近的原生功能',
        'Extensible via Bitbucket Pipes and Atlassian Marketplace apps': '可透過 Bitbucket Pipes 和 Atlassian Marketplace 應用程式擴充',
        'Supports full CI and CD workflows': '支援完整的 CI 和 CD 工作流程',
        '2000+ community-contributed plugins in the Jenkins Plugin Marketplace to extend functionality':
          'Jenkins 外掛程式市集提供兩千多個社群貢獻的外掛程式以擴充功能',
        'Setup and maintenance': '設定和維護',
        'Instant setup: Define workflows in YAML directly in the repo': '快速設定：直接在儲存庫中使用 YAML 定義工作流程',
        'No build server maintenance required': '不必維護建置伺服器',
        'Requires setting up a master node, configuring agents, and maintaining plugins/updates manually':
          '必須設定主節點、設定代理程式，並手動維護外掛程式和更新',
        'Deployment models': '部署模式',
        'Cloud-hosted runners: Fully managed GitHub-hosted runners (Linux, Windows, macOS, ARM)':
          '雲端代管執行器：由 GitHub 全面管理的託管執行器 (Linux、Windows、macOS、ARM)',
        'Self-hosted: Connect your own runners for control': '自我代管：連線自己的執行器，以便自行控制',
        'Self-hosted only for the open-source version (requires installing on your own servers/k8s).':
          '開放原始碼版本僅支援自我代管 (需安裝在自己的伺服器或 Kubernetes 上)。',
        'CloudBees CI is the enterprise/managed alternative': 'CloudBees CI 是企業級/代管式替代方案',
        'Pipeline configuration': '管線設定',
        'YAML-based': '以 YAML 為基礎',
        'Visual graph view and integrated editor with autocomplete': '視覺化圖表檢視和支援自動完成的整合式編輯器',
        'Groovy-based (Jenkinsfile) or UI-based': '以 Groovy (Jenkinsfile) 為基礎或透過 UI 設定',
        'Offers "Declarative" and "Scripted" pipelines': '提供「宣告式」和「指令碼式」管線',
        Security: '安全性',
        'Integrated Secret Management (OIDC, encrypted secrets).': '整合式機密管理 (OIDC、加密機密)。',
        'Native supply chain security (Dependabot, CodeQL)': '原生供應鏈安全性 (Dependabot、CodeQL)',
        'RBAC included': '內含 RBAC',
        'User responsible for patching': '由使用者負責安裝修補程式',
        'Secrets via plugins or external vaults': '透過外掛程式或外部機密保管庫管理機密',
        'RBAC via plugins': '透過外掛程式提供 RBAC',
        Scalability: '延展性',
        'GitHub handles orchestration': '由 GitHub 負責協調',
        'Self-hosted runners can autoscale via Kubernetes actions': '自我代管執行器可透過 Kubernetes actions 自動調整規模',
        'Requires configuring auto-scaling agents (e.g., via Kubernetes plugin) and managing controller load':
          '必須設定自動調整規模的代理程式 (例如透過 Kubernetes 外掛程式)，並管理控制器負載',
        Share: '分享',
        'Copy link to share': '複製分享連結',
        'Share on Facebook': '分享到 Facebook',
        'Share on X': '分享到 X',
        'Share on LinkedIn': '分享到 LinkedIn',
        Featured: '精選',
        'Migrations made easy': '輕鬆移轉',
        'Moving to GitHub Enterprise Cloud is simpler than you think with self-serve migrations from leading developer tools.':
          '透過主流開發者工具提供的自助移轉功能，移轉至 GitHub Enterprise Cloud 比你想像的更簡單。',
        'Plan your migration': '規劃移轉',
        'Frequently asked questions': '常見問題',
        'What are some quick facts about GitHub Enterprise Cloud?': 'GitHub Enterprise Cloud 有哪些基本資訊？',
        'How rich is GitHub’s documentation and where can I find it?': 'GitHub 的文件內容豐富嗎？可以在哪裡查閱？',
        'How do I migrate to GitHub Enterprise Cloud?': '如何移轉至 GitHub Enterprise Cloud？',
        'Does GitHub offer project planning and source code management in one place?': 'GitHub 是否在同一個平台提供專案規劃和原始碼管理？',
        'Does GitHub offer pre-built automation and CI/CD workflow templates?': 'GitHub 是否提供預先建置的自動化和 CI/CD 工作流程範本？',
        'Can I use GitHub tools to manage, build, and deploy software to Amazon Web Services (AWS), Microsoft Azure, Google Cloud, or my on-site servers?':
          '我可以使用 GitHub 工具管理、建置和部署軟體至 Amazon Web Services (AWS)、Microsoft Azure、Google Cloud 或本機伺服器嗎？',
        'What is the difference between Git and GitHub?': 'Git 和 GitHub 有什麼差異？',
        "GitHub Enterprise Cloud offers a cloud-hosted enterprise product plan (SaaS) for large businesses and teams who need a complete DevOps solution. It provides tools for greater management of an organization's resources using sophisticated security and administrative features, such as SAML single sign-on and Enterprise Managed Users (EMU). GitHub Enterprise Cloud includes support for 50,000 minutes of GitHub Actions runtime for CI/CD workflows and 50GB of storage for shared components and containers. You can learn more about GitHub Enterprise Cloud in our":
          'GitHub Enterprise Cloud 為需要完整 DevOps 解決方案的大型企業和團隊提供雲端代管的企業產品方案 (SaaS)。它提供完善的安全性和管理功能 (例如 SAML 單一登入和 Enterprise Managed Users (EMU))，協助組織更妥善地管理資源。GitHub Enterprise Cloud 包含 50,000 分鐘的 GitHub Actions CI/CD 工作流程執行時間，以及 50 GB 的共用元件和容器儲存空間。你可以透過我們的',
        documentation: '文件',
        or: '或',
        'product page': '產品頁面',
        'GitHub offers thorough documentation around all of its products with detailed how-to guides that walk teams, developers, and administrators through maximizing their investment. You can find GitHub’s documentation at':
          'GitHub 為所有產品提供完整文件和詳細操作指南，協助團隊、開發者和管理員充分發揮產品價值。更多內容請見',
        ', a centralized place to find the latest information about GitHub’s products, API references, and security guides. This documentation is kept up to date by our documentation teams who also partner closely with engineering, our product teams, and our outside community via open source contributions.':
          '，這裡集中提供 GitHub 產品的最新資訊、API 參考和安全性指南。我們的文件團隊會持續更新內容，並與工程團隊、產品團隊及外部社群緊密合作，透過開放原始碼貢獻共同完善文件。',
        'If you’re making the move to GitHub, we provide tools to help you bring your data with you so your team can hit the ground running.':
          '如果你準備移轉至 GitHub，我們提供工具協助你一併移轉資料，讓團隊迅速開始工作。',
        'GitHub Enterprise Importer (GEI)': 'GitHub Enterprise Importer (GEI)',
        'is our API-first migration tool used by customers to migrate millions of repositories to GitHub Enterprise Cloud. You can migrate on your own terms with free, self-service migrations from GitHub Enterprise Server, Bitbucket Server, Bitbucket Data Center, and Azure DevOps.':
          '是我們以 API 為優先的移轉工具，客戶已使用它將數百萬個儲存庫移轉至 GitHub Enterprise Cloud。你可以自行安排移轉時程，並免費自助移轉 GitHub Enterprise Server、Bitbucket Server、Bitbucket Data Center 和 Azure DevOps 中的資料。',
        'If you are moving from another tool, or if you are looking to adopt GitHub Enterprise Server, we offer expert services and partner solutions. For more details on planning your migration and moving large numbers of repositories, check out:':
          '如果你要從其他工具移轉，或計畫採用 GitHub Enterprise Server，我們提供專家服務和合作夥伴解決方案。如需規劃移轉和大量移轉儲存庫的詳細資訊，請參閱：',
        'Yes. GitHub offers a complete cloud-hosted developer platform that centralizes project planning, source code management, CI/CD, automation, and application security. GitHub Projects allows you to plan work next to your code with spreadsheets, boards, and roadmaps. It integrates deeply with GitHub Issues to track decision-making, conversations, and project statuses in real-time. This tight integration increases the speed at which you can build, deploy, and scale solutions without context switching between tools.':
          '可以。GitHub 提供完整的雲端代管開發者平台，集中管理專案規劃、原始碼管理、CI/CD、自動化和應用程式安全性。GitHub Projects 讓你使用試算表、看板和藍圖，在程式碼旁規劃工作。它與 GitHub Issues 深度整合，可即時追蹤決策、討論和專案狀態。這種緊密整合讓你不必在不同工具之間切換，就能更快建置、部署和擴充解決方案。',
        'GitHub offers a vast library of pre-built automation workflow templates that enable organizations to build powerful CI/CD pipelines, enforce environmental policies, and more. You can find thousands of pre-built actions in the':
          'GitHub 提供豐富的預先建置自動化工作流程範本，協助組織建置強大的 CI/CD 管線、強制執行環境政策等。數千個預先建置的 actions 可在',
        ', which contains community-driven and partner-verified automations for security, CI/CD, and cloud integrations. You can also learn more about how automation works in our':
          '，其中包含社群貢獻並經合作夥伴驗證的安全性、CI/CD 和雲端整合自動化工具。你也可以在以下文件中進一步了解自動化的運作方式',
        'GitHub Actions documentation': 'GitHub Actions 文件',
        'Yes. GitHub offers extensive integrations with AWS, Microsoft Azure, Google Cloud, and other leading providers through the GitHub Marketplace. GitHub Actions supports OpenID Connect (OIDC), allowing you to deploy to these clouds securely without storing long-lived credentials. GitHub also provides self-hosted runners, allowing you to use GitHub Actions to orchestrate builds and deployments on your own on-premise servers or private clouds.':
          '可以。GitHub Marketplace 提供與 AWS、Microsoft Azure、Google Cloud 等主流服務供應商的廣泛整合。GitHub Actions 支援 OpenID Connect (OIDC)，讓你不必儲存長效憑證也能安全地部署至這些雲端平台。GitHub 也提供自我代管執行器，讓你可使用 GitHub Actions 在自己的內部部署伺服器或私人雲端協調建置和部署。',
        'Trying to understand the difference between Git vs. GitHub? Git is the open-source version control system created by Linus Torvalds in 2005; it runs locally on your machine to track file changes. GitHub is the cloud-based platform built on top of Git. It provides the "hub" where developers upload their Git repositories to collaborate, track issues, automate builds (CI/CD), and secure their code. You use Git to work on your computer, and you use GitHub to share that work with your team and the world.':
          '想了解 Git 和 GitHub 的差異嗎？Git 是 Linus Torvalds 於 2005 年建立的開放原始碼版本控制系統，會在你的電腦本機執行，以追蹤檔案變更。GitHub 是建構在 Git 之上的雲端平台，提供一個「中心」，讓開發者上傳 Git 儲存庫以協作、追蹤議題、自動建置 (CI/CD) 並保護程式碼。你可以在電腦上使用 Git 工作，再透過 GitHub 與團隊和全世界分享成果。'
      }
    ]
  ]
} satisfies PageDictionary
