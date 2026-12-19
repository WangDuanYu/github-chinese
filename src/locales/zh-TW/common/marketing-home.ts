import type { PageDictionary } from '../../../core/types'

const HOME = 'react-app[app-name="landing-pages"][initial-path="/home"]'

/** /home 营销首页；动画标题只合并每一行，保留原生节点、行边界和动画属性。 */
export default {
  static: {
    'Change is constant. GitHub keeps you ahead.': '變化始終在發生，GitHub 助你保持領先。',
    'GitHub Universe ‘26 Recap': 'GitHub Universe 2026 回顧',
    'Software still starts with you': '軟體創作依然始於你',
    'Software still starts': '軟體創作依然',
    'with you': '始於你',
    'Product walkthrough': '產品示範',
    'Product walkthrough chapters': '產品示範章節',
    'Direct the fix': '指導修復',
    'Check the results': '檢查結果',
    'Approve and merge': '核准並合併',
    'See it shipped': '檢視交付成果',
    'Copilot reviews proposed code changes.': 'Copilot 審查提議的程式碼變更。',
    'Copilot works directly on a requested fix.': 'Copilot 直接處理所要求的修復。',
    'Copilot checks the completed work.': 'Copilot 檢查已完成的工作。',
    'Copilot prepares the changes for approval and merge.': 'Copilot 準備好變更，以供核准和合併。',
    'Copilot ships the completed work.': 'Copilot 交付已完成的工作。',
    'Previous chapter': '上一章',
    'Next chapter': '下一章',
    'Replay from beginning': '從頭播放',
    'GitHub activity': 'GitHub 動態',
    'Pause activity': '暫停動態',
    'Resume activity': '繼續動態',
    'developers building on GitHub': '位開發者在 GitHub 上建置專案',
    'repositories created every minute': '個儲存庫每分鐘被建立',
    'pull requests merged each month': '個提取要求每月被合併',
    'Let Copilot handle the models': '讓 Copilot 來處理模型選擇',
    'Copilot Fusion selects or combines models to balance quality, speed, and cost for the task.':
      'Copilot Fusion 選擇或組合模型，為任務平衡品質、速度與成本。',
    'GitHub Platform': 'GitHub 平台',
    'More ways to use GitHub': '使用 GitHub 的更多方式',
    'See plans and pricing': '查看方案與定價',
    'Explore Actions': '探索 GitHub 動作',
    'Explore Code Quality': '探索程式碼品質',
    'Start Enterprise free trial': '開始免費試用企業版',
    'Vulnerability detection and response': '弱點偵測與回應',
    "Whatever you're building, you can build it on GitHub": '無論建置什麼，都能在 GitHub 上實現',
    'What our customers say': '聽聽客戶怎麼說',
    'Previous testimonial': '上一則客戶評價',
    'Next testimonial': '下一則客戶評價',
    'Testimonial navigation': '客戶評價導覽',
    "GitHub is one of the de facto tools that engineers want to use, and because of that, we don't have long, expensive onboarding periods or productivity gaps.":
      'GitHub 是工程師普遍願意使用的工具之一，因此我們無需經歷漫長而昂貴的到職訓練，也不會出現生產力落差。',
    'CTO, Coinbase': 'Coinbase 技術長',
    'With the time savings Copilot unlocks, our developers are empowered to spend more time on the tasks they enjoy the most — creative-problem solving, innovative projects and experimentation.':
      'Copilot 節省下來的時間，讓開發者能夠更多地投入自己最喜歡的工作：創造性地解決問題、創新專案與實驗。',
    'Head of AI Accelerator, Mercedes-Benz': 'Mercedes-Benz AI 加速器負責人',
    'GitHub has been critical to evolving our software development lifecycle. We now average about 4,000 commits daily, a speed that just wouldn’t have been possible otherwise.':
      'GitHub 對改進我們的軟體開發生命週期至關重要。如今我們平均每天提交約 4,000 次，沒有它就不可能達到這樣的速度。',
    'Distinguished Engineer, Home Depot': 'Home Depot 傑出工程師',
    'GitHub helps us build better solutions, faster. And in the end, it’s our clients who benefit.':
      'GitHub 幫助我們更快地建置更好的解決方案，而最終受益的是我們的客戶。',
    'Application architect, Accenture': 'Accenture 應用程式架構師',
    'With GitHub Copilot, our developers stay in the flow state and keep momentum instead of clawing through code libraries or documentation.':
      '藉助 GitHub Copilot，開發者能夠保持心流狀態與工作節奏，無需費力翻找程式庫或文件。',
    'Engineering Director, Duolingo': 'Duolingo 工程總監',
    'public and open source repositories': '個公開與開放原始碼儲存庫',
    'of the Fortune 100 uses GitHub': '的財富 100 大企業使用 GitHub',
    'Companies using GitHub': '使用 GitHub 的企業',
    'Mercado Libre cuts coding time by 50%with GitHub Copilot': 'Mercado Libre 藉助 GitHub Copilot 將程式設計時間縮短 50%',
    'Mercado Libre cuts coding time by 50% with GitHub Copilot': 'Mercado Libre 藉助 GitHub Copilot 將程式設計時間縮短 50%',
    'Featured repositories': '精選儲存庫',
    'Built with GitHub': '使用 GitHub 建置',
    'BUILT WITH GITHUB': '使用 GitHub 建置',
    "Join the world's largest developer community": '加入全球最大的開發者社群',
    'Every project adds something new to the community. Explore what developers are building across GitHub, then create an account and contribute your own.':
      '每個專案都為社群帶來新意。探索開發者在 GitHub 上建置的專案，然後建立帳戶，貢獻你自己的作品。',
    'GitHub Copilot desktop interface': 'GitHub Copilot 桌面介面',
    'A pull request with a merge stack': '包含合併堆疊的提取要求',
    'GitHub Copilot working with repository context': 'GitHub Copilot 使用儲存庫內容脈絡工作',
    'A successful GitHub Actions workflow': '成功執行的 GitHub 動作工作流程',
    'A code quality autofix suggestion': '程式碼品質自動修復建議',
    'A code injection security alert': '程式碼插入安全性警示',
    'A leaked password security alert': '密碼外洩安全性警示',
    'A GitHub Codespaces environment selector': 'GitHub 程式碼空間環境選擇器'
  },
  mergeText: [HOME + ' h1[class*="Intro__header_title__"] > .line'],
  contextual: [
    [
      HOME + ' [class*="DataMarquee__event_label_text__"]',
      {
        'repo forked': '建立了分支複本',
        'repo starred': '加上了星號',
        push: '推送',
        'pull request': '提取要求',
        'branch merged': '合併了分支',
        from: '來自',
        by: '操作者'
      }
    ]
  ],
  attributeRules: [
    [HOME + ' button', 'aria-label', /^Go to testimonial (\d+)$/, '前往第 $1 則客戶評價'],
    [HOME + ' [aria-label]', 'aria-label', /^Testimonial (\d+) of (\d+)$/, '客戶評價 $1 / $2']
  ],
  regexp: [[/^([\d,]+) new stars? this week$/, '本週新增 $1 個星號']],
  ignore: [
    HOME + ' [class*="RepositoryName__"]',
    HOME + ' [class*="RepositoryDescription__"]',
    HOME + ' span[class*="DataMarquee__event_label__"] > span[class*="DataMarquee__event_label_text__"] > span:last-child'
  ]
} satisfies PageDictionary
