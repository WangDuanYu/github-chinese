import type { PageDictionary } from '../../../core/types'

/** /features/code-quality：产品介绍、定价、功能清单与常见问题。 */
export default {
  scoped: {
    'GitHub Code Quality surfaces findings in pull requests with reviewable fixes before merge, then helps you enforce consistent standards with Rulesets.':
      'GitHub 程式碼品質直接在提取要求中顯示發現的問題，並在合併前提供可供審查的修正，再透過規則集協助你落實一致的標準。',
    'Stay in the workflow': '保持工作流程順暢',
    'GitHub Code Quality surfaces findings directly in pull requests, so developers don’t have to switch to a separate dashboard.':
      'GitHub 程式碼品質直接在提取要求中顯示發現的問題，開發者無須切換至另一個儀表板。',
    'Fix issues as you review': '審查時即時修正問題',
    'Each finding includes a reviewable fix developers can apply before merging.':
      '每個發現的問題都附有可供審查的修正，開發者可以在合併前套用。',
    'Reduce backlog and ship faster': '減少待辦工作並加快交付',
    'Spend less time triaging quality issues and more time reviewing and shipping fixes.':
      '減少分類處理品質問題的時間，將更多時間用於審查和交付修正。',
    'Everything you need to enforce quality': '落實程式碼品質所需的一切',
    'Detection built for AI-era code': '專為 AI 時代程式碼打造的偵測',
    'Deterministic CodeQL analysis catches what rules handle. AI-assisted detection catches what they miss. Together they keep pace with code your developers generate faster than any rule library grows.':
      '確定性的 CodeQL 分析偵測規則能涵蓋的問題，AI 輔助偵測則補足規則遺漏之處。兩者結合，即使開發者產生程式碼的速度超過規則庫的更新速度，也能及時偵測。',
    'See how detection works': '瞭解偵測原理',
    'Fix at the source': '從源頭修正',
    'Your developers do not open a dashboard. They open a pull request. Copilot Autofix suggests the fix right there. They review, edit, or dismiss it. Nothing merges on its own.':
      '開發者不必開啟儀表板，只需開啟提取要求，Copilot 自動修正就會直接提供修正建議，由開發者審查、編輯或忽略。任何變更都不會自行合併。',
    'Explore Autofix': '探索自動修正',
    'One standard, no matter who or what writes the code': '無論程式碼由誰撰寫，都遵循同一標準',
    'The same Rulesets govern the code your developers write, the findings Copilot code review returns, and the pull requests your coding agents open. Quality and security, one workflow.':
      '同一套規則集管理開發者撰寫的程式碼、Copilot 程式碼審查發現的問題，以及程式開發代理建立的提取要求。品質與安全融入同一工作流程。',
    'See how rulesets work': '瞭解規則集的運作方式',
    'Bring Code Quality to your organization': '在組織中使用程式碼品質',
    'Quality in the pull request, governance across your organization.': '在提取要求中保障品質，在整個組織中實施治理。',
    'per committer / month + usage': '每位提交者每月另加用量費用',
    "What's included": '包含內容',
    'Hybrid detection (deterministic CodeQL plus AI-assisted)': '混合偵測（確定性 CodeQL 分析與 AI 輔助偵測）',
    'Autofix in the pull request': '提取要求內的自動修正',
    'Rulesets quality gates, coverage thresholds, and merge protection': '規則集品質關卡、涵蓋率門檻和合併保護',
    'Maintainability and reliability scoring': '可維護性和可靠性評分',
    'Coverage ingestion (Cobertura XML)': '涵蓋率報告匯入（Cobertura XML）',
    'Organization-wide deployment, dashboards, and APIs': '組織範圍的部署、儀表板和 API',
    '$10 USD per committer / month plus usage-based billing for AI features and Actions minutes. Public repositories: $0 per committer + usage-based billing for AI-powered work. Available on GitHub Enterprise Cloud and GitHub Team.':
      '每位提交者每月 10 美元，AI 功能和動作分鐘數另依用量計費。公開儲存庫：每位提交者 0 美元，AI 功能依用量計費。適用於 GitHub 企業雲端和 GitHub 團隊版。',
    'How much does Code Quality cost?': '程式碼品質如何計費？',
    '$10 per committer per month, plus usage-based billing for AI-powered work. Deterministic CodeQL scans use GitHub Actions minutes. Public repositories carry no per-committer charge, with usage-based billing for AI-powered capabilities.':
      '每位提交者每月 10 美元，AI 功能另依用量計費。確定性的 CodeQL 掃描使用 GitHub 動作分鐘數。公開儲存庫不按提交者收費，AI 功能依用量計費。',
    'Which languages does Code Quality support?': '程式碼品質支援哪些語言？',
    'Java, JavaScript, TypeScript, Python, Ruby, C#, and Go.': 'Java、JavaScript、TypeScript、Python、Ruby、C# 和 Go。',
    'Do I need another tool for test coverage?': '測試涵蓋率需要其他工具嗎？',
    'No. Code Quality renders coverage reports from your existing test tooling in Cobertura XML format, then gates merges on your thresholds through Rulesets. It reads your coverage; it does not instrument your tests.':
      '不需要。程式碼品質讀取現有測試工具產生的 Cobertura XML 格式涵蓋率報告，再透過規則集依你設定的門檻限制合併。它讀取涵蓋率資料，不會為測試加入檢測程式碼。',
    'How is this different from GitHub Advanced Security?': '這與 GitHub 進階安全性有何不同？',
    'GitHub Advanced Security covers security: Code Security finds vulnerabilities, and Secret Protection finds exposed credentials. Code Quality covers maintainability, reliability, and coverage, and the two disciplines work together. Quality issues are where vulnerabilities can hide, so cleaner code gives your security team less to reason about. Code Quality and Code Security run on the same CodeQL engine, and both report through one Security and quality overview.':
      'GitHub 進階安全性專注於安全：程式碼安全性找出漏洞，機密保護找出外洩的認證。程式碼品質關注可維護性、可靠性和涵蓋率，兩者相輔相成。品質問題可能隱藏漏洞，因此更清晰的程式碼可減輕安全團隊的分析負擔。程式碼品質和程式碼安全性使用相同的 CodeQL 引擎，並透過統一的安全性和品質概觀報告結果。',
    'Does Code Quality work with Copilot code review?': '程式碼品質可以與 Copilot 程式碼審查搭配使用嗎？',
    'Yes, as integrated-but-separate experiences. Copilot code review gives your developers in-context feedback while they author, and its comments are ephemeral. Code Quality gives your leaders persistent findings, enforceable gates, and reporting across repositories and time. Both appear in the pull request.':
      '可以，兩者互相整合，又各自獨立。Copilot 程式碼審查在開發者撰寫程式碼時依脈絡提供意見，其留言是暫時性的。程式碼品質為負責人提供持續追蹤的問題、可強制執行的關卡，以及跨儲存庫和時間範圍的報告。兩者都顯示在提取要求中。',
    'Is Code Quality a compliance product?': '程式碼品質是法規遵循產品嗎？',
    'No. Code Quality supports internal governance and developer workflow. It is not attestation against a regulatory standard or audit framework.':
      '不是。程式碼品質支援內部治理和開發者工作流程，不能作為符合監管標準或稽核架構的證明。',
    'Can I govern quality across my whole organization?': '可以管理整個組織的程式碼品質嗎？',
    'Yes. Deploy Code Quality organization-wide with dashboards, bulk actions, APIs, and repository- and org-level scoring.':
      '可以。在整個組織中部署程式碼品質，並使用儀表板、大量操作、API，以及儲存庫和組織層級的評分。',
    'Where can my team learn to set it up?': '團隊可以在哪裡學習如何設定？',
    'The GitHub Code Quality learning pathway walks through enabling checks, setting rulesets, fixing findings with Autofix, and reading the dashboards.':
      'GitHub 程式碼品質學習路徑介紹如何啟用檢查、設定規則集、使用自動修正處理問題，以及查看儀表板。',
    'Start the pathway': '開始學習路徑'
  }
} satisfies PageDictionary
