/** 2026-12-01 从 /resources/articles 的全部 8 个分页采集，仅含列表卡片标题、链接与摘要。 */
export const RESOURCE_ARTICLE_PAGES = [
  {
    page: 1,
    initialPath: '/resources/articles',
    articles: [
      {
        heading: 'What is static application security testing (SAST)?',
        path: '/resources/articles/what-is-sast',
        description:
          'SAST enables developers to uncover security threats earlier in the development process, thereby safeguarding an application’s successful deployment.'
      },
      {
        heading: 'What is a software bill of materials (SBOM)?',
        path: '/resources/articles/what-is-an-sbom-software-bill-of-materials',
        description: 'Software is built in layers. An SBOM shows what’s inside—so you can secure it.'
      },
      {
        heading: 'What is AI agent orchestration?',
        path: '/resources/articles/what-is-ai-agent-orchestration',
        description:
          'AI agent orchestration is the process of coordinating multiple autonomous AI agents to work together toward shared goals. It provides a control layer for managing execution, context, and collaboration across agents, ensuring tasks are completed efficiently, securely, and at scale. '
      },
      {
        heading: 'Application security posture management (ASPM)',
        path: '/resources/articles/application-security-posture-management',
        description:
          'Protecting against digital threats is as crucial as protecting physical assets. Just like a guard vigilantly protects a building from intruders, ASPM helps protect applications from digital threats, safeguarding them against cyber threats throughout their lifecycle. '
      },
      {
        heading: 'AI in Software Development',
        path: '/resources/articles/ai-in-software-development',
        description: 'Learn how AI supports every stage of software development and why it’s a powerful coding partner for developers.'
      },
      {
        heading: 'What is software composition analysis (SCA)?',
        path: '/resources/articles/what-is-software-composition-analysis',
        description:
          'Discover how software composition analysis (SCA) tools improve the security, quality, and efficiency of your open source software.'
      },
      {
        heading: 'SRE vs DevOps',
        path: '/resources/articles/sre-vs-devops',
        description:
          'DevOps and site reliability engineering (SRE) are practices that work together to help development teams build , implement, and optimize products. Together they help people work toward a common goal by managing different development processes. Owning different parts of the process means there are differences in the way they operate, provide support, and utilize tools.'
      },
      {
        heading: 'An introduction to innersource',
        path: '/resources/articles/innersource',
        description:
          'Organizations worldwide are incorporating open source methodologies into the way they build and ship their own software.'
      },
      {
        heading: 'What are Generative AI Models?',
        path: '/resources/articles/what-are-generative-ai-models',
        description: 'Learn how generative AI models help businesses succeed.'
      },
      {
        heading: 'What is a DevOps pipeline? A complete guide',
        path: '/resources/articles/pipeline',
        description:
          'A DevOps pipeline combines processes, tooling, and automation to enable organizations and software teams to build, test, and deliver high-quality software quickly to end users.\n'
      },
      {
        heading: 'What is a CLI (command-line interface)?',
        path: '/resources/articles/what-is-a-cli',
        description: 'Learn how CLIs streamline tasks, automate workflows, and boost precision in your work.'
      },
      {
        heading: 'What is Agentic AI?',
        path: '/resources/articles/what-is-agentic-ai',
        description: 'Discover how agentic AI helps software development teams increase productivity and focus on more strategic tasks. '
      }
    ]
  },
  {
    page: 2,
    initialPath: '/resources/articles?page=2',
    articles: [
      {
        heading: 'What is CI/CD?',
        path: '/resources/articles/ci-cd',
        description: 'Building automated workflows for faster releases'
      },
      {
        heading: 'What is workflow orchestration? ',
        path: '/resources/articles/what-is-workflow-orchestration',
        description:
          'Workflow orchestration is the practice of coordinating multiple automated tasks across systems so they run efficiently and in the correct order. It provides visibility, reliability, and control to a complete, end‑to‑end process. '
      },
      {
        heading: 'What is Open Source Software (OSS)?',
        path: '/resources/articles/what-is-open-source-software',
        description:
          'Open source software (OSS) refers to software that features freely available source code, which users may view, modify, adopt, and share for both commercial and noncommercial purposes.'
      },
      {
        heading: 'What is Deep Learning?',
        path: '/resources/articles/what-is-deep-learning',
        description: 'Discover how deep learning works, why it matters, and where it’s going next. '
      },
      {
        heading: 'What is an integrated development environment (IDE)?',
        path: '/resources/articles/what-is-an-ide',
        description: 'Uncover how IDEs help streamline software development and accelerate software delivery.'
      },
      {
        heading: 'What is an API?',
        path: '/resources/articles/what-is-an-api',
        description:
          'An API (application programming interface) is a defined set of rules that allows one piece of software to request data or actions from another. It specifies how requests are made, what information is exchanged, and how responses are returned, so systems can interact without exposing their internal code.'
      },
      {
        heading: 'What is risk-based vulnerability management (RBVM)? ',
        path: '/resources/articles/what-is-risk-based-vulnerability-management',
        description:
          'Discover how risk-based vulnerability management (RBVM) helps organizations focus on the most critical security risks to optimize protection and allocate resources effectively. '
      },
      {
        heading: 'What is the DevOps Model? Exploring foundational practices in DevOps',
        path: '/resources/articles/devops-model',
        description:
          'DevOps helps teams ship high-quality products faster by reducing the friction between writing, testing, and deploying code. GitHub offers a holistic platform designed to help organizations successfully adopt DevOps, making it easier to continuously ship and improve software.'
      },
      {
        heading: 'What are AI agents?',
        path: '/resources/articles/what-are-ai-agents',
        description:
          'AI agents transform software development by automating workflows and enhancing security. Explore the different types of AI agents and get a glimpse into the future of AI in development and security.'
      },
      {
        heading: 'How to accelerate innovation with innersource',
        path: '/resources/articles/accelerate-innovation-with-innersource',
        description:
          'Not all software can be open source, but nearly any project can benefit from the collaborative processes pioneered by the open source community. Organizations around the world are accelerating their development cycles and tapping into new wells of innovation within their companies through "innersource" projects that share code and resources internally, enabling cross-team collaboration and contributions. Drawing on the experiences of companies ranging from 3M and Ford to Postmates and Spotify, this ebook explores the ways your development team can benefit from innersource best practices.\n'
      },
      {
        heading: 'What is Unsupervised Learning?',
        path: '/resources/articles/what-is-unsupervised-learning',
        description: 'Unsupervised learning finds patterns in unlabeled data, making sense of complex datasets.'
      },
      {
        heading: 'What is threat modeling?',
        path: '/resources/articles/what-is-threat-modeling',
        description:
          'Threat modeling is a structured approach to identifying, analyzing, and mitigating security risks in software applications and IT systems before they become vulnerabilities.'
      }
    ]
  },
  {
    page: 3,
    initialPath: '/resources/articles?page=3',
    articles: [
      {
        heading: 'What is shift left?',
        path: '/resources/articles/what-is-shift-left-testing',
        description:
          'Shift left is a pivotal practice in software development that reduces costs, drives efficiency, and strengthens application security across the software development lifecycle. Discover how this approach helps teams find and fix software issues early, accelerating development, and improving software quality. '
      },
      {
        heading: 'What is security testing?',
        path: '/resources/articles/what-is-security-testing',
        description:
          'Read this guide to learn about the types of security testing along with best practices and trends for greater software security. You’ll explore the role of automated security testing tools, including AI-powered tools, and see the importance of incorporating security testing into every phase of software development.'
      },
      {
        heading: 'What is Infrastructure as Code (IaC)?',
        path: '/resources/articles/what-is-infrastructure-as-code',
        description: 'Treat servers like code and turn deployment chaos into predictable, automated precision.'
      },
      {
        heading: 'What is open source AI?',
        path: '/resources/articles/what-is-open-source-ai',
        description: 'Open source AI offers more control, clarity, and room to build the way you want.'
      },
      {
        heading: 'What are AI models?',
        path: '/resources/articles/what-are-ai-models',
        description: 'Learn how AI models work and how they can help your org.'
      },
      {
        heading: 'Tools and techniques for effective code documentation',
        path: '/resources/articles/tools-and-techniques-for-effective-code-documentation',
        description:
          'Get a comprehensive overview of code documentation and learn why it’s essential for delivering quality software. Gain valuable insights into best practices, strategies, and tools for well-documented code, including how AI helps developers write code documentation more efficiently.'
      },
      {
        heading: 'AI Code Reviews',
        path: '/resources/articles/ai-code-reviews',
        description:
          'Code quality and security are paramount in software development, which is why code reviews are such an important step in the development lifecycle. This step can be be time-consuming and tedious—until now.'
      },
      {
        heading: 'What is runtime application self-protection (RASP)?',
        path: '/resources/articles/what-is-rasp',
        description:
          'Learn how runtime application self-protection (RASP) safeguards software applications against runtime attacks. Explore the features and benefits of RASP and how it complements other solutions to enhance application security.'
      },
      {
        heading: 'Mobile application security',
        path: '/resources/articles/mobile-application-security',
        description:
          'Mobile application security safeguards against threats like reverse engineering attacks, tampering, malware, and data theft. Security breaches risk financial loss and damage to brand credibility. To get the most out of mobile application security, it’s important to understand how it works and how to implement best practices.'
      },
      {
        heading: 'What is fuzzing and fuzz testing?',
        path: '/resources/articles/what-is-fuzz-testing',
        description:
          'Learn how to detect software flaws and security vulnerabilities with fuzzing. Explore fuzz testing techniques, strategies, and best practices you can apply to your software development lifecycle. '
      },
      {
        heading: 'Dynamic application security testing (DAST)',
        path: '/resources/articles/what-is-dast',
        description:
          'Dynamic application security testing (DAST) is a method of testing the security of an application while it’s running. DAST tools test web applications during their operating states to find security vulnerabilities using simulated attacks, such as SQL injection, cross-site scripting, and insecure server configuration. This application security (AppSec) testing type mimics a malicious hacker to find security issues in the running application, so developers can fix them before the application is deployed to the public.'
      },
      {
        heading: 'What is Cross-Site Scripting (XSS)',
        path: '/resources/articles/what-is-cross-site-scripting',
        description:
          'Cross-site scripting (XSS) is a persistent threat to web security. Understanding its types, mechanics, and impact is key to adopting effective prevention strategies.'
      }
    ]
  },
  {
    page: 4,
    initialPath: '/resources/articles?page=4',
    articles: [
      {
        heading: 'What is Natural language processing (NLP)?',
        path: '/resources/articles/natural-language-processing',
        description: "Learn what natural language processing (NLP) is and why it's becoming an indispensable technology for developers."
      },
      {
        heading: 'What is containerization?',
        path: '/resources/articles/containerization',
        description:
          'When it’s successfully implemented, DevOps can transform software reliability by making the software development lifecycle (SDLC) more predictable through a combination of automation and cultural practices that favor deep collaboration and incremental releases. With less chance for variation, fewer code-related issues make it to production.\n'
      },
      {
        heading: 'What is vulnerability scanning?',
        path: '/resources/articles/what-is-vulnerability-scanning',
        description:
          'Vulnerability scanning is a proactive security assessment process that’s used to identify security weaknesses and vulnerabilities within software applications, networks, or systems. Vulnerability scanners are software applications that automatically scan and assess various aspects of systems, devices, code, configurations, and dependencies connected to a network, as well as operating systems running on those devices and related attributes like user accounts and permissions, services, and open ports.'
      },
      {
        heading: 'What is Version Control?',
        path: '/resources/articles/what-is-version-control',
        description:
          'Learn how version control systems and software help track changes, support collaboration, and ensure code integrity throughout the development process.'
      },
      {
        heading: 'What is secret scanning?',
        path: '/resources/articles/what-is-secret-scanning',
        description:
          "In today's digital landscape, protecting sensitive information is crucial for maintaining the integrity and security of an organization’s software systems."
      },
      {
        heading: 'What is Platform engineering?',
        path: '/resources/articles/what-is-platform-engineering',
        description:
          'Learn what platform engineering is and how it empowers developers by creating internal developer platforms, improving workflows, and reducing operational bottlenecks. Explore the benefits for developers and IT managers alike.'
      },
      {
        heading: 'What Is Incident Response?',
        path: '/resources/articles/what-is-incident-response',
        description:
          'In today’s evolving threat landscape, a robust incident response plan is essential to minimize damage, protect sensitive data, and ensure business continuity.'
      },
      {
        heading: 'What is DevSecOps?',
        path: '/resources/articles/what-is-devsecops',
        description:
          'DevSecOps blends development, security, and operations into a unified approach that empowers teams to deliver secure, high-quality software at speed. By fostering a culture of shared responsibility and integrating automated security checks into the development lifecycle, DevSecOps helps catch vulnerabilities early without slowing innovation.'
      },
      {
        heading: 'What is cloud native?',
        path: '/resources/articles/what-is-cloud-native',
        description:
          'Cloud native is an approach to designing and building applications for dynamic cloud environments. By prioritizing rapid development and frequent updates, organizations are able to innovate faster and reduce operational complexity. '
      },
      {
        heading: 'What is application modernization?',
        path: '/resources/articles/what-is-application-modernization',
        description: 'Boost performance, strengthen security, and help developers ship faster by modernizing legacy systems. '
      },
      {
        heading: 'What is application security and how does it work?',
        path: '/resources/articles/what-is-application-security',
        description:
          'Application security, sometimes shortened to AppSec, refers to the security measures used to protect software from unauthorized access, use, disclosure, disruption, modification, or destruction. The practice of AppSec implements safeguards and controls to protect software from cyberthreats, and to ensure the confidentiality, integrity, and availability of the application and its data.'
      },
      {
        heading: 'How to improve code with code reviews',
        path: '/resources/articles/how-to-improve-code-with-code-reviews',
        description:
          'Learn about code reviews and gain insights into how they’re essential to increasing code quality. See how code review tools, including AI-powered tools, help development teams streamline the code review process, identify issues, and help developers ship great software faster.'
      }
    ]
  },
  {
    page: 5,
    initialPath: '/resources/articles?page=5',
    articles: [
      {
        heading: 'Machine Learning (ML) in Software Development',
        path: '/resources/articles/machine-learning-in-software-development',
        description:
          'Discover how machine learning (ML) is used in software development to optimize workflows and improve user experiences. Gain insights from real-world examples, learn how developers are integrating ML models into existing pipelines, and explore the future potential of ML in software development.'
      },
      {
        heading: 'What is AI code generation?',
        path: '/resources/articles/what-is-ai-code-generation',
        description:
          'AI code generation uses machine learning models to write code from input that describes what the code should do, and the models provide context-based code suggestions along the way. AI generated code isn’t always perfect, but it often gives developers a suitable starting point for writing code quickly and efficiently.'
      },
      {
        heading: 'What are multi-agent systems?',
        path: '/resources/articles/what-are-multi-agent-systems',
        description:
          'Multi-agent systems carry out complex, multistep tasks by coordinating the actions of two or more agents. Discover how they work and how to build and use them.'
      },
      {
        heading: 'AI coding tools for beginner and expert coders',
        path: '/resources/articles/ai-coding-tools',
        description: 'How beginner and expert coders use AI coding tools to code faster and ship great software.'
      },
      {
        heading: 'What is retrieval-augmented generation (RAG)?',
        path: '/resources/articles/software-development-with-retrieval-augmentation-generation-rag',
        description:
          'AI often struggles with knowledge gaps and factual errors. Learn how retrieval-augmented generation (RAG) helps solve this.'
      },
      {
        heading: 'What are microservices?',
        path: '/resources/articles/what-are-microservices',
        description:
          'Microservices break applications into independent services that work together, enabling teams to build, deploy, and scale components separately.'
      },
      {
        heading: 'What are AI agent protocols?',
        path: '/resources/articles/what-are-ai-agent-protocols',
        description:
          'AI agent protocols are rules that guide how AI agents communicate and work together. They define how messages are structured and exchanged, helping different agents understand each other, share information, and coordinate tasks across systems.'
      },
      {
        heading: 'What is a security risk assessment?',
        path: '/resources/articles/what-is-a-security-risk-assessment',
        description: 'Keep your software secure with security risk assessments. '
      },
      {
        heading: 'Application security testing',
        path: '/resources/articles/application-security-testing',
        description:
          'Application security testing (AST) is the process of making applications more resilient to security threats by evaluating the application to identify potential vulnerabilities that can be exploited. Although organizations have invested billions of dollars into application security, web applications are still vulnerable to a range of cyberattacks. To keep software safe, it’s important to use application security testing tools.'
      },
      {
        heading: 'What is Code Scanning?',
        path: '/resources/articles/what-is-code-scanning',
        description:
          'In the modern software development world, as attacks on applications are on the rise, ensuring code security is more important than ever. Code scanning is a powerful tool that helps developers identify vulnerabilities, improve code quality, and streamline development processes. '
      },
      {
        heading: 'What is software supply chain security?',
        path: '/resources/articles/what-is-software-supply-chain-security',
        description:
          'Learn how software supply chain security helps organizations protect the safety, reliability, and integrity of their software supply chains from cybersecurity threats.'
      },
      {
        heading: 'What are large language models (LLMs)? ',
        path: '/resources/articles/what-are-llms',
        description:
          'A large language model (LLM) is an AI model that’s trained on vast amounts of text and code data to understand human language and to generate natural-language content. '
      }
    ]
  },
  {
    page: 6,
    initialPath: '/resources/articles?page=6',
    articles: [
      {
        heading: 'What is software development?',
        path: '/resources/articles/what-is-software-development',
        description: 'Software development is the process of designing, building and maintaining applications.'
      },
      {
        heading: 'What is DevOps?',
        path: '/resources/articles/what-is-devops',
        description:
          'DevOps is a software development culture and set of practices where development and IT operations work together, using shared tools and automation to release software faster and more reliably.'
      },
      {
        heading: 'What is a DevOps engineer and what does a DevOps engineer do?',
        path: '/resources/articles/what-is-a-devops-engineer',
        description:
          'A DevOps engineer optimizes an organization’s software delivery process to enable collaboration and innovation. Keep reading to learn more about what DevOps engineers do and what skills they rely on.'
      },
      {
        heading: 'What is an SDK?',
        path: '/resources/articles/what-is-an-sdk',
        description:
          'Discover what SDKs are, how they work, their purpose, benefits, common tools, and use cases. Get insights into how SDKs help streamline the development process and enhance application functionality. '
      },
      {
        heading: 'What Is Vibe Coding?',
        path: '/resources/articles/what-is-vibe-coding',
        description:
          'Vibe coding is an AI-assisted way to code using plain language prompts, allowing developers to build software faster and think more freely. Learn how vibe coding works and how to use it. '
      },
      {
        heading: 'The fundamentals of continuous integration in DevOps',
        path: '/resources/articles/continuous-integration',
        description:
          'What is continuous integration in DevOps? Continuous integration (CI) is a foundational DevOps practice where development teams integrate code changes from multiple contributors into a shared repository. '
      },
      {
        heading: 'What is AI orchestration?  ',
        path: '/resources/articles/what-is-ai-orchestration',
        description:
          'AI orchestration coordinates how models, agents, tools, and data work together, making complex workflows easier to run, trace, and debug. '
      },
      {
        heading: 'What is Model Context Protocol (MCP)? ',
        path: '/resources/articles/what-is-mcp-model-context-protocol',
        description:
          'Model Context Protocol (MCP) connects AI models to tools, data, and services in a standardized way, enabling AI systems to take controlled actions. '
      },
      {
        heading: 'What is prompt engineering?',
        path: '/resources/articles/what-is-prompt-engineering',
        description:
          'Prompt engineering is the practice of crafting effective instructions that guide AI models to produce accurate, useful results. '
      },
      {
        heading: 'What is generative AI (GenAI)?',
        path: '/resources/articles/what-is-generative-ai-genai',
        description: 'Generative AI creates new content—text, code, images, audio, and video—from existing data.'
      },
      {
        heading: 'What is a Data Breach?',
        path: '/resources/articles/what-is-a-data-breach',
        description:
          'Discover how data breaches occur, their impact on businesses, and the industries most at risk. Learn about common attack methods and tools and best practices for securing sensitive data.'
      },
      {
        heading: 'What is software architecture?',
        path: '/resources/articles/what-is-software-architecture',
        description:
          'Learn how software architecture helps developers build scalable, efficient systems using best practices, key components, and common styles and patterns.'
      }
    ]
  },
  {
    page: 7,
    initialPath: '/resources/articles?page=7',
    articles: [
      {
        heading: 'What is AIOps?',
        path: '/resources/articles/what-is-aiops',
        description: 'AI for IT operations (AIOps) uses AI to help IT teams reduce downtime and scale operations.'
      },
      {
        heading: 'What are neural networks?',
        path: '/resources/articles/what-are-neural-networks',
        description: 'Discover what neural networks are and why they’re critical to developing intelligent systems.'
      },
      {
        heading: 'What is technical debt?',
        path: '/resources/articles/what-is-technical-debt',
        description:
          'Understand the impact of technical debt on software development. Learn how to manage and mitigate technical debt for long-term code quality and maintainability.'
      },
      {
        heading: 'What is software testing?',
        path: '/resources/articles/what-is-software-testing',
        description:
          'Software testing is the systematic process of evaluating and verifying software applications to ensure they function correctly and meet specific requirements.'
      },
      {
        heading: 'What is software engineering?',
        path: '/resources/articles/what-is-software-engineering',
        description: 'Software engineering is the job of designing, developing, testing, and maintaining software applications and systems.'
      },
      {
        heading: 'What is the SDLC?',
        path: '/resources/articles/what-is-sdlc',
        description:
          'Building great software is a big challenge, and development teams rely on the software development lifecycle (SDLC) to help them succeed.'
      },
      {
        heading: 'What is enterprise application development?',
        path: '/resources/articles/what-is-enterprise-application-development',
        description:
          'Enterprise application development is the process of creating customized software that helps entire organizations automate tasks, streamline workflows, and increase productivity and efficiency. Learn how it enables developers to optimize an organization’s existing technology and adapt to changing business needs.'
      },
      {
        heading: 'What is DevOps automation?',
        path: '/resources/articles/what-is-devops-automation',
        description:
          'DevOps automation is a modern approach to software development that uses tools and processes to automate tasks and streamline workflows. It brings together developers, IT operations, and security teams to help them collaborate effectively and deliver reliable software. With DevOps automation, organizations are able to handle repetitive tasks, optimize processes, and deploy applications to production faster.'
      },
      {
        heading: 'What is an enterprise application?',
        path: '/resources/articles/what-is-an-enterprise-application',
        description:
          'An enterprise application is specialized software that helps organizations integrate and automate their core processes, streamline workflows, improve efficiency, and gain valuable insight into their data and performance. Get an overview of enterprise applications and learn why they are important for managing specific operations.'
      },
      {
        heading: 'What is agile methodology?',
        path: '/resources/articles/what-is-agile-methodology',
        description:
          'Learn what agile is, its benefits, why it’s so popular, and how you can apply it in software development and other kinds of work.'
      },
      {
        heading: 'What is a programming language?',
        path: '/resources/articles/what-is-a-programming-language',
        description:
          'At its core, a programming language is a set of instructions that enables humans to communicate with computers—using a series of symbols that serve as a bridge that allows humans to turn our ideas into instructions computers can understand. Like spoken languages, each language has its own unique syntax, structure, vocabulary, and even slang or shortcuts.'
      },
      {
        heading: 'What are code repositories?',
        path: '/resources/articles/what-are-code-repositories',
        description: 'Ever wonder where all that code you write actually lives? Welcome to the world of code repositories.'
      }
    ]
  },
  {
    page: 8,
    initialPath: '/resources/articles?page=8',
    articles: [
      {
        heading: 'Regression Testing: Definition, Types, and Tools',
        path: '/resources/articles/regression-testing-definition-types-and-tools',
        description:
          'Regression testing ensures that previously developed and tested software performs similarly after testers or developers change it. Get an overview of regression testing, explore its role in software development, and learn more about its importance for maintaining software stability.'
      },
      {
        heading: 'DevOps monitoring tools: Automating your DevOps monitoring processes',
        path: '/resources/articles/monitoring-tools',
        description:
          'At its core, DevOps is a fundamentally data-driven practice. The ability to continuously improve the code that drives a product comes from understanding how it performs, what risks it introduces, and where to find opportunities. Monitoring tools tap into each layer of a product’s technology stack to deliver the data to catch code errors early, improve operational efficiency, and respond rapidly to changes in usage.\n'
      },
      {
        heading: 'What is Continuous Deployment?',
        path: '/resources/articles/continuous-deployment',
        description:
          'One of the more advanced automation practices in DevOps. It requires rigorous testing, cross-team collaboration, advanced tools, and workflow processes throughout the design and development stages.'
      }
    ]
  }
] as const
