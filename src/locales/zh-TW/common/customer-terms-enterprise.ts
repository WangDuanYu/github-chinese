import type { PageDictionary } from '../../../core/types'

/** 客户条款更新记录、企业云和企业服务器条款；仅限各自官方条款页面。 */
export default {
  scoped: {
    'GitHub Enterprise Cloud Product Specific Terms': 'GitHub 企業雲端產品專屬條款',
    'GitHub Enterprise Server Product Specific Terms': 'GitHub 企業伺服器產品專屬條款'
  },
  contextual: [
    [
      'main react-app[app-name="landing-pages"][initial-path="/customer-terms/github-enterprise-cloud-product-specific-terms"]',
      {
        'Customer Terms': '客戶條款',
        'GitHub Enterprise Cloud': 'GitHub 企業雲端',
        'GitHub Enterprise Cloud Product Specific Terms': 'GitHub 企業雲端產品專屬條款',
        'The Agreement consists of these Product Specific Terms for GitHub Enterprise Cloud, combined with your main agreement with us – the GitHub Customer Agreement’s General Terms, or the GitHub Corporate Terms of Service or similar legacy agreement, plus any additional terms GitHub or its Affiliates present when an order is placed. This combined document is the “Agreement.”':
          '本合約由 GitHub 企業雲端的這些產品專屬條款、你與我們簽訂的主合約（GitHub 客戶合約的一般條款、GitHub 企業服務條款或類似的舊版合約），以及 GitHub 或其關聯公司在下訂單時提供的任何附加條款共同組成。這些文件統稱為「合約」',
        'If you purchase GitHub under a Microsoft agreement, this document does not apply to you. Your use of GitHub Enterprise Cloud is instead governed by your Microsoft Product Terms, including the Microsoft Product Terms for GitHub Offerings.':
          '如果你透過 Microsoft 合約購買 GitHub，則本文件不適用於你。你對 GitHub 企業雲端的使用應受 Microsoft 產品條款的約束，其中包括 GitHub 產品的 Microsoft 產品條款。',
        '1. Accounts.': '1. 帳戶。',
        'Customer controls and is responsible for any Organization created on Customer’s behalf and all Content created or made available in its Organization(s). GitHub is not responsible for any public display or misuse of user-generated content.':
          '客戶控制以其名義建立的任何組織以及在其組織中建立或提供的所有內容，並對其負責。GitHub 不對使用者生成內容的任何公開展示或濫用負責。',
        'A. Account responsibility.': 'A. 帳戶責任。',
        'Customer is responsible for access to its Private Repositories and maintaining the security of its account login credentials.':
          '客戶負責其私人儲存庫的存取權限，並負責維護其帳戶登入認證資訊的安全。',
        'B. Account security.': 'B. 帳戶安全。',
        'Customer’s End Users must comply with the Acceptable Use Policies.': '客戶的終端使用者必須遵守可接受使用政策。',
        'C. Use policies.': 'C. 使用政策。',
        'GitHub may suspend use of Online Services without terminating this Agreement during any period of Customer’s material breach.':
          '在客戶嚴重違約期間，GitHub 可以暫停客戶對線上服務的使用，而無需終止本合約。',
        'D. Suspension.': 'D. 暫停服務。',
        'GitHub does not access Customer Content unless required for support matters or security purposes.':
          '除非支援服務或安全目的需要，否則 GitHub 不會存取客戶內容。',
        'E. Access.': 'E. 存取。',
        'GitHub has a Digital Millennium Copyright Act (DMCA) Takedown Policy which applies to claims of copyright infringement.':
          'GitHub 制定了《數位千禧年著作權法》（DMCA）下架政策，適用於著作權侵權索賠。',
        'F. DMCA.': 'F. DMCA。',
        '2. Content.': '2. 內容。',
        'Customer owns Content it creates and will fully comply with any third-party licenses relating to Content that Customer posts.':
          '客戶擁有其建立的內容，並應完全遵守與其發佈內容相關的任何第三方授權。',
        'A. Ownership of Content.': 'A. 內容所有權。',
        'Customer grants to External End Users a nonexclusive, worldwide license to use Customer Content of its Public Repositories, as permitted by the functionality of the Products. The license is granted for as long as the Customer Content is available in the Online Services. If separate license terms apply to Customer Content, Customer will ensure that they grant at least these permissions to External End Users.':
          '客戶授予外部終端使用者一項非獨佔、全球性的授權，允許其在產品功能允許的範圍內使用客戶公開儲存庫中的客戶內容。只要客戶內容仍可透過線上服務取得，此授權即保持有效。如果客戶內容適用單獨的授權條款，客戶應確保這些條款至少向外部終端使用者授予上述權限。',
        'B. License grant to External End Users.': 'B. 向外部終端使用者授予授權。',
        'Unless Customer Content comes with a separate license granting GitHub the rights it needs to run the Online Services, Customer grants to GitHub the right to use Customer Content and make incidental copies as necessary to provide the Online Services or support, or for security reasons. These rights apply to both Public and Private Repositories.':
          '除非客戶內容附帶單獨的授權，並已向 GitHub 授予執行線上服務所需的權利，否則客戶授予 GitHub 使用客戶內容以及在提供線上服務、支援或出於安全原因而有必要時製作附帶複本的權利。這些權利同時適用於公開儲存庫和私人儲存庫。',
        'C. License grant to GitHub.': 'C. 向 GitHub 授予授權。',
        'Unless otherwise specifically agreed (for example in a contributor license agreement), whenever Customer adds Content to a repository, it licenses such Content under the same terms as the license for that repository.':
          '除非另有明確約定（例如在貢獻者授權合約中），客戶每次向儲存庫新增內容時，即按照該儲存庫授權的相同條款授權該內容。',
        'D. Contributions Under Repository License.': 'D. 按儲存庫授權貢獻內容。',
        '3. Other Products and Features.': '3. 其他產品與功能。',
        'Customer’s use of other products and features may be subject to the GitHub Terms for Additional Products and Features or other Product Specific Terms.':
          '客戶對其他產品和功能的使用可能受 GitHub 附加產品與功能條款或其他產品專屬條款的約束。',
        '4. Non-GitHub Products.': '4. 非 GitHub 產品。',
        'GitHub may make non-GitHub products available through the Online Services. If Customer uses any non-GitHub products with the Online Services, Customer may not do so in any way that would subject GitHub’s intellectual property to obligations beyond those expressly included in the Agreement. GitHub assumes no responsibility or liability for any non-GitHub products. Customer’s use of non-GitHub products is governed by any applicable terms between Customer and the publisher of the non-GitHub products.':
          'GitHub 可以透過線上服務提供非 GitHub 產品。如果客戶將任何非 GitHub 產品與線上服務一同使用，則不得以任何方式使 GitHub 的智慧財產權承擔本合約明確規定之外的義務。GitHub 不對任何非 GitHub 產品承擔任何責任。客戶對非 GitHub 產品的使用受客戶與相應產品發佈者之間任何適用條款的約束。',
        '5. Support and SLA.': '5. 支援與服務等級合約。',
        'The Online Services includes Support and SLA.': '線上服務包含支援服務和服務等級合約。',
        '6. Data Protection.': '6. 資料保護。',
        'The terms of the Data Protection Agreement and the GitHub Privacy Statement apply to the Online Service. Any person, entity, or service collecting data from the Online Service must comply with the GitHub Privacy Statement.':
          '資料保護合約和 GitHub 隱私權聲明的條款適用於線上服務。任何從線上服務收集資料的個人、實體或服務都必須遵守 GitHub 隱私權聲明。',
        '7. Enterprise Managed Users.': '7. 企業託管使用者。',
        'If you use GitHub Enterprise Cloud with the “Enterprise Managed Users” feature, the portions of these terms that relate to Public Repositories do not apply to you.':
          '如果你使用帶有「企業託管使用者」功能的 GitHub 企業雲端，則本條款中與公開儲存庫相關的部分不適用於你。',
        '8. Definitions.': '8. 定義。',
        '“Acceptable Use Policies” means the GitHub Acceptable Use Policies available at gh.io/aup.':
          '「可接受使用政策」指 gh.io/aup 上提供的 GitHub 可接受使用政策。',
        '“Content” means text, data, software, images and any other materials that are displayed or otherwise made available through the Online Services.':
          '「內容」指透過線上服務展示或以其他方式提供的文字、資料、軟體、影像和任何其他材料。',
        '“Customer Content” means Content that Customer creates, owns, or to which Customer holds the rights.':
          '「客戶內容」指客戶建立、擁有或對其持有權利的內容。',
        '“Data Protection Agreement” means the GitHub Data Protection Agreement available at gh.io/dpa.':
          '「資料保護合約」指 gh.io/dpa 上提供的 GitHub 資料保護合約。',
        '“Digital Millennium Copyright Act (DMCA) Takedown Policy” means GitHub’s process for handling notices of copyright infringement, available on github.com/site-policy.':
          '「《數位千禧年著作權法》（DMCA）下架政策」指 GitHub 處理著作權侵權通知的流程，詳見 github.com/site-policy。',
        '“End User” means any person or machine account that Customer permits to use a Product or access Customer Content.':
          '「終端使用者」指客戶允許其使用產品或存取客戶內容的任何個人或機器帳戶。',
        '“Enterprise Managed Users” means the product functionality in GitHub Enterprise where the Customer manages the lifecycle and authentication of Customer’s End Users.':
          '「企業託管使用者」指 GitHub 企業版中的一種產品功能，客戶可以藉此管理其終端使用者的生命週期和身份驗證。',
        '“External End User” means an individual, not including Customer’s End Users, who visits or uses the Online Services.':
          '「外部終端使用者」指存取或使用線上服務的個人，但不包括客戶的終端使用者。',
        '“General Terms” means Customer’s accepted GitHub General Terms or Microsoft equivalent, such as the Microsoft Business and Services Agreement.':
          '「一般條款」指客戶已接受的 GitHub 一般條款或 Microsoft 的同等合約，例如 Microsoft 商業和服務合約。',
        '“GitHub Terms for Additional Products and Features” means the terms for other products and features available at github.com/additional-products-and-features-terms.':
          '「GitHub 附加產品與功能條款」指 github.com/additional-products-and-features-terms 上提供的其他產品與功能的條款。',
        '“Microsoft Product Terms for GitHub Offerings” means the terms available at aka.ms/GHterms.':
          '「GitHub 產品的 Microsoft 產品條款」指 aka.ms/GHterms 上提供的條款。',
        '“Online Service” means the GitHub-hosted service to which Customer subscribes under this Agreement.':
          '「線上服務」指客戶根據本合約訂閱的 GitHub 託管服務。',
        '“Organization” means a shared workspace that may be associated with a single entity/Customer or with one or more End Users where multiple End Users can collaborate across many projects at once. An End User can be a member of more than one Organization.':
          '「組織」指一個共享工作區，可以關聯單個實體或客戶，也可以關聯一個或多個終端使用者，供多個終端使用者同時在多個專案中協作。終端使用者可以加入多個組織。',
        '“Previews” means Products provided for preview, evaluation, demonstration or trial purposes, or pre-release versions of the Products.':
          '「預覽版」指用於預覽、評估、演示或試用目的的產品，或產品的預先發行版本。',
        '“Privacy Statement” means the document describing GitHub’s processing of Customer’s personal data, available at gh.io/privacy.':
          '「隱私權聲明」指描述 GitHub 如何處理客戶個人資料的文件，詳見 gh.io/privacy。',
        '“Private Repository” means a repository which allows a Customer or an End User to control access to Content.':
          '「私人儲存庫」指允許客戶或終端使用者控制內容存取權限的儲存庫。',
        '“Product” means all Software, Online Services and Additional products that GitHub offers, including Previews, updates, patches, bug fixes and support provided by GitHub.':
          '「產品」指 GitHub 提供的所有軟體、線上服務和附加產品，包括 GitHub 提供的預覽版、更新、修補程式、錯誤修正和支援服務。',
        '“Product Specific Terms” means the terms for specific Products available at gh.io/terms.':
          '「產品專屬條款」指 gh.io/terms 上提供的特定產品條款。',
        '“Public Repository” means a repository where Content is visible to all End Users, including External End Users.':
          '「公開儲存庫」指內容對所有終端使用者（包括外部終端使用者）可見的儲存庫。',
        '“SLA” means GitHub Online Services SLA, available at github.com/customer-terms, which specifies the minimum service level for the Online Services.':
          '「服務等級合約」（SLA）指 github.com/customer-terms 上提供的 GitHub 線上服務等級合約，其中規定了線上服務的最低服務水平。',
        '“Support” means GitHub’s support programs described at gh.io/about-support.':
          '「支援」指 gh.io/about-support 所述的 GitHub 支援計畫。',
        'Version: October 2024': '版本：2024 年 10 月'
      }
    ],
    [
      'main react-app[app-name="landing-pages"][initial-path="/customer-terms/github-enterprise-server-product-specific-terms"]',
      {
        'Customer Terms': '客戶條款',
        'GitHub Enterprise Server': 'GitHub 企業伺服器',
        'GitHub Enterprise Server Product Specific Terms': 'GitHub 企業伺服器產品專屬條款',
        'The Agreement consists of these GitHub Enterprise Server Product Specific Terms (which may be updated), the General Terms that Customer accepted, and any additional terms GitHub or its Affiliates present when an order is placed.':
          '本合約由這些 GitHub 企業伺服器產品專屬條款（可能會更新）、客戶接受的一般條款，以及 GitHub 或其關聯公司在下訂單時提供的任何附加條款共同組成。',
        '1. License specifics.': '1. 授權詳情。',
        'The Software is deemed delivered when the License Key is made available for download.': '當授權金鑰可供下載時，即視為軟體已交付。',
        'License Key.': '授權金鑰。',
        'GitHub will make Updates and Releases available for download. Customer must update the Software at least once per year.':
          'GitHub 將提供更新和發行版本供下載。客戶必須至少每年更新一次軟體。',
        'Updates.': '更新。',
        'Customer will provide GitHub with a Software-generated report upon 30 days’ notice, verifying that its use is in accordance with the Agreement. For any unlicensed use, Customer will order sufficient licenses within 30 days to cover the period of its unlicensed use.':
          '客戶應在收到提前 30 天發出的通知後，向 GitHub 提供由軟體生成的報告，以驗證其使用符合本合約。對於任何未經授權的使用，客戶應在 30 天內訂購足夠的授權，以涵蓋未經授權的使用期間。',
        'Verifying compliance.': '驗證法規遵循。',
        'The Software includes components licensed to GitHub by third parties, including software whose licenses require GitHub to make the source code for those components available. The source code for such components will be provided upon request.':
          '本軟體包含第三方向 GitHub 授權的元件，包括授權要求 GitHub 提供其原始碼的軟體。如有請求，將提供這些元件的原始碼。',
        'Third-party components.': '第三方元件。',
        'Customer’s use of Additional Products and Features may be subject to additional terms.':
          '客戶對附加產品與功能的使用可能受附加條款的約束。',
        'Additional Products and Features.': '附加產品與功能。',
        '2. Support.': '2. 支援。',
        'The Software includes Support.': '本軟體包含支援服務。',
        '3. Definitions.': '3. 定義。',
        '“Additional Products and Features” means additional offerings and features that GitHub may make available as listed on github.com/additional-products-and-features-terms.':
          '「附加產品與功能」指 GitHub 可能提供的附加產品和功能，詳見 github.com/additional-products-and-features-terms。',
        '“License Key” means the data file that permits Customer to install and use the Software.':
          '「授權金鑰」指允許客戶安裝和使用本軟體的資料文件。',
        '“Release” means a Software release that GitHub makes generally available to its customers, along with Product documentation, containing enhancements, new features, or new functionality.':
          '「發行版本」指 GitHub 向客戶正式提供的軟體發行版本本及其產品文件，其中包含增強功能、新功能或新的功能特性。',
        '“Software” means GitHub Enterprise Server on-premises software, Releases and Updates.':
          '「軟體」指本地部署的 GitHub 企業伺服器軟體及其發行版本和更新。',
        '“Support” means GitHub’s support programs described at github.com/support-enterprise.':
          '「支援」指 github.com/support-enterprise 所述的 GitHub 支援計畫。',
        '“Update” means a Software release that GitHub makes generally available to its customers, along with Product documentation, containing error corrections or bug fixes.':
          '「更新」指 GitHub 向客戶正式提供的軟體發行版本本及其產品文件，其中包含錯誤更正或缺陷修復。',
        'Version: June 2021': '版本：2021 年 6 月'
      }
    ],
    [
      'main react-app[app-name="landing-pages"][initial-path="/customer-terms/updates"]',
      {
        'Customer Terms': '客戶條款',
        'Updates to Customer Terms': '客戶條款更新',
        'We only list agreement documents that have been updated in the particular month. If a document is not listed, no changes have been made to those terms in that month.':
          '我們僅列出在相應月份更新過的合約文件。如果某文件未列出，則表示該月未對其條款作出更改。',
        'Updates June 2026': '2026 年 6 月更新',
        'GitHub Service Level Agreement': 'GitHub 服務等級合約',
        'The GitHub SLA has been completely rewritten from the ground up, based on your feedback that our 2021 SLA was "dated" and significantly different from the Microsoft standard language customers expected.':
          '根據你們意見回饋的意見（即我們的 2021 年版服務等級合約已經「過時」，並且與客戶預期的 Microsoft 標準措辭有很大差異），我們從頭完整重寫了 GitHub 服務等級合約。',
        'Our new SLA now largely mirrors the Microsoft SLA, in both content and style. We have three SLA service tiers covering the same products from the prior edition. We also made clarifying edits in Section 3 regarding who to contact to request service credits, and clarified in Section 5(B) that the GitHub Enterprise Cloud service features covered by the SLA are actually part of GitHub Enterprise Cloud.':
          '我們的新版服務等級合約在內容和風格上現已大體與 Microsoft 的服務等級合約保持一致。我們設定了三個服務等級，涵蓋上一版中的相同產品。我們還在第 3 條中明確說明應聯絡誰來申請服務抵扣額度，並在第 5(B) 條中明確指出，服務等級合約所涵蓋的 GitHub 企業雲端服務功能實際上屬於 GitHub 企業雲端的一部分。',
        'This June 2026 version of the GitHub SLA will apply to new customers and renewals beginning 1 June 2026. If your agreement uses the 2021 GitHub SLA and you need a copy for your records, please':
          '此 2026 年 6 月版 GitHub 服務等級合約將適用於自 2026 年 6 月 1 日起的新客戶和續訂。如果你的合約使用 2021 年版 GitHub 服務等級合約，而你需要複本以供存檔，請',
        '.': '。',
        'contact us': '聯絡我們',
        'Updates March 2026': '2026 年 3 月更新',
        'GitHub Copilot Product Specific Terms': 'GitHub Copilot 產品專屬條款',
        'At the top of the document, inserted a preamble noting that the terms are deprecated as of 5 March 2026 and new subscriptions will be governed by the GitHub Generative AI Services Terms. No other terms were changed.':
          '在文件開頭新增了序言，說明這些條款自 2026 年 3 月 5 日起棄用，新訂閱將受 GitHub 生成式 AI 服務條款的約束。其他條款未作更改。',
        'GitHub Generative AI Services Terms': 'GitHub 生成式 AI 服務條款',
        'This new document has an expanded scope to include all GitHub products that use generative AI, regardless of what the product is named. It replaces the GitHub Copilot Product Specific Terms for new subscriptions and renewals that take place beginning 5 March 2026 or later.':
          '這份新文件擴大了適用範圍，涵蓋所有使用生成式 AI 的 GitHub 產品，而不論產品名稱為何。對於自 2026 年 3 月 5 日起發生的新訂閱和續訂，它將取代 GitHub Copilot 產品專屬條款。',
        'The commitments in the deprecated GitHub Copilot Product Specific Terms are included in these replacement terms. This document is not intended to limit any preexisting protections our customers had.':
          '已棄用的 GitHub Copilot 產品專屬條款中的承諾均已納入這些替代條款。本文件無意限制客戶此前享有的任何保護。',
        'Updates October 2025': '2025 年 10 月更新',
        'Pre-Release License Terms': '預先發行授權條款',
        ': moved Section 4(c) up to become Section 4(a), and updated the other section references accordingly':
          '：將第 4(c) 條上移為第 4(a) 條，並相應更新其他條款引用',
        'Section 4': '第 4 條',
        'In the first sentence, inserted the words "By default" at the beginning of the sentence and "and follows the terms below" at the end':
          '在第一句的開頭加入「預設情況下」，並在句末加入「且遵循以下條款」',
        'Section 4(a):': '第 4(a) 條：',
        'Inserted three new sentences providing for DPA coverage of certain pre-release software':
          '新增三句話規定資料保護合約對某些預先發行軟體的覆蓋範圍',
        'GitHub Data Protection Agreement': 'GitHub 資料保護合約',
        'In the first sentence, inserted "unless expressly designated by GitHub as being governed by this DPA."':
          '在第一句中加入「除非 GitHub 明確指定其受本資料保護合約約束。」',
        'Section 2(A)(ii):': '第 2(A)(ii) 條：',
        'In the second sentence, deleted "which" and replaced with "Previews", and inserted the word "are" before "offered"':
          '在第二句中刪除「which」並替換為「Previews」，且在「offered」之前加入「are」',
        'Updates August 2025': '2025 年 8 月更新',
        'In the first sentence, inserted "for evaluation and testing"': '在第一句中加入「用於評估和測試」',
        'Section 2(a):': '第 2(a) 條：',
        'In the second sentence, inserted "This means" at the beginning, "evaluate its functionality and internally" in the middle, and "for evaluation but not external distribution" at the end':
          '在第二句的開頭加入「這意味著」，在句中加入「評估其功能並在內部」，並在句末加入「用於評估，但不得對外分發」',
        'In the last sentence, inserted the word "internally" in the middle, and the clause after the comma at the end':
          '在最後一句的句中加入「在內部」，並在句末加入逗號後的從句',
        'Updates July 2025': '2025 年 7 月更新',
        'Deleted the entire section previously labeled "No Indemnity" and replaced with the current section labeled "Defense of Third Party Claims"':
          '刪除原來標題為「無賠償」的整個條款，替換為當前標題為「第三方索賠抗辯」的條款',
        'Section 10:': '第 10 條：',
        'At the end of the section, inserted "This limit will not apply to the defense obligations in Section 10."':
          '在條款末尾加入「此限制不適用於第 10 條中的抗辯義務。」',
        'Section 12:': '第 12 條：',
        'Updates June 2025': '2025 年 6 月更新',
        'In the second sentence, inserted "not yet generally available" and deleted the previous language indicating the pre-release terms applied to trials of generally available software':
          '在第二句中加入「尚未正式推出」，並刪除此前表明預先發行條款適用於正式推出軟體試用版的措辭',
        'Section 1:': '第 1 條：',
        'Added "technical preview" to the list of descriptions used to identify pre-release software':
          '在用於標識預先發行軟體的描述列表中加入「技術預覽版」',
        'In the first sentence, inserted "telemetry"': '在第一句中加入「遙測」',
        'In the second sentence, inserted "Subject to the limitations in Section 4(b) below"':
          '在第二句中加入「受下文第 4(b) 條限制的約束」',
        'Changed the section format into a list': '將本條的格式改為列表',
        'Section 4(b):': '第 4(b) 條：',
        'Inserted a new three-part entry at the end of the list, confirming that customers retain ownership of their inputs to AI services, GitHub does not own outputs from those services, and that GitHub will not use either inputs or outputs for model training unless instructed in writing to do so':
          '在列表末尾新增一項，包含三個部分，確認客戶保留其向 AI 服務提交的輸入的所有權，GitHub 不擁有這些服務輸出的所有權，且除非收到書面指示，否則 GitHub 不會將輸入或輸出用於模型訓練',
        'Updates March 2025': '2025 年 3 月更新',
        'General Terms': '一般條款',
        'In the first sentence, inserted "for the products and services you use", and deleted "GitHub presents" and inserted "mutually agreed" in its place':
          '在第一句中加入「針對你使用的產品和服務」，刪除「GitHub 提供」並替換為「雙方同意」',
        'Preamble:': '序言：',
        'Added a sentence at the end of the section for purchases of GitHub through Microsoft':
          '在本條末尾新增一句說明透過 Microsoft 購買 GitHub 的情況',
        'Inserted "below" at the end of the sentence': '在句末加入「下述」',
        'General Terms Preamble:': '一般條款序言：',
        'Inserted "For volume-based Subscription Licenses" at the start of the second sentence, and added three new sentences at the end of the section for cloud-based services':
          '在第二句開頭加入「對於按數量計費的訂閱授權」，並在本條末尾新增三句話，說明基於雲的服務',
        'Section 1.3 (Accounts):': '第 1.3 條（帳戶）：',
        'Inserted "its" in the second sentence': '在第二句中加入「its」',
        'Section 1.4 (End Users):': '第 1.4 條（終端使用者）：',
        'Made grammatical changes to clarify that Product Specific Terms are product-specific': '調整語法明確產品專屬條款針對特定產品',
        'Section 1.5 (Product Specific Terms):': '第 1.5 條（產品專屬條款）：',
        'Rewrote this section to clarify that the General Terms do not apply to preview services that are still in development, which are instead governed by pre-release terms. The prior language in this section was moved to the end of Section 5.2.':
          '重寫本條，明確一般條款不適用於仍處於開發階段的預覽服務，這些服務改由預先發行條款約束。本條此前的措辭已移至第 5.2 條末尾。',
        'Section 1.6 (Early Access):': '第 1.6 條（搶先體驗）：',
        'Inserted a new subsection (f)': '新增第 (f) 款',
        'Section 1.12 (Restrictions):': '第 1.12 條（限制）：',
        'Inserted a new subsection 3.2': '新增第 3.2 款',
        'Section 3 (Data Protection):': '第 3 條（資料保護）：',
        'Rewrote the section to clarify that a pre-existing NDA replaces the entirety of Section 4':
          '重寫本條明確預先簽訂的保密合約將取代第 4 條的全部內容',
        'Section 4.1 (Existing NDA applies):': '第 4.1 條（現有保密合約適用）：',
        'Inserted "or this Agreement ends, whichever is later." at the end of the sentence': '在句末加入「或本合約結束，以較晚者為準。」',
        'Section 4.6 (Duration of confidentiality obligation):': '第 4.6 條（保密義務的期限）：',
        'Deleted "it" in the second sentence and inserted "the Product" in its place, and deleted "(a)" and "(b)" and inserted "(i)" and "(ii)" in their place':
          '在第二句中刪除「it」並替換為「the Product」，刪除「(a)」和「(b)」並分別替換為「(i)」和「(ii)」',
        'Section 5.1(b) (Software):': '第 5.1(b) 條（軟體）：',
        'Moved the language from the previous version of Section 1.6 to the end of this section. No language was changed.':
          '將舊版第 1.6 條的措辭移至本條末尾，措辭本身未作更改。',
        'Section 5.2 (Exclusions):': '第 5.2 條（例外）：',
        'In the second sentence, inserted "To the maximum extent allowed by law," at the beginning, deleted "It" and inserted "GitHub" in its place, and deleted "any" and inserted "all" in its place':
          '在第二句開頭加入「在法律允許的最大範圍內」，刪除「It」並替換為「GitHub」，刪除「any」並替換為「all」',
        'Section 5.3 (Disclaimer):': '第 5.3 條（免責宣告）：',
        'Inserted "To the extent permitted by applicable law," at the beginning of the sentence': '在句首加入「在適用法律允許的範圍內」',
        'Section 7.1 (Limitation of Liability):': '第 7.1 條（責任限制）：',
        'In subsection (c) (Exclusions), corrected a typographical error by deleting the semicolon after "business," inserting a comma in its place, and deleting the comma after "however"':
          '在第 (c) 款（例外）中，更正排印錯誤：將「business」後的分號替換為逗號，並刪除「however」後的逗號',
        'In subsection (d) (Exceptions), deleted "defense obligations above" and inserted "obligations in Section 6 above" in its place':
          '在第 (d) 款（例外情形）中，刪除「上述抗辯義務」並替換為「上述第 6 條中的義務」',
        'Inserted "For volume-based billing" at the start of the first sentence, inserted "For metered billing, and" at the start of the second sentence, and inserted "Customer agrees to pay in full" in the second sentence':
          '在第一句開頭加入「對於按數量計費」，在第二句開頭加入「對於按量計費，以及」，並在第二句中加入「客戶同意全額支付」',
        'Section 8.1 (Fees):': '第 8.1 條（費用）：',
        'Inserted "After termination of this Agreement" at the beginning of the sentence': '在句首加入「本合約終止後」',
        'Section 9.5 (Migration):': '第 9.5 條（遷移）：',
        'Deleted the previous header for the section and inserted "Entire Agreement" in its place. Inserted "This Agreement contains the entire agreement and understanding of the parties, and supersedes all prior agreements relating to its subject matter." at the beginning of the section. Inserted "when an Order is placed" in the second sentence. Inserted "On subscription renewal, any applicable Product Specific Terms in this Agreement shall be superseded by the then-current versions as to those products." at the end of the section.':
          '刪除本條原有標題，替換為「完整合約」。在本條開頭加入「本合約包含雙方的完整合約和諒解，並取代此前與其標的有關的所有合約。」在第二句中加入「下訂單時」。在本條末尾加入「訂閱續訂時，本合約中任何適用的產品專屬條款將由屆時相應產品的現行版本取代。」',
        'Section 10.2 (Entire Agreement):': '第 10.2 條（完整合約）：',
        'Deleted "Other than that," at the start of the second sentence. In the last sentence, corrected the section titles in the parentheticals and added the words "also" and "mutually".':
          '刪除第二句開頭的「除此之外」。在最後一句中，更正括號中的條款標題，並加入「也」和「雙方」。',
        'Section 10.3 (Order of precedence):': '第 10.3 條（優先順序）：',
        'Updated the GitHub email address for legal notices': '更新 GitHub 接收法律通知的電子郵箱地址',
        'Section 10.10 (Notices):': '第 10.10 條（通知）：',
        'added a new section regarding education customers': '新增關於教育客戶的條款',
        'Section 10.15 (Educational Institution Amendment):': '第 10.15 條（教育機構修訂條款）：',
        'Added new definitions for Controller, Data Protection Agreement, Educational Institution Amendment, GDPR, Privacy Statement, and Processor':
          '新增控制者、資料保護合約、教育機構修訂條款、GDPR、隱私權聲明和處理者的定義',
        'Section 11 (Definitions):': '第 11 條（定義）：',
        'For "Previews," inserted "generally available" in the first portion of the definition, and inserted "as well as early access, technical preview, or other" in the second portion of the definition':
          '對於「預覽版」，在定義的第一部分加入「正式推出」，並在第二部分加入「以及搶先體驗、技術預覽或其他」',
        'For "Product Specific Terms," deleted the long URL and inserted a short URL to the same location':
          '對於「產品專屬條款」，刪除長網址並替換為指向相同位置的短網址',
        'For "SLA," inserted the word "the", and deleted the long URL and inserted a short URL to the same location':
          '對於「服務等級合約」，加入「the」，並刪除長網址、替換為指向相同位置的短網址',
        'For "Support," deleted the long URL and inserted a short URL to the same location':
          '對於「支援」，刪除長網址並替換為指向相同位置的短網址',
        'For "U.S. Public Sector Amendment," deleted the long URL and inserted a short URL to the same location':
          '對於「美國公共部門修訂條款」，刪除長網址並替換為指向相同位置的短網址',
        'Updates December 2024': '2024 年 12 月更新',
        'At the end of Section 7(A), added the sentence: "If you select and use an Online Service where certain data is stored at rest in a specific geographic area, GitHub will store the applicable data based on that instruction."':
          '在第 7(A) 條末尾加入：「如果你選擇並使用某項線上服務，該服務將特定資料靜態儲存在某個特定地理區域，GitHub 將根據該指示儲存相應資料。」',
        'Section 7 (Data Transfers and Location):': '第 7 條（資料傳輸與位置）：',
        'Updates October 2024': '2024 年 10 月更新',
        'Expanded the second paragraph to identify the terms that apply to other products': '擴充功能第二段明確適用於其他產品的條款',
        'GitHub Enterprise Cloud Product Specific Terms': 'GitHub 企業雲端產品專屬條款',
        'Rewrote the preamble to more accurately reflect the applicable contract documents, and that purchases through Microsoft are governed by a different document':
          '重寫序言，以更準確地說明適用的合約文件，並指出透過 Microsoft 購買時適用另一份文件',
        'Added letters for each subsection': '為每一款新增字母編號',
        'Section 1 (Accounts):': '第 1 條（帳戶）：',
        'Section 2 (Content):': '第 2 條（內容）：',
        'Deleted "Additional" from the section heading and replaced with "Other", and rephrased the rest of the clause to be more clear. The substantive legal meaning is not changed.':
          '將條款標題中的「附加」替換為「其他」，並重新表述本條其餘內容以使其更明確，實質性法律含義未作更改。',
        'Section 3 (Other Products and Features):': '第 3 條（其他產品與功能）：',
        'In the last sentence, deleted "the terms ... (if any)" and replaced with "any applicable terms"':
          '在最後一句中，刪除「條款……（如有）」並替換為「任何適用條款」',
        'Section 4 (Non-GitHub Products):': '第 4 條（非 GitHub 產品）：',
        'Added a new section for users of the EMU feature. See the related entry below regarding the GitHub Enterprise Cloud (Enterprise Managed Users) Product Specific Terms being deprecated and removed. The substantive legal terms are not changed.':
          '新增針對 EMU 功能使用者的條款。請參見下方關於棄用並移除 GitHub 企業雲端（企業託管使用者）產品專屬條款的相關條目。實質性法律條款未作更改。',
        'Section 7 (Enterprise Managed Users):': '第 7 條（企業託管使用者）：',
        'For "Acceptable Use Policies", inserted the word "GitHub", deleted "on" and replaced with "at", and replaced the long URL to the policies with a short URL to the same location':
          '對於「可接受使用政策」，加入「GitHub」，將「on」替換為「at」，並將政策的長網址替換為指向相同位置的短網址',
        'Section 8 (Definitions):': '第 8 條（定義）：',
        'Changed "Additional Products and Features" to "GitHub Terms for Additional Products and Features"':
          '將「附加產品與功能」改為「GitHub 附加產品與功能條款」',
        'For "Data Protection Agreement," replaced the long URL to the DPA with a short URL to the same location':
          '對於「資料保護合約」，將其長網址替換為指向相同位置的短網址',
        'Added a new definition for "Enterprise Managed Users"': '新增「企業託管使用者」的定義',
        'Added a new definition for "Microsoft Product Terms for GitHub Offerings"': '新增「GitHub 產品的 Microsoft 產品條款」的定義',
        'For "Privacy Statement", replaced the long URL to the Privacy Statement with a short URL to the same location':
          '對於「隱私權聲明」，將其長網址替換為指向相同位置的短網址',
        'Added a new definition for "Product Specific Terms"': '新增「產品專屬條款」的定義',
        'For "Support", replaced the long URL to the Support documentation with a short URL to the same location':
          '對於「支援」，將支援文件的長網址替換為指向相同位置的短網址',
        'GitHub Enterprise Cloud (Enterprise Managed Users) Product Specific Terms': 'GitHub 企業雲端（企業託管使用者）產品專屬條款',
        "To help simplify GitHub's contract documents, effective 24 October 2024 the GitHub Enterprise Cloud (Enterprise Managed Users) Product Specific Terms has been deprecated and combined into the existing GitHub Enterprise Cloud Product Specific Terms. The substantive legal terms have not changed. If you need a copy of the deprecated GitHub Enterprise Cloud (Enterprise Managed Users) Product Specific Terms, please":
          '為簡化 GitHub 的合約文件，自 2024 年 10 月 24 日起，GitHub 企業雲端（企業託管使用者）產品專屬條款已棄用，並合併到現有的 GitHub 企業雲端產品專屬條款中。實質性法律條款未作更改。如果你需要已棄用條款的複本，請',
        'Updates September 2024': '2024 年 9 月更新',
        'Inserted ", including the Microsoft Product Terms for GitHub Offerings." at the end of the second paragraph':
          '在第二段末尾加入「其中包括 GitHub 產品的 Microsoft 產品條款。」',
        'Inserted "already" in the last clause of the third paragraph, so the section reads "...your Agreement with GitHub already includes a..."':
          '在第三段最後一個從句中加入「已經」，使本條表述為「……你與 GitHub 的合約已經包含一項……」',
        'Deleted the requirement to have the Duplicate Detection filter configured to its [Blocked] setting. Filter requirements are now found in the Microsoft Customer Copyright Commitment Required Mitigations document linked in the definitions.':
          '刪除必須將重複檢測篩選器設為 [Blocked] 的要求。篩選器要求現位於定義中連結的 Microsoft 客戶著作權承諾必要緩解措施文件中。',
        'Section 4 (Defense of Third Party Claims):': '第 4 條（第三方索賠抗辯）：',
        'In the first sentence, inserted "the AI Code of Conduct" and "the Required Mitigations"':
          '在第一句中加入「AI 行為準則」和「必要緩解措施」',
        'Section 5 (Acceptable Use):': '第 5 條（可接受使用）：',
        'In subsection (B)(3), deleted the previous subsection header and replaced it with "Custom Settings", deleted "customized" and replaced it with "configured", and deleted "customization" and replaced it with "configuration"':
          '在第 (B)(3) 款中，將原有款標題替換為「自訂設定」，將「customized」替換為「configured」，並將「customization」替換為「configuration」',
        'Section 6 (Data):': '第 6 條（資料）：',
        "This is a new section confirming an entitlement to GitHub's support services; the previous Sections 7-8 have been re-numbered to Sections 8-9":
          '此為新增條款，確認享有 GitHub 支援服務的權利；原第 7–8 條相應重新編號為第 8–9 條',
        'Section 7 (Support):': '第 7 條（支援）：',
        'Inserted a new definition for "AI Code of Conduct"': '新增「AI 行為準則」的定義',
        'Section 9 (Definitions):': '第 9 條（定義）：',
        'Inserted a new definition for "Required Mitigations"': '新增「必要緩解措施」的定義',
        'Inserted a new definition for "Support"': '新增「支援」的定義',
        'Updates August 2024': '2024 年 8 月更新',
        'GitHub AE Product Specific Terms': 'GitHub AE 產品專屬條款',
        'GitHub AE was deprecated in July 2022. A copy of the Product Specific Terms for customers on legacy agreements was kept on the Customer Terms page for a 2-year transition window until July 2024, and has now been removed. If you need a copy of the GitHub AE Product Specific Terms, please':
          'GitHub AE 已於 2022 年 7 月棄用。在截至 2024 年 7 月的兩年過渡期內，客戶條款頁面一直保留其產品專屬條款複本，供使用舊版合約的客戶查閱；該複本現已移除。如果你需要 GitHub AE 產品專屬條款的複本，請',
        'Updates January 2024': '2024 年 1 月更新',
        'Deleted "or a Microsoft volume licensing agreement" from the first sentence': '從第一句中刪除「或 Microsoft 批次授權合約」',
        'Inserted "If you purchase GitHub under a Microsoft agreement, this document does not apply to you. Your use of GitHub Copilot is instead governed by your Microsoft Product Terms."':
          '加入「如果你透過 Microsoft 合約購買 GitHub，則本文件不適用於你。你對 GitHub Copilot 的使用應受 Microsoft 產品條款的約束。」',
        'Inserted "GitHub Copilot includes tools for your code editor, as well as optional tools that can be used through a command- line interface, web browser, or mobile device." as the first sentence, and added "within your code editor" to the second sentence':
          '新增首句「GitHub Copilot 包含適用於程式碼編輯器的工具，以及可透過命令列介面、網頁瀏覽器或行動裝置使用的可選工具。」並在第二句中加入「在程式碼編輯器中」',
        'Deleted the last sentence': '刪除最後一句',
        'Deleted "does not claim any ownership rights in" and replaced with "does not own"': '將「不主張任何所有權」替換為「不擁有」',
        'Section 2:': '第 2 條：',
        'In the last sentence, deleted "all" and replaced with "the"': '在最後一句中將「all」替換為「the」',
        'Section 3:': '第 3 條：',
        'Deleted "Block" and replaced with "Blocked"': '將「Block」替換為「Blocked」',
        'Section 4:': '第 4 條：',
        'This section has been reformatted to accommodate new products (e.g. Copilot Enterprise) and new features to existing products (e.g. customization settings). The prior Section 6 terms are now split across subsections (A), (B)(3), and (C), with new subsections (B)(1) and (B)(2) inserted for the new products and features.':
          '重新調整本條格式，以容納新產品（例如 Copilot 企業版）以及現有產品的新功能（例如自訂設定）。原第 6 條的條款現拆分為第 (A)、(B)(3) 和 (C) 款，並為新產品和功能新增第 (B)(1) 和 (B)(2) 款。',
        'Section 6:': '第 6 條：',
        'This is a new section related to Copilot Labs and other pre-release Copilot services':
          '新增關於 Copilot Labs 和其他預先發行 Copilot 服務的條款',
        'Section 7:': '第 7 條：',
        'Deleted "extension in a code editor"': '刪除「程式碼編輯器中的擴充功能」',
        'Definitions ("Code" and "Your Code"):': '定義（「程式碼」和「你的程式碼」）：',
        'Deleted "or Microsoft equivalent, such as the Microsoft Business & Services Agreement"':
          '刪除「或 Microsoft 的同等合約，例如 Microsoft 商業和服務合約」',
        'Definitions ("General Terms"):': '定義（「一般條款」）：',
        ': Inserted "including data you submit through a chat interface"': '：加入「包括你透過聊天介面提交的資料」',
        'Definitions ("Prompts")': '定義（「提示詞」）',
        'Updates September 2023': '2023 年 9 月更新',
        'At the end of the first sentence, inserted ", including to the Suggestions you receive."':
          '在第一句末尾加入「包括你收到的建議。」',
        'deleted subsection (i)': '刪除第 (i) 款',
        'Before the last sentence, inserted "If you have instructed GitHub otherwise, through purchasing or opting in to optional features or products that use alternative data processing such as custom private language models, those instructions will apply with respect to your use of those optional features or products."':
          '在最後一句之前加入「如果你已透過購買或選擇加入使用其他資料處理方式的可選功能或產品（例如自訂專用語言模型）向 GitHub 發出其他指示，則這些指示將適用於你對這些可選功能或產品的使用。」',
        'The GitHub DPA has been completely rewritten from the ground up, based on your feedback that our old DPA was, to quote one particular customer, "a mess."':
          '根據你們對舊版 GitHub 資料保護合約的意見回饋（用一位客戶的話說，就是「一團糟」），我們從頭完整重寫了該合約',
        'Our new DPA is –': '新版資料保護合約如下',
        'We have deleted language that was redundant, irrelevant, or outdated. We then simplified the terms that were left. The end result is a document that is (hopefully!) much easier to read and to understand.':
          '我們刪除了重複、無關或過時的措辭，並簡化了保留下來的條款，最終形成了一份（希望如此！）更容易閱讀和理解的文件。',
        'Simpler:': '更簡單：',
        'The simplification effort enabled us to make the document 64% shorter too. The May 2022 version of our DPA was 18,928 words in 9-point font spanning 47 pages; the new DPA is a svelte 6,759 words in 12-point font spanning just 22 pages.':
          '簡化工作也使文件篇幅縮短了 64%。2022 年 5 月版資料保護合約使用 9 磅字型，共 18,928 個詞、47 頁；新版精簡為 6,759 個詞，使用 12 磅字型，僅 22 頁。',
        'Shorter:': '更精簡：',
        "Even with the smaller size, we filled several gaps from the previous DPA. For example, Professional Services are now in the DPA scope instead of in a separate document. We also added EU SCC modules for more processing scenarios, such as when you process your customers' data and use GitHub as a subprocessor.":
          '雖然篇幅更短，我們仍填補了舊版資料保護合約中的若干空白。例如，專業服務現已納入該合約的範圍，不再使用單獨的文件。我們還針對更多資料處理場景增加了歐盟標準合約條款模組，例如你處理客戶資料並使用 GitHub 作為次級處理者的情況。',
        'Stronger:': '更有力：',
        'This September 2023 version of the GitHub DPA will apply to new customers and renewals beginning 22 September 2023. If your agreement uses an older GitHub Data Protection Agreement and you need a copy for your records, please':
          '此 2023 年 9 月版 GitHub 資料保護合約將適用於自 2023 年 9 月 22 日起的新客戶和續訂。如果你的合約使用舊版 GitHub 資料保護合約，而你需要複本以供存檔，請',
        'Updates June 2023': '2023 年 6 月更新',
        'Inserted "or" after "the GitHub Customer Agreement\'s General Terms,"': '在「GitHub 客戶合約的一般條款」之後加入「或」',
        'Deleted "an integrated development environment (IDE) or editor" and replaced with "your code editor"':
          '將「整合開發環境（IDE）或編輯器」替換為「你的程式碼編輯器」',
        'In subsection (ii), deleted "all filtering features" and rewrote the section to read "(ii) you have not set the Duplicate Detection filtering feature available in GitHub Copilot to its \'Block\' setting"':
          '在第 (ii) 款中刪除「所有篩選功能」，並將該款重寫為「(ii) 你尚未將 GitHub Copilot 中提供的重複檢測篩選功能設為『Block』」',
        'After subsection (ii), inserted "You can learn how to enable the Duplicate Detection filter at gh.io/cfb-dd."':
          '在第 (ii) 款之後加入「你可以在 gh.io/cfb-dd 瞭解如何啟用重複檢測篩選器。」',
        'Deleted "snippets of Your Code" and replaced with "an encrypted Prompt", and deleted "IDE" and replaced with "code editor", rewriting the first sentence to now read "GitHub Copilot sends an encrypted Prompt from your code editor to GitHub to provide Suggestions to you."':
          '將「你的程式碼片段」替換為「加密的提示詞」，將「IDE」替換為「程式碼編輯器」，使第一句變為「GitHub Copilot 會從你的程式碼編輯器向 GitHub 傳送加密的提示詞，以便向你提供建議。」',
        'Deleted "Code snippets data" and replaced with "Prompts", and deleted "discarded" and replaced with "deleted", rewriting the second sentence to now read "Prompts are transmitted only to generate Suggestions in real-time and are deleted once Suggestions are generated."':
          '將「程式碼片段資料」替換為「提示詞」，將「丟棄」替換為「刪除」，使第二句變為「提示詞僅為即時生成建議而傳輸，並會在建議生成後刪除。」',
        'Added "Prompts are not used for any other purpose, including the training of language models. Prompts are encrypted during transit and are not stored at rest."':
          '加入「提示詞不會用於任何其他目的，包括訓練語言模型。提示詞在傳輸過程中加密，不會靜態儲存。」',
        'Deleted "Copilot for Business" from the last sentence, and replaced the long URL to GitHub\'s privacy policies with a short URL to the same location':
          '從最後一句中刪除「Copilot for Business」，並將 GitHub 隱私政策的長網址替換為指向相同位置的短網址',
        'In the definition for Acceptable Use Policies, replaced the long URL to the policies with a short URL to the same location':
          '在可接受使用政策的定義中，將政策的長網址替換為指向相同位置的短網址',
        'In the definition for Code, deleted "an IDE or editor" and replaced with "a code editor"':
          '在程式碼的定義中，將「IDE 或編輯器」替換為「程式碼編輯器」',
        'In the definition for Data Protection Agreement, replaced the long URL to the DPA with a short URL to the same location':
          '在資料保護合約的定義中，將其長網址替換為指向相同位置的短網址',
        'In the definition for General Terms, deleted "Microsoft Enterprise Agreement" and replaced with "Microsoft Business & Services Agreement"':
          '在一般條款的定義中，將「Microsoft 企業合約」替換為「Microsoft 商業和服務合約」',
        'Added a definition for "Prompt"': '新增「提示詞」的定義',
        'Updates April 2023': '2023 年 4 月更新',
        'Deleted the word "Policy" and replaced with "Policies".': '將「Policy」替換為「Policies」。',
        'Revised the definition of "Data Protection Agreement" to delete references to the GitHub Addendum to Microsoft DPA. Please see':
          '修訂「資料保護合約」的定義，刪除對 GitHub Microsoft 資料保護合約附錄的引用。關於該附錄於 2021 年 3 月棄用後下架的更多資訊，請參見',
        'for more information on the de-listing of the Addendum following its March 2021 deprecation.': '。',
        'the March 2023 terms update': '2023 年 3 月條款更新',
        'Revised the definition of "General Terms" to delete the reference to the Microsoft Enterprise Agreement and replace it with a reference to the Microsoft Business & Services Agreement.':
          '修訂「一般條款」的定義，將對 Microsoft 企業合約的引用替換為對 Microsoft 商業和服務合約的引用。',
        'Revised the definition of "SLA" to correct the link where the SLA is located.':
          '修訂「服務等級合約」的定義，更正其所在位置的連結。',
        'GitHub Enterprise Cloud (EMU) Product Specific Terms': 'GitHub 企業雲端（EMU）產品專屬條款',
        'Updates March 2023': '2023 年 3 月更新',
        'Deleted the sentence containing a dollar limit for the defense of third party claims, and replaced it with "If your Agreement provides for the defense of third party claims, that provision will apply to your use of GitHub Copilot."':
          '刪除包含第三方索賠抗辯金額上限的句子，替換為「如果你的合約規定了第三方索賠抗辯，該規定也將適用於你對 GitHub Copilot 的使用。」',
        'Deleted subsection (ii) and re-numbered subsection (iii) accordingly.': '刪除第 (ii) 款，並相應調整第 (iii) 款的編號。',
        'GitHub is retroactively providing the benefits of these updated terms to all Copilot for Business customers, even if they have already agreed to the previous more-restrictive terms. If you need a signed copy memorializing this update, please':
          'GitHub 將追溯性地向所有 Copilot for Business 客戶提供這些更新條款的權益，即使他們已同意此前更嚴格的條款。如果你需要一份載明此次更新的簽署複本，請',
        'GitHub Addendum to Microsoft DPA': 'GitHub Microsoft 資料保護合約附錄',
        'The Addendum was deprecated in March 2021, and removed from the': '該附錄已於 2021 年 3 月棄用，並在當時從',
        'at that time. A copy for customers on legacy agreements was kept on the Customer Terms page for a 2-year transition window until March 2023, and has now been removed. If you need a copy of the Addendum, please':
          '中移除。在截至 2023 年 3 月的兩年過渡期內，客戶條款頁面一直保留複本，供使用舊版合約的客戶查閱；該複本現已移除。如果你需要該附錄的複本，請',
        'Microsoft Product Terms for GitHub Offerings': 'GitHub 產品的 Microsoft 產品條款',
        'Updates December 2022': '2022 年 12 月更新',
        'Capitalized the O in Orders.': '將 Orders 中的 O 改為大寫。',
        'Introduction:': '引言：',
        'Added "but not limited to."': '加入「但不限於」',
        'Section 1.5:': '第 1.5 條：',
        'Added "optional" to the first sentence. Changed "maybe" to "may be" and added "as long as the Customer’s confidential information remains confidential" in the second sentence.':
          '在第一句中加入「可選」。在第二句中將「maybe」改為「may be」，並加入「只要客戶的機密資訊仍然保密」。',
        'Section 1.12:': '第 1.12 條：',
        'Added subsection (a): "Customer fails to update their Product to the newest release".':
          '新增第 (a) 款：「客戶未將其產品更新至最新發行版本」。',
        'Added "subject to the limitations set out in Section 7 ("Limitation of liability")" to the introductory clause.':
          '在引導語中加入「受第 7 條（『責任限制』）所列限制的約束」。',
        'Section 6.3:': '第 6.3 條：',
        'The maximum liability was changed to $500.00': '將最高責任限額改為 500.00 美元',
        'Section 7.1(b):': '第 7.1(b) 條：',
        '"(except for liability related to Customer Content, which is subject to the above limitation for Products);" was deleted and replaced with "unrelated to Customer Content."':
          '將「（與客戶內容相關的責任除外，該責任受上述產品責任限制約束）；」替換為「與客戶內容無關」',
        'Section 7.1(d):': '第 7.1(d) 條：',
        'were swapped with each other. The language did not change.': '的內容互換，措辭未作更改。',
        'Sections 9.4 and 9.5:': '第 9.4 條和第 9.5 條：',
        'Added "Customer shall ensure its contact for notices is up-to-date at least annually."':
          '加入「客戶應確保其通知聯絡人資訊至少每年更新一次。」',
        'Section 10.10:': '第 10.10 條：',
        'Defined Order. "Order” means the method by which Customer acquires its license to use a Product.':
          '定義訂單：「訂單」指客戶取得產品使用授權的方式。',
        'Definitions:': '定義：',
        'Version: June 2026': '版本：2026 年 6 月'
      }
    ]
  ]
} satisfies PageDictionary
