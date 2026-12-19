import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createMatcher, normalizeText } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { settle } from '../core/helpers'

/** 2026-12-01 采集的全部分页卡片；只保留可见文案、链接和原有卡片层级。 */
const WHITEPAPER_PAGES = [
  {
    page: 1,
    cards: [
      [
        'https://github.com/resources/whitepapers/gartner-magic-quadrant-for-enterprise-ai-coding-agents',
        'GitHub recognized as a Leader by 2026 Gartner® Magic Quadrant™ for Enterprise AI Coding Agents',
        'Learn why Gartner positioned GitHub as a Leader in the Magic Quadrant™ for Enterprise AI Coding Agents for the third year in a row — and highest in Ability to Execute.',
        'Whitepaper'
      ],
      [
        'https://github.com/resources/whitepapers/gartner-magic-quadrant-and-critical-capabilities-for-ai-code-assistants',
        'GitHub recognized as a Leader by 2026 Gartner® Magic Quadrant™ for Enterprise AI Coding Agents',
        'Learn why Gartner positioned GitHub as a Leader in the Magic Quadrant™ for Enterprise AI Coding Agents for the third year in a row — and highest in Ability to Execute.',
        'Whitepaper'
      ],
      [
        'https://github.com/resources/whitepapers/how-to-secure-software-delivery-in-the-age-of-ai',
        'How to bolster security to keep pace with AI-driven development',
        'Learn how leading security and engineering teams are closing the gap between vulnerabilities found and vulnerabilities fixed without slowing delivery, plus practical strategies for navigating AI development at scale.',
        'Ebook'
      ],
      [
        'https://github.com/resources/whitepapers/how-to-orchestrate-ai-agents',
        'How to orchestrate AI agents',
        'AI agents are shifting from synchronous support tools to autonomous contributors that can refactor code, generate tests, and run maintenance work asynchronously. But once teams adopt parallel, multi-agent workflows, constraints change: preventing drift, duplicated effort, merge conflicts, and inconsistent architectural decisions becomes the real work.',
        'Ebook'
      ],
      [
        'https://github.com/resources/whitepapers/github-copilot-hackathon-playbook',
        'Run high-impact hackathons with GitHub Copilot',
        'Plan and run internal hackathons that deliver real outcomes. This playbook gives you a clear, step-by-step framework to help your teams build useful projects, learn faster, and drive innovation with GitHub Copilot.',
        'Ebook'
      ],
      [
        'https://github.com/resources/whitepapers/making-ai-work-at-scale-for-engineering-teams',
        'Making AI work at scale for Engineering teams',
        'Why a unified platform outperforms fragmented tools',
        'Ebook'
      ],
      [
        'https://github.com/resources/whitepapers/ai-driven-application-modernization',
        'AI-driven application modernization',
        'Rewrite your modernization approach, not your code',
        'Ebook'
      ],
      [
        'https://github.com/resources/whitepapers/how-to-capture-ai-driven-productivity-gains-across-the-sdlc',
        'How to Capture AI-Driven Productivity Gains Across the SDLC',
        'Discover the Gartner® roadmap for achieving 25% to 30% productivity gains by applying AI across the entire software development lifecycle.',
        'Whitepaper'
      ],
      [
        'https://github.com/resources/whitepapers/solutions-for-government',
        'Balancing Innovation with Governance: A Roadmap for AI-Powered Government',
        'This whitepaper provides a clear roadmap for navigating this new landscape, showing how GitHub’s AI-powered platform can empower your teams and strengthen governance.',
        'Ebook'
      ],
      [
        'https://github.com/resources/whitepapers/agentic-ai-security-and-devops',
        'Agentic AI, Security, and DevOps: Meet GitHub',
        'Explore strategies on how to use GitHub tools to help your teams be more productive, efficient, and happy at work.',
        'Ebook'
      ],
      [
        'https://github.com/resources/whitepapers/forrester',
        'Unlock 376% ROI with GitHub Enterprise Cloud',
        'Read the full Forrester TEI study and use the interactive ROI calculator to model results for your organization.',
        'Whitepaper'
      ],
      [
        'https://github.com/resources/whitepapers/forrester-industry-spotlight-github-advanced-security',
        'Turn developer workflows into a security powerhouse with GitHub',
        'The Forrester Industry Spotlight on GitHub Advanced Security shows how enterprises achieve measurable gains in security efficiency, risk reduction, and developer productivity.',
        'Whitepaper'
      ]
    ]
  },
  {
    page: 2,
    cards: [
      [
        'https://github.com/resources/whitepapers/how-agentic-ai-is-accelerating-devops',
        'How agentic AI is accelerating DevOps',
        'Discover what AI agents can really do for your organization — and how they’re already reshaping the way software gets built.',
        'Ebook'
      ],
      [
        'https://github.com/resources/whitepapers/idc-marketscape-ai-coding-software-engineering-2025',
        'GitHub recognized as a Leader by IDC MarketScape',
        'GitHub was named a Leader in the IDC MarketScape for AI Coding and Software Engineering Technologies.',
        'Whitepaper'
      ],
      [
        'https://github.com/resources/whitepapers/enterprise-octoverse',
        'Engineering leadership in the age of AI: Insights from GitHub',
        'What GitHub data reveals as the top priorities for modern engineering teams.',
        'Ebook'
      ],
      [
        'https://github.com/resources/whitepapers/training-and-onboarding-developers-on-github-copilot',
        'Training and onboarding developers on GitHub Copilot',
        'Developers work alongside Copilot to write code, generate tests, fix bugs, create documentation, and much more. To fully realize Copilot’s potential, entire teams, not just individual developers, must adopt new skills. While Copilot may be a tool like any other, generative AI presents unique adoption challenges that require specific solutions.',
        'Whitepaper'
      ],
      [
        'https://github.com/resources/whitepapers/ai-powered-devops-with-github-and-azure',
        'AI-powered DevOps with GitHub and Azure',
        'Boost the productivity and time to value of your DevOps practice with the integrated AI and security capabilities of the GitHub platform with Azure integration.',
        'Whitepaper'
      ],
      [
        'https://github.com/resources/whitepapers/6-devops-pitfalls',
        '6 common pitfalls for DevOps teams and how to avoid them',
        'DevOps is a transformative practice—and not only because it helps to build better software. It also aligns teams, from IT to engineering to security, removing siloed workstreams and promoting collaboration. As great as this sounds, pulling together your DevOps processes and tools requires some practice to make your strategy perfect.',
        'Ebook'
      ],
      [
        'https://github.com/resources/whitepapers/engineering-leaders-guide-to-ai',
        'The engineering leader’s guide to AI',
        'AI coding is here. Developers have embraced it and already use various tools for AI code generation to augment their coding capabilities and offload some of their more mundane tasks.',
        'Ebook'
      ],
      [
        'https://github.com/resources/whitepapers/secret-scanning-a-key-to-your-cybersecurity-strategy',
        'Detecting and Preventing Secret Leaks in Code',
        'In today’s interconnected digital landscape, safeguarding access to systems and sensitive data is more critical—and more challenging—than ever. With the increasing footprint of code and rapid software development cycles, malicious actors have an expanding array of opportunities to exploit vulnerabilities.',
        'Ebook'
      ],
      [
        'https://github.com/resources/whitepapers/enhancing-customer-support-with-ai',
        'GitHub case study: Enhancing customer support with AI',
        "GitHub Copilot empowers engineers to help their organizations achieve better business outcomes for their customers. But AI doesn't simply help engineers do the same work more quickly; it can help them get to places they haven't been able to get to before! We're excited to share how our GitHub customer success team has been using AI to better serve our customers.",
        'Ebook'
      ],
      [
        'https://github.com/resources/whitepapers/what-ai-means-for-the-future-of-devops',
        'What AI Means for the Future of DevOps',
        "Harnessing AI's full potential isn't just about boosting productivity in isolated phases—it's about driving real organizational value across the entire software development lifecycle.",
        'Ebook'
      ],
      [
        'https://github.com/resources/whitepapers/secure-your-code',
        'Go beyond code scanning with AI-powered AppSec',
        "Under pressure to ship and meet business demands, development teams often introduce more security vulnerabilities to code than they fix. In other words, they're racking up security and technical debt. It's a difficult cycle to break.",
        'Whitepaper'
      ],
      [
        'https://github.com/resources/whitepapers/scaling-github-copilot-across-your-organization',
        'Taking GitHub Copilot to the stars, not just the skies',
        'Embarking on a successful GitHub Copilot launch requires meticulous planning and execution.',
        'Ebook'
      ]
    ]
  },
  {
    page: 3,
    cards: [
      [
        'https://github.com/resources/whitepapers/5-devops-tips-to-help-teams-deliver-software-at-scale',
        '5 DevOps tips to help teams deliver software at scale',
        'There are real-world challenges for organizations seeking success in DevOps. In this info sheet, explore 5 DevOps tips to help teams deliver software at scale.',
        'Ebook'
      ],
      [
        'https://github.com/resources/whitepapers/gartner-ai-will-not-replace-software-engineers',
        'AI Will Not Replace Software Engineers (and May, in Fact, Require More)',
        'Explore the current and future impact of AI on developers and see why humans will always be essential to delivering innovative software in this report.',
        'Whitepaper'
      ],
      [
        'https://github.com/resources/whitepapers/modernizing-cobol-with-github-copilot',
        'Modernizing COBOL with GitHub Copilot',
        "Explore how GitHub Copilot can transform your legacy systems. Discover the best practices we've developed to help leading organizations achieve smoother migrations and revitalize their COBOL codebase.",
        'Ebook'
      ],
      [
        'https://github.com/resources/whitepapers/how-the-c-suite-can-lead-ai-innovation',
        'Leading with AI: How the C-Suite can drive innovation with GitHub Copilot',
        'In the age of AI, organisations have the potential to fuel growth, drive innovation and stay ahead of the competition faster than ever.',
        'Whitepaper'
      ],
      [
        'https://github.com/resources/whitepapers/ai-powered-devsecops-checklist',
        'A checklist for AI-powered DevSecOps',
        'Learn how to integrate intelligent tools into your developer workflows to catch vulnerabilities earlier, reduce response times from months to minutes, and shift from reactive to proactive security management.',
        'Ebook'
      ],
      [
        'https://github.com/resources/whitepapers/how-enterprise-engineering-teams-can-successfully-adopt-ai',
        'How enterprise engineering teams can successfully adopt AI',
        'Learn how to bring AI to your engineering teams and maximize the value that you get from it.',
        'Ebook'
      ],
      [
        'https://github.com/resources/whitepapers/the-enterprise-guide-to-ai-powered-devsecops',
        'The enterprise guide to AI-powered DevSecOps',
        'DevSecOps is an approach to software development that integrates security throughout the software development life cycle (SDLC). In this guide, we’ll share core challenges when it comes to implementing DevSecOps, and how you can start addressing them with AI and automation.',
        'Whitepaper'
      ],
      [
        'https://github.com/resources/whitepapers/increasing-collaborative-development-with-ai',
        'Increasing collaborative development with AI',
        'Breaking down barriers to help internal development teams discover, understand, and reuse existing code—instead of building from scratch—is challenging.',
        'Ebook'
      ],
      [
        'https://github.com/resources/whitepapers/forrester-industry-spotlight-automotive',
        'GitHub TEI Spotlight for automotive industry',
        'An increased number of automotive organizations are becoming software companies and thus are pressured to produce secure code.',
        'Whitepaper'
      ],
      [
        'https://github.com/resources/whitepapers/forrester-industry-spotlight-financial-sector',
        'GitHub TEI Spotlight for the financial sector',
        'The Benefits of Producing Secure Code That Meets Auditing Requirements in Financial Services Organizations',
        'Whitepaper'
      ],
      [
        'https://github.com/resources/whitepapers/governance',
        'The enterprise guide to end-to-end CI/CD governance',
        'A complete guide on how to build governance and security into enterprise CI/CD pipelines.',
        'Whitepaper'
      ],
      [
        'https://github.com/resources/whitepapers/build-your-devops-practice-on-github',
        'Defining DevOps: Build Your DevOps Practice on GitHub',
        'GitHub is an integrated platform that takes companies from idea to planning to production, combining a focused developer experience with powerful, fully managed development, automation, and test infrastructure.',
        'Whitepaper'
      ]
    ]
  },
  {
    page: 4,
    cards: [
      [
        'https://github.com/resources/whitepapers/github-productivity-guide',
        'How to increase developer productivity',
        'From enabling better collaboration to adopting code reuse and automation, download this eBook to learn how to unblock developers — empowering them to get more work done and enjoy the process.',
        'Whitepaper'
      ],
      [
        'https://github.com/resources/whitepapers/results-index-for-devops-platforms',
        'G2 Results Index Report for DevOps platforms',
        'See how GitHub became the top-ranked DevOps platform based on reviews by G2 users— get the latest Results Index for DevOps Platforms.',
        'Ebook'
      ],
      [
        'https://github.com/resources/whitepapers/g2-grid-report-for-devops-platforms',
        'G2 Grid® Report for DevOps Platforms',
        'Read the Grid® Report for DevOps Platforms to see why 99% of users rated GitHub 4 or 5 stars in satisfaction ratings and 94% of users said they’re likely to recommend GitHub for DevOps.',
        'Whitepaper'
      ],
      [
        'https://github.com/resources/whitepapers/six-tips-faster-software-delivery',
        '6 DevOps tips to help engineering leaders deliver software at scale',
        'Learn how to deliver high-quality, secure software faster with six actionable DevOps tips drawn from high-performing enterprise companies.',
        'Ebook'
      ],
      [
        'https://github.com/resources/whitepapers/proactive-security',
        'Proactive vs Reactive Security',
        'Prevent security issues from happening in the first place. Explore the shortcomings of a reactive security approach and why proactive security is integral to staying competitive.',
        'Whitepaper'
      ],
      [
        'https://github.com/resources/whitepapers/sast',
        'How static application security testing (SAST) can keep your software secure',
        'Discover what SAST is, why it can keep your proprietary code safe, and how to get started with SAST',
        'Whitepaper'
      ],
      [
        'https://github.com/resources/whitepapers/developer-first-application-security',
        'The complete guide to developer-first application security',
        'Applications. They’re a key to business success—so let’s prioritize their security.',
        'Ebook'
      ],
      [
        'https://github.com/resources/whitepapers/idc-marketscape',
        "GitHub named a 'Major Player' in new IDC MarketScape",
        'Read the report excerpt for recent trends in application security testing and to learn more about why GitHub was named a Major Player.',
        'Whitepaper'
      ],
      [
        'https://github.com/resources/whitepapers/actions',
        'What is GitHub Actions? How CI/CD & automation work on GitHub',
        'A full guide on the benefits of having built-in automation and CI/CD capabilities on GitHub, how GitHub Actions work, common use cases, and more.',
        'Whitepaper'
      ],
      [
        'https://github.com/resources/whitepapers/how-github-secures-open-source-software',
        'How GitHub secures open source software',
        'GitHub works hard to secure the open source software you use. We provide businesses with best practices to learn and leverage across their workflows.',
        'Whitepaper'
      ],
      [
        'https://github.com/resources/whitepapers/achieving-devsecops-maturity',
        'Achieving DevSecOps maturity with GitHub',
        'GitHub has been rapidly evolving into a complete development platform over the past year and a half, with the addition of native CI/CD capabilities using GitHub Actions. But did you know that you can implement DevSecOps natively in GitHub Enterprise, using GitHub Advanced Security?',
        'Whitepaper'
      ],
      [
        'https://github.com/resources/whitepapers/how-software-teams-build-securely',
        'How leading software teams build securely on GitHub',
        'Explore how GitHub customers like Pinterest, Stripe, Dow Jones and others build more secure applications—without disrupting innovation or developer productivity.',
        'Whitepaper'
      ]
    ]
  },
  {
    page: 5,
    cards: [
      [
        'https://github.com/resources/whitepapers/github-actions-cheat',
        'GitHub Actions Cheat Sheet',
        'GitHub Actions help you automate your software development workflows in the same place you store and collaborate on code.',
        'Ebook'
      ],
      [
        'https://github.com/resources/whitepapers/three-appsec-pitfalls-security',
        'Three AppSec pitfalls every security leader can avoid',
        'Secure software is critical for business success today. Here are some common application security pitfalls every software team can watch out for.',
        'Whitepaper'
      ],
      [
        'https://github.com/resources/whitepapers/enterprise-innovation',
        'IDC report: How open source is the key to innovation in the enterprise',
        'Today, every company is a software company. Staying competitive depends on how fast your business can transform—and embrace new tools and technology.',
        'Whitepaper'
      ],
      [
        'https://github.com/resources/whitepapers/devsecops-fundamentals-guide',
        'What is DevSecOps? Download this guide to DevSecOps',
        'DevSecOps brings IT security into development and operations teams to ensure that security is a priority at every step of the software development lifecycle. Download this guide to learn more.',
        'Ebook'
      ],
      [
        'https://github.com/resources/whitepapers/enterprise-checklist-open-source-communities',
        'The enterprise checklist for building with open source communities',
        'When your team uses open source software (OSS), everyone benefits, but how much is up to you.',
        'Ebook'
      ],
      [
        'https://github.com/resources/whitepapers/quick-guide-to-open-source-enterprises',
        'The quick guide to open source enterprises',
        'Learn what makes up an open source enterprise and the three key factors your team needs to build securely with OSS',
        'Ebook'
      ],
      [
        'https://github.com/resources/whitepapers/collaboration-is-key-to-devops-success',
        'Collaboration is the key to DevOps success',
        'Discover how GitHub enhances collaboration and drives innovation at companies like SAP, C.H. Robinson, and the University of Minnesota.',
        'Whitepaper'
      ],
      [
        'https://github.com/resources/whitepapers/federal-access-open-source',
        'Federal access to open source with GitHub',
        'By achieving FedRAMP operating authority, GitHub’s Enterprise Cloud allows federal users to collaborate with millions of open source software developers.',
        'Whitepaper'
      ]
    ]
  }
] as const
const CUSTOMER_CARDS = [
  ['/customer-stories/ardian', 'Ardian', 'Four DevOps engineers, 800 repositories: How Ardian rebuilt its engineering platform on GitHub.'],
  ['/customer-stories/amd', 'AMD', 'How AMD compressed development cycles from weeks to days with GitHub Copilot.'],
  ['/customer-stories/astrazeneca', 'AstraZeneca', 'How AstraZeneca accelerates medicine discovery with GitHub and AI.'],
  ['/customer-stories/wex', 'WEX', 'WEX standardized development on GitHub to drive 30% higher developer productivity.'],
  [
    '/customer-stories/general-motors',
    'General Motors',
    'How GM accelerated software delivery and strengthened engineering culture with GitHub.'
  ],
  ['/customer-stories/asos', 'ASOS', 'How ASOS ships faster for 17M customers with GitHub Copilot.'],
  ['/customer-stories/infosys', 'Infosys', 'Infosys brings DevSecOps best practices to the world with a little help from GitHub.'],
  ['/customer-stories/cathay', 'Cathay', 'Cathay embraces AI-powered development to deliver securely at scale.'],
  ['/customer-stories/ey', 'EY', 'EY combines GitHub and Microsoft Azure DevOps to keep developers on the cutting edge.'],
  [
    '/customer-stories/mercedes-benz',
    'Mercedes-Benz',
    'Automotive excellence at Mercedes-Benz and seamless developer experience on GitHub go hand in hand.'
  ],
  ['/customer-stories/grupoboticario', 'Grupo Boticario', 'Grupo Boticário stays ahead of the curve with GitHub Copilot.'],
  ['/customer-stories/accenture', 'Accenture', 'With 12,000 developers using GitHub Copilot, Accenture doubles down on GitHub’s platform.'],
  ['/customer-stories/duolingo', 'Duolingo', 'Duolingo empowers its engineers to be force multipliers for expertise with GitHub Copilot.'],
  [
    '/customer-stories/carlsberg-group',
    'Carlsberg Group',
    'Carlsberg unifies development on GitHub Enterprise and accelerates innovation with Copilot.'
  ],
  ['/customer-stories/infosys-new', 'PREVIEW Infosys-new', 'Infosys brings AI to the world in collaboration with GitHub.'],
  ['/customer-stories/trimble', 'Trimble', 'How Trimble saves 1,000 hours of developer time a day with GitHub Copilot.'],
  [
    '/customer-stories/postmates',
    'Postmates',
    'Postmates uses GitHub Advanced Security to automatically surface vulnerabilities before hackers do.'
  ],
  ['/customer-stories/tomtom', 'TomTom', 'TomTom guides developers to productivity with GitHub.'],
  ['/customer-stories/emirates-nbd', 'Emirates NBD', 'Emirates NBD delivers cutting-edge digital banking with GitHub Copilot.'],
  ['/customer-stories/x15', 'x15ventures', 'x15ventures innovates at startup speed with GitHub Enterprise.'],
  ['/customer-stories/cloudzero', 'CloudZero', 'With GitHub, CloudZero is always five minutes away from production.'],
  ['/customer-stories/doctolib', 'Doctolib', 'Doctolib uses GitHub to drive digital transformation in healthcare.'],
  ['/customer-stories/3m', '3M', '3M transforms its software toolchain to bring cutting-edge science to customers, faster.'],
  ['/customer-stories/dazn', 'DAZN', 'From DevOps to recruitment, GitHub supports DAZN’s fast-growing enterprise.'],
  ['/customer-stories/telus', 'TELUS', 'TELUS streamlined productivity by replacing their DevOps tools with GitHub.'],
  ['/customer-stories/philips', 'Philips', 'Philips builds and deploys digital health technology faster with innersource on GitHub.'],
  ['/customer-stories/travelport', 'Travelport', 'Travelport transforms complexity to consistency with GitHub Enterprise.'],
  [
    '/customer-stories/national-university-singapore',
    'National University Singapore',
    'National University of Singapore future-proofs students with GitHub.'
  ],
  ['/customer-stories/hover', 'HOVER', 'HOVER keeps developers in the flow with GitHub’s integrated development platform.'],
  ['/customer-stories/itau', 'Itaú', 'Itaú delivers software faster with GitHub Enterprise.'],
  ['/customer-stories/sph-media', 'SPH Media', 'SPH Media tames tool sprawl and secures code with GitHub.'],
  [
    '/customer-stories/raiffeisen-bank',
    'Raiffeisen Bank International',
    'Raiffeisen Bank International delivers better, more secure customer experiences with GitHub.'
  ],
  ['/customer-stories/otto-group', 'Otto Group', 'Otto Group elevates developer engagement with GitHub Advanced Security.'],
  [
    '/customer-stories/paramount-streaming',
    'Paramount Streaming',
    'Paramount Streaming Incorporated GitHub’s Platform In Its Mission to Deliver Exceptional Content to its Global Audience.'
  ],
  ['/customer-stories/decathlon', 'Decathlon', 'The world’s largest sporting goods retail brand embraces open source to stay modern.'],
  [
    '/customer-stories/continental',
    'Continental',
    'Continental embraces new tools and processes to redefine digital within the automotive industry.'
  ],
  ['/customer-stories/lambdatest', 'LambdaTest', 'LambdaTest streamlines CI/CD with GitHub Actions.'],
  ['/customer-stories/nytimes', 'The New York Times', 'The New York Times uses GitHub to keep developers focused on code, not checklists.'],
  [
    '/customer-stories/jpl',
    'NASA’s Jet Propulsion Laboratory',
    'JPL shares their code and reach the farthest corners of the galaxy with GitHub Enterprise.'
  ],
  ['/customer-stories/zendesk', 'Zendesk', 'Zendesk and GitHub: Building best-in-class tools for a decade—and counting.'],
  [
    '/customer-stories/braintree',
    'Braintree',
    'Braintree brings their customers closer to their development and release processes with GitHub.'
  ],
  [
    '/customer-stories/leapmotion',
    'Leap Motion',
    'Leap Motion removes the barriers between people and technology. Learn how Leap Motion’s engineering team relies on GitHub Enterprise to connect people and code in the office.'
  ],
  ['/customer-stories/nutanix', 'Nutanix', 'To meet developers where they are, Nutanix becomes agile with GitHub Enterprise.'],
  [
    '/customer-stories/wayfair',
    'Wayfair',
    'By balancing cloud and on-premises management, Wayfair creates a customer experience that edges out the competition.'
  ],
  ['/customer-stories/coinbase', 'Coinbase', 'Coinbase creates a culture of empowerment while maintaining security or compliance.'],
  ['/customer-stories/globant', 'Globant', 'With GitHub, Globant’s globally distributed workforce helps companies keep their edge.'],
  [
    '/customer-stories/tokopedia',
    'Tokopedia',
    'Tokopedia goes from monolith to microservices to support 7+ million entrepreneurs and 90+ million monthly active users.'
  ],
  ['/customer-stories/engie', 'ENGIE', 'Innersourcing is the cornerstone of a new culture within Engie.'],
  ['/customer-stories/vodafone', 'Vodafone', 'Vodafone builds connections around the world with GitHub and Microsoft’s Azure DevOps.'],
  ['/customer-stories/amplifon', 'Amplifon', 'Amplifon centralizes development on GitHub to accelerate healthcare innovation.'],
  [
    '/customer-stories/dvag',
    'Deutsche Vermögensberatung',
    'DVAG puts customers first by optimizing developer efficiency on GitHub Enterprise.'
  ],
  ['/customer-stories/indra', 'Indra', 'GitHub Copilot helps Indra focus on making the world safer.'],
  [
    '/customer-stories/societe-generale',
    'Societe Generale',
    'Societe Generale’s open IT infrastructure brings more solutions and innovation to the table.'
  ],
  ['/customer-stories/seagate', 'Seagate', 'Seagate expands the potential of hardware through open source software.'],
  ['/customer-stories/mercari', 'Mercari', 'Mercari simplifies its security and CI/CD with GitHub Advanced Security and Actions.'],
  ['/customer-stories/ford', 'Ford', 'Ford is building the modern car with innovative technologies and GitHub Enterprise.'],
  ['/customer-stories/etsy', 'Etsy', 'Etsy migrated to the cloud to focus their craft on customers, not infrastructure.'],
  ['/customer-stories/shell', 'Shell', 'Shell taps GitHub to unify developer resources and drive collaboration and innovation.'],
  ['/customer-stories/mercado-libre', 'Mercado Libre', "Mercado Libre frees developers' minds to focus on their mission with GitHub."],
  ['/customer-stories/figma', 'Figma', 'Figma amplifies collaboration through GitHub integration.'],
  [
    '/customer-stories/coyote-logistics',
    'Coyote Logistics',
    'Coyote Logistics saves countless developer hours with GitHub’s cutting-edge offerings.'
  ],
  ['/customer-stories/sap', 'SAP', 'The world’s largest provider of business software makes room for new ideas on GitHub Enterprise.'],
  ['/customer-stories/neon-bank', 'Neon Bank', 'Neon Bank tackles financial exclusion in Brazil with GitHub Enterprise.'],
  ['/customer-stories/aevi', 'Aevi', 'Aevi delivers developer happiness with GitHub Enterprise.'],
  ['/customer-stories/sketch', 'Sketch', 'Sketch streamlines their workflows to provide teams with a comprehensive digital design editor.'],
  ['/customer-stories/howest', 'Howest', 'Howest uses GitHub Education to train the next generation of programmers.'],
  ['/customer-stories/bolt', 'Bolt', 'Bolt leans on automation to stay ahead of the competition and better serve their customers.'],
  ['/customer-stories/pinterest', 'Pinterest', 'A fixture in the open source community, Pinterest has relied on GitHub from the start.'],
  ['/customer-stories/blue-yonder', 'Blue Yonder', 'GitHub Actions turbocharges deployments at Blue Yonder.'],
  ['/customer-stories/modsy', 'Modsy', 'Modsy leverages GitHub Team to make interior design easy and accessible for all.'],
  ['/customer-stories/front', 'Front', 'Front takes the work out of their workflows with GitHub Team.'],
  ['/customer-stories/cognizant', 'Cognizant', 'Cognizant uses GitHub for modernizing Engineering processes.'],
  [
    '/customer-stories/trayio',
    'Tray.io',
    'GitHub Team helps the general automation platform build, package, and deploy code faster than ever.'
  ],
  [
    '/customer-stories/va',
    'The U.S. Department of Veterans Affairs',
    'VA modernizes its approach to make healthcare more accessible to millions of veterans.'
  ],
  [
    '/customer-stories/anaplan',
    'Anaplan',
    'Big data can lead to compliance headaches for regulated industries. Discover how Anaplan is growing their team while staying secure with GitHub Enterprise.'
  ],
  [
    '/customer-stories/the-hartford',
    'The Hartford',
    'Through collaboration and innersourcing, The Hartford uses GitHub to evolve into a customer-centric insurance company.'
  ],
  ['/customer-stories/adeo', 'ADEO', 'ADEO works more efficiently across teams and time zones with a global innersource program.'],
  [
    '/customer-stories/stripe',
    'Stripe',
    'Stripe’s commitment to open source on GitHub creates a friendly and empowering experience for all developers.'
  ],
  [
    '/customer-stories/dow-jones',
    'Dow Jones',
    'Dow Jones delivers the day’s headlines with a secure and news-ready platform developers and readers can rely on: GitHub Enterprise.'
  ],
  [
    '/customer-stories/arduino',
    'Arduino',
    'Millions of makers leverage Arduino and GitHub’s open source community to create interactive, innovative projects.'
  ],
  [
    '/customer-stories/cdt',
    'California Department of Technology',
    'With GitHub Enterprise and Microsoft Azure DevOps, the California Department of Technology transformed into a state-scale DevSecOps organization.'
  ],
  [
    '/customer-stories/dominion',
    'Dominion Enterprises',
    'Find out how over 600 developers at Dominion Enterprises use GitHub to make their work more transparent.'
  ],
  [
    '/customer-stories/american-airlines',
    'American Airlines',
    'American Airlines fosters innovation by using GitHub as an incubator for ideas.'
  ],
  ['/customer-stories/wiley', 'John Wiley And Sons', 'John Wiley and Sons eliminates silos and speeds development with GitHub.'],
  [
    '/customer-stories/jibo',
    'Jibo, Inc.',
    'Jibo, the social robot, is brought to life by developers all over the world. See how these builders connect with the core team on GitHub.'
  ],
  [
    '/customer-stories/technological-institute-tlaxiaco',
    'Technological Institute of Tlaxiaco',
    'Technological Institute of Tlaxiaco uses GitHub to give students the real-world skills they need to thrive.'
  ],
  ['/customer-stories/peak-money', 'Peak Money', 'Peak Money collaborates across tools, teams, and time zones with GitHub Team.'],
  [
    '/customer-stories/xing',
    'XING',
    'XING integrates open and closed source code to build collaborative workflows everyone can use—from project planning to QA.'
  ],
  ['/customer-stories/netdata', 'Netdata', 'Netdata accelerates their developer workflow with built-in security and open source.'],
  [
    '/customer-stories/groupon',
    'Groupon',
    'Groupon is building the daily habit in local commerce — and building an engineering culture around the idea of open source. See how the company successfully scales its developer teams with GitHub.'
  ],
  ['/customer-stories/datadog', 'Datadog', 'Datadog taps GitHub Advanced Security to integrate security into developer workflows.'],
  [
    '/customer-stories/media-assembly',
    'Media Assembly',
    'Discover how every team at Media Assembly is adopting open source ideology and social sharing with GitHub.'
  ],
  [
    '/customer-stories/deliveroo',
    'Deliveroo',
    'Fast-growing Deliveroo relies on GitHub to build infrastructure, lower overhead, and scale efficiently.'
  ],
  [
    '/customer-stories/dlr',
    'DLR Institute of Robotics',
    'Learn why the DLR Robotics Institute chose to roll out GitHub Enterprise when it saw an organic rise in Git usage across the organization.'
  ],
  ['/customer-stories/buzzfeed', 'BuzzFeed', 'BuzzFeed stays on the pulse with GitHub and DevOps-ready workflows.'],
  ['/customer-stories/linkedin', 'LinkedIn', 'LinkedIn boosts usability and developer satisfaction with GitHub.'],
  [
    '/customer-stories/uminn',
    'University of Minnesota',
    'Learn how the University of Minnesota built a "social network for collaborating on code" with GitHub.'
  ],
  ['/customer-stories/ch-robinson', 'C.H. Robinson', 'C.H. Robinson builds DevOps success that grows with their team.'],
  ['/customer-stories/qualcomm', 'Qualcomm', 'Using GitHub in unconventional ways leads to innovation and efficiency.'],
  ['/customer-stories/via', 'Via', 'Via empowers its developers to focus on code, rather than tools.'],
  [
    '/customer-stories/brother-industries',
    'Brother Industries',
    'Brother Industries stays ahead of their customer’s needs through cross-functional collaboration.'
  ],
  ['/customer-stories/dell', 'Dell Technologies', 'Dell uses GitHub to stay on the cutting edge.'],
  [
    '/customer-stories/caregility',
    'Caregility',
    'GitHub Advanced Security helps Caregility safeguard its platform for patients and clinicians.'
  ],
  ['/customer-stories/wealthsimple', 'Wealthsimple', 'Wealthsimple mitigates developer toil with GitHub Actions.'],
  ['/customer-stories/buffer', 'Buffer', 'Buffer goes from siloed to synced for better production releases.'],
  [
    '/customer-stories/hootsuite',
    'Hootsuite',
    'Since 2009, the company has grown from a basic Twitter tool into a comprehensive platform that employs more than 700 people.'
  ],
  ['/customer-stories/infotrack', 'InfoTrack', "GitHub gives InfoTrack's global team of developers a common language."],
  [
    '/customer-stories/mapbox',
    'Mapbox',
    'Mapbox, an open source company, uses GitHub to chart a course for success — making it the foundation that helps their business scale quickly and transparently with a globally-distributed workforce.'
  ],
  [
    '/customer-stories/enova',
    'Enova International',
    'At Enova, the “Best Answer Wins”. Discover why GitHub Enterprise was the best answer for their innovative engineering teams.'
  ],
  [
    '/customer-stories/cesium',
    'Cesium',
    'Cesium leverages an open source community to support the development of 3D geospatial applications.'
  ],
  [
    '/customer-stories/white-label-international-retailer',
    'White Label: International Retailer',
    'The world’s third largest retailer partners with GitHub to drive innovation through open source best practices.'
  ],
  [
    '/customer-stories/queens-university',
    "Elentra at Queen's University",
    'Elentra at Queen’s University created a Consortium built on GitHub to transform medical education.'
  ],
  ['/customer-stories/rea-group', 'REA Group', 'Learn how GitHub Enterprise helps one of Australia’s largest web operations grow.'],
  [
    '/customer-stories/microsoft',
    'Microsoft',
    'The quintessential technology company finds new ways to innovate and evolve by making open source a ubiquitous part of the organization.'
  ],
  ['/customer-stories/opn', 'Opn', 'Opn keeps payments secure and automates workflows with GitHub.'],
  [
    '/customer-stories/plaid',
    'Plaid',
    'Plaid’s Developer Efficiency team speeds up workflows with developer happiness—and GitHub—at the heart of their operation.'
  ],
  ['/customer-stories/cresta', 'Cresta', 'Cresta turns security into a competitive advantage with GitHub Advanced Security.'],
  [
    '/customer-stories/hubspot',
    'HubSpot',
    'With over 35 teams of developers working on a variety of projects, HubSpot uses GitHub Enterprise to craft a highly customized workflow, help developers efficiently communicate across teams, and build great software for a global audience.'
  ],
  [
    '/customer-stories/deutsche-boerse-group',
    'Deutsche Börse Group',
    'With code and collaboration in one place, Deutsche Börse Group innovates faster with GitHub Enterprise.'
  ],
  [
    '/customer-stories/cruise-automation',
    'Cruise Automation',
    'Cruise Automation trusts GitHub and CircleCI to ensure their code is secure and seamlessly developed. See how they keep their engineers on track.'
  ],
  [
    '/customer-stories/trainline',
    'Trainline',
    'Trainline started as a call center for booking train tickets. Fifteen years later, they’re on a mission to help their customers make smarter rail journeys.'
  ],
  ['/customer-stories/skyscanner', 'Skyscanner', 'Skyscanner uses GitHub Enterprise to get travelers flying for less.'],
  [
    '/customer-stories/mailchimp',
    'MailChimp',
    'See how a switch to GitHub Enterprise helped MailChimp reduce developer onboarding from three months to three days.'
  ],
  ['/customer-stories/zalando', 'Zalando', 'Zalando uses GitHub to facilitate collaboration and prioritize open source contributions.'],
  ['/customer-stories/kakao', 'Kakao', 'See how developers paved the way for technology changes at Kakao.'],
  [
    '/customer-stories/delivery-hero',
    'Delivery Hero',
    'Delivery Hero built a central home for community, communication, and code on GitHub Enterprise.'
  ],
  ['/customer-stories/twilio', 'Twilio', 'Twilio leverages GitHub to strengthen the community behind its developer-first platform.'],
  ['/customer-stories/hashicorp', 'HashiCorp', 'HashiCorp Makes Cloud Computing Easier with a Little Help from GitHub.'],
  [
    '/customer-stories/cyberagent',
    'CyberAgent',
    'See what inspired Junko Okuda to migrate more than 700 projects at CyberAgent to GitHub Enterprise.'
  ],
  ['/customer-stories/adobe', 'Adobe', 'Adobe’s family of technology services finds common ground in GitHub.'],
  ['/customer-stories/dxc', 'DXC Technology', 'How GitHub helps DXC’s developers focus on what they do best.'],
  [
    '/customer-stories/covermymeds',
    'CoverMyMeds',
    'Learn how CoverMyMeds uses GitHub Enterprise to balance transparency and security in a highly regulated industry.'
  ],
  [
    '/customer-stories/capillarytech',
    'Capillary Technologies',
    'With GitHub at the heart of its developer workflows, Capillary Technologies deploys fast.'
  ],
  [
    '/customer-stories/zibasec',
    'ZibaSec',
    'ZibaSec achieves great feats with a small team to protect federal organizations from phishing attacks.'
  ],
  [
    '/customer-stories/mgm-resorts',
    'MGM Resorts International',
    'MGM Resorts International enhances customer experiences through technical innovation.'
  ],
  [
    '/customer-stories/trustpilot',
    'Trustpilot',
    'Global review platform Trustpilot uses GitHub Team to build a better product, faster, with 300 releases per week.'
  ],
  ['/customer-stories/autodesk', 'Autodesk', 'Autodesk leverages GitHub to drive a culture of collaboration.'],
  [
    '/customer-stories/homedepot',
    'The Home Depot',
    'The world’s largest home improvement retailer builds on industry expertise to create what’s special about their company.'
  ],
  [
    '/customer-stories/nubank',
    'Nubank',
    'By prioritizing collaboration through open source practices, Nubank centers its DevOps on GitHub so they can focus on customers.'
  ],
  ['/customer-stories/meta', 'Meta', 'Meta finds its community in GitHub and open source.'],
  [
    '/customer-stories/nationwide',
    'Nationwide',
    'After leaving antiquated tools behind, Nationwide is now a collaborative, open organization'
  ],
  ['/customer-stories/fullstory', 'FullStory', 'FullStory automates DevSecOps at scale with GitHub Advanced Security.'],
  [
    '/customer-stories/mckesson',
    'McKesson Labs',
    'McKesson Technology standardizes and automates its DevOps stack to empower its developers to help deliver patient centric healthcare.'
  ],
  ['/customer-stories/pg', 'Procter & Gamble', 'GitHub brings DevOps to life at Procter & Gamble.'],
  [
    '/customer-stories/ahold-delhaize',
    'Ahold Delhaize',
    'Ahold Delhaize keeps engineers focused on code through automation with GitHub Enterprise and Actions.'
  ],
  [
    '/customer-stories/spotify',
    'Spotify',
    'Spotify developers meet 217 million monthly listeners where they are with seamless collaboration, continuous integration, and GitHub Enterprise.'
  ],
  ['/customer-stories/kpmg', 'KPMG', 'KPMG uses GitHub as a beacon to transform its international developer organization.'],
  [
    '/customer-stories/bcg-gamma',
    'BCG GAMMA',
    'BCG GAMMA steps up its data analytics business with open source thinking and community building.'
  ],
  ['/customer-stories/knock', 'Knock', 'Knock pivots to new products, with the help of GitHub’s fast, flexible developer workflows.'],
  ['/customer-stories/elanco', 'Elanco', 'Elanco accelerates development at lightning speed with GitHub.'],
  [
    '/customer-stories/intel',
    'Intel',
    'Intel harnesses open source expertise to promote collaboration across its vast internal development community with GitHub Enterprise.'
  ],
  ['/customer-stories/shopify', 'Shopify', 'Shopify keeps pushing eCommerce forward with help from GitHub tools.']
] as const
const CUSTOMER_BATCHES = [
  {
    category: 'All',
    batch: 1,
    indices: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
  },
  {
    category: 'All',
    batch: 2,
    indices: [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23]
  },
  {
    category: 'All',
    batch: 3,
    indices: [24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35]
  },
  {
    category: 'All',
    batch: 4,
    indices: [36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47]
  },
  {
    category: 'All',
    batch: 5,
    indices: [48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59]
  },
  {
    category: 'All',
    batch: 6,
    indices: [60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71]
  },
  {
    category: 'All',
    batch: 7,
    indices: [72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83]
  },
  {
    category: 'All',
    batch: 8,
    indices: [84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95]
  },
  {
    category: 'All',
    batch: 9,
    indices: [96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107]
  },
  {
    category: 'All',
    batch: 10,
    indices: [108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119]
  },
  {
    category: 'All',
    batch: 11,
    indices: [120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131]
  },
  {
    category: 'All',
    batch: 12,
    indices: [132, 133, 134, 135, 136, 137, 138, 139, 140, 141, 142, 143]
  },
  {
    category: 'All',
    batch: 13,
    indices: [144, 145, 146, 147, 148, 149, 150, 151]
  },
  {
    category: 'Enterprise',
    batch: 1,
    indices: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
  },
  {
    category: 'Enterprise',
    batch: 2,
    indices: [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23]
  },
  {
    category: 'Enterprise',
    batch: 3,
    indices: [24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35]
  },
  {
    category: 'Enterprise',
    batch: 4,
    indices: [36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47]
  },
  {
    category: 'Enterprise',
    batch: 5,
    indices: [48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59]
  },
  {
    category: 'Enterprise',
    batch: 6,
    indices: [60, 61, 62, 63, 65, 66, 67, 68, 71, 73, 74, 75]
  },
  {
    category: 'Enterprise',
    batch: 7,
    indices: [76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 87, 89]
  },
  {
    category: 'Enterprise',
    batch: 8,
    indices: [90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101]
  },
  {
    category: 'Enterprise',
    batch: 9,
    indices: [102, 103, 105, 106, 107, 108, 110, 111, 112, 113, 114, 115]
  },
  {
    category: 'Enterprise',
    batch: 10,
    indices: [116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127]
  },
  {
    category: 'Enterprise',
    batch: 11,
    indices: [128, 129, 130, 131, 132, 133, 134, 136, 137, 138, 139, 140]
  },
  {
    category: 'Enterprise',
    batch: 12,
    indices: [141, 142, 143, 144, 145, 146, 147, 149, 150, 151]
  },
  {
    category: 'Team',
    batch: 1,
    indices: [64, 69, 70, 72, 86, 88, 104, 109, 135, 148]
  }
] as const
const DETAIL_PROSE = [
  {
    html: '<h1 class="Primer_Brand__Heading-module__Heading___fudyh Primer_Brand__Heading-module__Heading-font--mona-sans___0OM_a Primer_Brand__Heading-module__Heading--1___O9POI Primer_Brand__Heading-module__Heading--textWrap-balance___XJ9OD Primer_Brand__Hero-module__Hero-heading___HMve3" id="hero-section-brand-heading">The enterprise guide to AI-powered DevSecOps</h1>',
    text: 'The enterprise guide to AI-powered DevSecOps'
  },
  {
    html: '<p class="Primer_Brand__Text-module__Text___XeGJJ Primer_Brand__Text-module__Text-font--hubot-sans___ugBUt Primer_Brand__Text-module__Text--default___GhPh_ Primer_Brand__Text-module__Text--500___PC29z Primer_Brand__Text-module__Text--antialiased___TYoXS Primer_Brand__Text-module__Text--weight-medium___qJKf_ lede__7kAZKg">DevSecOps is an approach to software development that integrates security throughout the software development life cycle (SDLC). In this guide, we’ll share core challenges when it comes to implementing DevSecOps, and how you can start addressing them with AI and automation.</p>',
    text: 'DevSecOps is an approach to software development that integrates security throughout the software development life cycle (SDLC). In this guide, we’ll share core challenges when it comes to implementing DevSecOps, and how you can start addressing them with AI and automation.'
  },
  {
    html: '<p><b>What’s inside:</b></p>',
    text: 'What’s inside:'
  },
  {
    html: '<li><p>Three core challenges to implementing DevSecOps and their main causes</p></li>',
    text: 'Three core challenges to implementing DevSecOps and their main causes'
  },
  {
    html: '<p>Three core challenges to implementing DevSecOps and their main causes</p>',
    text: 'Three core challenges to implementing DevSecOps and their main causes'
  },
  {
    html: '<li><p>A quick-reference diagram to show howAI and automation can help power DevSecOps</p></li>',
    text: 'A quick-reference diagram to show howAI and automation can help power DevSecOps'
  },
  {
    html: '<p>A quick-reference diagram to show howAI and automation can help power DevSecOps</p>',
    text: 'A quick-reference diagram to show howAI and automation can help power DevSecOps'
  },
  {
    html: '<p>By baking security into every step of the SDLC, organizations take a proactive, rather than reactive, approach to security. Prioritizing security instead of making it an afterthought enables organizations to minimize security risks, improve compliance, save on increasingly expensive remediation costs by catching vulnerabilities earlier, and deliver value to their customers more quickly.</p>',
    text: 'By baking security into every step of the SDLC, organizations take a proactive, rather than reactive, approach to security. Prioritizing security instead of making it an afterthought enables organizations to minimize security risks, improve compliance, save on increasingly expensive remediation costs by catching vulnerabilities earlier, and deliver value to their customers more quickly.'
  }
] as const

