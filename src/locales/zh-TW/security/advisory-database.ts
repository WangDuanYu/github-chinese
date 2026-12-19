import type { PageDictionary } from '../../../core/types'

/** GitHub 公告資料庫的搜尋說明、受影響儲存庫清單與改善建議表單。 */
export default {
  static: {
    'Need help? Check out the': '需要協助？請查看',
    'See the advisories that affect your repositories with': '使用下列條件查看影響你儲存庫的公告',
    "See the advisories you've received credit for with": '使用下列條件查看向你致謝的公告',
    'See the advisories you’ve received credit for with': '使用下列條件查看向你致謝的公告',
    'Search by repository or organization.': '依儲存庫或組織搜尋。',
    'Search by repository or organization…': '依儲存庫或組織搜尋…',
    'Search by repository or organization...': '依儲存庫或組織搜尋...',
    'No open alerts for this advisory': '此公告沒有未解決的警示',
    'No closed alerts for this advisory': '此公告沒有已關閉的警示',
    'Filter by organization or owner': '依組織或擁有者篩選',
    'Filter organizations': '篩選組織',
    'Dependabot alerts are not supported on this advisory because it does not have a package from a supported ecosystem with an affected and fixed version.':
      '此公告不支援 Dependabot 警示，因為未列出受支援生態系統中的套件及其受影響版本與已修復版本。',
    'Learn more about GitHub language support': '瞭解 GitHub 語言支援',
    'to the GitHub Advisory Database': '至 GitHub 公告資料庫',
    'Suggest a package': '建議套件',
    'Submitting improvements to this security advisory will create a pull request for the GitHub curation team to review and track.':
      '為此安全性公告送出改善建議會建立拉取請求，供 GitHub 整理團隊審查及追蹤。',
    'Remember, contributions to this advisory should follow our': '請記住，對此公告的貢獻應遵循我們的',
    'Improvement suggestions will be submitted as a pull request to be reviewed by the GitHub Security Curators team.':
      '改善建議將以拉取請求形式送出，由 GitHub 安全性整理團隊審查。',
    'Separate multiple references on different lines. Each must match the pattern of a URL starting with `http`.':
      '請將多筆參考資料分行填寫。每筆都須為以 `http` 開頭的 URL。',
    'Source Code Location': '原始程式碼位置',
    'The entered vector string contains an error and cannot populate a score.': '輸入的向量字串包含錯誤，無法填入評分。',
    'Suggest improvements': '提出改善建議',
    'Suggestions are submitted as a pull request to be reviewed by the GitHub Security Curators team.':
      '建議會以拉取請求形式送出，由 GitHub 安全性整理團隊審查。',
    'Reason for change': '變更原因',
    'Reason for change *': '變更原因 *',
    'Add references': '新增參考資料',
    'Provide some supporting evidence for this change, e.g. reference link, code commit, or broader context.':
      '請提供支持此變更的證據，例如參考連結、程式碼提交或更完整的背景資訊。',
    'Submit improvements': '送出改善建議',
    'Reset form': '重設表單',
    'Contribution Guidelines': '貢獻指南',
    'Leave a description': '填寫描述',
    'Unreviewed advisories have not been assessed by GitHub for quality and do not connect to the Dependabot service.':
      '未審查公告尚未經 GitHub 評估品質，也不與 Dependabot 服務連結。',
    'Dependabot alerts are not supported on some or all of the ecosystems on this advisory.':
      '此公告的部分或全部生態系統不支援 Dependabot 警示。',
    'This advisory has been edited. See History.': '此公告已編輯。請查看歷程記錄。',
    'This advisory has been edited.': '此公告已編輯。',
    'See History.': '查看歷程記錄。',
    'Improvements are not currently accepted on this advisory because this package is malware and has no patched versions. If there is something to change, please open an issue at':
      '此公告目前不接受改善建議，因為此套件是惡意軟體且沒有已修補版本。如需變更，請在下列位置建立議題',
    'Separate multiple references on different lines. Each must match the pattern of a URL starting with':
      '請將多筆參考資料分行填寫。每筆都須為 URL，開頭為'
  },
  scoped: {
    Type: '類型',
    withdrawn: '已撤回'
  },
  attributeRules: [['.Box-row .Label.Label--secondary', 'title', /^Label: withdrawn$/, '標籤：已撤回']],
  timeInline: [
    [/^Published \{\} to the GitHub Advisory Database • Updated \{\}$/, '於 {}發布至 GitHub 公告資料庫 • 於 {}更新']
  ],
  inline: [
    ['Published {} to the GitHub Advisory Database • Updated {}', '於 {} 發布至 GitHub 公告資料庫 • 更新於 {}'],
    [
      'Separate multiple references on different lines. Each must match the pattern of a URL starting with {}.',
      '請將多筆參考資料分行填寫。每筆都須為以 {} 開頭的 URL。'
    ]
  ]
} satisfies PageDictionary
