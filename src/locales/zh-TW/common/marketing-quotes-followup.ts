import type { PageDictionary } from '../../../core/types'

/** 营销页客户引言与创业合作伙伴目录；人名保留原文，非营利案例的机构名仅在署名区译出。 */
export default {
  static: {
    'GitHub for Startups partners': 'GitHub 新創公司計畫合作夥伴'
  },
  contextual: [
    [
      'react-app[initial-path="/features/codespaces"] figure[class*="Testimonial-module"]',
      {
        'What used to be a 15-step process is just one step: open Codespaces and you’re off and running.':
          '過去需要 15 個步驟的流程，如今只需一步：開啟程式碼空間，即可開始工作。',
        'Developer Lead, Synergy': 'Synergy 開發負責人'
      }
    ],
    [
      'react-app[initial-path="/features/actions"] figure[class*="Testimonial-module"]',
      {
        'Actions is an exciting development and unlocks so much potential beyond CI/CD.':
          'GitHub 動作是一項令人振奮的進展，釋放了遠超 CI/CD 的巨大潛力。',
        'It promises to streamline our workflows for a variety of tasks, from deploying our websites to querying the GitHub API for custom status reports to standard CI builds.':
          '它可望簡化我們處理各種工作的工作流程，從部署網站、查詢 GitHub API 以產生自訂狀態報告，到執行標準 CI 建置。',
        'SciPy maintainer': 'SciPy 維護者'
      }
    ],
    [
      'react-app[initial-path="/team"] figure[class*="Testimonial-module"]',
      {
        'As a team, we’re way more confident that we’re in tune. We can all see our work, feedback, and roadmap going through GitHub.':
          '身為團隊，我們更加確信大家步調一致。透過 GitHub，所有人都能看到我們的工作、回饋與路線圖。',
        'Head of Engineering Peak Money': 'Peak Money 工程負責人'
      }
    ],
    [
      'react-app[initial-path="/solutions/industry/nonprofits"] figure[class*="Testimonial-module"], main figure[data-testid="Testimonial"][class*="Testimonial-module"]',
      {
        'GitHub provides us with a platform to amplify the critical needs of forcibly displaced persons and attract support from donors, volunteers, and partners, while also tapping into skills and resources of an incredible developer community.':
          'GitHub 為我們提供了一個平台，讓更多人了解被迫流離失所者的迫切需求，吸引捐助者、志工與合作夥伴的支持，同時運用優秀開發者社群的技能與資源。'
      }
    ],
    [
      'react-app[initial-path="/solutions/industry/nonprofits"] figure[class*="Testimonial-module"] figcaption, main figure[data-testid="Testimonial"][class*="Testimonial-module"] figcaption',
      {
        // GitHub 原文将 UNHCR 拼作 UNCHR；译名说明机构含义，保留正确的英文标识。
        'USA for UNCHR': '聯合國難民署美國協會 USA for UNHCR'
      }
    ],
    [
      'react-app[initial-path="/solutions/industry/healthcare"] figure[class*="Testimonial-module"], main figure[data-testid="Testimonial"][class*="Testimonial-module"]',
      {
        'Healthcare organizations want a service that provides a world-class experience for patients and improves people’s lives. GitHub helps us meet and exceed those expectations.':
          '醫療機構希望提供能為患者帶來世界一流體驗、改善人們生活的服務。GitHub 協助我們滿足並超越這些期望。',
        'Program director at the Philips Software Center of Excellence': 'Philips 軟體卓越中心專案總監'
      }
    ],
    [
      'react-app[initial-path="/solutions/industry/financial-services"] figure[class*="Testimonial-module"], main figure[data-testid="Testimonial"][class*="Testimonial-module"]',
      {
        'We used to have other tools as well, but GitHub offers us with an all-in-one solution that provides developers a single source of truth for security notifications and code management.':
          '我們過去也使用其他工具，但 GitHub 提供的一體化解決方案，讓開發者能夠在同一處取得具權威性的安全性通知與程式碼管理資訊。',
        'Head of Agile Engineering Support // Raiffeisen Bank': 'Raiffeisen Bank 敏捷工程支援負責人'
      }
    ],
    [
      'react-app[initial-path="/solutions/industry/manufacturing"] figure[class*="Testimonial-module"], main figure[data-testid="Testimonial"][class*="Testimonial-module"]',
      {
        'You don’t have to go out to a separate project management tool. You don’t have to go to a spreadsheet, or a Microsoft project, or into Jira. It’s all on GitHub. It’s made us more productive.':
          '無須另外開啟專案管理工具，也無須切換到試算表、Microsoft Project 或 Jira。一切都在 GitHub 上完成，讓我們的工作更有效率。',
        '3M IT manager of operations and quality': '3M 營運與品質 IT 經理'
      }
    ],
    [
      'react-app[initial-path="/solutions/industry/government"] figure[class*="Testimonial-module"], main figure[data-testid="Testimonial"][class*="Testimonial-module"]',
      {
        'We reduced our deployment time significantly. To deliver quickly, using GitHub and Azure DevOps for our DevSecOps process, CI/CD, infrastructure, code, and automation was the key.':
          '我們大幅縮短了部署時間。將 GitHub 與 Azure DevOps 用於 DevSecOps 流程、CI/CD、基礎架構、程式碼與自動化，是實現快速交付的關鍵。',
        'Lead DevOps Engineer/Solutions Architect // California Department of Technology':
          'California Department of Technology 首席 DevOps 工程師／解決方案架構師'
      }
    ],
    [
      'react-app[initial-path="/why-github"] figure[class*="Testimonial-module"]',
      {
        'Between Copilot, Codespaces, Issues, Actions, and Dependabot, GitHub is at the center of our development universe. It has enabled us to increase the velocity of our development and has shortened our time-to-market.':
          '從 Copilot、程式碼空間、議題、動作到 Dependabot，GitHub 是我們整個開發體系的核心。它加快了我們的開發速度，縮短了產品上市時間。',
        'Global Engine developer lead, Amplifon': 'Amplifon Global Engine 開發負責人'
      }
    ],
    [
      'react-app[initial-path="/partners"] figure[class*="Testimonial-module"], main figure[data-testid="Testimonial"][class*="Testimonial-module"]',
      {
        'GitHub’s partner program gave us resources to reach new markets and build stronger solutions. Their AI leadership transformed how we build software. Being named Partner of the Year is a testament to this collaboration—and we’re just getting started.':
          'GitHub 合作夥伴計畫為我們提供了拓展新市場、打造更強大解決方案所需的資源。他們在 AI 領域的領先優勢改變了我們打造軟體的方式。獲評年度合作夥伴印證了這次合作的成果，而我們才剛剛起步。',
        'GitHub’s partner program gave us resources to reach new markets and build stronger solutions.':
          'GitHub 合作夥伴計畫為我們提供了拓展新市場、打造更強大解決方案所需的資源。',
        'Their AI leadership transformed how we build software. Being named Partner of the Year is a testament to this collaboration—and we’re just getting started.':
          '他們在 AI 領域的領先優勢改變了我們打造軟體的方式。獲評年度合作夥伴印證了這次合作的成果，而我們才剛剛起步。',
        'Global Managing Director & CTO at Xebia': 'Xebia 全球董事總經理兼技術長'
      }
    ],
    [
      'react-app[app-name="landing-pages"][initial-path="/enterprise/startups/partners"]',
      {
        'GitHub for Startups partners': 'GitHub 新創公司計畫合作夥伴',
        'GitHub for Startups works with leading startup ecosystem leaders to help early-stage startups go from seed funding to unicorn status.':
          'GitHub 新創公司計畫與新創生態系的領導機構合作，協助早期新創公司從種子輪融資成長為獨角獸企業。',
        'Get referred to GitHub for Startups': '取得 GitHub 新創公司計畫推薦資格',
        'Check whether your investor, accelerator, or incubator participates in GitHub for Startups. If they do, ask them for a referral to the program—we’ll handle everything from there.':
          '查看你的投資者、加速器或育成中心是否參與 GitHub 新創公司計畫。如果參與，可請他們推薦你加入計畫，後續事宜將由我們處理。',
        "Don't see your partner?": '找不到你的合作夥伴？',
        'Invite them to apply': '邀請他們申請加入'
      }
    ],
    [
      'react-app[app-name="landing-pages"][initial-path="/enterprise/startups/partners"] table :is(th, td:nth-child(2))',
      {
        Partner: '合作夥伴',
        Type: '類型',
        'Venture Capital': '創業投資',
        'Accelerator/Incubator': '加速器／育成中心',
        'Startup Ecosystem Partner': '新創生態系合作夥伴',
        'Venture Capital, Startup Ecosystem Partner': '創業投資、新創生態系合作夥伴',
        'Venture Capital, Accelerator/Incubator': '創業投資、加速器／育成中心',
        'Accelerator/Incubator, Venture Capital': '加速器／育成中心、創業投資',
        Incubator: '育成中心',
        Ecosystem: '生態系'
      }
    ],
    [
      'react-app[app-name="landing-pages"][initial-path="/pricing"] [data-testid="PricingOptions__price"]',
      {
        '$0 USD': '0 美元',
        '$4 USD': '4 美元',
        '$21 USD': '21 美元',
        '$4 USD per user/month': '每位使用者每月 4 美元',
        '$21 USD per user/month': '每位使用者每月 21 美元',
        'per user/month': '每位使用者每月'
      }
    ]
  ],
  ignore: ['react-app[app-name="landing-pages"][initial-path="/enterprise/startups/partners"] table td:first-child']
} satisfies PageDictionary