const bundles = { 'zh-CN': zhCN, 'zh-TW': zhTW } as const
type Language = keyof typeof bundles
type Whitepaper = (typeof WHITEPAPER_PAGES)[number]['cards'][number]
type Customer = (typeof CUSTOMER_CARDS)[number]
let translator: Translator | undefined
let originalHref: string
let originalTitle: string

beforeEach(() => {
  originalHref = window.location.href
  originalTitle = document.title
})
afterEach(() => {
  translator?.stop()
  translator = undefined
  document.body.innerHTML = ''
  document.title = originalTitle
  window.history.replaceState(null, '', originalHref)
})

function start(path: string, html: string, language: Language, title?: string): void {
  window.history.replaceState(null, '', path)
  document.title = title ?? 'GitHub'
  document.body.innerHTML = html
  translator = createTranslator({ host: window, matcher: createMatcher(bundles[language]) })
  translator.start()
}

function renderWhitepapers(root: Element, cards: readonly Whitepaper[]): void {
  root.replaceChildren(
    ...cards.map(([href, heading, description, label]) => {
      const card = document.createElement('div')
      card.className = 'Primer_Brand__Card-module__Card___txAQX categoryCard__PsanBj'
      const token = document.createElement('span')
      token.setAttribute('data-testid', 'Token')
      token.textContent = label
      const title = document.createElement('h3')
      const link = document.createElement('a')
      link.href = href
      link.textContent = heading
      title.append(link)
      const paragraph = document.createElement('p')
      paragraph.className = 'Primer_Brand__Card-module__Card__description___6RhVF'
      paragraph.textContent = description
      card.append(token, title, paragraph)
      return card
    })
  )
}

