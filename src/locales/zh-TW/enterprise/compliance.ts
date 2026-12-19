import type { PageDictionary } from '../../../core/types'
import { DATE_SOURCE, MONTH_SOURCE, translateDate } from '../helpers'

/** 企业合规证书、定期报告和不活跃用户。 */
export default {
  scoped: {
    'Note: Bridge Letters are made available approximately mid-month after the end of the reporting period.':
      '注意：銜接函通常會在報告期間結束後的次月中旬提供。',
    'GitHub.com CSA STAR Level 2 certification': 'GitHub.com CSA STAR 第二級認證',
    "This certificate is evidence of the GitHub's conformance with the Cloud Controls Matrix (CCM) in coordination with an assessment of the ISO/IEC 27001:2022 standard performed by an ANAB-accredited certification body.":
      '此證書證明 GitHub 符合雲端控制矩陣（CCM）的要求，由 ANAB 認可的驗證機構依照 ISO/IEC 27001:2022 標準一併評估。',
    'GitHub.com Services Continuity Plan': 'GitHub.com 服務持續營運計畫',
    'The Services Continuity and Incident Management Plan documents the measures GitHub has taken to respond to significant business disruptions.':
      '服務持續營運與事件管理計畫記錄了 GitHub 為因應重大業務中斷所採取的措施。',
    'Penetration Tests': '滲透測試',
    'Detailed Letter of Engagements for Penetration Tests on the GitHub infrastructure.': 'GitHub 基礎結構滲透測試的詳細委託書。',
    'Bug Bounty': '漏洞獎勵計畫',
    "Reports for the GitHub Bug Bounty program used to continuously assess and harden GitHub's products and services. The scope of the Bug Bounty program can be found at":
      'GitHub 漏洞獎勵計畫報告用於持續評估並強化 GitHub 產品與服務的安全性。計畫範圍請參閱',
    'PCI DSS Compliance': 'PCI DSS 法規遵循',
    'PCIDSS Compliance documentation': 'PCI DSS 法規遵循文件',
    'GitHub PCI DSS Attestation of Compliance': 'GitHub PCI DSS 合規證明',
    Reports: '報告',
    'Dormant Users': '非使用中使用者',
    'Managing dormant users': '管理非使用中使用者',
    'for more information on what inactivity means.': '以進一步瞭解如何判定使用者是否有活動。',
    'New report': '新增報告'
  },
  regexp: [
    [/^SOC ([12]), Type 2 Report$/, 'SOC $1 第 2 類報告'],
    [
      /^The SOC ([12]), Type 2 report documents GitHub['’]s internal controls that may be relevant to a customer['’]s financial statements\.$/,
      'SOC $1 第 2 類報告記載 GitHub 可能與客戶財務報表相關的內部控制措施。'
    ],
    [
      /^Note: Reports for the current quarter are not yet available as the quarter is still in progress\. New reports will be published (\d+)[-–](\d+) weeks? after the quarter ends\.$/,
      '注意：本季尚未結束，因此目前無法提供本季報告。新報告會在季末後 $1 至 $2 週發佈。'
    ],
    [/^SOC ([12]), Type 2 Bridge Letters$/, 'SOC $1 第 2 類報告銜接函'],
    [
      /^Accompanying bridge letters for the SOC ([12]), Type 2 report, located in the GitHub Trust Center\.$/,
      'GitHub 信任中心提供的 SOC $1 第 2 類報告隨附銜接函。'
    ],
    [/^Last updated (\d{4})-(0?[1-9]|1[0-2])$/, (_, year: string, month: string) => `上次更新於 ${year}年${Number(month)}月`],
    [/^GitHub Enterprise Cloud GHEC Data Residency Penetration Test (\d{4})$/, '$1 年 GitHub 企業雲端版（GHEC）資料落地滲透測試'],
    [/^GitHub Copilot Penetration Test (\d{4})$/, '$1 年 GitHub Copilot 滲透測試'],
    [/^GitHub External Penetration Test (\d{4})$/, '$1 年 GitHub 外部滲透測試'],
    [
      /^Organization members and outside collaborators who have been inactive for (\d[\d,]*) days?\. See$/,
      '已連續 $1 天沒有活動的組織成員和外部協作者。請參閱'
    ],
    [
      new RegExp(
        `^The SOC ([12]), Type 2 report documents GitHub['’]s internal controls that may be relevant to a customer['’]s financial statements\\. The GitHub SOC reporting periods conclude (${DATE_SOURCE}) and (${DATE_SOURCE})\\.$`
      ),
      (_, type: string, a: string, b: string) =>
        `SOC ${type} 第 2 類報告記載 GitHub 可能與客戶財務報表相關的內部控制措施。GitHub SOC 報告期間分別於 ${translateDate(a)} 和 ${translateDate(b)} 結束。`
    ],
    [
      new RegExp(`^Bug Bounty, (${MONTH_SOURCE}) [-–] (${MONTH_SOURCE}), (\\d{4})$`),
      (_, from: string, to: string, year: string) =>
        `${translateDate(`${from} ${year}`)}至${translateDate(`${to} ${year}`)?.slice(5)}漏洞獎勵計畫`
    ]
  ]
} satisfies PageDictionary
