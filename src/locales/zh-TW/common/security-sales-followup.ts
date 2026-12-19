import type { PageDictionary } from '../../../core/types'

/** 安全产品销售、试用与风险评估页：按真实页面结构补全说明、FAQ 与无障碍文字。 */
export default {
  static: {
    'Need customer support? For questions about your existing GitHub Enterprise installations, contact':
      '需要客戶支援？有關現有 GitHub 企業版安裝的問題，請聯絡',
    'Copilot Autofix detects vulnerabilities and provides contextual explanations.': 'Copilot 自動修正可偵測漏洞並提供結合脈絡的說明。',
    'Native security capabilities including code and secret scanning': '包含程式碼掃描與機密掃描的原生安全性功能',
    'Stay secure with ISO, SOC 2 and GDPR compliance': '符合 ISO、SOC 2 與 GDPR 要求，確保安全性',
    'GitHub Advanced Security helps developers fix potential issues before production.':
      'GitHub 進階安全性協助開發者在程式碼進入正式環境之前修正潛在問題。',
    'Get started with GitHub Advanced Security': '開始使用 GitHub 進階安全性',
    'A 30-minute live walkthrough with a GitHub security expert, tailored to your team.':
      '由 GitHub 安全性專家為你的團隊量身打造的 30 分鐘即時示範。',
    'Security and engineering leads evaluating GitHub Advanced Security for enterprise use.':
      '適合正在評估將 GitHub 進階安全性用於企業的安全性與工程主管。',
    'Get expert answers, rollout guidance, and real-world best practices.': '取得專家解答、部署指引與實際應用中的最佳實務。',
    'GitHub collaborates with 150+ technical partners, like AWS, Azure, and OpenAI, to build high accuracy secret detectors. This minimizes false positives, letting you focus on what matters.':
      'GitHub 與 AWS、Azure 和 OpenAI 等超過 150 家技術合作夥伴協作，建置高準確率的機密偵測器。這有助於減少誤判，讓你專注於重要事項。',
    'Providers get real-time alerts when their tokens appear in public code, allowing them to quickly quarantine or revoke secrets.':
      '當提供者的權杖出現在公開程式碼中時，他們會收到即時警示，進而迅速隔離或撤銷機密。',
    "Prioritize secrets based on additional information about the secret, like the secret owner's contact information or when the secret was last used.":
      '根據機密的其他資訊（例如擁有者的聯絡資訊或機密的最後使用時間）決定處理優先順序。',
    'Preview. Use AI to block unstructured secrets at push before they reach your repository. Uses AI Credits.':
      '預覽版。在推送時使用 AI 阻止非結構化機密進入儲存庫。使用 AI 點數。',
    'Define secret detectors specific to your enterprise, and configure organization-defined detectors in push protection.':
      '定義企業專用的機密偵測器，並在推送保護中設定組織定義的偵測器。',
    'Manage alert dismissals. Approve or reject alert dismissal requests from developers.':
      '管理警示的解除。核准或拒絕開發者提交的解除警示請求。',
    'Manage who can bypass push protection and when. Approve or reject bypass requests from developers.':
      '管理誰可以略過推送保護，以及何時可以略過。核准或拒絕開發者提交的略過要求。',
    "Detect credentials leaked by your enterprise members across arbitrary public GitHub surfaces in real time, even if you don't own those surfaces.":
      '即時偵測企業成員在 GitHub 任意公開區域洩漏的認證資訊，即使這些區域不屬於你所有。',
    "Find vulnerabilities in pull requests for languages and frameworks CodeQL doesn't cover. Uses AI Credits.":
      '在拉取請求中尋找 CodeQL 未涵蓋的語言與框架中的漏洞。使用 AI 點數。',
    'Preview. Scan whole repositories on demand, in any language, and track findings as code scanning alerts. Uses AI Credits.':
      '預覽版。視需要掃描使用任何語言的整個儲存庫，並以程式碼掃描警示的形式追蹤發現的問題。使用 AI 點數。',
    'Preview. Find risks unique to AI apps and agents, like indirect prompt injection, in pull requests. Uses AI Credits.':
      '預覽版。在拉取請求中尋找 AI 應用程式與代理特有的風險，例如間接提示注入。使用 AI 點數。',
    'Get suggested fixes, with explanations, for CodeQL alerts in pull requests and your backlog.':
      '為拉取請求與待辦事項中的 CodeQL 警示取得附帶說明的修正建議。',
    'Get pull requests, not just suggestions: assign up to 25 code scanning alerts, and Copilot explores your code and makes the changes. Uses AI Credits.':
      '取得的不只是建議，還有拉取請求：最多指派 25 個程式碼掃描警示，Copilot 就會探索並修改你的程式碼。使用 AI 點數。',
    'Preview. See which Dependabot alerts matter most by checking whether your JavaScript or TypeScript code calls the vulnerable function.':
      '預覽版。透過檢查 JavaScript 或 TypeScript 程式碼是否呼叫有漏洞的函式，瞭解哪些 Dependabot 警示最重要。',
    'Free during public preview, metered upon general availability': '公開預覽期間免費，正式推出後依用量計費',
    'Preview. Block malicious and risky npm packages before agents, runners, or IDEs install them.':
      '預覽版。在代理、執行器或 IDE 安裝套件之前，阻擋惡意與高風險的 npm 套件。',
    'Define and enforce an enterprise-wide policy for the licenses of your dependencies.': '針對相依性的授權制定並強制執行全企業原則。',
    'Dependabot surfaces your most critical alerts using exploitation likelihood, severity scores, triage rules, runtime context, and reachability analysis (public preview).':
      'Dependabot 根據漏洞利用可能性、嚴重性評分、分類規則、執行階段脈絡與可達性分析（公開預覽版），凸顯最關鍵的警示。',
    'Map dependencies and dependents, including transitives ones, with one-click SBOMs. Identify and prioritize critical risks faster with key metadata and auto-triage.':
      '一鍵產生 SBOM，梳理相依性與依賴這些元件的專案，包括遞移相依關係。運用關鍵中繼資料與自動分類，更快識別重大風險並決定優先順序。',
    'Stay secure with automated alerts and pull requests and remediate faster using Copilot Autofix. Dependabot groups updates for faster reviews and merges.':
      '透過自動警示與拉取請求維持安全性，並使用 Copilot 自動修正加快修復。Dependabot 會將更新分組，以加快審查與合併。',
    'Protect agents, runners, and IDEs from installing malicious and risky packages with a firewall that works in real time (public preview). Enforce policies for the licenses your open source dependencies can use with enterprise-wide license compliance.':
      '使用即時防火牆（公開預覽版），防止代理、執行器與 IDE 安裝惡意及高風險套件。透過全企業的授權條款遵循功能，強制執行開源相依性可使用哪些授權的原則。',
    'Explore package firewall': '探索套件防火牆',
    'GitHub Security Risk Assessments': 'GitHub 安全性風險評估',
    'How exposed is your organization? Run a free assessment to find out.': '你的組織面臨多大風險？執行免費評估即可瞭解。',
    'GitHub risk assessments scan your repositories for exposed credentials and code vulnerabilities, giving your team the insight to understand current risk and prioritize what to address next.':
      'GitHub 風險評估掃描儲存庫中洩漏的認證資訊與程式碼漏洞，協助團隊瞭解目前風險，並決定下一步應優先處理哪些問題。',
    'Secret risk assessment': '機密風險評估',
    'Scan your repositories for leaked credentials and see where secrets appear, which types are most common, and where protection can reduce risk.':
      '掃描儲存庫中洩漏的認證資訊，瞭解機密出現的位置、最常見的類型，以及在哪些位置實施保護可以降低風險。',
    'Code security risk assessment': '程式碼安全性風險評估',
    'Scan up to 20 active repositories to identify vulnerabilities, understand risk by severity, and see where Copilot Autofix may help speed remediation.':
      '掃描最多 20 個活躍儲存庫以識別漏洞，依嚴重性瞭解風險，並查看 Copilot 自動修正可以在哪些方面加快修復。',
    "What you'll see in your results": '評估結果包含哪些內容',
    "A clear picture of your organization's exposure, so you can understand where risk stands today, align on priorities, and make better business decisions.":
      '清楚瞭解組織面臨的風險，掌握目前風險狀況，對齊優先事項，並做出更明智的業務決策。',
    'An organization admin or security manager starts the scan. The secret risk assessment reviews every repository in your organization, while the code security risk assessment scans up to 20 repositories you choose. GitHub emails you when your results are ready.':
      '由組織管理員或安全性管理員啟動掃描。機密風險評估檢查組織中的每個儲存庫，程式碼安全性風險評估則掃描你選擇的最多 20 個儲存庫。結果準備就緒後，GitHub 會透過電子郵件通知你。',
    'Open the Code Security and Secret Protection tabs to review the results from each assessment. Secret Protection results appear as repositories are processed, while Code Security results are available after the full scan is complete.':
      '開啟「程式碼安全性」與「機密保護」分頁，查看各項評估的結果。機密保護結果會隨儲存庫處理進度陸續顯示，程式碼安全性結果則在完整掃描結束後提供。',
    "Eligible enterprise admins can start a GitHub Advanced Security trial directly from the risk assessment. If you're not eligible for a self-serve trial, you can enable Secret Protection or Code Security directly from the assessment or talk to an expert at GitHub.":
      '符合資格的企業管理員可以直接從風險評估中開始 GitHub 進階安全性試用。如果不符合自助試用資格，你可以直接從評估中啟用機密保護或程式碼安全性，或與 GitHub 專家交流。',
    'Your repositories. Your findings. Your call.': '你的儲存庫。你的發現。由你決定。',
    'Most security evaluations rely on benchmarks, demos, or coverage tables. The assessment analyzes your own repositories, so you can evaluate findings based on what your developers actually ship.':
      '大多數安全性評估依賴基準測試、示範或涵蓋範圍表。這項評估分析你自己的儲存庫，讓你能根據開發者實際交付的程式碼來評估發現的問題。',
    'Decide with evidence, not assumptions': '根據證據而非假設做出決策',
    'See findings in your own environment before deciding whether GitHub security products are the right fit.':
      '先查看自身環境中發現的問題，再決定 GitHub 安全性產品是否適合你。',
    'Validate what’s working and find what isn’t': '驗證有效做法，發現不足之處',
    'Quiet results give you evidence that your current practices are working. Specific findings—like credentials, vulnerabilities, or affected repositories—give you a fact-based case for action.':
      '沒有發現問題的結果，可以證明目前實務正在發揮作用。認證資訊、漏洞或受影響儲存庫等具體發現，則為採取行動提供事實依據。',
    'Run the assessment. Review the results. Decide what’s next.': '執行評估。查看結果。決定下一步行動。',
    'Which GitHub plans and roles can run a security risk assessment?': '哪些 GitHub 方案與角色可以執行安全性風險評估？',
    'Organization owners and security managers on GitHub Team or GitHub Enterprise Cloud. The code security risk assessment ships in GitHub Enterprise Server 3.23.':
      'GitHub 團隊版或 GitHub 企業雲端的組織擁有者與安全性管理員可以執行。程式碼安全性風險評估隨 GitHub 企業伺服器 3.23 提供。',
    'How much does the GitHub security risk assessment cost?': 'GitHub 安全性風險評估的費用是多少？',
    "Nothing. The assessment is free, including the GitHub Actions minutes used to run code scans. You won't be charged for GitHub Code Security or Secret Protection licenses during the assessment.":
      '無需付費。評估完全免費，包括執行程式碼掃描所用的 GitHub 動作分鐘數。評估期間不會收取 GitHub 程式碼安全性或機密保護的授權費用。',
    'How long does a GitHub security risk assessment take to complete?': '完成一次 GitHub 安全性風險評估需要多久？',
    'Most scans finish within 30 minutes. Larger or more complex organizations may take longer. GitHub emails you when the report is ready. The Secret Protection tab updates as repositories are scanned; the Code Security tab populates when the full scan completes.':
      '大多數掃描在 30 分鐘內完成。規模較大或較複雜的組織可能需要更長時間。報告準備就緒後，GitHub 會透過電子郵件通知你。機密保護分頁會隨著儲存庫掃描進度更新；程式碼安全性分頁則在完整掃描結束後顯示結果。',
    'How often can you run a GitHub security risk assessment?': '多久可以執行一次 GitHub 安全性風險評估？',
    'Every 90 days. You can change which repositories are scanned each time.': '每 90 天一次。每次都可以變更要掃描的儲存庫。',
    'What does the GitHub security risk assessment scan for?': 'GitHub 安全性風險評估掃描哪些內容？',
    "For secrets, GitHub reviews your organization's repositories for exposed credentials across provider patterns and generic patterns. For code, GitHub scans up to 20 repositories using CodeQL, defaulting to those with the most commit activity in the last 90 days. You can change the selection before running the scan.":
      '針對機密，GitHub 會檢查組織中的儲存庫，使用提供者模式與一般模式尋找洩漏的認證資訊。針對程式碼，GitHub 會使用 CodeQL 掃描最多 20 個儲存庫，預設選擇過去 90 天內提交最活躍的儲存庫。你可以在執行掃描之前變更所選儲存庫。',
    'Will running a GitHub assessment affect my existing code scanning data?': '執行 GitHub 評估會影響現有的程式碼掃描資料嗎？',
    'No. The risk assessment uses a separate upload path and does not modify or interfere with existing code scanning alerts on your repositories.':
      '不會。風險評估使用獨立的上傳路徑，不會修改或干擾儲存庫中現有的程式碼掃描警示。',
    'What does it mean if the GitHub security risk assessment finds no issues?': '如果 GitHub 安全性風險評估沒有發現問題，代表什麼？',
    "That's a good sign. You'll have evidence that your current security practices are catching what matters. Re-run every 90 days to confirm the picture holds.":
      '這是個好跡象。它證明目前的安全性實務能夠發現重要問題。每 90 天重新執行一次，以確認情況維持不變。',
    'What can I do after reviewing my GitHub security risk assessment results?': '查看 GitHub 安全性風險評估結果後，可以採取哪些行動？',
    'Eligible enterprise admins can start a GitHub Advanced Security trial directly from the risk assessment. Depending on your eligibility, you can enable Secret Protection or Code Security, start a GitHub Advanced Security trial, or contact GitHub to speak with an expert.':
      '符合資格的企業管理員可以直接從風險評估中開始 GitHub 進階安全性試用。根據資格，你可以啟用機密保護或程式碼安全性、開始 GitHub 進階安全性試用，或聯絡 GitHub 專家交流。',
    'Does GitHub share security risk assessment results with its sales teams?': 'GitHub 會與其銷售團隊分享安全性風險評估結果嗎？',
    "Your results and contact details are shared with your account team only if you opt in, so they can follow up. If you don't opt in, your account team sees only that your organization ran an assessment. They don't receive your results or contact details.":
      '只有在你選擇同意後，評估結果與聯絡資訊才會分享給你的客戶團隊，以便跟進。如果不同意，客戶團隊只能看到組織執行過評估，不會收到評估結果或聯絡資訊。',
    'Get started with GitHub Secret Protection': '開始使用 GitHub 機密保護',
    'GitHub Secret Protection is available for organizations and enterprises that need help detecting and preventing secret leaks with secret scanning and push protection.':
      'GitHub 機密保護適用於需要藉助機密掃描與推送保護來偵測及防止機密洩漏的組織和企業。',
    'Centrally manage policy, billing, permissions, and benefits for multiple organizations.': '集中管理多個組織的原則、計費、權限與權益。',
    'Note: Copilot Business is currently unavailable for enterprise accounts.': '注意：Copilot 商務版目前不適用於企業帳號。',
    'Free for 30 days, then $49 per month/per committer': '免費試用 30 天，之後每位提交者每月 $49',
    'Free for 30 days, then $21 per user/month': '免費試用 30 天，之後每位使用者每月 $21',
    'Create an enterprise account': '建立企業帳號',
    '$19 per user/month': '每位使用者每月 $19',
    '$49 per month/per committer for private repositories': '私人儲存庫每位提交者每月 $49',
    'Create an organization account': '建立組織帳號',
    'Contact Sales | Security': '聯絡銷售人員 | 安全性',
    'See GitHub Advanced Security in action': '瞭解 GitHub 進階安全性的實際應用',
    'Get started with Secret Protection': '開始使用機密保護',
    'Choose an Enterprise plan': '選擇企業版方案',
    'Navigation menu. Current page: Supply Chain Security': '導覽功能表。目前頁面：供應鏈安全性',
    'Need customer support? For questions about your existing GitHub Enterprise installation, contact':
      '需要客戶支援？有關現有 GitHub 企業版安裝的問題，請聯絡'
  },
  contextual: [
    [
      'react-app[app-name="landing-pages"][initial-path^="/security/"]',
      {
        'Metadata checks': '中繼資料檢查',
        'Uses AI Credits': '使用 AI 點數',
        'Alert dismissal controls': '警示解除控制',
        'Public monitoring': '公開監控',
        'Code scanning for AI applications': '適用於 AI 應用程式的程式碼掃描',
        'Reachability analysis for Dependabot': 'Dependabot 可達性分析',
        'Package firewall': '套件防火牆',
        'Open Source License Compliance': '開源授權條款遵循',
        'Run an assessment': '執行評估',
        'Run the assessment': '執行評估',
        'Review the results': '查看結果',
        'Take the next step': '採取下一步行動',
        'Test your actual code': '測試你的實際程式碼',
        'Decide on the facts': '根據事實做出決策'
      }
    ],
    [
      'main:has(a[href^="/account/enterprises/new?with=secret-protection"])',
      {
        'Enterprise account': '企業帳號',
        'Other options:': '其他選項：',
        'A single organization.': '單一組織。'
      }
    ],
    [
      'main a[href^="https://support.github.com/contact?tags=dotcom-enterprise"]',
      {
        'Enterprise Support': '企業支援'
      }
    ],
    [
      'react-app[initial-path="/security/advanced-security/demo"] h2[class*="LogoSuite"]',
      {
        logos: '客戶標誌'
      }
    ]
  ],
  // 页面 FAQ 使用 React 注释拆分文本，没有链接；合并后命中已有完整句条目。
  mergeText: ['react-app[initial-path="/security/advanced-security/software-supply-chain"] details[name^="faq-"] p']
} satisfies PageDictionary
