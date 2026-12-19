import type { PageDictionary } from '../../../core/types'

/** /services 專家服務介紹頁。由獨立頁面類型載入，避免通用行銷短語影響其他頁面。 */
export default {
  scoped: {
    'Expert Services | GitHub · GitHub': '專家服務 | GitHub · GitHub',
    'Expert Services | GitHub': '專家服務 | GitHub',
    'Expert Services': '專家服務',
    Introduction: '簡介',
    'Our Process': '服務流程',
    'Services Catalog': '服務目錄',
    'The GitHub Expert Services Team': 'GitHub 專家服務團隊',
    'The GitHub': 'GitHub',
    'Expert Services Team': '專家服務團隊',
    'Hands-on consulting, guided workshops, and training for your teams.': '為你的團隊提供實踐諮詢、引導式研討會和培訓。',
    'We’ll work alongside your developers to bring insights, best practices, and knowledge from across hundreds of organizations to help you adopt GitHub quickly and efficiently.':
      '我們將與開發者並肩合作，分享數百家組織的見解、最佳實踐和經驗，幫助你快速高效地採用 GitHub。',
    'We’ll work alongside your developers': '我們將與開發者並肩合作',
    'to bring insights, best practices, and knowledge from across hundreds of organizations to help you adopt GitHub quickly and efficiently.':
      '分享數百家組織的見解、最佳實踐和經驗，幫助你快速高效地採用 GitHub。',
    'Companies we’ve trained': '接受過我們培訓的公司',
    'Why Expert Services?': '為什麼選擇專家服務？',
    'We tailor our services to suit your organization’s needs.': '我們會根據組織的需求量身定製服務。',
    'There’s no such thing as a one-size-fits-all solution, which is why we work across your org, whether you’re looking to pick up DevSecOps best practices, dive into Innersource, or try out GitHub Administration.':
      '沒有一種方案適合所有組織。因此，無論你想了解 DevSecOps 最佳實踐、深入實踐 InnerSource，還是嘗試 GitHub 管理，我們都會面向整個組織開展合作。',
    'How we help customers': '我們如何幫助客戶',
    'We take a multifaceted approach to improving your GitHub adoption journey. Here’s what we do best.':
      '我們通過多方面的服務，幫助你更好地採用 GitHub。以下是我們的專長。',
    'Transform culture': '轉變文化',
    'We improve your visibility and attractiveness to developer communities by leveraging the best practices of InnerSource and open source.':
      '借鑑 InnerSource 和開源領域的最佳實踐，提升你在開發者社群中的知名度和吸引力。',
    'Streamline processes': '簡化流程',
    'Our automations, workflow implementations, and API integrations make your day-to-day workflow seamless.':
      '通過自動化、工作流實施和 API 整合，讓日常工作流程更加順暢。',
    'Implement strategy': '落實策略',
    'Our Delivery Engineers work hand-in-hand with you to design a high-level strategy to achieve your goals.':
      '我們的交付工程師將與你緊密合作，制定實現目標的總體策略。',
    'Empower people': '賦能團隊',
    'We provide developers and team leaders with trainings, workshops, and hackathons.':
      '我們為開發者和團隊負責人提供培訓、研討會和駭客松活動。',
    'Improve technology': '改進技術',
    'We build and develop tools to export code repositories and metadata.': '我們構建和開發用於匯出程式碼倉庫及後設資料的工具。',
    'Provide support': '提供支援',
    'We’re available through a shared communication and collaboration channel to assist on day-to-day tasks.':
      '我們通過共享的溝通與協作渠道，協助處理日常任務。',
    'Our catalog of services': '我們的服務目錄',
    'Whether you use GitHub every day or you’re just getting started, we’ll provide you with the skills your organization needs to work smarter.':
      '無論你每天都在使用 GitHub，還是剛剛開始接觸，我們都會幫助組織掌握更高效工作所需的技能。',
    'GitHub Actions Intermediate Training': 'GitHub Actions 中級培訓',
    'GitHub’s experts enable teams to enhance their use of GitHub Actions at an enterprise level across a multitude of use cases as CI/CD, administrative tasks, project management, and more.':
      'GitHub 專家幫助團隊在企業級場景中更好地使用 GitHub Actions，涵蓋 CI/CD、管理任務、專案管理等多種用途。',
    'GitHub Actions Migration Pipeline': 'GitHub Actions 遷移流程',
    'The GitHub Actions Migration offering is a 4 week engagement that provides customers with an orchestrated approach to migrate their existing CI/CD systems as GitHub Actions, into their target GitHub Enterprise platform accounts.':
      'GitHub Actions 遷移服務為期 4 周，通過統籌規劃幫助客戶將現有 CI/CD 系統遷移到目標 GitHub Enterprise 平臺帳戶，並採用 GitHub Actions。',
    'GitHub Actions Training': 'GitHub Actions 培訓',
    'This training will enable your teams to start leveraging GitHub Actions in their own projects across a multitude of use cases.':
      '通過此培訓，團隊可以開始在自己的專案中使用 GitHub Actions，滿足多種場景需求。',
    'GitHub Admin Training (GitHub Enterprise Cloud)': 'GitHub 管理培訓（GitHub Enterprise Cloud）',
    'Prepare your GitHub Enterprise Cloud Administrators to maintain a healthy GitHub environment that supports the needs of your development team.':
      '幫助 GitHub Enterprise Cloud 管理員維護健康的 GitHub 環境，滿足開發團隊的需求。',
    'GitHub Admin Training (GitHub Enterprise Server)': 'GitHub 管理培訓（GitHub Enterprise Server）',
    'Prepare your GitHub Enterprise Server Administrators to maintain a healthy, scalable GitHub environment that supports the needs of your development team.':
      '幫助 GitHub Enterprise Server 管理員維護健康且可擴充套件的 GitHub 環境，滿足開發團隊的需求。',
    'GitHub API Training': 'GitHub API 培訓',
    'GitHub’s extensive API allows you to extend the platform to accommodate most modern workflows and easily get the data you need.':
      'GitHub 提供豐富的 API，可擴充套件平臺以適應大多數現代工作流，並幫助你輕鬆獲取所需資料。',
    'GitHub Advanced Security - Getting Started': 'GitHub Advanced Security 入門',
    'Supports you in "Getting Started" with GitHub Advanced Security (GHAS) and helps accelerate adoption in the critical first few weeks of deployment.':
      '協助你開始使用 GitHub Advanced Security (GHAS)，並加快部署初期關鍵幾週內的採用程序。',
    'CodeQL Query Customizations': 'CodeQL 查詢定製',
    'Commision GitHub to customize the existing CodeQL queries to provide better results for your organization.':
      '委託 GitHub 定製現有 CodeQL 查詢，為組織提供更符合需求的結果。',
    'CodeQL Query Development': 'CodeQL 查詢開發',
    'Commision GitHub to develop CodeQL queries based on your unique business needs.': '委託 GitHub 根據你的獨特業務需求開發 CodeQL 查詢。',
    'CodeQL Query Writing Tailored Workshop': 'CodeQL 查詢編寫定製研討會',
    'This engagement creates a tailored 2 hour training course for using CodeQL to find a security vulnerbility or pattern of your choice.':
      '此項服務會定製一門 2 小時培訓課程，指導你使用 CodeQL 查詢指定的安全漏洞或程式碼模式。',
    'CodeQL Query Writing Training': 'CodeQL 查詢編寫培訓',
    'Learn how to write CodeQL to find new security vulnerabilities or customize the existing rules through our extensive catalog of 2 hour training courses.':
      '通過豐富的 2 小時培訓課程，學習編寫 CodeQL 查詢以發現新的安全漏洞，或定製現有規則。',
    'GitHub Copilot fundamentals': 'GitHub Copilot 基礎知識',
    'GitHub’s experts will equip participants with the knowledge of GitHub Copilot’s core features, business benefits, and practical usage.':
      'GitHub 專家將幫助參與者瞭解 GitHub Copilot 的核心功能、業務優勢和實際用法。',
    'GitHub Custom Learning': 'GitHub 定製學習',
    'A tailored 100-hour engagement that enables customers to design and deliver targeted GitHub learning experiences aligned to their business and engineering goals.':
      '這項 100 小時的定製服務幫助客戶設計並提供有針對性的 GitHub 學習體驗，使其符合業務和工程目標。',
    'GitHub Capability Adoption Assessment': 'GitHub 能力採用評估',
    'This tailored assessment pairs you with a team of GitHub experts to help you assess and evaluate your current (or future) GitHub Platform usage. Through a series of interviews, we will help you understand the capabilities across the entire GitHub Platform and quickly identify opportunities for improvement based on recommended GitHub practices and offerings.':
      '這項定製評估將由 GitHub 專家團隊協助你評估當前或未來對 GitHub 平臺的使用情況。通過一系列訪談，我們將幫助你瞭解整個 GitHub 平臺的各項能力，並依據 GitHub 推薦的實踐和服務快速發現改進機會。',
    'GitHub Advanced Security - Code Security Training': 'GitHub Advanced Security 程式碼安全培訓',
    'GitHub’s experts will guide participants through practical labs and exercises, enabling engineers to immediately apply GitHub Code Security features within their repositories.':
      'GitHub 專家將帶領參與者完成實踐實驗和練習，讓工程師能夠立即在倉庫中應用 GitHub 程式碼安全功能。',
    'GitHub Advanced Security - Pilot Team Implementation': 'GitHub Advanced Security 試點團隊實施',
    'In this engagement we will work with a pilot or lighthouse team to help them enable GitHub Advanced Security for one or more key repositories.':
      '在此項服務中，我們將與試點團隊或示範團隊合作，幫助其為一個或多個關鍵倉庫啟用 GitHub Advanced Security。',
    'GitHub Advanced Security - Secret Protection Training': 'GitHub Advanced Security 機密保護培訓',
    'GitHub’s experts guide participants through practical labs and exercises, enabling engineers to immediately apply GitHub Secret Protection within their repositories.':
      'GitHub 專家將帶領參與者完成實踐實驗和練習，讓工程師能夠立即在倉庫中應用 GitHub 機密保護功能。',
    'GitHub Advanced Security - Security Advisory Services': 'GitHub Advanced Security 安全諮詢服務',
    'Identify your organization’s top priorities for improving your Secure Software Development Lifecycle with GitHub Advanced Security.':
      '藉助 GitHub Advanced Security，確定組織改進安全軟體開發生命週期的首要事項。',
    'GitHub Advanced Security - Results Review': 'GitHub Advanced Security 結果評審',
    'Allows you to have a “developer-first” approach to Application Security, recognizing that developers have a critical role to play in securing your applications.':
      '幫助你採用「開發者優先」的應用安全方法，認識到開發者在保護應用方面發揮著關鍵作用。',
    'GitHub Advanced Security - Supply Chain Security Training': 'GitHub Advanced Security 供應鏈安全培訓',
    'GitHub’s experts guide participants through practical labs and exercises, enabling engineers to immediately apply GitHub supply chain security products and features within their repositories.':
      'GitHub 專家將帶領參與者完成實踐實驗和練習，讓工程師能夠立即在倉庫中應用 GitHub 供應鏈安全產品和功能。',
    'GitHub Advanced Security Expert Hub': 'GitHub Advanced Security 專家中心',
    'Through this advisory service, GitHub’s experts will facilitate the creation of a dynamic and centralized hub.':
      '通過此諮詢服務，GitHub 專家將協助建立動態且集中的中心。',
    'GitHub Code Quality': 'GitHub 程式碼質量',
    'This interactive session gives participants an introduction to GitHub Code Quality, GitHub’s dedicated product for identifying and remediating reliability and maintainability issues within code repositories.':
      '本次互動課程將介紹 GitHub 程式碼質量。這是 GitHub 專為發現並修復程式碼倉庫中的可靠性和可維護性問題而推出的產品。',
    'GitHub Copilot administration and security': 'GitHub Copilot 管理與安全',
    "GitHub's experts will equip your team with the knowledge of GitHub Copilot's policies and settings, telemetry, data privacy, troubleshooting, Integrations, and frequently asked questions.":
      'GitHub 專家將幫助團隊瞭解 GitHub Copilot 的策略與設定、遙測、資料隱私、故障排除、整合和常見問題。',
    'Measuring and accelerating GitHub Copilot impact': '衡量並提升 GitHub Copilot 的影響力',
    'GitHub’s experts will provide a comprehensive guide to leveraging qualitative and quantitative data, best practices, and frameworks to measure, monitor, and drive GitHub Copilot impact.':
      'GitHub 專家將全面介紹如何利用定性與定量資料、最佳實踐和框架，衡量、監控並提升 GitHub Copilot 的影響力。',
    'GitHub Copilot Agents and MCP': 'GitHub Copilot 智慧體與 MCP',
    'The **GitHub Copilot Agents and MCP** offering is a **4-hours training session** that provides customers with a more in-depth understanding of [GitHub Copilot](https://github.com/features/copilot), especially the coding agent, agent mode in your IDE and MCP servers to automate and streamline their software delivery and operations processes effectively.':
      '**GitHub Copilot 智慧體與 MCP** 服務提供 **4 小時培訓**，幫助客戶深入瞭解 [GitHub Copilot](https://github.com/features/copilot)，尤其是編碼智慧體、IDE 中的智慧體模式和 MCP 伺服器，從而有效地自動化並簡化軟體交付和運維流程。',
    'GitHub Copilot Expert Hub': 'GitHub Copilot 專家中心',
    'GitHub experts guide participants through the core concepts, benefits, and practical implementation of an Expert Hub.':
      'GitHub 專家將指導參與者瞭解專家中心的核心概念、優勢和實際實施方法。',
    'GitHub Copilot for Business Adoption at Scale': '大規模採用 GitHub Copilot 以推動業務發展',
    'GitHub Copilot is the world’s first at-scale AI developer tool. Sitting within the editor as a simple extension, GitHub Copilot draws context from a developer’s code to suggest new lines, entire functions, tests, and even complex algorithms.':
      'GitHub Copilot 是全球首個大規模應用的 AI 開發者工具。作為簡單的編輯器擴充套件，GitHub Copilot 會結合開發者程式碼的上下文，建議新的程式碼行、完整函式、測試，甚至複雜演算法。',
    'GitHub Copilot for Project Planning': '使用 GitHub Copilot 進行專案規劃',
    'Learn how to use GitHub Copilot, GitHub Projects, and agents to plan, track, and automate project work for better visibility and outcomes.':
      '學習如何使用 GitHub Copilot、GitHub Projects 和智慧體來規劃、跟蹤並自動化專案工作，從而提升可見性並改善成果。',
    'GitHub Copilot hackathon': 'GitHub Copilot 駭客松',
    'provides customers with intermediate-level, hands-on experience with GitHub Copilot': '為客戶提供使用 GitHub Copilot 的中級實踐體驗',
    'GitHub Copilot intermediate': 'GitHub Copilot 中級培訓',
    "GitHub's experts will guide your team to leverage GitHub Copilot capabilities by enabling them on good coding techniques, best practices and prompt engineering, and secure coding. Attendees will also have the opportunity to try all of this themselves during a 1-hour guided exercise component during the training.":
      'GitHub 專家將指導團隊掌握良好的編碼技巧、最佳實踐、提示工程和安全編碼，以充分發揮 GitHub Copilot 的能力。培訓還包括 1 小時的引導式練習，讓參與者親自嘗試這些內容。',
    'GitHub Copilot prompt engineering': 'GitHub Copilot 提示工程',
    'GitHub’s experts will provide the participants with the knowledge and techniques necessary to design and refine prompts to elicit the most accurate, relevant and valuable responses from large language model-based systems such as GitHub Copilot.':
      'GitHub 專家將向參與者介紹設計和最佳化提示所需的知識與技巧，從而讓 GitHub Copilot 等大型語言模型系統提供準確、相關且有價值的回答。',
    'GitHub Copilot strategic planning': 'GitHub Copilot 戰略規劃',
    'provides customers with a comprehensive understanding of the value and impact of adopting GitHub Copilot':
      '幫助客戶全面瞭解採用 GitHub Copilot 的價值和影響',
    'GitHub Copilot webinar': 'GitHub Copilot 網路研討會',
    "GitHub's experts will deliver a webinar presentation to an audience of 300-500 participants over a 2-hour timeframe for a large-scale adoption of GitHub Copilot features.":
      'GitHub 專家將進行 2 小時的網路研討會，面向 300 至 500 名參與者，介紹如何大規模採用 GitHub Copilot 功能。',
    'GitHub for Developers Training': '面向開發者的 GitHub 培訓',
    'Give your developers confidence with Git and GitHub with hands-on, practical training from GitHub Expert Services.':
      '通過 GitHub 專家服務提供的實踐培訓，幫助開發者自信地使用 Git 和 GitHub。',
    'GitHub for Non-Developers': '面向非開發者的 GitHub 培訓',
    'Opening GitHub to a broad audience in your organization, gives your developers access to the expertise and diverse ways of thinking that represent your entire user population.':
      '在組織中向更廣泛的群體開放 GitHub，讓開發者能夠接觸來自不同使用者群體的專業知識和多元思維。',
    'GitHub Advanced Security - Webinars': 'GitHub Advanced Security 網路研討會',
    'The GitHub Advanced Security webinar is a one-hour training session that introduces customers to the core features and benefits of GitHub Advanced Security products.':
      'GitHub Advanced Security 網路研討會為期一小時，向客戶介紹 GitHub Advanced Security 產品的核心功能和優勢。',
    'Implementation (GitHub Enterprise Cloud)': '實施服務（GitHub Enterprise Cloud）',
    'Equip your team with the knowledge they need to configure and manage your GitHub Enterprise Cloud account.':
      '幫助團隊掌握配置和管理 GitHub Enterprise Cloud 帳戶所需的知識。',
    'Implementation (GitHub Enterprise Server)': '實施服務（GitHub Enterprise Server）',
    "GitHub Enterprise Server is the center of software development for your organization. In this highly tailored session, GitHub's implementation experts will equip your team with the knowledge they need to deploy and configure your GitHub Enterprise Server instance, providing long-term security and reliability.":
      'GitHub Enterprise Server 是組織軟體開發的核心。在這項高度定製的課程中，GitHub 實施專家將幫助團隊掌握部署和配置 GitHub Enterprise Server 例項所需的知識，確保長期安全與可靠性。',
    'Migrations to GitHub Enterprise (Standard)': '遷移到 GitHub Enterprise（標準版）',
    'Ensure your Version Control System (VCS) data is migrated to your GitHub Enterprise platform account accurately and efficiently.':
      '確保將版本控制系統 (VCS) 資料準確、高效地遷移到 GitHub Enterprise 平臺帳戶。',
    'Migrations to GitHub Enterprise (GitHub Enterprise Cloud to GitHub Enterprise Cloud EMU)':
      '遷移到 GitHub Enterprise（GitHub Enterprise Cloud 至 GitHub Enterprise Cloud EMU）',
    'Ensure your GitHub Enterprise Cloud data is migrated to your GitHub Enterprise Cloud plus Enterprise Managed Users (EMU) platform account accurately and efficiently.':
      '確保將 GitHub Enterprise Cloud 資料準確、高效地遷移到 GitHub Enterprise Cloud 加 Enterprise Managed Users (EMU) 平臺帳戶。',
    'Modernizing Legacy Apps with GitHub Copilot': '使用 GitHub Copilot 現代化舊版應用',
    'The Modernizing legacy apps with GitHub Copilot offering is a 3-hour interactive training designed to equip technical teams with the strategies and techniques needed to accelerate modernization efforts using AI-driven techniques through GitHub Copilot.':
      '「使用 GitHub Copilot 現代化舊版應用」服務是一項 3 小時互動培訓，旨在幫助技術團隊掌握所需策略和技巧，通過 GitHub Copilot 的 AI 技術加快現代化程序。',
    'GitHub Technical Advisory Services': 'GitHub 技術諮詢服務',
    "Identify your organization's top priorities for improving software delivery and enabling a digital transformation.":
      '確定組織改善軟體交付和推動數字化轉型的首要事項。',
    'Workflow Consultation': '工作流諮詢',
    'Equip your team with the knowledge they need to evaluate, implement, document, and design a workflow solution optimized for your branching and release management strategy.':
      '幫助團隊掌握評估、實施、記錄和設計工作流解決方案所需的知識，使其適配分支和釋出管理策略。',
    'Our impact': '我們的成果',
    'Learn how GitHub Expert Services has helped the world’s most innovative companies thrive.':
      '瞭解 GitHub 專家服務如何幫助全球最具創新力的公司取得成功。',
    'How Stripe is changing financial technology on GitHub': 'Stripe 如何藉助 GitHub 改變金融科技',
    'Why Adobe is building its SaaS platform on GitHub': 'Adobe 為什麼在 GitHub 上構建其 SaaS 平臺',
    'Find out why the world’s most innovative companies use GitHub': '瞭解全球最具創新力的公司為何使用 GitHub',
    'Frequently asked questions': '常見問題',
    'Do you provide hands-on migration services?': '你們提供實際的遷移服務嗎？',
    'Yes, we have providers who are able to assist our customers with hands-on migrations.':
      '是的，我們有服務提供者可以協助客戶完成實際遷移。',
    'What is the lead time for the delivery of the services?': '服務交付需要多長時間？',
    'Delivery of our services range from 4 to 6 weeks.': '我們的服務交付週期為 4 至 6 周。',
    'What is the schedule like for each training?': '各項培訓的時間安排如何？',
    'Depending on the type of training, workshop or advisory services, the schedule can be anywhere between two days and an established cadence of follow ups with our delivery engineers.':
      '根據培訓、研討會或諮詢服務的型別，安排可能為兩天，也可能包括與交付工程師按既定頻率持續跟進。',
    'Can the material be tailored and customized to our needs?': '培訓材料可以根據我們的需求定製嗎？',
    'Yes. While our offerings consist of fixed materials for trainings, we can work with our customers to provide a more tailored solution, if needed.':
      '可以。雖然我們的培訓服務採用固定材料，但如有需要，我們可以與客戶合作，提供更貼合需求的方案。',
    'Can the training be provided on-site?': '可以提供現場培訓嗎？',
    'Yes, we have on-site and remote trainings available.': '可以，我們提供現場和遠端培訓。',
    'What I’m after isn’t on your list. How do we get help with a specific project?': '我需要的服務不在列表中。如何獲得特定專案的幫助？',
    'Our Expert Services team will work with you regarding your goals and propose a custom engagement where needed.':
      '我們的專家服務團隊將與你討論目標，並在需要時提出定製服務方案。',
    'Subscribe to The GitHub Insider': '訂閱 The GitHub Insider',
    'A newsletter for developers covering techniques, technical guides, and the latest product innovations coming from GitHub.':
      '面向開發者的通訊，介紹技術技巧、技術指南以及 GitHub 最新產品創新。',
    'Email Address': '電子郵件地址',
    'Yes please, I’d like GitHub and affiliates to use my information for personalized communications, targeted advertising and campaign effectiveness. See the':
      '是的，我同意 GitHub 及其關聯公司使用我的資訊提供個性化通訊和定向廣告，並衡量營銷活動效果。請參閱',
    'GitHub Privacy Statement': 'GitHub 隱私宣告',
    'for more details.': '瞭解詳情。'
  }
} satisfies PageDictionary
