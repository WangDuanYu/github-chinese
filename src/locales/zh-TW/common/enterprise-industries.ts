import type { PageDictionary } from '../../../core/types'

/** 企业版、初创公司计划、非营利组织与行业解决方案的公开营销页面。
 * 依据实际 HTML 收录标题、权益、资源卡片与 FAQ；人名、品牌、客户引言及整篇客户故事保留原文。
 * React 注释和行内链接造成的拆分分别使用 mergeText / inline；短词与指标仅在实际营销容器内处理。
 */
export default {
  static: {
    // enterprise
    'GitHub for Enterprise': 'GitHub 企業版',
    'Build, secure, and scale on one platform.': '在單一平台上建置、保護並擴充軟體規模。',
    'Start a trial': '開始試用',
    'GitHub Enterprise now includes access to GitHub Copilot.': 'GitHub 企業版現已包含 GitHub Copilot 使用權限。',
    'Build together. Ship at any scale.': '攜手建置。隨需交付。',
    'Bring your engineers and agents together to build and deliver software—with the security, reliability, and governance your business needs.':
      '讓工程師與代理攜手建置和交付軟體，同時滿足企業對安全性、可靠性和治理的需求。',
    'Everything it takes to ship software at any scale': '滿足各種規模的軟體交付需求',
    'Your teams, your processes, and your agents on one platform—with shared context and controls from plan to production.':
      '將團隊、流程和代理匯聚到同一平台，從規劃到正式環境共用上下文與管控能力。',
    'Explore the GitHub platform': '探索 GitHub 平台',
    'Move faster. Stay in control.': '更快行動。始終掌控。',
    'Give your teams room to innovate, with the controls and visibility your business needs.':
      '為團隊提供創新空間，同時滿足企業對管控能力和可見性的需求。',
    'Govern engineers and agents': '管理工程師與代理',
    'Manage identities, repository rules, and access to agents and models across your organization.':
      '在整個組織中管理身分、儲存庫規則，以及對代理與模型的存取權限。',
    'Learn about governance': '瞭解治理',
    'Secure every change': '保護每次變更',
    'Apply required reviews and security checks, with audit records that make activity traceable.':
      '執行必要的審查與安全性檢查，並透過稽核記錄追溯活動。',
    'Learn about security': '瞭解安全性',
    'Manage usage and spend': '管理用量與支出',
    'Track usage across metered GitHub services, attribute costs, and set budgets and alerts.':
      '追蹤 GitHub 各項依用量計費服務的用量、分攤成本，並設定預算與警示。',
    'Learn about billing': '瞭解計費',
    'Deployment options': '部署選項',
    'Deploy GitHub your way': '依你的方式部署 GitHub',
    'Choose managed cloud, cloud with data residency, or a self-managed environment to fit your organization’s needs.':
      '選擇代管雲端、支援資料落地的雲端或自主管理的環境，滿足組織需求。',
    'Read the migration guide': '閱讀移轉指南',
    "Use GitHub's managed cloud platform.": '使用 GitHub 的代管雲端平台。',
    'Explore Enterprise Cloud': '探索企業雲端',
    'Cloud with data residency': '支援資料落地的雲端',
    'Keep covered cloud data in a supported region.': '將涵蓋的雲端資料保留在支援的區域中。',
    'Explore data residency': '探索資料落地',
    'Run GitHub in your own self-managed environment.': '在你自己的自主管理環境中執行 GitHub。',
    'Explore Enterprise Server': '探索企業伺服器',
    'Mercado Libre developers code 50% faster with GitHub Copilot': 'Mercado Libre 開發人員使用 GitHub Copilot 程式撰寫速度提升 50%',
    'Wayfair migrates 15,000 repositories to GitHub, saving $150,000 a year':
      'Wayfair 將 15,000 個儲存庫移轉至 GitHub，每年節省 150,000 美元',
    'TELUS saves $16.9 million by unifying DevOps on GitHub': 'TELUS 透過在 GitHub 上統一 DevOps，節省 1,690 萬美元',
    'Start your journey with GitHub': '開啟你的 GitHub 之旅',
    'Whether you’re a startup or Fortune 500, GitHub Enterprise gives you everything you need to innovate securely on the platform developers love.':
      '無論是新創公司還是《財富》500 大企業，GitHub 企業版都能在開發人員喜愛的平台上，提供安全創新所需的一切。',
    'Get the most out of GitHub Enterprise': '充分運用 GitHub 企業版',
    'Get executive insights built for leaders and admins': '取得專為領導者與管理員打造的高階主管洞察',
    'See insights': '查看洞察',
    'Stay ahead with our quarterly product roadmap webinar': '透過季度產品藍圖網路研討會掌握先機',
    "See what's new": '查看新功能',
    'Accelerate adoption with proven guidance': '藉由經過驗證的指引加速採用',
    'See GitHub’s framework': '查看 GitHub 的架構',
    'See the cost savings and ROI of GitHub Enterprise Cloud': '瞭解 GitHub 企業雲端節省的成本和投資報酬率',
    'Get the study': '取得研究報告',
    'GitHub recognized as a Leader by 2026 Gartner® Magic Quadrant™ for Enterprise AI Coding Agents':
      'GitHub 獲評為 2026 年 Gartner® 企業 AI 程式開發代理魔力象限™領導者',
    'Explore the full documentation for GitHub Enterprise Cloud': '探索 GitHub 企業雲端的完整文件',
    'About GitHub Enterprise': '關於 GitHub 企業版',
    'What is GitHub Enterprise?': '什麼是 GitHub 企業版？',
    'GitHub Enterprise is an enterprise-grade software development platform designed for the complex workflows of modern development.':
      'GitHub 企業版是企業級軟體開發平台，專為現代開發的複雜工作流程而設計。',
    'As an extensible platform solution, GitHub Enterprise enables organizations to': '作為可擴充的平台解決方案，GitHub 企業版讓組織能夠',
    'seamlessly integrate additional tools and functionalities': '無縫整合其他工具和功能',
    ', tailoring their development environment to meet specific needs and enhancing overall productivity.':
      '，依特定需求自訂開發環境，並提高整體生產力。',
    'Why should organizations use GitHub Enterprise?': '組織為什麼應該使用 GitHub 企業版？',
    'There are several reasons why organizations should consider using GitHub Enterprise:': '組織應考慮使用 GitHub 企業版，原因包括：',
    'Accelerate development at scale with AI-powered development:': '藉由 AI 驅動的開發加速規模化開發：',
    "GitHub is the world's most widely adopted Copilot-powered developer platform helping organizations build, secure, and deliver innovative software at scale.":
      'GitHub 是全球採用最廣泛的 Copilot 驅動開發人員平台，協助組織大規模建置、保護及交付創新軟體。',
    'Application security made simpler:': '簡化應用程式安全性：',
    'Native security tools embedded into the developer workflow, such as GitHub Advanced Security, help developers easily fix security issues, while providing more visibility and controls.':
      '內嵌於開發人員工作流程的原生安全性工具（如 GitHub 進階安全性）協助開發人員輕鬆修正安全性問題，並提供更高的可見性與更強的管控能力。',
    'Centralize governance and compliance:': '集中管理治理與法規遵循：',
    'Customers can access a range of administration features to help manage governance at scale and enforce business rules and policies to meet their specific needs.':
      '客戶可使用一系列管理功能，在大規模環境中落實治理，並執行業務規則與原則以滿足特定需求。',
    'Boost productivity and collaboration:': '提高生產力與協作效率：',
    'Increase productivity with automated CI/CD workflows using GitHub Actions, collaborate effectively with GitHub Projects and GitHub Issues, manage hosted packages with GitHub Packages, and utilize prebuilt and configured development environments with GitHub Codespaces.':
      '使用 GitHub 動作的自動化 CI/CD 工作流程提高生產力，使用 GitHub 專案與 GitHub 議題高效協作，使用 GitHub 套件管理代管套件，並使用 GitHub 程式碼空間提供的預先建置、預先設定開發環境。',
    'Greater flexibility and control over data:': '更靈活地管理和控制資料：',
    'Whether self-hosting with GitHub Enterprise Server or using GitHub Enterprise Cloud, GitHub provides customers with flexibility and control over their data. And now with':
      '無論是使用 GitHub 企業伺服器自行架設，還是使用 GitHub 企業雲端，GitHub 都能讓客戶靈活管理和控制資料。如今，透過',
    'GitHub Enterprise Cloud with data residency': '支援資料落地的 GitHub 企業雲端',
    ', customers have enhanced control where certain data, like their code, resides.': '，客戶可以更妥善地控制程式碼等特定資料的儲存位置。',
    'contact our sales team': '聯絡我們的業務團隊',
    'Who uses GitHub Enterprise?': '誰在使用 GitHub 企業版？',
    'GitHub Enterprise is used by organizations of all sizes that require greater productivity, collaboration, and security capabilities for their software development process. GitHub Enterprise can scale with teams, all the way from a small startup to a large corporation.':
      '各種規模的組織都在使用 GitHub 企業版，為軟體開發流程提供更高的生產力、協作效率與安全性。GitHub 企業版可隨團隊擴大規模，適用於從小型新創公司到大型企業的各種組織。',
    'What is GitHub Enterprise Cloud?': '什麼是 GitHub 企業雲端？',
    'GitHub Enterprise Cloud is the cloud-based solution of GitHub Enterprise, hosted on GitHub’s servers. This eliminates the need for organizations to maintain their own servers, infrastructure, and updates, allowing them to focus on development.':
      'GitHub 企業雲端是 GitHub 企業版的雲端解決方案，代管於 GitHub 伺服器。組織不必維護自己的伺服器、基礎結構及更新，可以專注於開發。',
    'In addition to the core productivity and collaboration features it provides, GitHub Enterprise Cloud provides access to additional features and add-ons for security, support, managed users, and many more.':
      '除了核心的生產力與協作功能，GitHub 企業雲端還提供安全性、支援、受控使用者等更多功能和附加元件。',
    'Customers can easily add or remove users as needed, and they can also increase storage capacity or processing power as their needs change.':
      '客戶可依需求輕鬆新增或移除使用者，並隨需求變化增加儲存容量或運算能力。',
    'And for customers desiring more control over their data,': '對於希望進一步掌控資料的客戶，',
    'provides improved enterprise-grade features and more control over where code is stored.':
      '提供更完善的企業級功能，並讓客戶更妥善地控制程式碼的儲存位置。',
    'What is GitHub Enterprise Server?': '什麼是 GitHub 企業伺服器？',
    'GitHub Enterprise Server': 'GitHub 企業伺服器',
    'is the self-hosted version of GitHub Enterprise. It is installed on-premises or on a private cloud and provides organizations with a secure and customizable source code management and collaboration platform.':
      '是 GitHub 企業版的自架版本。它安裝於內部部署環境或私有雲端，為組織提供安全、可自訂的原始碼管理和協作平台。',
    'One of the key advantages of GitHub Enterprise Server is that it provides organizations with complete control over their source code and data. Organizations can choose where to store their repositories and can control who has access to them. Administrators can also customize the platform to meet specific needs, such as integrating other tools or implementing custom workflows.':
      'GitHub 企業伺服器的一大優勢是讓組織完全控制原始碼和資料。組織可選擇儲存庫的儲存位置，並控制誰能存取。管理員還能依特定需求自訂平台，例如整合其他工具或實作自訂工作流程。',
    'GitHub Enterprise Server also offers enhanced security and compliance features. Organizations can configure their instance to meet their specific security requirements, such as using LDAP or SAML for authentication, setting up two-factor authentication, or implementing network security measures. Compliance features are also included, such as audit logs, access controls, and vulnerability scanning.':
      'GitHub 企業伺服器還提供強化的安全性與法規遵循功能。組織可依特定安全性需求設定執行個體，例如使用 LDAP 或 SAML 驗證身分、設定雙因素驗證，或實作網路安全措施。此外，還提供稽核記錄、存取控制及漏洞掃描等法規遵循功能。',
    'How secure is GitHub Enterprise?': 'GitHub 企業版有多安全？',
    'GitHub Enterprise is designed with security in mind and includes a range of features to help organizations protect their code and data. Here are some of the key security features that GitHub Enterprise offers:':
      'GitHub 企業版以安全性為設計基礎，提供一系列功能協助組織保護程式碼與資料。主要安全性功能包括：',
    'Authentication and access controls: GitHub Enterprise includes two-factor authentication, LDAP and Active Directory integration, and OAuth authentication. This helps organizations ensure that only authorized users can access their repositories and data.':
      '驗證與存取控制：GitHub 企業版支援雙因素驗證、LDAP 和 Active Directory 整合及 OAuth 驗證，協助組織確保只有獲授權的使用者才能存取儲存庫與資料。',
    "Encryption: All data in transit between the user's computer and GitHub Enterprise server is encrypted using HTTPS. All data at rest uses AES-256 encryption.":
      '加密：使用者電腦與 GitHub 企業版伺服器之間傳輸的所有資料均使用 HTTPS 加密。所有靜態資料均使用 AES-256 加密。',
    'Vulnerability scanning: GitHub Enterprise includes built-in security scanning features that can detect known vulnerabilities and alert users.':
      '漏洞掃描：GitHub 企業版內建安全性掃描功能，可偵測已知漏洞並向使用者發出警示。',
    'Audit logs: The platform provides detailed audit logs that record all user actions, including repository access, changes, and deletions. This helps organizations track and monitor user activity and identify potential security issues.':
      '稽核記錄：平台提供詳細的稽核記錄，記錄儲存庫存取、變更、刪除等所有使用者操作，協助組織追蹤和監視使用者活動，並找出潛在安全性問題。',
    'Customizable policies: GitHub Enterprise allows organizations to create custom policies for repository access. This can help enforce compliance requirements and prevent unauthorized access to sensitive data.':
      '可自訂的原則：GitHub 企業版允許組織為儲存庫存取建立自訂原則，協助落實法規遵循要求並防止未經授權存取敏感資料。',
    'Regular security updates: There is also a dedicated security team that provides regular updates, monitors for potential security threats, and responds quickly to any issues that arise.':
      '定期安全性更新：專責安全團隊會定期提供更新、監視潛在安全威脅，並迅速回應出現的問題。',
    'Is GitHub Enterprise free?': 'GitHub 企業版免費嗎？',
    'No, GitHub Enterprise is not free. It is a paid product that can be paid for either as a metered service on a monthly basis or as a subscription, with the cost determined by the number of users and the level of support required. For organizations interested in trying out the platform before making a commitment, GitHub Enterprise offers a':
      '不免費，GitHub 企業版是付費產品，可按月依用量付費或訂閱，費用取決於使用者人數與所需支援等級。組織若希望先試用平台再作決定，GitHub 企業版提供',
    '. Furthermore, organizations can contact the': '。此外，組織可以聯絡',
    'GitHub Sales team': 'GitHub 業務團隊',
    'for the option to request a custom quote to meet their specific needs.': '，取得滿足特定需求的客製化報價。',
    'Using GitHub Enterprise': '使用 GitHub 企業版',
    'How can developers collaborate with GitHub Enterprise?': '開發人員如何使用 GitHub 企業版協作？',
    'Developers can collaborate with GitHub Enterprise using a variety of tools that are built into the platform, including:':
      '開發人員可使用平台內建的多種工具，在 GitHub 企業版上協作，包括：',
    'Pull requests: Allows developers to propose changes to a repository and submit them for review. Other team members can review the changes, leave comments, and suggest further improvements.':
      '拉取請求：開發人員可對儲存庫提出變更並提交審查。其他團隊成員可以審查變更、發表留言並提出進一步改善建議。',
    'GitHub Projects: Enables developers to track issues, assign tasks, and prioritize work. This helps teams stay on track, identify and resolve issues quickly, and ensure that everyone is working towards the same goals.':
      'GitHub 專案：開發人員可追蹤議題、指派工作及安排工作優先順序，協助團隊維持進度、迅速找出和解決問題，確保所有人朝著共同目標努力。',
    'GitHub Discussions: Empowers developers to have conversations about specific topics. This can be particularly useful for triaging complex issues or making decisions about the direction of a project.':
      'GitHub 討論：開發人員可針對特定主題交流，尤其適合為複雜議題分類，或決定專案方向。',
    'Can I migrate a repo from Azure DevOps to GitHub Enterprise without disrupting Azure Boards or Pipelines?':
      '可以將儲存庫從 Azure DevOps 移轉至 GitHub 企業版，同時不影響 Azure Boards 或 Pipelines 嗎？',
    'Yes. You can migrate a repo from': '可以。你可以將儲存庫從',
    'Azure DevOps to GitHub Enterprise': 'Azure DevOps 移轉至 GitHub 企業版',
    'without disruption. Start by migrating a single "pilot" repository to validate the benefits of agentic DevOps. You can run GitHub alongside your existing Azure DevOps projects and migrate at your own pace.':
      '，不會中斷現有工作。先移轉一個「試行」儲存庫，驗證代理式 DevOps 的優勢。你可以同時使用 GitHub 與現有 Azure DevOps 專案，依自己的步調移轉。',
    'How can organizations get started with GitHub Enterprise?': '組織如何開始使用 GitHub 企業版？',
    'To get started with GitHub Enterprise,': '要開始使用 GitHub 企業版，',
    'try a free trial today': '立即免費試用',
    'What GitHub Enterprise plans are available?': 'GitHub 企業版有哪些方案？',
    'that vary in price and features. They are designed to accommodate different types of organizations and teams, from small startups to large enterprises. These plans include:':
      '，價格與功能各異，旨在滿足從小型新創公司到大型企業等不同類型組織和團隊的需求。這些方案包括：',
    'GitHub Enterprise Server:': 'GitHub 企業伺服器：',
    'This is the self-hosted version of GitHub Enterprise. It is installed on-premises or on a private cloud, and offers all the features of the cloud-based version of GitHub, including pull requests, code reviews, and project management tools. Pricing depends on the number of users and support requirements.':
      '這是 GitHub 企業版的自架版本，安裝於內部部署環境或私有雲端，提供 GitHub 雲端版本的所有功能，包括拉取請求、程式碼審查及專案管理工具。價格取決於使用者人數與支援需求。',
    'GitHub Enterprise Cloud:': 'GitHub 企業雲端：',
    "This is the cloud-based version of GitHub Enterprise. It is hosted on GitHub's servers, and it offers all the features of GitHub Enterprise Server. The price depends on the number of users and storage requirements.":
      '這是 GitHub 企業版的雲端版本，代管於 GitHub 伺服器，提供 GitHub 企業伺服器的所有功能。價格取決於使用者人數與儲存需求。',
    'How much does GitHub Enterprise cost?': 'GitHub 企業版的費用是多少？',
    'For more information on cost, please see our': '如需費用的詳細資訊，請查看我們的',
    'Software development basics': '軟體開發基礎',
    'What is a DevOps platform?': '什麼是 DevOps 平台？',
    'A DevOps platform is a set of tools, technologies, and practices that enable software development and IT operations teams to collaborate and automate the software delivery process. It typically includes version control, continuous integration and continuous delivery (CI/CD), automated testing, deployment automation, and monitoring.':
      'DevOps 平台是一組工具、技術與實務，讓軟體開發與 IT 營運團隊能夠協作，並將軟體交付流程自動化。通常包括版本控制、持續整合與持續交付 (CI/CD)、自動化測試、部署自動化及監視。',
    'The main goal of a DevOps platform is to provide a single environment for software development and IT operations teams. By automating the software delivery process, a DevOps platform helps organizations reduce the time and cost of delivering software, while also improving the reliability, security, and scalability of their applications.':
      'DevOps 平台的主要目標是為軟體開發與 IT 營運團隊提供統一環境。透過自動化軟體交付流程，DevOps 平台協助組織減少交付軟體的時間與成本，同時提高應用程式的可靠性、安全性與擴充性。',
    'What is developer experience?': '什麼是開發人員體驗？',
    "Developer experience (DevEx) refers to the overall experience that software developers have when using development tools, frameworks, and platforms to create software applications. It encompasses all aspects of a developer's interaction with the tools, including onboarding, maintaining, ease of use, and productivity.":
      '開發人員體驗 (DevEx) 指軟體開發人員使用開發工具、架構及平台建立軟體應用程式時的整體體驗，涵蓋開發人員與工具互動的各個面向，包括入門、維護、易用性與生產力。',
    'The goal of optimizing DevEx is to make it as easy as possible for developers to create high-quality software quickly. This can involve designing tools with intuitive interfaces, providing clear and concise documentation, seamlessly integrating tools into workflows, and offering comprehensive support to help developers overcome challenges and obstacles.':
      '最佳化開發人員體驗的目標，是讓開發人員盡可能輕鬆、快速地建立高品質軟體。做法包括設計直覺的工具介面、提供清楚精簡的文件、將工具無縫整合至工作流程，以及提供完整支援，協助開發人員克服挑戰與障礙。',
    'By prioritizing DevEx, organizations can improve the speed and quality of their software development processes, increase developer satisfaction and retention, and ultimately deliver better products.':
      '優先改善開發人員體驗，能協助組織提高軟體開發流程的速度與品質、提升開發人員滿意度和留任率，最終交付更出色的產品。',
    'What is a software development platform?': '什麼是軟體開發平台？',
    'A software development platform is a set of tools, technologies, and resources that enable software developers to create, test, deploy, and maintain software applications. This typically includes a programming language or framework, an integrated development environment (IDE), libraries, code repositories, debugging and testing tools, and deployment and hosting options.':
      '軟體開發平台是一組工具、技術與資源，讓軟體開發人員能夠建立、測試、部署及維護軟體應用程式。通常包括程式語言或架構、整合開發環境 (IDE)、程式庫、程式碼儲存庫、除錯與測試工具，以及部署和代管選項。',
    'The goal of a software development platform is to provide developers with a comprehensive set of tools and resources that make it easier to develop high-quality software. By providing an integrated environment for software development, a software development platform can help developers streamline their workflows, reduce errors, and improve the speed and quality of their work. Additionally, many software development platforms also provide access to a community of developers who can offer support, advice, and resources for improving software development practices.':
      '軟體開發平台旨在為開發人員提供完整的工具與資源，讓高品質軟體開發更輕鬆。透過提供整合開發環境，軟體開發平台可協助開發人員簡化工作流程、減少錯誤，並提高工作速度與品質。此外，許多平台還提供開發人員社群，成員可給予支援、建議及資源，協助改善軟體開發實務。',
    'What is an application development platform?': '什麼是應用程式開發平台？',
    'An application development platform is a set of tools that enables developers to build, deploy, and manage custom software applications.':
      '應用程式開發平台是一組工具，讓開發人員能夠建置、部署及管理自訂軟體應用程式。',
    'This kind of platform typically includes a programming language, software development kits (SDKs), application programming interfaces (APIs), libraries, and testing and debugging tools.':
      '這類平台通常包括程式語言、軟體開發套件 (SDK)、應用程式開發介面 (API)、程式庫，以及測試和除錯工具。',
    'These tools are designed to make it easier for developers to create and deploy custom applications for a specific platform, such as a mobile device or web browser.':
      '這些工具旨在讓開發人員更輕鬆地為行動裝置或網頁瀏覽器等特定平台，建立和部署自訂應用程式。',
    'The goal of an application development platform is to provide developers with a comprehensive set of tools that makes it easier to create high-quality applications that meet the specific requirements of a particular platform or device.':
      '應用程式開發平台旨在為開發人員提供完整的工具，讓他們更輕鬆地建立符合特定平台或裝置需求的高品質應用程式。',
    'What is software development collaboration?': '什麼是軟體開發協作？',
    'Software development collaboration is the process of working together as a team to create, test, and deploy software applications. It can involve a range of activities, such as brainstorming, planning, code reviews, testing, and deployment. Collaboration is an essential component of the software development process, as it allows multiple developers and stakeholders to work together.':
      '軟體開發協作是團隊共同建立、測試及部署軟體應用程式的過程，可涵蓋腦力激盪、規劃、程式碼審查、測試及部署等活動。協作是軟體開發流程的重要環節，讓多位開發人員與利害關係人能夠共同工作。',
    'Effective collaboration requires open communication, clear goals and objectives, shared resources, and a commitment to working together as a team. Collaboration tools such as version control systems, collaborative coding environments, and project management software, can also provide a centralized location for team members to share information, coordinate tasks, and track progress.':
      '有效協作需要開放溝通、明確目標、共用資源，以及團隊合作的承諾。版本控制系統、協同程式開發環境與專案管理軟體等協作工具，還能讓團隊成員集中共用資訊、協調工作及追蹤進度。',
    'Ultimately, software development collaboration is essential to creating high-quality software that’s reliable, scalable, and meets the needs of end-users and stakeholders.':
      '整體而言，軟體開發協作是建立高品質軟體的關鍵，確保軟體可靠、可擴充，並滿足終端使用者與利害關係人的需求。',
    // startups
    'GitHub for Startups': 'GitHub 新創公司計畫',
    'Founders build the future on GitHub': '創辦人在 GitHub 上打造未來',
    'You bring the ambition. We’ll bring GitHub’s full agentic platform, product credits, and community support — giving partner-affiliated startups exclusive access to the tools and network they need to deliver the next big thing.':
      '你帶來雄心，我們提供 GitHub 完整的代理平台、產品抵用額度和社群支援——讓合作夥伴旗下的新創公司專享所需工具與人脈，打造下一個突破性產品。',
    'See our partners': '查看合作夥伴',
    'Start a free trial': '開始免費試用',
    '/enterprise/startups logos': '新創公司合作夥伴標誌',
    'Build, ship, and scale on GitHub': '在 GitHub 上建置、交付並擴大業務',
    'Access GitHub’s full agentic developer platform—from GitHub Copilot and agentic workflows to GitHub Enterprise and GitHub Actions.':
      '使用 GitHub 完整的代理開發人員平台——從 GitHub Copilot 和代理工作流程，到 GitHub 企業版與 GitHub 動作。',
    '$10,000 in flexible platform credits': '10,000 美元彈性平台抵用額度',
    'Use your credits across GitHub Enterprise, GitHub Copilot, GitHub Advanced Security, GitHub Actions, and more as your startup grows.':
      '隨著新創公司成長，可將抵用額度用於 GitHub 企業版、GitHub Copilot、GitHub 進階安全性、GitHub 動作等服務。',
    'Secure your code at every stage': '在每個階段保護程式碼',
    'Protect your code throughout the development lifecycle with security built directly into your workflows.':
      '運用直接內建於工作流程的安全性功能，在整個開發生命週期中保護程式碼。',
    'Everything you need from day one': '從第一天起滿足你的一切所需',
    'GitHub for Startups supports you every step of the way': 'GitHub 新創公司計畫全程提供支援',
    '$10k in credits': '1 萬美元抵用額度',
    'Explore GitHub’s full agentic developer platform without upfront tooling costs.':
      '無須預付工具費用，即可探索 GitHub 完整的代理開發人員平台。',
    'Explore GitHub features': '探索 GitHub 功能',
    "Don't wait to get started": '即刻開始',
    'Apply through a GitHub for Startups partner and be up and running in minutes.':
      '透過 GitHub 新創公司計畫合作夥伴申請，幾分鐘內即可開始使用。',
    'Get guidance to scale': '取得成長指引',
    'Get the most out of your credits with tailored onboarding, office hours, and technical best practices.':
      '透過客製化入門指引、諮詢時段和技術最佳做法，充分運用抵用額度。',
    'Start GitHub learning journey': '開啟 GitHub 學習之旅',
    'Build at scale with Enterprise': '藉由企業版大規模建置',
    'Run production-grade CI/CD with 50k included Action minutes and manage artifacts with GitHub Packages - the same infrastructure used by the world’s leading engineering teams.':
      '使用內含的 5 萬分鐘動作用量執行正式環境等級的 CI/CD，並透過 GitHub 套件管理成品 - 與全球頂尖工程團隊使用相同的基礎結構。',
    'See GitHub Enterprise': '查看 GitHub 企業版',
    'Ship faster with Copilot': '藉由 Copilot 更快交付',
    'Extend your team with GitHub Copilot’s coding agent and code review - so you can unblock pull requests, fix bugs, and ship faster without adding headcount.':
      '透過 GitHub Copilot 的程式開發代理與程式碼審查強化團隊能力 - 無須增加人力，即可排除拉取請求障礙、修正錯誤並加快交付。',
    'Secure with Advanced Security': '藉由進階安全性保護軟體',
    'Protect your software, dependencies, and pipelines with GitHub Code Security, GitHub Secret Protection, and Dependabot, while maintaining developer velocity.':
      '使用 GitHub 程式碼安全性、GitHub 機密保護和 Dependabot 保護軟體、相依性與管線，同時維持開發速度。',
    'See GitHub Advanced Security': '查看 GitHub 進階安全性',
    'Helping startups grow, together': '攜手協助新創公司成長',
    'Backed by the startup ecosystem': '由新創生態系提供支援',
    'GitHub for Startups partners with leading VCs, accelerators, and startup support organizations to help early-stage startups go from seed funding to unicorn status.':
      'GitHub 新創公司計畫攜手頂尖創投機構、加速器與新創支援組織，協助早期新創公司從種子募資邁向獨角獸。',
    'Apply to become a GitHub for Startups Partner': '申請成為 GitHub 新創公司計畫合作夥伴',
    'Startups in our global community': '全球社群中的新創公司',
    'Venture and ecosystem partners': '創投與生態系合作夥伴',
    'Get started today': '立即開始',
    'GitHub for Startups partners with leading investors, accelerators, and startup support organizations to help early-stage startups go from seed funding to unicorn status.':
      'GitHub 新創公司計畫攜手頂尖投資機構、加速器與新創支援組織，協助早期新創公司從種子募資邁向獨角獸。',
    'Related resources': '相關資源',
    'GitHub events': 'GitHub 活動',
    'Connect with fellow founders, developers, and builders through GitHub-hosted events, livestreams, and meetups.':
      '透過 GitHub 舉辦的活動、直播和聚會，與其他創辦人、開發人員及建構者交流。',
    'Explore events': '探索活動',
    'Attract funding': '吸引資金',
    'Explore funding avenues from open source funding and venture capital from GitHub Fund and M12.':
      '探索開源資助，以及 GitHub Fund 和 M12 的創投等募資管道。',
    'Check out GitHub Fund': '瞭解 GitHub Fund',
    'Learning Pathways': '學習路徑',
    'Dive into tutorials, hands-on projects, and expert-led lessons built for builders. Browse our full content library to level up your GitHub skills and start shipping faster—at your own pace.':
      '深入學習專為建構者打造的教學、實作專案與專家課程。瀏覽完整內容庫，依自己的步調提升 GitHub 技能，更快交付產品。',
    'Browse resources': '瀏覽資源',
    'What’s included in the GitHub for Startups offer?': 'GitHub 新創公司計畫提供哪些權益？',
    'Eligible startups receive $10,000 in GitHub credits': '符合資格的新創公司可獲得 10,000 美元 GitHub 抵用額度',
    'Credits are applied to the startup’s Enterprise account and are used toward their GitHub Enterprise license costs and eligible add-ons, including GitHub Copilot (licenses, premium models, and agentic capabilities), GitHub Advanced Security, and other metered offerings—giving teams the flexibility to adopt the tools they need as they grow.':
      '抵用額度將發放至新創公司的企業帳號，用於支付 GitHub 企業版授權費用與符合資格的附加元件，包括 GitHub Copilot（授權、進階模型和代理功能）、GitHub 進階安全性，以及其他依用量計費服務——讓團隊隨業務成長，彈性採用所需工具。',
    'Who is eligible to apply to GitHub for Startups?': '誰有資格申請 GitHub 新創公司計畫？',
    'Eligible startups must be affiliated with a GitHub for Startups partner, have received outside funding (up to Series B or earlier), and be new to GitHub Enterprise - meaning they have not been on a GitHub Enterprise plan within the past six months. Startups must also not have previously received GitHub credits or GitHub Enterprise licenses.':
      '符合資格的新創公司必須隸屬於 GitHub 新創公司計畫合作夥伴、已獲得外部募資（B 輪或更早階段），並且是 GitHub 企業版的新使用者，也就是過去六個月內未使用 GitHub 企業版方案。此外，新創公司先前不得已獲贈 GitHub 抵用額度或 GitHub 企業版授權。',
    "Am I eligible for credits if I'm new to GitHub Enterprise?": '我是 GitHub 企業版新使用者，是否有資格獲得抵用額度？',
    'If you are new to GitHub Enterprise and have not previously received credits or licenses, you are eligible for GitHub for Startups benefits.':
      '如果你是 GitHub 企業版新使用者，且先前未獲贈抵用額度或授權，即可享有 GitHub 新創公司計畫權益。',
    'What does it mean to be "new or returning" to GitHub Enterprise?': 'GitHub 企業版的「新使用者或回歸使用者」是什麼意思？',
    'This refers to startups that are either using GitHub Enterprise for the first time, or that previously used GitHub Enterprise but have not been on an Enterprise plan within the past six months, and have not previously received credits.':
      '這是指首次使用 GitHub 企業版，或以前使用過 GitHub 企業版，但過去六個月內未使用企業版方案，且先前未獲贈抵用額度的新創公司。',
    'What if my startup is not eligible for GitHub for Startups? Are there other resources for me?':
      '如果我的新創公司不符合 GitHub 新創公司計畫資格，還有其他資源可用嗎？',
    'If you’re not currently eligible for GitHub for Startups but would like to try GitHub’s premium features (Enterprise, Advanced Security, Copilot), you can sign up for a trial':
      '如果你目前不符合 GitHub 新創公司計畫資格，但希望嘗試 GitHub 的進階功能（企業版、進階安全性、Copilot），可以在此註冊試用',
    'Can I refer my startup to GitHub for Startups through an approved partner?':
      '可以透過獲核准的合作夥伴推薦我的新創公司加入 GitHub 新創公司計畫嗎？',
    'Yes, any investor, incubator, or accelerator is eligible. Share': '可以，任何投資者、育成中心或加速器均符合資格。分享',
    'to refer your partner.': '以推薦你的合作夥伴。',
    'How can I get help if I have issues or questions?': '遇到問題或疑問時，如何取得協助？',
    'If you have any questions or need assistance, please': '如有任何疑問或需要協助，請',
    'open a support ticket': '提交支援工單',
    'under the "Credit Offers - GitHub for Startups" category.': '，並選擇「抵用優惠 - GitHub 新創公司計畫」類別。',
    'How long does it take to get approved?': '核准需要多久？',
    'The primary email of the user that applied will receive an email from us within 2-3 business days.':
      '我們將在 2-3 個工作天內寄送郵件至申請使用者的主要電子郵件地址。',
    'How can I apply to become a venture partner of GitHub for Startups?': '如何申請成為 GitHub 新創公司計畫的創投合作夥伴？',
    'You can apply to be an investor partner by applying on our': '你可以透過我們的',
    '. We partner with leading VCs, incubators, and accelerators dedicated to helping early-stage startups succeed.':
      '申請成為投資合作夥伴。我們與致力於協助早期新創公司成功的頂尖創投機構、育成中心和加速器合作。',
    'What are the key terms and conditions of the GitHub for Startups offer?': 'GitHub 新創公司計畫的主要條款與條件是什麼？',
    'Credits Application:': '抵用額度適用範圍：',
    'Credits will be applied only to the Enterprise account submitted in this application and cannot be transferred to another account.':
      '抵用額度僅適用於本次申請中提交的企業帳號，不可轉移至其他帳號。',
    'One-Time Redemption:': '僅限兌換一次：',
    'Startups may redeem the GitHub for Startups offer only once. If you have previously received GitHub Enterprise credits through Microsoft or GitHub for Startups you are not eligible to receive additional credits. Accounts found to be in violation of these terms may have credits revoked at GitHub’s discretion.':
      '新創公司只能兌換一次 GitHub 新創公司計畫權益。如果你先前已透過 Microsoft 或 GitHub 新創公司計畫獲得 GitHub 企業版抵用額度，即無資格再獲贈抵用額度。若發現帳號違反這些條款，GitHub 可自行決定撤銷抵用額度。',
    'Payment Method:': '付款方式：',
    'Please expect an authorization charge on your payment method within a few weeks of onboarding. Failure to have a valid payment method on file or a failed authorization will result in your account being locked.':
      '加入後的幾週內，我們將對你的付款方式收取一筆預先授權款項。若未登記有效付款方式或授權失敗，你的帳號將被鎖定。',
    'Program Duration:': '計畫期限：',
    'Credits are valid for up to 12 months from approval. Credits expire upon full consumption or at the end of the 12-month period, whichever occurs first.':
      '抵用額度自核准起最長有效 12 個月。抵用額度全部用完或 12 個月期滿時即失效，以較早發生者為準。',
    'Automatic Billing Transition': '自動轉為付費計費',
    ': Upon credit exhaustion or program expiration, any active products will automatically transition to standard paid billing and will be charged to the payment method on file. Customers are responsible for tracking their own credit usage.':
      '：抵用額度用完或計畫期滿後，任何仍在使用的產品將自動轉為標準付費計費，並向已登記的付款方式收費。客戶應自行追蹤抵用額度使用情形。',
    'Primary Contact Responsibility:': '主要聯絡人責任：',
    'All important program and billing communications are sent to the primary email address of the Enterprise account owner(s). Participants are responsible for monitoring this inbox.':
      '所有重要的計畫與計費通知均寄送至企業帳號擁有者的主要電子郵件地址。參與者應負責查看該收件匣。',
    'Downgrades:': '降級：',
    'Participants may downgrade from GitHub Enterprise at any time. However, if the account is downgraded before credits are fully consumed or the program period ends, the startup forfeits any remaining credits and will not be eligible to reapply.':
      '參與者可隨時從 GitHub 企業版降級。但若帳號在抵用額度用完或計畫期滿前降級，新創公司將失去所有剩餘抵用額度，且無法再次申請。',
    'Deprecation of Prior Offer:': '舊優惠終止：',
    'Please note that our previous startup offer has been discontinued and is no longer available.':
      '請注意，我們先前的新創公司優惠已終止，不再提供。',
    'Eligible Enterprises': '符合資格的企業',
    ": GitHub for Startups currently supports Enterprise Cloud accounts on GitHub.com only. We're not able to accommodate GitHub Enterprise Server instances or Enterprises with Data Residency.":
      '：GitHub 新創公司計畫目前僅支援 GitHub.com 上的企業雲端帳號，不支援 GitHub 企業伺服器執行個體或使用資料落地的企業。',
    'Outside Funding Requirement': '外部募資要求',
    ': Eligible startups must have both affiliation with one of our approved partners and have received outside funding. Non-equity credits do not qualify as outside funding.':
      '：符合資格的新創公司必須同時滿足兩項條件：隸屬於我們核准的合作夥伴之一，並且已獲得外部募資。非股權抵用額度不視為外部募資。',
    'Azure Subscription': 'Azure 訂閱',
    ': If you have added an Azure subscription, your GitHub for Startups credits will be applied first. Once those credits are exhausted, all usage will be charged to your Azure subscription.':
      '：如果你已新增 Azure 訂閱，將優先使用 GitHub 新創公司計畫抵用額度。抵用額度用完後，所有用量將計入你的 Azure 訂閱。',
    // nonprofits
    'GitHub for Nonprofits': 'GitHub 非營利組織計畫',
    'Drive social impact one commit at a time': '以每次提交推動社會影響',
    'GitHub for Nonprofits enables organizations to leverage technology to drive forward their missions and accelerate human progress. Verified nonprofits get exclusive access to a free GitHub Team plan or 25% off the GitHub Enterprise cloud plan.':
      'GitHub 非營利組織計畫協助組織運用技術推進使命，加速人類進步。通過驗證的非營利組織可專享免費的 GitHub 團隊版方案，或 GitHub 企業雲端方案七五折優惠。',
    'Join GitHub for Nonprofits': '加入 GitHub 非營利組織計畫',
    'Exclusive discounts for verified nonprofits': '通過驗證的非營利組織專享折扣',
    'Free access to a GitHub Team plan': '免費使用 GitHub 團隊版方案',
    'Receive access to advanced collaboration tools for individuals and organizations.': '取得適用於個人與組織的進階協作工具。',
    '25% off GitHub Enterprise Cloud': 'GitHub 企業雲端七五折優惠',
    'Get access to additional security, administrative, and customization options.': '取得更多安全性、管理與自訂選項。',
    'Unlock the Nonprofit Developer Pack': '解鎖非營利組織開發人員套件',
    "Advanced technology shouldn't be gated behind high-margin corporate budgets. We’ve partnered with leading tech companies for exclusive discounts to help you solve the world's most pressing challenges.":
      '先進技術不應只向預算充足的高利潤企業開放。我們攜手頂尖科技公司提供專享折扣，協助你應對全球最迫切的挑戰。',
    'Build a better future together': '攜手打造更美好的未來',
    'Let GitHub power your mission': '讓 GitHub 為你的使命提供動力',
    "Investing in GitHub is not just about adopting a tool—it's about empowering nonprofits to drive positive change and advance the Sustainable Development Goals. Join us at GitHub, where technology meets purpose, and together, let's create a more sustainable and equitable future for all.":
      '投資 GitHub 不只是採用一款工具——更是協助非營利組織推動正面改變，推進永續發展目標。加入 GitHub，讓技術與使命相遇，攜手為所有人創造更永續、公平的未來。',
    'Increase visibility and widen impact': '提高能見度並擴大影響力',
    "By hosting projects on GitHub, nonprofits can increase their visibility and reach a broader audience. Whether it's sharing code libraries, publishing research, or showcasing success stories, GitHub provides nonprofits with a platform to amplify their impact and attract support from donors, funders, volunteers, and partners.":
      '非營利組織可透過在 GitHub 上代管專案，提高能見度並觸及更廣泛的受眾。無論是分享程式庫、發表研究成果，或是展示成功案例，GitHub 都能提供平台，協助組織擴大影響力，吸引捐款人、資助方、志工和合作夥伴的支持。',
    'Tap into the open source community': '融入開源社群',
    'GitHub is home to the largest open source community on the planet - over 225 million developers. Whether you’re scaling your organization or just learning how to code, GitHub is your home. Join the world’s largest developer platform to build the innovations that empower humanity.':
      'GitHub 擁有全球最大的開源社群，匯聚超過 2.25 億開發人員。無論你正在擴大組織，或剛開始學習程式設計，GitHub 都是你的家園。加入全球最大的開發人員平台，打造造福人類的創新成果。',
    "Build your nonprofit on the world's most advanced developer platform. Verified nonprofits get exclusive access to a free GitHub Team plan or 25% off the GitHub Enterprise cloud plan.":
      '在全球最先進的開發人員平台上發展你的非營利組織。通過驗證的非營利組織可專享免費的 GitHub 團隊版方案，或 GitHub 企業雲端方案七五折優惠。',
    'Contact us': '聯絡我們',
    'Who qualifies for GitHub for Nonprofits?': '哪些組織符合 GitHub 非營利組織計畫的資格？',
    'Nonprofit organizations that are 501(c)(3) or equivalent and are non-governmental, non-academic, non-commercial, and non-political in nature are eligible for a free GitHub Team Plan with unlimited private repositories and unlimited users or 25% off of GitHub Enterprise Cloud.':
      '符合 501(c)(3) 或同等資格，且具有非政府、非學術、非商業及非政治性質的非營利組織，可免費使用包含無限私人儲存庫及無限使用者的 GitHub 團隊版方案，或享有 GitHub 企業雲端七五折優惠。',
    'What if our organization does not qualify for nonprofit status but works in the social sector?':
      '我們的組織從事社會公益事業，但不符合非營利組織資格，該怎麼辦？',
    'At this time, we only support registered 501(c)(3) or equivalent organizations. In the future, we hope to provide additional programmatic support to social sector organizations.':
      '目前，我們僅支援已登記的 501(c)(3) 或同等資格組織。未來，我們希望為社會公益組織提供更多計畫支援。',
    'What are the different GitHub pricing plans?': 'GitHub 有哪些定價方案？',
    'GitHub offers free and paid plans for storing and collaborating on code. Some plans are available only to personal accounts, while other plans are available only to organization and enterprise accounts. For more information about accounts, see':
      'GitHub 提供免費與付費方案，用於儲存程式碼及協作。部分方案僅適用於個人帳號，其他方案則僅適用於組織與企業帳號。如需帳號的詳細資訊，請參閱',
    '"Types of GitHub accounts."': '「GitHub 帳號的類型。」',
    "I'd like more information on how GitHub for Nonprofits works, where can I go?":
      '我想進一步瞭解 GitHub 非營利組織計畫的運作方式，該去哪裡？',
    'Check out the GitHub for Nonprofits': '查看 GitHub 非營利組織計畫',
    'to learn more about the platform and services.': '，瞭解平台與服務的詳細資訊。',
    'I have another question, how do I reach the team?': '我還有其他問題，如何聯絡團隊？',
    'If you would like to learn more about our programming, partner with us, or get in touch,':
      '如果你希望瞭解我們的計畫、與我們合作或取得聯繫，請',
    'What is the Nonprofit Developer Pack?': '什麼是非營利組織開發人員套件？',
    'The Nonprofit Developer Pack is a curated collection of free and discounted services from GitHub and our partners. It provides nonprofits with access to premium developer tools, cloud credits, and security suites to help them scale their missions without being limited by their tech budgets.':
      '非營利組織開發人員套件匯集 GitHub 與合作夥伴精選的免費及折扣服務，讓非營利組織能使用進階開發工具、雲端抵用額度與安全性套件，不受技術預算限制地推進使命。',
    'How is this different from the existing GitHub for Nonprofits program?': '這與現有的 GitHub 非營利組織計畫有何不同？',
    'The Developer Pack expands these benefits by including external tools and services from partner companies.':
      '開發人員套件納入合作夥伴公司的外部工具與服務，進一步增加這些權益。',
    'How do I apply for the Pack?': '如何申請開發人員套件？',
    'The process is handled through the': '申請流程透過',
    'GitHub for Nonprofits portal': 'GitHub 非營利組織入口網站',
    'Authentication:': '驗證：',
    'Sign in to your GitHub organization account.': '登入你的 GitHub 組織帳號。',
    'Automatic Check:': '自動檢查：',
    'Our system first checks if your organization is already in our validated database.':
      '我們的系統會先檢查你的組織是否已在驗證資料庫中。',
    'Manual Application:': '手動申請：',
    "If you aren't automatically validated, you can submit a form with your country of registration, registration ID, and proof of status (e.g., your 501(c)(3) letter).":
      '若未能自動通過驗證，你可提交表單，提供登記國家/地區、登記編號及資格證明（例如 501(c)(3) 證明信）。',
    'How can my company become a partner?': '我的公司如何成為合作夥伴？',
    'We are actively onboarding partners who want to support the social sector. Partners benefit from early exposure to thousands of nonprofits and the opportunity to help shape the program’s future. If you’re interested,':
      '我們正積極招募希望支持社會公益領域的合作夥伴。合作夥伴可提早向數千家非營利組織展示產品，並有機會參與塑造計畫的未來。如果你有興趣，請',
    // healthcare
    'Healthcare solutions': '醫療保健解決方案',
    'Empower healthcare development with a secure, AI-powered platform': '以安全的 AI 驅動平台協助醫療保健開發',
    'By incorporating AI into developer workflows, you can build secure patient care solutions at scale.':
      '將 AI 融入開發人員工作流程，即可大規模建置安全的病患照護解決方案。',
    'logos for 3M, Amplifon, Doctolib, Philips and Procter and Gamble': '3M、Amplifon、Doctolib、Philips 和 Procter and Gamble 的標誌',
    'Enhance patient care': '改善病患照護',
    'Facilitate rapid innovation so you can implement the latest technologies more reliably.': '促進快速創新，更可靠地採用最新技術。',
    'Unlock engineering potential': '釋放工程潛力',
    'Empower developer collaboration, productivity, and creativity at scale.': '大規模提升開發人員的協作能力、生產力與創造力。',
    'Streamline healthcare development': '簡化醫療保健開發',
    'Focus on delivering impactful patient outcomes by priming your engineering staff for growth.':
      '協助工程人員成長，專注於改善病患診療成效。',
    'A single, integrated, enterprise-ready platform': '單一、整合、企業就緒的平台',
    'Drive healthcare innovation with AI': '以 AI 推動醫療保健創新',
    ', you can stay ahead of advancements and innovate services while remaining secure and compliant.':
      '，即可在維持安全與法規遵循的同時，緊跟技術發展、創新服務。',
    'Protect patient data': '保護病患資料',
    'Create more secure healthcare applications by detecting vulnerabilities in your codebase and preventing credentials from being exposed.':
      '透過偵測程式碼基底中的漏洞及防止認證資訊外洩，建立更安全的醫療保健應用程式。',
    'Automate manual tasks': '將手動工作自動化',
    'Make life easier for developers. Reduce time-to-market and improve responsiveness to patients and stakeholders by using enterprise-ready, scalable CI/CD.':
      '讓開發人員工作更輕鬆。透過企業就緒、可擴充的 CI/CD，縮短上市時間，提高對病患與利害關係人需求的回應速度。',
    '3M transforms its software toolchain to bring cutting-edge science to customers, faster.':
      '3M 改造軟體工具鏈，更快為客戶帶來尖端科學成果。',
    'Read story': '閱讀案例',
    'Philips builds and deploys digital health technology faster with innersource on GitHub.':
      'Philips 藉由 GitHub 上的內部開源，更快建置及部署數位健康技術。',
    'GitHub brings DevOps to life and enables streamlined developer experiences at Procter & Gamble.':
      'GitHub 讓 DevOps 在 Procter & Gamble 落實，並簡化開發人員體驗。',
    'DevOps strategies for healthcare innovation, amplified by GitHub': '藉由 GitHub 發揮醫療保健創新的 DevOps 優勢',
    'Trusted by 90% of the Fortune 100, GitHub helps millions of developers and companies collaborate, build, and deliver secure software faster. And with thousands of DevOps integrations, developers can build smarter from day one with the tools they know and love—or discover new ones.':
      'GitHub 深受財富 100 大中 90% 企業的信賴，協助數百萬開發人員與企業協作、建置並更快交付安全軟體。透過數千種 DevOps 整合，開發人員從第一天起就能使用熟悉且喜愛的工具，或探索新工具，更智慧地建置軟體。',
    'Additional Resources': '更多資源',
    'See why GitHub is a leader': '瞭解 GitHub 為何位居領導者之列',
    'GitHub recognized as a Leader by 2026 Gartner® Magic Quadrant™ for Enterprise AI Coding Agents.':
      'GitHub 獲評為 2026 年 Gartner® 企業 AI 程式開發代理魔力象限™領導者。',
    'Get the Gartner report': '取得 Gartner 報告',
    'What is DevOps?': '什麼是 DevOps？',
    'By bringing people, processes, and products together, DevOps enables development teams to continuously deliver value.':
      'DevOps 將人員、流程和產品匯聚在一起，讓開發團隊能持續交付價值。',
    'Learn more about DevOps': '瞭解 DevOps',
    'Discover innersource': '探索內部開源',
    'This practice empowers developers to save time and energy by bringing methodologies from open source into their internal development.':
      '這項實務將開源方法引入內部開發，協助開發人員節省時間與心力。',
    'Read more on Innersouce': '閱讀更多內部開源內容',
    // financial-services
    'Transform financial services with a secure, AI-powered solution': '以安全的 AI 驅動解決方案革新金融服務',
    'By embedding AI into developer workflows, you can accelerate secure financial innovation at scale.':
      '將 AI 融入開發人員工作流程，即可大規模加速安全的金融創新。',
    'Logos for Dow Jones, Plaid, Societe Generale, and Stripe': 'Dow Jones、Plaid、Societe Generale 和 Stripe 的標誌',
    'Reduce risk': '降低風險',
    'Avoid data breaches and fraud by incorporating security practices throughout the development process.':
      '將安全實務融入整個開發流程，避免資料外洩和詐欺。',
    'Increase speed and efficiency': '提升速度與效率',
    'Enable faster development and deployment of new features and services by leaving the manual, repetitive tasks to AI.':
      '將手動、重複性工作交給 AI，更快開發和部署新功能與服務。',
    'Streamline operations': '簡化營運',
    'Improve efficiency and enhance developer creativity by working on a single, secure, AI-powered platform.':
      '在統一、安全的 AI 驅動平台上工作，提高效率並增強開發人員的創造力。',
    'Build secure financial services on one platform—keeping developers in the flow': '在單一平台上建置安全的金融服務——讓開發人員保持專注',
    'Get ahead with AI-powered innovation': '藉由 AI 驅動的創新搶佔先機',
    'Stay at the forefront of technological advancements by using AI-powered tools to innovate services while remaining secure and compliant.':
      '使用 AI 驅動的工具創新服務，在維持安全與法規遵循的同時，走在技術發展的前端。',
    'Enhance regulatory compliance and security': '強化法規遵循與安全性',
    'Meet regulatory standards and secure your supply chain by leveraging AI-powered compliance features and natively-embedded application security testing.':
      '運用 AI 驅動的法規遵循功能與原生內建的應用程式安全性測試，符合監管標準並保護供應鏈。',
    'Accelerate software development': '加速軟體開發',
    'Automation is everything. Reduce time-to-market and improve responsiveness to customers by using enterprise-ready, scalable CI/CD.':
      '自動化至關重要。使用企業就緒、可擴充的 CI/CD，縮短上市時間並更快回應客戶需求。',
    'DevOps strategies for financial innovation, amplified by GitHub': '藉由 GitHub 發揮金融創新的 DevOps 優勢',
    // manufacturing
    'Manufacturing solutions': '製造業解決方案',
    'Advance manufacturing with a complete, AI-powered platform': '以完整的 AI 驅動平台推動製造業發展',
    'By integrating AI into developer workflows, you can securely transform manufacturing operations at scale.':
      '將 AI 整合至開發人員工作流程，即可大規模安全地推動製造業務轉型。',
    'Logos for 3M P&G Decathlon Ford and Bolt': '3M P&G Decathlon Ford 和 Bolt 的標誌',
    'Enhance industrial efficiency': '提高工業效率',
    'Ensure the reliable implementation of cutting-edge technologies by incorporating security practices throughout the development process.':
      '將安全實務融入整個開發流程，確保可靠地採用尖端技術。',
    'Move fast, safely': '安全地快速前進',
    'Build at the speed of innovation and enable faster deployment by embedding AI into developer workflows.':
      '將 AI 融入開發人員工作流程，以創新速度建置，更快完成部署。',
    'Reduce context switching': '減少上下文切換',
    'Boost efficiency and increase creativity by enabling developers to plan, track, and build in a single, integrated, AI-powered platform.':
      '讓開發人員在統一、整合的 AI 驅動平台上規劃、追蹤及建置，提高效率並增強創造力。',
    'Support manufacturing’s complex needs on one platform—keeping developers in the flow':
      '在單一平台上滿足製造業的複雜需求——讓開發人員保持專注',
    'Drive industrial innovation': '推動工業創新',
    'Boost developer productivity and innovation with AI-powered tools, while remaining secure and compliant.':
      '藉由 AI 驅動的工具，提高開發人員的生產力與創新能力，同時維持安全與法規遵循。',
    'Secure your supply chain': '保護供應鏈',
    'Minimize the risk of disruptions and data breaches by using robust security features and best practices, embedded directly into the developer workflow.':
      '使用直接內嵌於開發人員工作流程的強大安全性功能與最佳做法，盡可能降低業務中斷及資料外洩的風險。',
    'Support developers with automation': '以自動化支援開發人員',
    'Transform continuous integration processes by using enterprise-ready, scalable CI/CD—now with Arm-hosted runners.':
      '使用企業就緒、可擴充的 CI/CD 改造持續整合流程——現已支援 Arm 代管執行器。',
    'Explore Arm64 on GitHub Actions': '探索 GitHub 動作上的 Arm64',
    'DevOps strategies for manufacturing innovation, amplified by GitHub': '藉由 GitHub 發揮製造業創新的 DevOps 優勢',
    // government
    'Government solutions': '政府解決方案',
    'Empowering government agencies with secure, collaborative software development': '以安全、協作的軟體開發協助政府機構',
    'With seamless collaboration and robust compliance, GitHub helps government agencies build and innovate securely on a single, AI-powered platform.':
      '藉由無縫協作與完善的法規遵循能力，GitHub 協助政府機構在統一的 AI 驅動平台上安全建置及創新。',
    'Secure and compliant development': '安全且遵循法規的開發',
    'With FedRAMP authorization and industry-leading security features, GitHub meets the highest standards of compliance and protection.':
      '憑藉 FedRAMP 授權與業界領先的安全性功能，GitHub 滿足最高標準的法規遵循與保護要求。',
    'Efficient collaboration across teams': '跨團隊高效協作',
    'GitHub’s collaborative platform enables seamless code sharing, review, and feedback within your agency or with external partners.':
      'GitHub 協作平台讓你的機構內部或與外部合作夥伴之間，能無縫共用程式碼、審查及回饋。',
    'Flexible deployment options': '彈性的部署選項',
    'No matter where you need to host, GitHub Enterprise offers flexible deployment options to meet your agency’s unique operational requirements.':
      '無論需要在何處代管，GitHub 企業版都提供彈性的部署選項，滿足機構獨特的營運需求。',
    'Transforming government software development with security, collaboration, and flexibility': '以安全性、協作及彈性革新政府軟體開發',
    'Protect sensitive data': '保護敏感資料',
    'Help keep your agency’s code secure with built-in vulnerability scanning, secret detection, and compliance monitoring, all seamlessly integrated into your development workflow.':
      '將內建的漏洞掃描、機密偵測與法規遵循監視無縫整合至開發工作流程，協助保護機構程式碼的安全。',
    'Accelerate development with AI-powered assistance': '藉由 AI 協助加速開發',
    'Whether drafting complex algorithms or automating tasks, GitHub Copilot empowers your agency to deliver mission-critical software with speed and precision.':
      '無論是撰寫複雜演算法或自動化工作，GitHub Copilot 都能讓你的機構快速、精準地交付關鍵任務軟體。',
    'Automated, secure CI/CD': '自動化、安全的 CI/CD',
    'With customizable workflows and integrations, your agency can streamline operations and ensure consistent, high-quality code delivery.':
      '透過可自訂的工作流程與整合，你的機構可以簡化營運，確保一致地交付高品質程式碼。',
    'DevOps strategies for government agencies, amplified by GitHub': '藉由 GitHub 發揮政府機構的 DevOps 優勢',
    'Trusted by 90% of the Fortune 100, GitHub helps millions of developers and companies collaborate, build, and deliver secure software faster. And with thousands of DevOps integrations, developers can build smarter with the tools they know from day one—or discover new ones.':
      'GitHub 深受財富 100 大中 90% 企業的信賴，協助數百萬開發人員與企業協作、建置並更快交付安全軟體。透過數千種 DevOps 整合，開發人員從第一天起就能使用熟悉的工具，或探索新工具，更智慧地建置軟體。',
    'Start a free enterprise trial': '開始免費試用企業版',
    // executive-insights
    'Business Content': '商業內容',
    'Business insights, curated just for you': '為你精選的商業洞察',
    'Industry insights': '產業洞察',
    'View all insights': '查看所有洞察',
    "GitHub's Agentic Engineering System": 'GitHub 的代理工程體系',
    'Code generation is getting easier, but delivering customer value requires more than just volume. It requires a system.':
      '產生程式碼變得越來越容易，但為客戶創造價值不只需要數量，還需要一套體系。',
    'Read insights article': '閱讀洞察文章',
    'The fix arrives with the finding': '發現問題時修正方案也已就緒',
    'GitHub Code Quality is generally available, turning quality issues into developer-ready fixes in the pull request and enforcing your standard at merge.':
      'GitHub 程式碼品質現已正式推出，可在拉取請求中將品質問題轉為開發人員可直接採用的修正，並在合併時落實你的標準。',
    'Pricing changes for GitHub Actions': 'GitHub 動作定價調整',
    'GitHub Actions pricing update: Discover lower runner rates (up to 39% off) following a major re-architecture for faster, more reliable CI/CD.':
      'GitHub 動作定價更新：重大架構改造帶來更快速、可靠的 CI/CD，以及最高降幅達 39% 的執行器價格。',
    'How to Capture AI-Driven Productivity Gains Across the SDLC': '如何在整個軟體開發生命週期中實現 AI 驅動的生產力提升',
    'Discover the Gartner® roadmap for achieving 25% to 30% productivity gains by applying AI across the entire software development lifecycle.':
      '探索 Gartner® 藍圖，瞭解如何在整個軟體開發生命週期中應用 AI，將生產力提升 25% 至 30%。',
    'GitHub recognized as a Leader in the Gartner® Magic Quadrant™ for AI Code Assistants':
      'GitHub 獲評為 Gartner® AI 程式碼助理魔力象限™領導者',
    'Learn why Gartner positioned GitHub as a Leader for the second year in a row—highest and furthest in both Ability to Execute and Completeness of Vision.':
      '瞭解 Gartner 為何連續第二年將 GitHub 評為領導者——在執行能力與願景完整性兩個面向均排名最前。',
    'Playbook series: Activating your internal AI champions': '行動指南系列：啟動內部 AI 推動者的力量',
    'Strategic insights on AI, DevSecOps, productivity, and modernization.': '關於 AI、DevSecOps、生產力與現代化的策略洞察。',
    'Procter & Gamble logo': 'Procter & Gamble 標誌',
    'Fortune 100': '財富 100 大',
    'ROI with GitHub Enterprise': '使用 GitHub 企業版的投資報酬率',
    'Reduced time spent managing tools.': '減少工具管理耗時。',
    'Maximize your investment in AI': '發揮 AI 投資的最大價值',
    'Our recent study with Accenture shows that AI-driven tools like GitHub Copilot, when integrated into daily workflows, can significantly boost productivity, job satisfaction, and overall code quality without adding complexity.':
      '我們與 Accenture 的最新研究顯示，將 GitHub Copilot 等 AI 驅動工具融入日常工作流程，無須增加複雜性，即可顯著提高生產力、工作滿意度和整體程式碼品質。',
    // industry
    'GitHub solutions': 'GitHub 解決方案',
    'Industry solutions': '產業解決方案',
    'Discover how GitHub’s industry solutions can help you improve efficiency, reduce costs, and capture new market opportunities.':
      '探索 GitHub 產業解決方案如何協助你提高效率、降低成本，並掌握新的市場機會。',
    'Explore GitHub solutions': '探索 GitHub 解決方案',
    'By incorporating security checks into developer workflows, you can build secure communication channels between patients and providers.':
      '將安全性檢查融入開發人員工作流程，即可在病患與醫療服務提供者之間建置安全的溝通管道。',
    'With an AI-powered developer platform, you can build innovative financial solutions that drive economic growth.':
      '藉由 AI 驅動的開發人員平台，建置推動經濟成長的創新金融解決方案。',
    'With robust CI/CD that can handle the complex needs of manufacturing, you can securely transform operations at scale.':
      '運用滿足製造業複雜需求的強大 CI/CD，安全地推動大規模營運轉型。',
    'Related solutions': '相關解決方案',
    'With comprehensive security tools built into the developer workflow, you can build, secure, and ship all in one place.':
      '將完整的安全性工具內建於開發人員工作流程，在同一處完成建置、保護與交付。',
    "Scale and deliver more secure software with GitHub's unified AI-powered developer platform.":
      '藉由 GitHub 統一的 AI 驅動開發人員平台，擴大業務並交付更安全的軟體。',
    'Test and deploy software with simple and secure enterprise CI/CD.': '透過簡單、安全的企業級 CI/CD 測試及部署軟體。',
    'more precise leaked secrets found with fewer false positives': '更精準地找出外洩的機密並減少誤判',
    'increase in developer speed with GitHub Copilot': '使用 GitHub Copilot 後開發人員速度的提升幅度',
    'set-up time for largest repo with GitHub Codespaces': '使用 GitHub 程式碼空間設定最大儲存庫所需的時間',
    // 页面标题
    'GitHub Enterprise - Secure AI development at scale - GitHub': 'GitHub 企業版 - 大規模安全 AI 開發 - GitHub',
    'Build your startup on GitHub': '在 GitHub 上發展你的新創公司',
    'Solutions | Executive Insights': '解決方案 | 高階主管洞察',
    'GitHub Industry Solutions | GitHub': 'GitHub 產業解決方案 | GitHub',
    'AI-Powered Financial Solutions for Secure Innovation | GitHub': '協助安全創新的 AI 金融解決方案 | GitHub',
    'Government Agency Software Development Solutions | GitHub': '政府機構軟體開發解決方案 | GitHub',
    'AI-Powered Platform for Secure Healthcare Solutions | GitHub': '建置安全醫療保健解決方案的 AI 平台 | GitHub',
    'AI-Powered Manufacturing Solutions | GitHub': 'AI 驅動的製造業解決方案 | GitHub',
    // React 注释拆分的完整段落
    'If you’re not currently eligible for GitHub for Startups but would like to try GitHub’s premium features (Enterprise, Advanced Security, Copilot), you can sign up for a trial here.':
      '如果你目前不符合 GitHub 新創公司計畫資格，但希望嘗試 GitHub 的進階功能（企業版、進階安全性、Copilot），可以在此註冊試用。'
  },
  contextual: [
    [
      'react-app[app-name="landing-pages"][initial-path="/enterprise"]',
      {
        Governance: '治理',
        'today or': '或立即',
        'free trial': '免費試用',
        'or contact our': '或聯絡',
        'sales team': '我們的業務團隊',
        'offers several plans': '提供多種方案',
        'pricing page': '定價頁面'
      }
    ],
    [
      'react-app[app-name="landing-pages"][initial-path="/enterprise/startups"]',
      {
        '40k': '4 萬',
        '300k': '30 萬',
        'to use across the full': '可用於整個',
        'platform for up to 12 months.': '平台，使用期限最長為 12 個月。',
        here: '此處',
        'this link': '此連結',
        'application page': '申請頁面'
      }
    ],
    [
      'main:has(a[href="https://nonprofits.github.com/getting-started"])',
      {
        contact: '聯絡',
        'our team today.': '我們的團隊。'
      }
    ],
    [
      'main:has([data-testid^="hero-"])',
      {
        'By enabling your developers to code up to': '讓開發人員的程式撰寫速度最多',
        '55% faster': '提升 55%'
      }
    ],
    [
      'main:has([data-testid^="hero-"])',
      {
        'organizations use GitHub Copilot': '個組織使用 GitHub Copilot'
      }
    ],
    [
      'main:has([data-testid^="hero-"])',
      {
        '2.4x': '2.4 倍',
        '1min': '1 分鐘'
      }
    ]
  ],
  inline: [
    [
      'As an extensible platform solution, GitHub Enterprise enables organizations to {}, tailoring their development environment to meet specific needs and enhancing overall productivity.',
      '作為可擴充的平台解決方案，GitHub 企業版讓組織能夠{}，依特定需求自訂開發環境，並提高整體生產力。'
    ],
    [
      '{} to use across the full GitHub Enterprise platform for up to 12 months.',
      '{}，可用於整個 GitHub 企業版平台，使用期限最長為 12 個月。'
    ],
    [
      'Yes, any investor, incubator, or accelerator is eligible. Share {} to refer your partner.',
      '可以，任何投資者、育成中心或加速器均符合資格。分享{}以推薦你的合作夥伴。'
    ],
    [
      'If you have any questions or need assistance, please {} under the "Credit Offers - GitHub for Startups" category.',
      '如有任何疑問或需要協助，請在「抵用優惠 - GitHub 新創公司計畫」類別下{}。'
    ],
    [
      'You can apply to be an investor partner by applying on our {}. We partner with leading VCs, incubators, and accelerators dedicated to helping early-stage startups succeed.',
      '你可以透過我們的{}申請成為投資合作夥伴。我們與致力於協助早期新創公司成功的頂尖創投機構、育成中心和加速器合作。'
    ],
    ['The process is handled through the {}:', '申請流程透過 {}辦理：'],
    ['For more information on cost, please see our {}.', '如需費用的詳細資訊，請查看我們的{}。'],
    ['To get started with GitHub Enterprise, {} or contact our {}.', '要開始使用 GitHub 企業版，請{}或聯絡{}。']
  ],
  mergeText: ['react-app[app-name="landing-pages"][initial-path="/enterprise/startups"] p']
} satisfies PageDictionary
