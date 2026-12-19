import type { PageDictionary } from '../../../core/types'

/** /resources/articles 后续分页的文章标题与卡片摘要；与 resources-pages 中的首页词条共同覆盖完整列表。 */
export default {
  scoped: {
    'What is CI/CD?': '什麼是 CI/CD？',
    'Building automated workflows for faster releases': '透過自動化工作流程加快發行速度',
    'What is workflow orchestration?': '什麼是工作流程協調？',
    'Workflow orchestration is the practice of coordinating multiple automated tasks across systems so they run efficiently and in the correct order. It provides visibility, reliability, and control to a complete, end‑to‑end process.':
      '工作流程協調是協調跨系統的多項自動化工作，讓它們有效率地依正確順序執行的實務。它為完整的端對端流程提供可見性、可靠性與控制能力。',
    'What is Open Source Software (OSS)?': '什麼是開源軟體 (OSS)？',
    'Open source software (OSS) refers to software that features freely available source code, which users may view, modify, adopt, and share for both commercial and noncommercial purposes.':
      '開源軟體 (OSS) 是指原始碼可自由取得的軟體，使用者可以基於商業與非商業目的檢視、修改、採用及分享這些原始碼。',
    'What is Deep Learning?': '什麼是深度學習？',
    'Discover how deep learning works, why it matters, and where it’s going next.': '瞭解深度學習的運作原理、重要性及未來發展方向。',
    'What is an integrated development environment (IDE)?': '什麼是整合開發環境 (IDE)？',
    'Uncover how IDEs help streamline software development and accelerate software delivery.':
      '瞭解 IDE 如何簡化軟體開發流程並加快軟體交付。',
    'What is an API?': '什麼是 API？',
    'An API (application programming interface) is a defined set of rules that allows one piece of software to request data or actions from another. It specifies how requests are made, what information is exchanged, and how responses are returned, so systems can interact without exposing their internal code.':
      'API（應用程式介面）是一組明確的規則，允許一個軟體向另一個軟體請求資料或操作。它規定了請求的發送方式、交換的資訊及回應的傳回方式，讓系統無需公開內部程式碼即可互動。',
    'What is risk-based vulnerability management (RBVM)?': '什麼是以風險為基礎的弱點管理 (RBVM)？',
    'Discover how risk-based vulnerability management (RBVM) helps organizations focus on the most critical security risks to optimize protection and allocate resources effectively.':
      '瞭解以風險為基礎的弱點管理 (RBVM) 如何協助組織聚焦最關鍵的安全性風險，進而最佳化防護並有效分配資源。',
    'What is the DevOps Model? Exploring foundational practices in DevOps': '什麼是 DevOps 模型？探索 DevOps 的基礎實務',
    'DevOps helps teams ship high-quality products faster by reducing the friction between writing, testing, and deploying code. GitHub offers a holistic platform designed to help organizations successfully adopt DevOps, making it easier to continuously ship and improve software.':
      'DevOps 透過減少程式碼撰寫、測試與部署之間的阻力，協助團隊更快交付高品質產品。GitHub 提供全面的平台，旨在協助組織成功採用 DevOps，更輕鬆地持續交付及改善軟體。',
    'What are AI agents?': '什麼是 AI 代理？',
    'AI agents transform software development by automating workflows and enhancing security. Explore the different types of AI agents and get a glimpse into the future of AI in development and security.':
      'AI 代理透過自動化工作流程及增強安全性，改變軟體開發方式。探索不同類型的 AI 代理，一窺 AI 在開發與安全性領域的未來。',
    'How to accelerate innovation with innersource': '如何透過內部開源加速創新',
    'Not all software can be open source, but nearly any project can benefit from the collaborative processes pioneered by the open source community. Organizations around the world are accelerating their development cycles and tapping into new wells of innovation within their companies through "innersource" projects that share code and resources internally, enabling cross-team collaboration and contributions. Drawing on the experiences of companies ranging from 3M and Ford to Postmates and Spotify, this ebook explores the ways your development team can benefit from innersource best practices.':
      '並非所有軟體都能開源，但幾乎任何專案都能受益於開源社群首創的協作流程。世界各地的組織正透過內部分享程式碼與資源的「內部開源」專案，實現跨團隊協作及貢獻，加快開發週期並發掘公司內部新的創新泉源。本電子書借鏡 3M、福特、Postmates 和 Spotify 等公司的經驗，探索開發團隊如何從內部開源最佳實務中獲益。',
    'What is Unsupervised Learning?': '什麼是非監督式學習？',
    'Unsupervised learning finds patterns in unlabeled data, making sense of complex datasets.':
      '非監督式學習從未標記的資料中找出模式，協助理解複雜的資料集。',
    'What is threat modeling?': '什麼是威脅模型化？',
    'Threat modeling is a structured approach to identifying, analyzing, and mitigating security risks in software applications and IT systems before they become vulnerabilities.':
      '威脅模型化是一種結構化方法，用於在軟體應用程式與 IT 系統的安全性風險演變為弱點之前，識別、分析並降低這些風險。',
    'What is shift left?': '什麼是左移？',
    'Shift left is a pivotal practice in software development that reduces costs, drives efficiency, and strengthens application security across the software development lifecycle. Discover how this approach helps teams find and fix software issues early, accelerating development, and improving software quality.':
      '左移是軟體開發中的一項關鍵實務，能夠在整個軟體開發生命週期中降低成本、提升效率並增強應用程式安全性。瞭解這種方法如何協助團隊及早發現和修正軟體問題，加快開發並提高軟體品質。',
    'What is security testing?': '什麼是安全性測試？',
    'Read this guide to learn about the types of security testing along with best practices and trends for greater software security. You’ll explore the role of automated security testing tools, including AI-powered tools, and see the importance of incorporating security testing into every phase of software development.':
      '閱讀本指南，瞭解安全性測試的類型，以及提升軟體安全性的最佳實務與趨勢。你將探索包含 AI 驅動工具在內的自動化安全性測試工具所發揮的作用，並瞭解將安全性測試納入軟體開發各個階段的重要性。',
    'What is Infrastructure as Code (IaC)?': '什麼是基礎結構即程式碼 (IaC)？',
    'Treat servers like code and turn deployment chaos into predictable, automated precision.':
      '像管理程式碼一樣管理伺服器，將混亂的部署轉變為可預測、自動化的精準流程。',
    'What is open source AI?': '什麼是開源 AI？',
    'Open source AI offers more control, clarity, and room to build the way you want.':
      '開源 AI 提供更大的控制權、更高的透明度與更多空間，讓你依自己的方式建置。',
    'What are AI models?': '什麼是 AI 模型？',
    'Learn how AI models work and how they can help your org.': '瞭解 AI 模型的運作原理，以及它們如何協助你的組織。',
    'Tools and techniques for effective code documentation': '撰寫有效程式碼文件的工具與技巧',
    'Get a comprehensive overview of code documentation and learn why it’s essential for delivering quality software. Gain valuable insights into best practices, strategies, and tools for well-documented code, including how AI helps developers write code documentation more efficiently.':
      '全面瞭解程式碼文件，以及它為何對交付優質軟體至關重要。深入瞭解撰寫完善程式碼文件的最佳實務、策略與工具，包括 AI 如何協助開發者更有效率地撰寫程式碼文件。',
    'AI Code Reviews': 'AI 程式碼審查',
    'Code quality and security are paramount in software development, which is why code reviews are such an important step in the development lifecycle. This step can be be time-consuming and tedious—until now.':
      '程式碼品質與安全性在軟體開發中至關重要，因此程式碼審查是開發生命週期中極其重要的一環。以往，這個步驟可能既耗時又繁瑣，而如今情況正在改變。',
    'What is runtime application self-protection (RASP)?': '什麼是執行階段應用程式自我保護 (RASP)？',
    'Learn how runtime application self-protection (RASP) safeguards software applications against runtime attacks. Explore the features and benefits of RASP and how it complements other solutions to enhance application security.':
      '瞭解執行階段應用程式自我保護 (RASP) 如何保護軟體應用程式免受執行階段攻擊。探索 RASP 的功能與優點，以及它如何與其他解決方案互補，增強應用程式安全性。',
    'Mobile application security': '行動應用程式安全性',
    'Mobile application security safeguards against threats like reverse engineering attacks, tampering, malware, and data theft. Security breaches risk financial loss and damage to brand credibility. To get the most out of mobile application security, it’s important to understand how it works and how to implement best practices.':
      '行動應用程式安全性能防範逆向工程攻擊、竄改、惡意軟體和資料竊取等威脅。安全性事件可能造成財務損失並損害品牌信譽。若要充分發揮行動應用程式安全性的作用，就必須瞭解其運作原理以及如何落實最佳實務。',
    'What is fuzzing and fuzz testing?': '什麼是模糊測試？',
    'Learn how to detect software flaws and security vulnerabilities with fuzzing. Explore fuzz testing techniques, strategies, and best practices you can apply to your software development lifecycle.':
      '瞭解如何透過模糊測試偵測軟體缺陷與安全性弱點。探索可應用於軟體開發生命週期的模糊測試技術、策略與最佳實務。',
    'Dynamic application security testing (DAST)': '動態應用程式安全性測試 (DAST)',
    'Dynamic application security testing (DAST) is a method of testing the security of an application while it’s running. DAST tools test web applications during their operating states to find security vulnerabilities using simulated attacks, such as SQL injection, cross-site scripting, and insecure server configuration. This application security (AppSec) testing type mimics a malicious hacker to find security issues in the running application, so developers can fix them before the application is deployed to the public.':
      '動態應用程式安全性測試 (DAST) 是一種在應用程式執行時測試其安全性的方法。DAST 工具在 Web 應用程式執行期間，透過 SQL 注入、跨網站指令碼及不安全的伺服器組態等模擬攻擊來發現安全性弱點。這類應用程式安全性 (AppSec) 測試模仿惡意駭客，在執行中的應用程式裡尋找安全性問題，讓開發者能在應用程式向大眾部署之前加以修正。',
    'What is Cross-Site Scripting (XSS)': '什麼是跨網站指令碼 (XSS)',
    'Cross-site scripting (XSS) is a persistent threat to web security. Understanding its types, mechanics, and impact is key to adopting effective prevention strategies.':
      '跨網站指令碼 (XSS) 是 Web 安全性持續面臨的威脅。瞭解其類型、原理與影響，是採取有效預防策略的關鍵。',
    'What is Natural language processing (NLP)?': '什麼是自然語言處理 (NLP)？',
    "Learn what natural language processing (NLP) is and why it's becoming an indispensable technology for developers.":
      '瞭解什麼是自然語言處理 (NLP)，以及它為何正成為開發者不可或缺的技術。',
    'What is containerization?': '什麼是容器化？',
    'When it’s successfully implemented, DevOps can transform software reliability by making the software development lifecycle (SDLC) more predictable through a combination of automation and cultural practices that favor deep collaboration and incremental releases. With less chance for variation, fewer code-related issues make it to production.':
      '成功導入 DevOps，可以結合自動化與強調深度協作、增量發行的文化實務，提高軟體開發生命週期 (SDLC) 的可預測性，進而改善軟體可靠性。變數越少，進入正式環境的程式碼問題就越少。',
    'What is vulnerability scanning?': '什麼是弱點掃描？',
    'Vulnerability scanning is a proactive security assessment process that’s used to identify security weaknesses and vulnerabilities within software applications, networks, or systems. Vulnerability scanners are software applications that automatically scan and assess various aspects of systems, devices, code, configurations, and dependencies connected to a network, as well as operating systems running on those devices and related attributes like user accounts and permissions, services, and open ports.':
      '弱點掃描是一種主動的安全評估流程，用來識別軟體應用程式、網路或系統中的安全弱點。弱點掃描器是一類軟體應用程式，可自動掃描並評估連接至網路的系統、裝置、程式碼、設定和相依性的各個面向，以及這些裝置上執行的作業系統和相關屬性，例如使用者帳戶與權限、服務和開放連接埠。',
    'What is Version Control?': '什麼是版本控制？',
    'Learn how version control systems and software help track changes, support collaboration, and ensure code integrity throughout the development process.':
      '瞭解版本控制系統和軟體如何在整個開發過程中追蹤變更、支援協作並確保程式碼完整性。',
    'What is secret scanning?': '什麼是機密掃描？',
    "In today's digital landscape, protecting sensitive information is crucial for maintaining the integrity and security of an organization’s software systems.":
      '在當今的數位環境中，保護敏感資訊對於維護組織軟體系統的完整性與安全至關重要。',
    'What is Platform engineering?': '什麼是平台工程？',
    'Learn what platform engineering is and how it empowers developers by creating internal developer platforms, improving workflows, and reducing operational bottlenecks. Explore the benefits for developers and IT managers alike.':
      '瞭解什麼是平台工程，以及它如何透過建立內部開發者平台、改善工作流程和減少維運瓶頸，為開發者提供支援。探索它為開發者和 IT 管理者帶來的優勢。',
    'What Is Incident Response?': '什麼是事件回應？',
    'In today’s evolving threat landscape, a robust incident response plan is essential to minimize damage, protect sensitive data, and ensure business continuity.':
      '面對當今持續演變的威脅，完善的事件回應計畫對於減少損害、保護敏感資料和確保業務持續運作至關重要。',
    'DevSecOps blends development, security, and operations into a unified approach that empowers teams to deliver secure, high-quality software at speed. By fostering a culture of shared responsibility and integrating automated security checks into the development lifecycle, DevSecOps helps catch vulnerabilities early without slowing innovation.':
      'DevSecOps 將開發、安全與維運整合為統一的方法，協助團隊快速交付安全、高品質的軟體。透過建立共同承擔責任的文化，並將自動化安全檢查融入開發生命週期，DevSecOps 能夠及早發現弱點，同時維持創新速度。',
    'What is cloud native?': '什麼是雲端原生？',
    'Cloud native is an approach to designing and building applications for dynamic cloud environments. By prioritizing rapid development and frequent updates, organizations are able to innovate faster and reduce operational complexity.':
      '雲端原生是一種針對動態雲端環境設計和建置應用程式的方法。透過優先考量快速開發和頻繁更新，組織能夠加速創新，降低維運複雜度。',
    'What is application modernization?': '什麼是應用程式現代化？',
    'Boost performance, strengthen security, and help developers ship faster by modernizing legacy systems.':
      '透過將舊有系統現代化，提升效能、強化安全性，協助開發者加速交付。',
    'What is application security and how does it work?': '什麼是應用程式安全性，它如何運作？',
    'Application security, sometimes shortened to AppSec, refers to the security measures used to protect software from unauthorized access, use, disclosure, disruption, modification, or destruction. The practice of AppSec implements safeguards and controls to protect software from cyberthreats, and to ensure the confidentiality, integrity, and availability of the application and its data.':
      '應用程式安全性（有時簡稱 AppSec）是指用來保護軟體免於未經授權的存取、使用、揭露、干擾、修改或破壞的安全措施。應用程式安全性實務透過實施防護措施和控制機制，保護軟體免受網路威脅，並確保應用程式及其資料的機密性、完整性和可用性。',
    'How to improve code with code reviews': '如何透過程式碼審查改善程式碼',
    'Learn about code reviews and gain insights into how they’re essential to increasing code quality. See how code review tools, including AI-powered tools, help development teams streamline the code review process, identify issues, and help developers ship great software faster.':
      '瞭解程式碼審查，以及它為何對提高程式碼品質至關重要。瞭解程式碼審查工具（包括 AI 驅動的工具）如何協助開發團隊簡化程式碼審查流程、識別問題，並協助開發者更快交付出色的軟體。',
    'Machine Learning (ML) in Software Development': '軟體開發中的機器學習 (ML)',
    'Discover how machine learning (ML) is used in software development to optimize workflows and improve user experiences. Gain insights from real-world examples, learn how developers are integrating ML models into existing pipelines, and explore the future potential of ML in software development.':
      '瞭解機器學習 (ML) 如何用於軟體開發，以最佳化工作流程並改善使用者體驗。從實際案例中獲得洞見，瞭解開發者如何將機器學習模型整合至現有管線，並探索機器學習在軟體開發中的未來潛力。',
    'What is AI code generation?': '什麼是 AI 程式碼產生？',
    'AI code generation uses machine learning models to write code from input that describes what the code should do, and the models provide context-based code suggestions along the way. AI generated code isn’t always perfect, but it often gives developers a suitable starting point for writing code quickly and efficiently.':
      'AI 程式碼產生使用機器學習模型，根據描述程式碼功能的輸入撰寫程式碼，模型也會在過程中提供依據脈絡的程式碼建議。AI 產生的程式碼並非總是完美，但通常能為開發者快速、高效地撰寫程式碼提供合適的起點。',
    'What are multi-agent systems?': '什麼是多代理系統？',
    'Multi-agent systems carry out complex, multistep tasks by coordinating the actions of two or more agents. Discover how they work and how to build and use them.':
      '多代理系統透過協調兩個或更多代理的動作，執行複雜的多步驟任務。瞭解它們如何運作，以及如何建置和使用這類系統。',
    'AI coding tools for beginner and expert coders': '適用於程式設計初學者和專家的 AI 程式開發工具',
    'How beginner and expert coders use AI coding tools to code faster and ship great software.':
      '程式設計初學者和專家如何使用 AI 程式開發工具加快程式撰寫，交付出色的軟體。',
    'What is retrieval-augmented generation (RAG)?': '什麼是檢索增強生成 (RAG)？',
    'AI often struggles with knowledge gaps and factual errors. Learn how retrieval-augmented generation (RAG) helps solve this.':
      'AI 經常面臨知識缺口和事實錯誤。瞭解檢索增強生成 (RAG) 如何協助解決這些問題。',
    'What are microservices?': '什麼是微服務？',
    'Microservices break applications into independent services that work together, enabling teams to build, deploy, and scale components separately.':
      '微服務將應用程式拆分為協同運作的獨立服務，讓團隊能夠分別建置、部署和擴充各個元件。',
    'What are AI agent protocols?': '什麼是 AI 代理協定？',
    'AI agent protocols are rules that guide how AI agents communicate and work together. They define how messages are structured and exchanged, helping different agents understand each other, share information, and coordinate tasks across systems.':
      'AI 代理協定是一組指導 AI 代理通訊與協作的規則。它們定義訊息的結構與交換方式，協助不同代理相互理解、分享資訊，並跨系統協調任務。',
    'What is a security risk assessment?': '什麼是安全風險評估？',
    'Keep your software secure with security risk assessments.': '透過安全風險評估保障軟體安全。',
    'Application security testing': '應用程式安全性測試',
    'Application security testing (AST) is the process of making applications more resilient to security threats by evaluating the application to identify potential vulnerabilities that can be exploited. Although organizations have invested billions of dollars into application security, web applications are still vulnerable to a range of cyberattacks. To keep software safe, it’s important to use application security testing tools.':
      '應用程式安全性測試 (AST) 透過評估應用程式，識別可能遭利用的潛在弱點，進而提高應用程式抵禦安全威脅的能力。儘管組織已在應用程式安全性方面投入數十億美元，Web 應用程式仍然容易受到多種網路攻擊。若要確保軟體安全，使用應用程式安全性測試工具至關重要。',
    'What is Code Scanning?': '什麼是程式碼掃描？',
    'In the modern software development world, as attacks on applications are on the rise, ensuring code security is more important than ever. Code scanning is a powerful tool that helps developers identify vulnerabilities, improve code quality, and streamline development processes.':
      '在現代軟體開發領域，隨著針對應用程式的攻擊日益增加，確保程式碼安全比以往任何時候都更加重要。程式碼掃描是一種強大的工具，能夠協助開發者識別弱點、提高程式碼品質並簡化開發流程。',
    'What is software supply chain security?': '什麼是軟體供應鏈安全？',
    'Learn how software supply chain security helps organizations protect the safety, reliability, and integrity of their software supply chains from cybersecurity threats.':
      '瞭解軟體供應鏈安全如何協助組織保護其軟體供應鏈的安全性、可靠性和完整性，使其免受網路安全威脅。',
    'What are large language models (LLMs)?': '什麼是大型語言模型 (LLM)？',
    'A large language model (LLM) is an AI model that’s trained on vast amounts of text and code data to understand human language and to generate natural-language content.':
      '大型語言模型 (LLM) 是一種使用大量文字和程式碼資料訓練的 AI 模型，能夠理解人類語言並產生自然語言內容。',
    'What is software development?': '什麼是軟體開發？',
    'Software development is the process of designing, building and maintaining applications.':
      '軟體開發是設計、建置和維護應用程式的過程。',
    'DevOps is a software development culture and set of practices where development and IT operations work together, using shared tools and automation to release software faster and more reliably.':
      'DevOps 是一種軟體開發文化與實務，讓開發與 IT 維運團隊攜手合作，透過共用工具和自動化，更快速、可靠地發佈軟體。',
    'What is a DevOps engineer and what does a DevOps engineer do?': '什麼是 DevOps 工程師？DevOps 工程師負責什麼？',
    'A DevOps engineer optimizes an organization’s software delivery process to enable collaboration and innovation. Keep reading to learn more about what DevOps engineers do and what skills they rely on.':
      'DevOps 工程師最佳化組織的軟體交付流程，促進協作與創新。繼續閱讀，瞭解 DevOps 工程師的工作內容及所需技能。',
    'What is an SDK?': '什麼是 SDK？',
    'Discover what SDKs are, how they work, their purpose, benefits, common tools, and use cases. Get insights into how SDKs help streamline the development process and enhance application functionality.':
      '瞭解 SDK 的概念、運作方式、用途、優點、常用工具及使用情境。深入瞭解 SDK 如何簡化開發流程並增強應用程式功能。',
    'What Is Vibe Coding?': '什麼是氛圍程式設計？',
    'Vibe coding is an AI-assisted way to code using plain language prompts, allowing developers to build software faster and think more freely. Learn how vibe coding works and how to use it.':
      '氛圍程式設計是一種透過自然語言提示進行 AI 輔助程式設計的方式，讓開發者能更快地建置軟體，更自由地思考。瞭解氛圍程式設計的運作方式與使用方法。',
    'The fundamentals of continuous integration in DevOps': 'DevOps 中持續整合的基礎知識',
    'What is continuous integration in DevOps? Continuous integration (CI) is a foundational DevOps practice where development teams integrate code changes from multiple contributors into a shared repository.':
      '什麼是 DevOps 中的持續整合？持續整合 (CI) 是 DevOps 的基礎實務，開發團隊會將多位貢獻者的程式碼變更整合到共用儲存庫中。',
    'What is AI orchestration?': '什麼是 AI 協調？',
    'AI orchestration coordinates how models, agents, tools, and data work together, making complex workflows easier to run, trace, and debug.':
      'AI 協調統籌模型、代理、工具和資料之間的協作，讓複雜的工作流程更易於執行、追蹤和偵錯。',
    'What is Model Context Protocol (MCP)?': '什麼是模型脈絡通訊協定 (MCP)？',
    'Model Context Protocol (MCP) connects AI models to tools, data, and services in a standardized way, enabling AI systems to take controlled actions.':
      '模型脈絡通訊協定 (MCP) 以標準化方式將 AI 模型連接至工具、資料和服務，讓 AI 系統能夠執行受控操作。',
    'What is prompt engineering?': '什麼是提示工程？',
    'Prompt engineering is the practice of crafting effective instructions that guide AI models to produce accurate, useful results.':
      '提示工程是精心設計有效指令，引導 AI 模型產生準確、實用結果的實務。',
    'What is generative AI (GenAI)?': '什麼是生成式 AI (GenAI)？',
    'Generative AI creates new content—text, code, images, audio, and video—from existing data.':
      '生成式 AI 根據現有資料建立新內容，包括文字、程式碼、影像、音訊和影片。',
    'What is a Data Breach?': '什麼是資料外洩？',
    'Discover how data breaches occur, their impact on businesses, and the industries most at risk. Learn about common attack methods and tools and best practices for securing sensitive data.':
      '瞭解資料外洩的發生方式、對企業的影響，以及風險最高的產業。認識常見攻擊方法和工具，以及保護敏感資料的最佳做法。',
    'What is software architecture?': '什麼是軟體架構？',
    'Learn how software architecture helps developers build scalable, efficient systems using best practices, key components, and common styles and patterns.':
      '瞭解軟體架構如何透過最佳做法、關鍵元件及常見架構風格和模式，協助開發者建置可擴充且高效的系統。',
    'What is AIOps?': '什麼是 AIOps？',
    'AI for IT operations (AIOps) uses AI to help IT teams reduce downtime and scale operations.':
      '智慧 IT 維運 (AIOps) 使用 AI，協助 IT 團隊減少停機時間並擴大維運規模。',
    'What are neural networks?': '什麼是神經網路？',
    'Discover what neural networks are and why they’re critical to developing intelligent systems.':
      '瞭解神經網路是什麼，以及它們為何對開發智慧系統至關重要。',
    'What is technical debt?': '什麼是技術債務？',
    'Understand the impact of technical debt on software development. Learn how to manage and mitigate technical debt for long-term code quality and maintainability.':
      '瞭解技術債務對軟體開發的影響。學習如何管理和減輕技術債務，長期維持程式碼品質與可維護性。',
    'What is software testing?': '什麼是軟體測試？',
    'Software testing is the systematic process of evaluating and verifying software applications to ensure they function correctly and meet specific requirements.':
      '軟體測試是有系統地評估和驗證軟體應用程式的過程，確保應用程式正常運作並符合特定需求。',
    'What is software engineering?': '什麼是軟體工程？',
    'Software engineering is the job of designing, developing, testing, and maintaining software applications and systems.':
      '軟體工程是設計、開發、測試和維護軟體應用程式與系統的工作。',
    'What is the SDLC?': '什麼是 SDLC？',
    'Building great software is a big challenge, and development teams rely on the software development lifecycle (SDLC) to help them succeed.':
      '建置出色的軟體是一項重大挑戰，開發團隊仰賴軟體開發生命週期 (SDLC) 來協助他們取得成功。',
    'What is enterprise application development?': '什麼是企業應用程式開發？',
    'Enterprise application development is the process of creating customized software that helps entire organizations automate tasks, streamline workflows, and increase productivity and efficiency. Learn how it enables developers to optimize an organization’s existing technology and adapt to changing business needs.':
      '企業應用程式開發是建立客製化軟體的過程，協助整個組織自動執行工作、簡化工作流程，並提高生產力和效率。瞭解它如何讓開發者最佳化組織現有的技術，並因應不斷變化的業務需求。',
    'What is DevOps automation?': '什麼是 DevOps 自動化？',
    'DevOps automation is a modern approach to software development that uses tools and processes to automate tasks and streamline workflows. It brings together developers, IT operations, and security teams to help them collaborate effectively and deliver reliable software. With DevOps automation, organizations are able to handle repetitive tasks, optimize processes, and deploy applications to production faster.':
      'DevOps 自動化是一種現代軟體開發方法，使用工具和流程自動執行工作，並簡化工作流程。它讓開發者、IT 維運與安全團隊攜手合作，協助他們有效協作並交付可靠的軟體。透過 DevOps 自動化，組織能處理重複性工作、最佳化流程，並更快地將應用程式部署至正式環境。',
    'What is an enterprise application?': '什麼是企業應用程式？',
    'An enterprise application is specialized software that helps organizations integrate and automate their core processes, streamline workflows, improve efficiency, and gain valuable insight into their data and performance. Get an overview of enterprise applications and learn why they are important for managing specific operations.':
      '企業應用程式是一種專用軟體，協助組織整合並自動執行核心流程、簡化工作流程、提高效率，並從資料和績效中取得寶貴洞見。概覽企業應用程式，瞭解它們為何對管理特定業務運作至關重要。',
    'What is agile methodology?': '什麼是敏捷方法？',
    'Learn what agile is, its benefits, why it’s so popular, and how you can apply it in software development and other kinds of work.':
      '瞭解敏捷是什麼、有哪些優點、為何如此受歡迎，以及如何將其應用於軟體開發和其他類型的工作。',
    'What is a programming language?': '什麼是程式語言？',
    'At its core, a programming language is a set of instructions that enables humans to communicate with computers—using a series of symbols that serve as a bridge that allows humans to turn our ideas into instructions computers can understand. Like spoken languages, each language has its own unique syntax, structure, vocabulary, and even slang or shortcuts.':
      '從本質上來說，程式語言是一組讓人類能與電腦溝通的指令。它使用一系列符號作為橋樑，將我們的想法轉換成電腦能理解的指令。與口語一樣，每種程式語言都有其獨特的語法、結構、詞彙，甚至俚語或簡寫。',
    'What are code repositories?': '什麼是程式碼儲存庫？',
    'Ever wonder where all that code you write actually lives? Welcome to the world of code repositories.':
      '想過自己撰寫的程式碼究竟存放在哪裡嗎？歡迎來到程式碼儲存庫的世界。',
    'Regression Testing: Definition, Types, and Tools': '迴歸測試：定義、類型和工具',
    'Regression testing ensures that previously developed and tested software performs similarly after testers or developers change it. Get an overview of regression testing, explore its role in software development, and learn more about its importance for maintaining software stability.':
      '迴歸測試確保已開發並測試的軟體，在測試人員或開發者修改後，仍維持相近的運作表現。概覽迴歸測試，探索其在軟體開發中的角色，並進一步瞭解它對維持軟體穩定性的重要性。',
    'DevOps monitoring tools: Automating your DevOps monitoring processes': 'DevOps 監控工具：自動化 DevOps 監控流程',
    'At its core, DevOps is a fundamentally data-driven practice. The ability to continuously improve the code that drives a product comes from understanding how it performs, what risks it introduces, and where to find opportunities. Monitoring tools tap into each layer of a product’s technology stack to deliver the data to catch code errors early, improve operational efficiency, and respond rapidly to changes in usage.':
      '從本質上來說，DevOps 是一種以資料為驅動的實務。要持續改善支撐產品的程式碼，就需要瞭解程式碼的運作表現、引入的風險，以及改善機會所在。監控工具深入產品技術堆疊的每一層，提供所需資料，協助及早發現程式碼錯誤、提高維運效率，並快速回應使用情況的變化。',
    'What is Continuous Deployment?': '什麼是持續部署？',
    'One of the more advanced automation practices in DevOps. It requires rigorous testing, cross-team collaboration, advanced tools, and workflow processes throughout the design and development stages.':
      '這是 DevOps 中較為進階的自動化實務之一。它要求在整個設計與開發階段進行嚴格測試及跨團隊協作，並採用進階工具和工作流程。'
  }
} satisfies PageDictionary
