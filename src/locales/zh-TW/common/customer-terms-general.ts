import type { PageDictionary } from '../../../core/types'

/** /customer-terms/general-terms：GitHub 客户通用条款。 */
export default {
  scoped: {
    'GitHub General Terms': 'GitHub 一般條款',
    'Version: March 2025': '版本：2025 年 3 月'
  },
  contextual: [
    [
      'react-app[app-name="landing-pages"][initial-path="/customer-terms/general-terms"] [class*="Primer_Brand__Prose-module__Prose"]',
      {
        'This Agreement consists of the General Terms, the applicable Product Specific Terms for the products and services you use, and any additional terms mutually agreed when an Order is placed. The Agreement takes effect when Customer accepts the General Terms, and the individual who accepts these General Terms represents that they are authorized to enter into this Agreement on behalf of Customer.':
          '本協議由一般條款、適用於你所使用產品和服務的產品專項條款，以及下訂單時雙方另行約定的任何附加條款組成。客戶接受一般條款時，本協議即生效；接受本一般條款的個人聲明其已獲授權代表客戶簽訂本協議。',
        'If you purchase GitHub under a Microsoft agreement, these terms do not apply to you and your use of GitHub is instead governed by your Microsoft volume licensing agreement, including the Microsoft Product Terms for GitHub Offerings.':
          '如果你根據與 Microsoft 簽訂的協議購買 GitHub，則這些條款不適用於你；你使用 GitHub 應受 Microsoft 大量授權協議（包括適用於 GitHub 產品的 Microsoft 產品條款）約束。',
        'These General Terms apply to all of Customer’s Orders under this Agreement. Capitalized terms have the meanings given under Definitions below.':
          '本一般條款適用於客戶在本協議項下的所有訂單。首字母大寫的術語具有下文「定義」部分賦予的含義。',
        '1 License to use GitHub Products': '1 使用 GitHub 產品的授權',
        '1.1 License grant.': '1.1 授權授予。',
        'Products are licensed and not sold. Subject to Customer’s compliance with this Agreement, GitHub grants to Customer a nonexclusive and limited license to install and use the Products ordered as provided in the applicable Product Specific Terms and this Agreement. The licenses are only for Customer’s internal business purposes and are non-transferable except as expressly permitted under this Agreement or applicable law.':
          '產品以授權方式提供，並非出售。在客戶遵守本協議的前提下，GitHub 授予客戶一項非獨佔、有限的授權，允許客戶按照適用的產品專項條款及本協議安裝和使用已訂購的產品。該等授權僅供客戶用於內部業務目的；除本協議或適用法律明確允許外，不得轉讓。',
        '1.2 Duration of licenses.': '1.2 授權期限。',
        'Licenses expire at the end of the applicable Subscription Term unless renewed.': '除非續訂，授權將在適用的訂閱期限屆滿時到期。',
        '1.3 Accounts.': '1.3 帳戶。',
        'Customer may assign each Subscription License to one individual End User for use or access on any number of devices. For volume-based Subscription Licenses, Customer may not reassign a Subscription License to another End User within 90 days of the last assignment, except where End User’s relationship with Customer ends or End User goes on leave. End User accounts may not be shared by individuals. For GitHub’s cloud-based offerings, a Subscription License provides access to only one (1) cloud service at a time, such as to GitHub.com or to an enterprise-managed environment in GitHub Enterprise Cloud. Access to multiple different cloud environments at the same time for a single End User requires separate Subscription Licenses. For example, for the same End User to access both a US-based enterprise and a Europe-based enterprise at the same time would require two (2) Subscription Licenses.':
          '客戶可將每個訂閱授權分配給一名個人最終使用者，以便其在任意數量的設備上使用或存取。對於按數量計費的訂閱授權，自上次分配之日起 90 天內，客戶不得將訂閱授權重新分配給其他最終使用者；但最終使用者與客戶的關係終止或最終使用者休假時除外。個人不得共用最終使用者帳戶。對於 GitHub 的雲端產品，每個訂閱授權一次只能存取一項雲服務，例如 GitHub.com 或 GitHub 企業雲中的企業管理環境。同一最終使用者同時存取多個不同雲環境時，必須使用單獨的訂閱授權。例如，同一最終使用者若要同時存取位於美國和歐洲的企業環境，就需要兩個訂閱授權。',
        '1.4 End Users.': '1.4 最終使用者。',
        'Customer controls access to and use of the Products by End Users. Customer is responsible for its End Users’ use.':
          '客戶控制最終使用者對產品的存取和使用，並對最終使用者的使用行為負責。',
        '1.5 Product Specific Terms.': '1.5 產品專項條款。',
        'Product Specific Terms apply to certain Products, such as GitHub Enterprise Cloud and GitHub Enterprise Server. If there is a conflict between a Product’s Product Specific Terms and these General Terms, the Product Specific Terms govern as to that Product.':
          '部分產品（例如 GitHub 企業雲和 GitHub 企業伺服器）適用產品專項條款。如果某產品的產品專項條款與本一般條款發生衝突，則就該產品而言，以產品專項條款為準。',
        '1.6 Early access and other pre-release software.': '1.6 提前體驗及其他預先發布軟體。',
        "From time to time, GitHub may allow you to opt in to experimental functionality or to preview services that are still in development and not yet generally available. If you choose to participate in such a preview, your use of the pre-release software or services will not be governed by this document and will instead be governed by GitHub's standard pre-release license terms. GitHub may change or discontinue these previews at any time without notice.":
          'GitHub 有時會允許你選擇試用仍在開發中、尚未普遍提供的實驗性功能或預覽服務。如果你選擇參與此類預覽，你對預先發布軟體或服務的使用將不受本文件約束，而應受 GitHub 標準預先發布授權條款約束。GitHub 可隨時更改或停止這些預覽，恕不另行通知。',
        '1.7 Product changes.': '1.7 產品變更。',
        'GitHub has the right to make changes to the Products if such changes do not materially lessen the Product’s functionality. GitHub may provide additional terms that apply to Customer’s use of updates, new features, or related software.':
          '只要不會實質性降低產品功能，GitHub 有權對產品變更。GitHub 可另行提供適用於客戶使用更新、新功能或相關軟體的附加條款。',
        '1.8 Affiliates.': '1.8 關聯方。',
        'Customer’s Affiliates may use the Products under this Agreement. Customer is responsible for its Affiliates’ use, and Customer has the sole right to enforce this Agreement.':
          '客戶的關聯方可以根據本協議使用產品。客戶須對關聯方的使用負責，並擁有執行本協議的唯一權利。',
        '1.9 Compliance with laws.': '1.9 遵守法律。',
        'Customer’s use of the Products must not violate any applicable laws, including copyright or trademark laws, export control laws and regulations, including laws and regulations in its jurisdiction.':
          '客戶使用產品時不得違反任何適用法律，包括版權或商標法律、出口管制法律法規，以及客戶所在司法管轄區的法律法規。',
        '1.10 Reservation of rights.': '1.10 權利保留。',
        'Products are protected by copyright and other intellectual property laws and international treaties. GitHub reserves all rights not expressly granted in this Agreement, and no rights are granted or implied by waiver or estoppel.':
          '產品受版權及其他知識產權法律和國際條約保護。GitHub 保留本協議未明確授予的所有權利；任何權利均不會因棄權或禁止反言而被授予或默示授予。',
        '1.11 Feedback.': '1.11 意見回饋。',
        'Feedback by Customer is optional and voluntary. Feedback may be used by GitHub for any purpose without obligation of any kind as long as the Customer’s confidential information remains confidential.':
          '客戶可自願選擇是否提供意見回饋。只要客戶的機密資訊仍保密，GitHub 可將意見回饋用於任何目的，且無需承擔任何義務。',
        '1.12 Restrictions.': '1.12 限制。',
        'Unless expressly permitted in this Agreement or by law, Customer may not:': '除非本協議或法律明確允許，客戶不得：',
        '(a) reverse engineer, decompile, or disassemble any Product, or try to do so;': '（a）對任何產品或嘗試逆向工程、反編譯或反彙編；',
        '(b) run, upgrade or downgrade, or transfer parts of a Product separately at different times or on different devices;':
          '（b）在不同時間或不同設備上單獨執行、升級、降級或轉移產品的各個部分；',
        '(c) install, use, or distribute other software or technology in any way that makes GitHub’s intellectual property or technology subject to any other license terms;':
          '（c）安裝、使用或分發任何會導致 GitHub 的知識產權或技術受其他授權條款約束的軟體或技術；',
        '(d) work around technical limitations in a Product or restrictions in Product documentation;':
          '（d）規避產品中的技術限制或產品文件中的限制；',
        '(e) sell, rent, lease, sublicense, distribute or lend any Products to others, in whole or in part, or host Products for use by others; or':
          '（e）全部或部分向他人出售、出租、租賃、再授權、分發或借出任何產品，或託管產品供他人使用；或',
        '(f) use self-service tools to create multiple enterprise accounts for the same entity, without prior written permission from GitHub.':
          '（f）未經 GitHub 事先書面授權，使用自助工具為同一實體建立多個企業帳戶。',
        '2 Support': '2 支援',
        'Support.': '支援。',
        'GitHub will Support a generally available release of a Product for one year from the original release date or 6 months from the last generally available update of such release, whichever is longer. GitHub is not responsible for Support if (a) Customer fails to update their Product to the newest release, (b) someone other than a GitHub Representative modifies the Products or (c) Customer uses the Products in a manner unauthorized by the Agreement or Product documentation.':
          'GitHub 將自產品原始發佈日期起一年，或自該版本最後一次普遍提供的更新之日起六個月內，為普遍提供的產品版本提供支援，以較長期限為準。若出現以下情況，GitHub 不負責提供支援：(a) 客戶未將產品更新至最新版本；(b) 非 GitHub 代表修改產品；或 (c) 客戶以本協議或產品文件未授權的方式使用產品。',
        '3 Data Protection': '3 資料保護',
        '3.1 Personal Data.': '3.1 個人資料。',
        'Customer and GitHub will comply with applicable data protection laws.': '客戶和 GitHub 將遵守適用的資料保護法律。',
        '3.2 Data protection terms.': '3.2 資料保護條款。',
        'When using GitHub’s cloud-based offerings, the Privacy Statement applies when GitHub acts as a data Controller, and the Data Protection Agreement applies when GitHub acts as a data Processor.':
          '使用 GitHub 雲端產品時，如果 GitHub 作為資料控制者，則適用隱私聲明；如果 GitHub 作為資料處理者，則適用資料保護協議。',
        '4 Confidentiality': '4 保密',
        '4.1 Existing NDA applies.': '4.1 適用現有保密協議。',
        'If the parties already have a separate non-disclosure agreement, either directly between them or as part of a Microsoft Non-Disclosure Agreement that includes “Affiliates” within its scope, this Section 4 does not apply and the terms of that existing non-disclosure agreement apply instead.':
          '如果雙方已另行簽訂保密協議（無論是直接簽訂，還是作為 Microsoft 保密協議的一部分且該協議涵蓋「關聯方」），則本第 4 節不適用，而應適用該現有保密協議的條款。',
        '4.2 Confidential Information.': '4.2 機密資訊。',
        '“Confidential Information” is non-public information in any form that is marked as “confidential” or that a reasonable person should understand is confidential. This includes, but is not limited to, Customer Content, the terms of this Agreement and Customer’s account authentication credentials.':
          '「機密資訊」是指任何形式的非公開資訊，凡標記為「機密」或合理人士應知悉其機密性質的資訊均屬此列。此類資訊包括但不限於客戶內容、本協議條款以及客戶帳戶的身份驗證憑證。',
        'Confidential Information does not include information that:': '機密資訊不包括以下資訊：',
        '(a) becomes publicly available without a breach of a confidentiality obligation;': '（a）並非因違反保密義務而公開的資訊；',
        '(b) was received lawfully from another source without a confidentiality obligation;':
          '（b）從其他來源合法取得且不保密義務約束的資訊；',
        '(c) is independently developed; or': '（c）獨立開發的資訊；或',
        '(d) is Feedback.': '（d）意見回饋。',
        '4.3 Protection of Confidential Information.': '4.3 機密資訊的保護。',
        'Each party will take reasonable steps to protect the other’s Confidential Information. A party will only use the other party’s Confidential Information as part of the parties’ business relationship. Neither party will disclose Confidential Information to third parties. A party may only share Confidential Information with a party’s Representatives on a need-to-know basis, under nondisclosure obligations at least as protective as this Agreement. Each party remains responsible for the use of Confidential Information by its Representatives. A party must promptly notify the other party if it discovers any unauthorized use or disclosure.':
          '雙方均應採取合理措施保護對方的機密資訊。一方僅可在雙方業務關係範圍內使用另一方的機密資訊。任何一方均不得向第三方披露機密資訊。一方僅可在有必要知悉的情況下，向其代表披露機密資訊，且該等代表須承擔至少與本協議同等嚴格的保密義務。各方仍須對其代表使用機密資訊的行為負責。一方發現任何未經授權的使用或披露時，必須立即通知另一方。',
        '4.4 Disclosure required by law.': '4.4 法律要求披露。',
        'A party may disclose the other’s Confidential Information if required by law, but only after it notifies the other party (if legally permissible) so that the other party can seek a protective order.':
          '如果法律要求一方披露另一方的機密資訊，該方可以披露，但須先通知另一方（法律允許的情況下），以便另一方申請保護令。',
        '4.5 Residual information.': '4.5 殘留資訊。',
        'Neither party is required to restrict its Representatives in other work assignments if they have had access to Confidential Information. Each party agrees that the use of information retained in Representatives’ unaided memories in the development or deployment of the parties’ respective products or services does not create liability under this Agreement or trade secret law.':
          '如果代表曾接觸機密資訊，任何一方均無須限制其代表從事其他工作。雙方同意，代表在開發或部署雙方各自的產品或服務時，使用其未經輔助而記憶的資訊，不會因此根據本協議或商業秘密法律承擔責任。',
        '4.6 Duration of confidentiality obligation.': '4.6 保密義務期限。',
        'These confidentiality obligations apply (1) for Customer Content, until it is deleted from the Online Services; and (2) for all other Confidential Information, for a period of five years after a party receives the Confidential Information or this Agreement ends, whichever is later.':
          '對於客戶內容，本保密義務持續至其從線上服務中刪除為止；對於所有其他機密資訊，本保密義務持續五年，自一方收到該機密資訊之日或本協議終止之日起算，以較晚者為準。',
        '5 Warranties': '5 保證',
        '5.1 Limited warranties and remedies.': '5.1 有限保證及救濟。',
        'Online Services': '線上服務',
        '. GitHub warrants that the Online Services will perform in accordance with the applicable SLA during Customer’s use. Customer’s remedies for breach of this warranty are described in the SLA.':
          '. GitHub 保證線上服務在客戶使用期間將按照適用的服務級別協議執行。客戶違反此保證時可獲得的救濟見該服務級別協議。',
        Software: '軟體',
        '. GitHub warrants that the Software will perform substantially as described in the applicable Product documentation for one year from the date Customer acquires a license for that version. If the Product does not, and Customer notifies GitHub within the warranty term, GitHub will at its option (i) return the price Customer paid for the Software license or (ii) repair or replace the Software.':
          '. GitHub 保證，自客戶取得該版本授權之日起一年內，軟體的執行在實質上符合適用產品文件的說明。如果產品不符合此保證，且客戶在保證期內通知 GitHub，GitHub 可自行選擇 (i) 退還客戶支付的軟體授權費用，或 (ii) 修復或更換軟體。',
        '(c) Support. GitHub warrants that it will perform Support in accordance with the applicable Support program. Customer’s remedies for breach of this warranty are described in the Support programs.':
          '（c）支援。GitHub 保證將按照適用的支援計劃提供支援。客戶違反此保證時可獲得的救濟見支援計劃。',
        'The remedies above are Customer’s sole remedies for breach of the warranties. Customer waives any warranty claims not made during the warranty period.':
          '上述救濟是客戶違反保證時可獲得的唯一救濟。客戶放棄未在保證期內提出的任何保證索賠。',
        '5.2 Exclusions.': '5.2 除外情形。',
        'The warranties in this Agreement do not apply to problems caused by accident, abuse, or use inconsistent with this Agreement, including failure to meet minimum system requirements. These warranties do not apply to Previews. Previews are provided “AS IS,” “AS AVAILABLE,” and “WITH ALL FAULTS.”':
          '本協議中的保證不適用於因意外、濫用或不符合本協議的使用方式（包括未達到最低系統要求）所導致的問題。上述保證不適用於預覽版。預覽版依「現狀」「可用狀態」及「包含所有瑕疵」提供',
        '5.3 Disclaimer.': '5.3 免責聲明。',
        'Except for the limited warranties above and subject to applicable law, GitHub provides no other warranties. To the maximum extent allowed by law, GitHub disclaims all other express, implied, or statutory warranties, including warranties of quality, title, non-infringement, merchantability, and fitness for a particular purpose.':
          '除上述有限保證外，在適用法律允許的最大範圍內，GitHub 不作任何其他明示、默示或法定保證，包括對品質、所有權、不侵權、適銷性及特定用途適用性的保證。',
        '6 Third party claims': '6 第三方索賠',
        'The parties will defend each other against third party claims described in this section and will pay the amount of any resulting adverse final judgment or approved settlement, but only if the defending party is promptly notified in writing of the claim and has the right to control the defense and any settlement of it.':
          '雙方將就本節所述第三方索賠為對方辯護，並支付因此產生的不利最終判決金額或經批准的和解金額，但前提是抗辯方及時收到有關索賠的書面通知，並有權控制抗辯及相關和解。',
        'The party being defended must provide the defending party with all requested assistance, information, and authority. The defending party will then reimburse the other party for reasonable out-of-pocket expenses it incurs in providing such assistance.':
          '被抗辯方必須向抗辯方提供其要求的所有協助、資訊和授權。隨後，抗辯方將償還另一方為提供此類協助而產生的合理自付費用。',
        'This section describes the parties’ sole remedies and entire liability for such claims, subject to the limitations set out in Section 7 (“Limitation of liability”).':
          '在第 7 節（「責任限制」）所述限制範圍內，本節規定了雙方針對此類索賠的唯一救濟和全部責任。',
        'By GitHub.': '由 GitHub 承擔。',
        'GitHub will defend Customer against any third-party claim that a Product made available by GitHub for a fee and used within the scope of this Agreement (unmodified as provided by GitHub and not combined with anything else), misappropriated a trade secret or directly infringes a patent, copyright, trademark, or other proprietary right of a third party. If GitHub is unable to resolve a claim of misappropriation or infringement, it may, at its option, either (1) modify or replace the Product with a functional equivalent or (2) terminate Customer’s license and refund any license fees, including amounts paid in advance for any usage period after the termination date. GitHub will not be liable for any claims or damages due to Customer’s continued use of a Product after being notified to stop due to a third-party claim.':
          '對於 GitHub 收費提供並在本協議範圍內使用的產品（未經修改且未與其他內容結合），若第三方聲稱該產品盜用商業秘密，或直接侵犯其專利、版權、商標或其他專有權利，GitHub 將為客戶辯護。如果 GitHub 無法解決盜用或侵權索賠，GitHub 可自行選擇 (1) 修改或更換產品，使其具有同等功能，或 (2) 終止客戶的授權並退還授權費，包括終止日之後任何使用期間已預付的費用。若客戶在收到因第三方索賠而要求停止使用產品的通知後仍繼續使用，GitHub 不對由此產生的任何索賠或損害承擔責任。',
        'By Customer.': '由客戶承擔。',
        'To the extent permitted by applicable law, Customer will defend GitHub and its Affiliates against any third-party claim that: (1) any Customer Content misappropriated a trade secret or directly infringes a patent, copyright, trademark, or other proprietary right of a third party; or (2) Customer’s use of any Product, alone or in combination with anything else, violates the law or harms a third party.':
          '在適用法律允許的範圍內，如果第三方聲稱 (1) 任何客戶內容盜用商業秘密，或直接侵犯其專利、版權、商標或其他專有權利；或 (2) 客戶單獨或結合其他內容使用任何產品違反法律或損害第三方權益，客戶將為 GitHub 及其關聯方辯護。',
        '7 Limitation of liability': '7 責任限制',
        'To the extent permitted by applicable law, each party’s maximum, aggregate liability to the other under this Agreement is limited to direct damages finally awarded in an amount not to exceed the following:':
          '在適用法律允許的範圍內，雙方根據本協議對另一方承擔的最高累計責任，以最終裁定的直接損害賠償金額為限，且不得超過以下金額：',
        Products: '產品',
        '. For Products ordered on a subscription basis, GitHub’s maximum liability to Customer for any incident giving rise to a claim will not exceed the amount Customer paid for the Product during the 12 months before the incident.':
          '. 對於按訂閱方式訂購的產品，若發生導致索賠的事件，GitHub 對客戶承擔的最高責任不超過該事件發生前 12 個月內客戶為該產品支付的金額。',
        Previews: '預覽版',
        '. For Previews, GitHub’s maximum liability is limited to US $500.00.': '. 對於預覽版，GitHub 的最高責任限於 500.00 美元。',
        Exclusions: '除外責任',
        '. In no event will either party be liable for indirect, incidental, special, punitive, or consequential damages, or loss of use, loss of profits, or interruption of business, however caused or on any theory of liability.':
          '. 在任何情況下，任何一方均不對間接、附帶、特殊、懲罰性或後果性損害，或使用損失、利潤損失或業務中斷承擔責任，無論其原因或責任理論為何。',
        Exceptions: '例外',
        '. No limitation or exclusions will apply to liability arising out of either party’s (1) confidentiality obligations unrelated to Customer Content; (2) obligations in Section 6 above; or (3) violation of the other party’s intellectual property rights.':
          '. 以下責任不受限制或排除：(1) 與客戶內容無關的任一方保密義務；(2) 上述第 6 節規定的義務；或 (3) 侵犯另一方知識產權的行為。',
        '8 Pricing and payment': '8 定價與付款',
        '8.1 Fees.': '8.1 費用。',
        'For volume-based billing, Customer agrees to pay fees in full, up front. For metered billing, and if invoiced, Customer agrees to pay in full within thirty (30) days of the invoice date. Amounts payable are non-refundable, except as stated in this Agreement regarding Product warranty and third-party claims. If billed based on usage, GitHub will invoice according to the billing model described in the Product documentation.':
          '對於按數量計費的費用，客戶同意預先全額支付。對於按用量計費的費用，若採用發票付款，客戶同意在發票日期後 30 天內全額支付。除本協議關於產品保證和第三方索賠的規定外，應付金額均不予退款。如果費用按用量計費，GitHub 將按照產品文件所述的計費模式開具發票。',
        '8.2 Late payment.': '8.2 延遲付款。',
        'If Customer fails to pay fees on time, GitHub has the right to charge 2% monthly interest on past due amounts as allowed by law. GitHub also has the right to charge Customer for all expenses of recovery, to terminate the applicable order, turn off access and to take any other action at law.':
          '如果客戶未按時支付費用，GitHub 有權在法律允許的範圍內，對逾期金額按月收取 2% 的利息。GitHub 還有權向客戶收取所有追償費用、終止適用訂單、關閉存取權限，並依法採取任何其他措施。',
        '8.3 Taxes.': '8.3 稅費。',
        'Customer is solely responsible for all taxes, fees, duties and governmental assessments (except for taxes based on GitHub’s net income) that are imposed or become due in connection with this Agreement. If any taxes are required to be withheld on payments invoiced by GitHub, Customer may deduct such taxes from the amount owed and pay them to the appropriate taxing authority, but only if Customer promptly provides GitHub an official receipt for those withholdings and other documents reasonably requested to allow GitHub to claim a foreign tax credit or refund. Customer will ensure that any taxes withheld are minimized to the extent possible under applicable law.':
          '客戶須獨自承擔因本協議而徵收或到期的所有稅款、費用、關稅及政府徵費，但基於 GitHub 淨收入徵收的稅款除外。如果 GitHub 開具的發票款項須預扣稅款，客戶可以從應付款項中扣除該稅款並支付給適當的稅務機關，但客戶須及時向 GitHub 提供預扣稅款的官方收據，以及 GitHub 合理要求的其他文件，以便 GitHub 申請外國稅收抵免或退稅。客戶應確保在適用法律允許的範圍內儘可能減少預扣稅款。',
        '9 Term and termination': '9 期限與終止',
        '9.1 Term.': '9.1 期限。',
        'This Agreement is effective until terminated by a party, as described below.': '本協議持續有效，直至一方按照下文所述終止本協議。',
        '9.2 Termination without cause.': '9.2 無故終止。',
        'Either party may terminate this Agreement without cause on 30 days’ notice. Licenses granted on a subscription basis will continue for the duration of the Subscription Term, subject to the terms of this Agreement.':
          '任何一方均可提前 30 天通知對方，無故終止本協議。按訂閱方式授予的授權將在訂閱期限內繼續有效，但須遵守本協議條款。',
        '9.3 Termination for cause.': '9.3 因故終止。',
        'Without limiting other remedies, either party may terminate this Agreement for material breach immediately if the other party fails to cure a curable breach within a 30-day notice period. Upon such termination:':
          '在不限制其他救濟的前提下，如果一方發生重大違約，且另一方未能在 30 天通知期內補救可補救的違約行為，則任何一方均可立即終止本協議。終止後：',
        '(a) All licenses granted under this Agreement will terminate immediately.': '（a）本協議授予的所有授權將立即終止。',
        '(b) All amounts due under any unpaid invoices will become due and payable immediately.':
          '（b）任何未付發票中的所有到期款項將立即到期應付。',
        '(c) If GitHub is in breach, Customer will be reimbursed for any prepaid unused fees.':
          '（c）如果 GitHub 違約，客戶將獲得任何已預付但未使用費用的退款。',
        '9.4 Termination for regulatory reasons.': '9.4 因監管原因終止。',
        'GitHub may modify, discontinue, or terminate a Product in any country or jurisdiction where there is any current or future government regulation, obligation, or other requirement, that (1) is not generally applicable to businesses operating there; (2) presents a hardship for GitHub to continue offering the Product without modification; or (3) causes GitHub to believe these terms or the Product may conflict with any such regulation, obligation, or requirement. If GitHub terminates a subscription for regulatory reasons, Customer will receive, as its sole remedy, a reimbursement for any prepaid, unused subscription fees.':
          '如果任何國家或司法管轄區存在當前或未來的政府法規、義務或其他要求，且該要求 (1) 並非普遍適用於在當地經營的企業；(2) 令 GitHub 難以在不修改產品的情況下繼續提供產品；或 (3) 使 GitHub 認為這些條款或產品可能與該法規、義務或要求相沖突，則 GitHub 可在該國家或司法管轄區修改、停止提供或終止產品。如果 GitHub 因監管原因終止訂閱，客戶可獲得已預付但未使用訂閱費用的退款，作為唯一救濟。',
        '9.5 Migration.': '9.5 資料遷移。',
        'After termination of this Agreement, Customer may migrate or request migration of the data in its repositories for up to ninety (90) days. Customer may not use the Products on a production basis during that time.':
          '本協議終止後，客戶可在最多 90 天內遷移或請求遷移其儲存庫中的資料。在此期間，客戶不得將產品用於生產環境。',
        '10 Miscellaneous': '10 其他條款',
        '10.1 Independent contractors.': '10.1 獨立承包商。',
        'The parties are independent contractors. Customer and GitHub may develop products independently without using the other’s Confidential Information.':
          '雙方均為獨立承包商。客戶和 GitHub 可在不使用對方機密資訊的情況下獨立開發產品。',
        '10.2 Entire Agreement.': '10.2 完整協議。',
        'This Agreement contains the entire agreement and understanding of the parties, and supersedes all prior agreements relating to its subject matter. Any additional or conflicting terms and conditions presented by Customer when an Order is placed are expressly rejected and will not apply. On subscription renewal, any applicable Product Specific Terms in this Agreement shall be superseded by the then-current versions as to those products.':
          '本協議構成雙方就其主題事項達成的完整協議和諒解，並取代此前所有相關協議。客戶下訂單時提出的任何附加或衝突條款和條件均被明確拒絕，且不適用。續訂訂閱時，本協議中適用於相關產品的產品專項條款將由當時的最新版本取代。',
        '10.3 Order of precedence.': '10.3 優先順序。',
        'Conflicting terms in the Product Specific Terms take precedence over these General Terms as to the applicable Products. These General Terms will take precedence over any conflicting terms in other documents. The parties may also agree on changes to Section 8 (“Pricing and Payment”) and Section 10.11 (“Applicable law and venue”) by a mutually signed order form.':
          '就適用產品而言，產品專項條款中的衝突條款優先於本一般條款。本一般條款優先於其他文件中的任何衝突條款。雙方還可透過共同簽署的訂單表單，同意變更第 8 節（「定價與付款」）及第 10.11 節（「適用法律與審理地點」）。',
        '10.4 Assignment.': '10.4 轉讓。',
        'Either party may assign this Agreement to an Affiliate but it must notify the other party in writing of the assignment. GitHub may also assign its rights to receive payment and enforce Customer’s payment obligations. Any other assignment of this Agreement must be approved by the other party in writing. Such notification to GitHub shall be made to the account manager at GitHub. Any attempted assignment without required approval will be void.':
          '任何一方均可將本協議轉讓給關聯方，但須以書面形式通知另一方。GitHub 還可轉讓其收款權及執行客戶付款義務的權利。任何其他本協議轉讓均須事先取得另一方書面批准。向 GitHub 發出的此類通知應送達 GitHub 客戶經理。未經必要批准而嘗試轉讓本協議的行為無效。',
        '10.5 Compliance with trade laws.': '10.5 遵守貿易法律。',
        'The parties acknowledge that the Products may be subject to U.S. and other countries’ export jurisdictions. Each party will comply with all laws and regulations applicable to the import or export of the Products, including, but not limited to, the U.S. Export Administration Regulations, International Traffic in Arms Regulations, and sanctions regulations administered by the U.S. Office of Foreign Assets Control (“trade laws”). Customer will not take any action that causes GitHub to violate U.S. or other applicable trade laws. If Customer learns of a potential violation of trade laws relating to the performance of this Agreement, or a potential violation of the terms in this subsection, it will alert GitHub as soon as possible, but in no event more than 14 days after acquiring this knowledge. GitHub may suspend or terminate this Agreement to the extent that it reasonably concludes that performance would cause it to violate U.S. or other applicable trade laws, including those described above, or put it at risk of becoming the subject of economic sanctions under such trade laws.':
          '雙方承認，產品可能受美國及其他國家的出口管轄。雙方均須遵守適用於產品進出口的所有法律法規，包括但不限於美國《出口管理條例》、《國際武器貿易條例》以及美國財政部外國資產控制辦公室實施的制裁條例（統稱「貿易法律」）。客戶不得採取任何導致 GitHub 違反美國或其他適用貿易法律的行為。如果客戶發現與履行本協議有關的潛在貿易法律違規行為，或發現違反本小節條款的潛在行為，應儘快通知 GitHub，且最遲不得超過獲知該情況後的 14 天。如果 GitHub 合理認定履行本協議將導致其違反美國或其他適用貿易法律（包括上述法律），或使其面臨根據此類貿易法律受到經濟制裁的風險，GitHub 可在相應範圍內暫停或終止本協議。',
        '10.6 Severability.': '10.6 可分割性。',
        'If any part of this Agreement is held to be unenforceable, the rest of the Agreement will remain in full force and effect.':
          '如果本協議任何部分被認定為不可執行，其餘部分仍完全有效。',
        '10.7 Waiver.': '10.7 棄權。',
        'Failure to enforce any provision of this Agreement will not constitute a waiver. Any waiver must be in writing and signed by the waiving party.':
          '未執行任何條款不構成棄權。任何棄權均須以書面形式作出，並由棄權方簽署。',
        '10.8 No third-party beneficiaries.': '10.8 無第三方受益人。',
        'This Agreement does not create any third-party beneficiary rights except as expressly provided by its terms.':
          '除本協議明確規定外，本協議不會產生任何第三方受益人權利。',
        '10.9 Survival.': '10.9 存續。',
        'All provisions survive termination of this Agreement except those requiring performance only during the term of the Agreement.':
          '除僅要求在協議期限內履行的條款外，所有條款在協議終止後仍然有效。',
        '10.10 Notices.': '10.10 通知。',
        'Notices to GitHub may be submitted via email to legal-support@github.com. If Customer wishes to formally service notice on GitHub, it must be made through GitHub’s registered agent:':
          '向 GitHub 發出的通知可透過電子郵件發送至 legal-support@github.com。如果客戶希望正式向 GitHub 送達通知，則必須透過 GitHub 的註冊代理：',
        'Notices must be in writing and will be treated as delivered on the date received at the address, date shown on the return receipt, email transmission date, or date on the courier confirmation of delivery. Notices to Customer will be sent to the individual at the address Customer identifies on its account as its contact for notices. Customer shall ensure its contact for notices is up to date during each renewal. GitHub may send notices and other information to Customer by email or other electronic form.':
          '通知必須採用書面形式，並將視為在以下日期送達：收件地址實際收到通知的日期、回執上顯示的日期、電子郵件發送日期，或快遞確認送達的日期。向客戶發出的通知將發送給客戶在帳戶中指定的通知聯繫人。客戶須在每次續訂期間確保通知聯繫人資訊保持最新。GitHub 可透過電子郵件或其他電子形式向客戶發送通知及其他資訊。',
        '10.11 Applicable law and venue.': '10.11 適用法律與審理地點。',
        'This Agreement will be governed by and construed in accordance with the laws of the State of California and federal laws of the United States. Any legal action or proceeding will be brought exclusively in the federal or state courts located in the Northern District of California. The parties consent to personal jurisdiction and venue there.':
          '本協議受美國加利福尼亞州法律及美國聯邦法律管轄，並依其解釋。任何法律訴訟或程序均應專屬提交至位於加利福尼亞州北區的聯邦法院或州法院。雙方同意該等法院對其享有屬人管轄權，且審理地點適當。',
        'If Customer’s principal office is within the European Union, European Economic Area, or Switzerland, however, this Agreement will be governed by the laws of Ireland. Any legal action or proceeding will be brought exclusively in the courts located in Dublin. The parties consent to personal jurisdiction and venue there.':
          '但是，如果客戶的主要辦公地點位於歐盟、歐洲經濟區或瑞士，則本協議受愛爾蘭法律管轄。任何法律訴訟或程序均應專屬提交至都柏林的法院。雙方同意該等法院對其享有屬人管轄權，且審理地點適當。',
        'The above choices of venue do not prevent either party from seeking injunctive relief in any jurisdiction with respect to a violation of intellectual property rights or confidentiality obligations.':
          '上述審理地點的選擇不妨礙任何一方就侵犯知識產權或違反保密義務的行為，在任何司法管轄區申請禁令救濟。',
        'The 1980 United Nations Convention on Contracts for the International Sale of Goods and its related instruments will not apply to this Agreement.':
          '《1980 年聯合國國際貨物銷售合同公約》及其相關文書不適用於本協議。',
        '10.12 GitHub Affiliates and contractors.': '10.12 GitHub 關聯方與承包商。',
        'GitHub may perform its obligations under this Agreement through its Affiliates and use contractors to provide certain services. GitHub remains responsible for their performance.':
          'GitHub 可透過其關聯方履行本協議項下的義務，並可聘用承包商提供某些服務。GitHub 仍須對其履行情況負責。',
        '10.13 U.S. Public Sector Amendment.': '10.13 美國公共部門修訂條款。',
        'The U.S. Public Sector Amendment applies if you are a Government Entity, as defined in that amendment.':
          '如果你是該修訂條款所定義的政府實體，則適用美國公共部門修訂條款。',
        '10.14 Government procurement rules.': '10.14 政府採購規則。',
        'By accepting this Agreement, Customer represents and warrants that (a) it has complied and will comply with all applicable government procurement laws and regulations; (b) it is authorized to enter into this Agreement; and (c) this Agreement satisfies all applicable procurement requirements.':
          '接受本協議即表示客戶聲明並保證：(a) 已遵守且將繼續遵守所有適用的政府採購法律法規；(b) 已獲授權簽訂本協議；且 (c) 本協議符合所有適用的採購要求。',
        '10.15 Educational Institution Amendment.': '10.15 教育機構修訂條款。',
        'The Educational Institution Amendment applies if you subscribe to one of GitHub’s paid programs or bundles for education customers.':
          '如果你訂閱了 GitHub 面向教育客戶提供的付費計劃或套餐，則適用教育機構修訂條款。',
        '11 Definitions': '11 定義',
        '“Affiliate” means any legal entity that controls, is controlled by, or is under common control with a party. In this context control means ownership of more than a 50% interest in an entity.':
          '「關聯方」是指控制一方、受一方控制或與一方受共同控制的任何法律實體。在此情境下，「控制」是指擁有某實體超過 50% 的權益。',
        '“Content” means text, data, software, images and any other materials that are displayed or otherwise made available through the Online Service.':
          '「內容」是指透過線上服務展示或以其他方式提供的文字、資料、軟體、圖像及任何其他材料。',
        '“Controller” has the meaning provided in Article 4 of the GDPR, regardless of whether the GDPR applies.':
          '「控制者」具有 GDPR 第 4 條所規定的含義，無論 GDPR 是否適用。',
        '“Customer” means the entity that has entered into this Agreement.': '「客戶」是指已簽訂本協議的實體。',
        '“Customer Content” means Content that Customer creates, owns, or to which Customer holds the rights.':
          '「客戶內容」是指由客戶建立、擁有或持有權利的內容。',
        '“Data Protection Agreement” means the GitHub Data Protection Agreement available at gh.io/dpa.':
          '「資料保護協議」是指可透過 gh.io/dpa 查閱的 GitHub 資料保護協議。',
        '“Educational Institution Amendment” means the Educational Institution Amendment available at gh.io/terms.':
          '「教育機構修訂條款」是指可透過 gh.io/terms 查閱的教育機構修訂條款。',
        '“End User” means any person or machine account that Customer permits to use a Product or access Customer Content.':
          '「最終使用者」是指客戶允許使用產品或存取客戶內容的任何個人或機器帳戶。',
        '“Feedback” means a comment or suggestion volunteered by a party about the other party’s business, products or services.':
          '「意見回饋」是指一方自願就另一方的業務、產品或服務提出的留言或建議。',
        '“GDPR” means Regulation (EU) 2016/679 of the European Parliament and of the Council of 27 April 2016 on the protection of natural persons with regard to the processing of personal data and on the free movement of such data and repealing Directive 95/46/EC (General Data Protection Regulation).':
          '「GDPR」是指歐洲議會和理事會於 2016 年 4 月 27 日頒佈的《歐盟 2016/679 號條例》，該條例涉及在處理個人資料時對自然人的保護、個人資料的自由流通，並廢除《指令 95/46/EC》（《通用資料保護條例》）。',
        '“GitHub” means GitHub, Inc.': '「GitHub」是指 GitHub, Inc.',
        '“Online Service” means the GitHub-hosted service to which Customer may subscribe under this Agreement.':
          '「線上服務」是指客戶可根據本協議訂閱的 GitHub 託管服務。',
        '“Order” means the method by which a Customer obtains its license to use a Product.': '「訂單」是指客戶取得產品使用授權的方式。',
        '“Previews” means generally available Products provided for preview, evaluation, demonstration, or trial purposes, as well as early access, technical preview, or other pre-release versions of the Products.':
          '「預覽版」是指為預覽、評估、演示或試用目的提供的普遍可用產品，以及產品的提前體驗版、技術預覽版或其他預先發布版本。',
        '“Privacy Statement” means the GitHub General Privacy Statement available at gh.io/privacy.':
          '「隱私聲明」是指可透過 gh.io/privacy 查閱的 GitHub 通用隱私聲明。',
        '“Processor” has the meaning provided in Article 4 of the GDPR, regardless of whether the GDPR applies.':
          '「處理者」具有 GDPR 第 4 條所規定的含義，無論 GDPR 是否適用。',
        '“Product” means all Software, Online Services and Additional Products and Features that GitHub offers, including Previews, updates, patches, bug fixes and support provided by GitHub.':
          '「產品」是指 GitHub 提供的所有軟體、線上服務及附加產品和功能，包括預覽版、更新、補丁、錯誤修復以及 GitHub 提供的支援。',
        '“Product Specific Terms” means the additional product terms that apply to Products available under this Agreement. The Product Specific Terms are provided at gh.io/terms.':
          '「產品專項條款」是指適用於本協議項下產品的附加產品條款，詳見 gh.io/terms。',
        '“Representatives” means a party’s employees, Affiliates, contractors, advisors and consultants.':
          '「代表」是指一方的員工、關聯方、承包商、顧問及諮詢人員。',
        '“SLA” means the GitHub Online Services SLA, available at gh.io/terms.':
          '「SLA」是指可透過 gh.io/terms 查閱的 GitHub 線上服務級別協議。',
        '“Software” means licensed copies of the on-premises software GitHub Enterprise Server identified in the Product Specific Terms, including any generally available updates of the Software.':
          '「軟體」是指產品專項條款中所列的 GitHub 企業伺服器本地部署軟體的授權副本，包括該軟體所有普遍可用的更新。',
        '“Subscription License” means the license assigned to an End User.': '「訂閱授權」是指分配給最終使用者的授權。',
        '“Subscription Term” means the license period agreed between the parties when the Products are ordered.':
          '「訂閱期限」是指雙方在訂購產品時約定的授權期限。',
        '“Support” means GitHub’s support programs described on gh.io/about-support.':
          '「支援」是指可透過 gh.io/about-support 查閱的 GitHub 支援計劃。',
        '“U.S. Public Sector Amendment” means the U.S. Public Sector Amendment available at gh.io/terms.':
          '「美國公共部門修訂條款」是指可透過 gh.io/terms 查閱的美國公共部門修訂條款。'
      }
    ]
  ]
} satisfies PageDictionary