function expectWhitepapers(root: Element, cards: readonly Whitepaper[]): void {
  const titles = root.querySelectorAll('h3 a')
  const descriptions = root.querySelectorAll('p')
  const labels = root.querySelectorAll('[data-testid="Token"]')
  expect(titles).toHaveLength(cards.length)
  cards.forEach(([href, title, description], i) => {
    expect(titles[i]!.textContent, title).toMatch(/[一-鿿]/)
    expect(descriptions[i]!.textContent, description).toMatch(/[一-鿿]/)
    expect(normalizeText(descriptions[i]!.textContent!)).not.toBe(description)
    expect(labels[i]!.textContent).toMatch(/[一-鿿]/)
    expect(titles[i]!.getAttribute('href')).toBe(href)
  })
}

function renderCustomers(root: Element, cards: readonly Customer[]): void {
  root.replaceChildren(
    ...cards.map(([href, name, description]) => {
      const card = document.createElement('a')
      card.href = href
      card.className = 'no-underline d-block rounded-1 Link--outlineOffset'
      const screenReader = document.createElement('span')
      screenReader.className = 'sr-only'
      screenReader.textContent = 'Read story: ' + name
      const title = document.createElement('h3')
      title.className = 'f4-mktg color-fg-muted pb-2'
      title.setAttribute('aria-hidden', 'true')
      title.textContent = name
      const paragraph = document.createElement('p')
      paragraph.className = 'h6-mktg color-fg-default py-1 tmp-pb-sm-4 text-semibold'
      paragraph.textContent = description
      const action = document.createElement('p')
      action.className = 'f4 d-block d-sm-inline no-underline text-semibold arrow-target-mktg color-fg-accent'
      action.textContent = 'Read story '
      action.append(document.createElementNS('http://www.w3.org/2000/svg', 'svg'))
      card.append(screenReader, title, paragraph, action)
      return card
    })
  )
}

