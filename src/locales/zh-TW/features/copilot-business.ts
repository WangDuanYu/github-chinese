import type { PageDictionary } from '../../../core/types'

/** /features/copilot/copilot-business：商业版介绍、客户案例、资源与常见问题。 */
export default {
  scoped: {
    'with GitHub Copilot': '透過 GitHub Copilot',
    'View plans & pricing': '檢視方案與定價',
    'GitHub Enterprise now includes access to GitHub Copilot.': 'GitHub 企業版現在包含 GitHub Copilot 存取權。',
    '/features/copilot/copilot-business logo': 'Copilot 商務版客戶標誌',
    "GitHub Copilot equips you to build the future, whether you're scaling AI adoption across teams or governing how agents work at enterprise scale":
      '無論你是在團隊間推廣 AI 還是在企業層級管理代理的工作 GitHub Copilot 都能助你打造未來',
    'Go beyond one-size-fits-all': '超越一體適用的方案',
    'Choose the model or let Ensemble choose for you.': '自行選擇模型，或讓 Ensemble 為你選擇。',
    'Scale agentic workflows, your way': '依你的方式擴大代理式工作流程',
    'Govern agents from a single control plane.': '透過統一的控制平台管理代理。',
    'Govern without slowing teams down': '在維持團隊效率的同時實現治理',
    'Standardize everywhere developers already work.': '在開發者熟悉的各個工作環境中統一標準。',
    'Proven at developer scale, trusted at enterprise scale': '經開發者實務驗證，獲企業廣泛信賴',
    "Quantifying GitHub Copilot's impact": '量化 GitHub Copilot 的影響',
    'Since bringing GitHub Copilot to market, we’ve conducted several lab studies to discover its impact on developer efficiency, developer satisfaction, and overall code quality.':
      '自 GitHub Copilot 推出以來，我們展開了多項實驗室研究，瞭解它對開發者效率、滿意度和整體程式碼品質的影響。',
    'A Leader in the Gartner® Magic Quadrant for': 'Gartner® 魔力象限領導者',
    'A Leader in the Gartner® Magic Quadrant for Enterprise AI Coding Agents': 'Gartner® 企業 AI 程式開發代理魔力象限領導者',
    'Enterprise AI Coding Agents': '企業 AI 程式開發代理',
    'For the second year in a row Gartner has recognized GitHub as highest and furthest on both Ability to Execute and Completeness of Vision for AI Code Assistant.':
      'GitHub 連續第二年在 Gartner AI 程式碼助理評估的執行能力與願景完整性兩個面向均位居首位。',
    'View Gartner report': '檢視 Gartner 報告',
    Insight: '深入分析',
    'Climbing the Agentic Ladder: How Visma scaled AI adoption': '邁向代理式工作：Visma 如何擴大 AI 應用',
    'See how Visma reached nearly 100% daily AI adoption among developers, with GitHub Copilot reviewing roughly 65% of new code and helping shorten modernization timelines from years to months.':
      '瞭解 Visma 如何讓近 100% 的開發者每天使用 AI，讓 GitHub Copilot 審查約 65% 的新程式碼，並將現代化改造時程從數年縮短至數月。',
    'Resources and insights': '資源與深入分析',
    'Stay ahead with GitHub’s latest innovations': '透過 GitHub 的最新創新保持領先',
    'See how our recent and upcoming releases can help your organization drive efficiency, security, and innovation.':
      '瞭解我們近期及即將推出的版本如何協助你的組織提高效率、加強安全性並推動創新。',
    "See what's new": '檢視最新動態',
    'Measuring the impact of GitHub Copilot': '衡量 GitHub Copilot 的影響',
    'This guide will walk you through a framework for evaluating impact across four stages, to answer the question many enterprises ask, “How do I know Copilot is conferring these benefits for my team?”':
      '本指南介紹了分為四個階段的影響評估架構，回答許多企業關心的問題：「如何確認 Copilot 為我的團隊帶來了這些效益？」',
    'See the guide': '檢視指南',
    'Discover what’s possible with the GitHub Copilot app': '探索 GitHub Copilot 應用程式的無限可能',
    'Learn how to use the GitHub Copilot app, from your first prompt to advanced agentic workflows. Find guides, tutorials, repos, videos, and docs.':
      '瞭解如何使用 GitHub Copilot 應用程式，從第一個提示到進階代理式工作流程。尋找指南、教學課程、儲存庫、影片與說明文件。',
    'View tutorials': '檢視教學課程',
    'Hands-on consulting, guided workshops, and training': '實務諮詢、引導式工作坊與培訓',
    'Insights, best practices, and knowledge to help you adopt GitHub quickly and efficiently.':
      '透過深入分析、最佳實務與知識，協助你快速有效率地採用 GitHub。',
    'Explore Expert Services': '探索專家服務',
    'Read customer stories': '閱讀客戶故事',
    'Committed to your privacy, security, and trust': '致力於保護你的隱私、安全與信任',
    'GitHub is committed to building secure defaults for developers and organizations.': 'GitHub 致力於為開發者與組織打造預設安全的環境。',
    'Visit the Trust Center': '造訪信任中心',
    'With the time savings Copilot unlocks, our': 'Copilot 節省了時間，讓我們的',
    'developers are empowered': '開發者能夠',
    'to spend more time on the tasks they enjoy most — creative-problem solving, innovative projects and experimentation.”':
      '將更多時間用於他們最喜歡的任務——創造性地解決問題、創新專案與實驗。」',
    'IT Principal Product Manager, Mercedes-Benz': '賓士 IT 首席產品經理',
    'Can I use code hosting platforms other than GitHub for my repositories and still use GitHub Copilot?':
      '儲存庫託管在 GitHub 以外的平台時，還能使用 GitHub Copilot 嗎？',
    'Yes. Core GitHub Copilot functionality works in code editors regardless of code hosting platform. Some features are enhanced with the use of GitHub because Copilot can directly draw context and knowledge from repositories, pull requests, issues, and other data structures in the GitHub platform.':
      '可以。無論使用哪種程式碼託管平台，GitHub Copilot 的核心功能都可在程式碼編輯器中使用。使用 GitHub 可以強化部分功能，因為 Copilot 能直接從 GitHub 平台上的儲存庫、提取要求、議題及其他資料結構中取得脈絡與知識。',
    'Does GitHub use Copilot Business or Enterprise data to train models?': 'GitHub 會使用 Copilot 商務版或企業版的資料訓練模型嗎？',
    'No. GitHub does not use either Copilot Business or Enterprise data to train its models.':
      '不會。GitHub 不會使用 Copilot 商務版或企業版的資料訓練模型。',
    'Yes. GitHub Copilot includes several filters designed to help protect users and mitigate risk:':
      '是的。GitHub Copilot 包含多種篩選器，以協助保護使用者並降低風險：',
    'Suggestions matching public code:': '與公開程式碼相符的建議：',
    'Copilot includes an optional code referencing filter that detects and suppresses certain suggestions that match public code on GitHub.':
      'Copilot 包含選用的程式碼參照篩選器，用於偵測並阻擋與 GitHub 上公開程式碼相符的某些建議。',
    'The filter checks for matches of 65 lexemes or more (on average 150 characters). When blocking is enabled and a match is detected, the suggestion is not shown to the user.':
      '篩選器會檢查是否存在 65 個或更多詞素（平均 150 個字元）的相符內容。啟用封鎖功能後，若偵測到相符內容，該建議就不會顯示給使用者。',
    'Enterprise administrators can apply this policy across all organizations in the enterprise or delegate control to individual organizations.':
      '企業管理員可將此原則套用至企業內的所有組織，也可將控制權委派給個別組織。',
    'Harmful or abusive content': '有害或辱罵內容',
    'Copilot uses content filters designed to detect and block off-topic, harmful, offensive, or abusive output.':
      'Copilot 使用內容篩選器來偵測並封鎖離題、有害、冒犯或辱罵輸出。',
    'Security vulnerabilities': '安全性弱點',
    'Copilot also uses filters designed to identify and suppress some insecure code patterns. These safeguards do not detect every vulnerability, so users should still review and test generated code and follow established secure-development practices.':
      'Copilot 也使用篩選器來識別並阻擋某些不安全的程式碼模式。這些防護措施無法偵測所有弱點，因此使用者仍應審查並測試產生的程式碼，並遵循既有的安全開發實務。',
    'External video': '外部影片',
    'Pause animation': '暫停動畫'
  },
  // 开引号独立于引言正文，限定在品牌引言的装饰节点内转换。
  contextual: [['[data-testid="Testimonial__quoteMark"]', { '“': '「' }]],
  // React 注释拆开同一标题时合并文字，保留整个客户报告链接。
  mergeText: ['main a[href^="https://www.gartner.com/doc/reprints"]']
} satisfies PageDictionary