function expectCustomers(root: Element, cards: readonly Customer[], language: Language): void {
  const links = root.querySelectorAll('a')
  expect(links).toHaveLength(cards.length)
  cards.forEach(([href, name, description], i) => {
    const link = links[i]!
    const expectedName =
      name === 'White Label: International Retailer' ? (language === 'zh-CN' ? '匿名客户：国际零售商' : '匿名客戶：國際零售商') : name
    expect(link.querySelector('h3')!.textContent, href).toBe(expectedName)
    expect(link.querySelector('p.h6-mktg')!.textContent, description).toMatch(/[一-鿿]/)
    expect(link.querySelector('p.h6-mktg')!.textContent).not.toBe(description)
    expect(link.querySelector('.sr-only')!.textContent).toMatch(/^(阅读案例|閱讀案例)：/)
    expect(link.querySelector('.arrow-target-mktg')!.textContent).not.toContain('Read story')
    expect(link.getAttribute('href')).toBe(href)
    expect(link.querySelector('svg')!.namespaceURI).toBe('http://www.w3.org/2000/svg')
  })
}

describe.each(['zh-CN', 'zh-TW'] as const)('%s 白皮书与客户案例全部后续内容', language => {
  it.each(WHITEPAPER_PAGES)('直接打开白皮书第 $page 页时所有标题、摘要、类型均翻译', page => {
    start(
      '/resources/whitepapers?page=' + page.page,
      '<main class="font-mktg"><react-app initial-path="/resources/whitepapers"><div id="cards"></div></react-app></main>',
      language
    )
    const root = document.querySelector('#cards')!
    renderWhitepapers(root, page.cards)
    translator!.flush()
    expectWhitepapers(root, page.cards)
    translator!.stop()
    expect(Array.from(root.querySelectorAll('h3 a'), e => normalizeText(e.textContent!))).toEqual(page.cards.map(c => c[1]))
  })

  it('连续切换全部五个分页和返回首页，动态卡片继续翻译且原生链接节点不变', async () => {
    start(
      '/resources/whitepapers',
      '<main><react-app initial-path="/resources/whitepapers"><div id="cards"></div></react-app></main>',
      language
    )
    const root = document.querySelector('#cards')!
    for (const page of [...WHITEPAPER_PAGES, WHITEPAPER_PAGES[0]]) {
      window.history.replaceState(null, '', '/resources/whitepapers?page=' + page.page)
      renderWhitepapers(root, page.cards)
      const link = root.querySelector('h3 a')!
      await settle()
      expectWhitepapers(root, page.cards)
      expect(root.querySelector('h3 a')).toBe(link)
    }
  })

  it.each(CUSTOMER_BATCHES)('$category 第 $batch 批客户卡片翻译，名称、链接、无障碍节点不变', batch => {
    start(
      '/customer-stories/' + batch.category.toLowerCase(),
      '<main class="font-mktg"><div class="customer-stories-home-subnav"></div><div id="story-cards-grid"></div></main>',
      language
    )
    const cards = batch.indices.map(i => CUSTOMER_CARDS[i])
    const root = document.querySelector('#story-cards-grid')!
    renderCustomers(root, cards)
    translator!.flush()
    expectCustomers(root, cards, language)
  })

  it('查看更多逐批插入全部客户案例直到最后一批，观察器翻译每批内容', async () => {
    start(
      '/customer-stories/all',
      '<main class="font-mktg"><div class="customer-stories-home-subnav"></div><div id="story-cards-grid"></div></main>',
      language
    )
    const root = document.querySelector('#story-cards-grid')!
    for (const batch of CUSTOMER_BATCHES.filter(b => b.category === 'All')) {
      const cards = batch.indices.map(i => CUSTOMER_CARDS[i])
      const fragment = document.createElement('div')
      renderCustomers(fragment, cards)
      root.append(fragment)
      const link = fragment.querySelector('a')!
      await settle()
      expectCustomers(fragment, cards, language)
      expect(fragment.querySelector('a')).toBe(link)
    }
    expect(root.querySelectorAll('a')).toHaveLength(152)
  })

  it.each([
    ['/resources/whitepapers', 'Ebooks & Whitepapers · GitHub', '电子书与白皮书 · GitHub', '電子書和白皮書 · GitHub'],
    [
      '/resources/whitepapers?page=5',
      'Ebooks & Whitepapers - Page 2 · GitHub',
      '电子书与白皮书 - 第 2 页 · GitHub',
      '電子書和白皮書 - 第 2 頁 · GitHub'
    ],
    [
      '/resources/whitepapers/the-enterprise-guide-to-ai-powered-devsecops',
      'The enterprise guide to AI-powered DevSecOps · GitHub',
      'AI 驱动的 DevSecOps 企业指南 · GitHub',
      'AI 驅動的 DevSecOps 企業指南 · GitHub'
    ],
    ['/customer-stories/enterprise', 'GitHub Enterprise · GitHub', 'GitHub 企业版 · GitHub', 'GitHub 企業版 · GitHub'],
    ['/customer-stories/team', 'GitHub Team · GitHub', 'GitHub 团队版 · GitHub', 'GitHub 團隊版 · GitHub'],
    ['/customer-stories/all', "GitHub's Success Stories · GitHub", 'GitHub 成功案例 · GitHub', 'GitHub 成功案例 · GitHub'],
    ['/customer-stories', 'Customer stories · GitHub', '客户案例 · GitHub', '客戶案例 · GitHub']
  ])('页面标题也翻译：%s', (path, title, cn, tw) => {
    start(path, '<main></main>', language, title)
    expect(document.title).toBe(language === 'zh-CN' ? cn : tw)
  })

  it('白皮书详情保留真实标题、段落和列表层级，下载表单与链接正常翻译', () => {
    start(
      '/resources/whitepapers/the-enterprise-guide-to-ai-powered-devsecops',
      '<main><react-app initial-path="/resources/whitepapers/the-enterprise-guide-to-ai-powered-devsecops"><article id="detail">' +
        DETAIL_PROSE.map(p => p.html).join('') +
        '<ul><li><p>Tactical examples that show how AI and automation can help to seamlessly secure your software supply chain</p></li><li><p>Three steps to augment your security intelligence with publicly available resources</p></li></ul>' +
        '</article><form><label>First name<span aria-hidden="true"> <!-- -->*</span></label><input placeholder="e.g. Software Engineer"><button>Download PDF</button></form>' +
        '<a id="share" href="https://www.linkedin.com/sharing/share-offsite/">Share on LinkedIn</a></react-app></main>',
      language
    )
    const detail = document.querySelector('#detail')!
    expect(detail.querySelector('h1')?.textContent).toBe(
      language === 'zh-CN' ? 'AI 驱动的 DevSecOps 企业指南' : 'AI 驅動的 DevSecOps 企業指南'
    )
    expect(detail.textContent).not.toMatch(/DevSecOps is an|By baking|What’s inside|Three steps|Tactical examples/)
    expect(detail.querySelectorAll('li p').length).toBeGreaterThan(2)
    expect(document.querySelector('form label')?.textContent).not.toContain('First name')
    expect(document.querySelector('form input')?.getAttribute('placeholder')).not.toContain('Software Engineer')
    expect(document.querySelector('form button')?.textContent).toBe(language === 'zh-CN' ? '下载 PDF' : '下載 PDF')
    expect(document.querySelector('#share')?.getAttribute('href')).toBe('https://www.linkedin.com/sharing/share-offsite/')
  })

  it('白皮书短筛选词只在该资源页生效，用户正文、代码和同形外部词不变', async () => {
    start(
      '/resources/whitepapers',
      '<main><react-app initial-path="/resources/whitepapers"><div id="filters"><h2>Content Type</h2><label>Whitepapers</label><label>Ebooks</label><h2>Category</h2><label>Cloud</label><label>Innersource</label></div></react-app></main><aside id="outside"><span>Content Type</span><span>Category</span><span>Cloud</span><span>Innersource</span></aside><div class="markdown-body"><p id="user">The enterprise guide to AI-powered DevSecOps</p></div><code id="code">GitHub Actions Cheat Sheet</code>',
      language
    )
    const outside = document.querySelector('#outside')!.textContent
    expect(document.querySelector('#filters')!.textContent).not.toMatch(/Content Type|Whitepapers|Ebooks|Category|Cloud|Innersource/)
    expect(outside).toBe('Content TypeCategoryCloudInnersource')
    expect(document.querySelector('#user')!.textContent).toBe('The enterprise guide to AI-powered DevSecOps')
    expect(document.querySelector('#code')!.textContent).toBe('GitHub Actions Cheat Sheet')
    const filter = document.createElement('span')
    filter.textContent = 'Ebook'
    document.querySelector('#filters')!.append(filter)
    await settle()
    expect(filter.textContent).toBe(language === 'zh-CN' ? '电子书' : '電子書')
  })
})
