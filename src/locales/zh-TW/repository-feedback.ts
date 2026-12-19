import type { PageDictionary } from '../../core/types'

/** 儲存庫回饋也會出現在首頁提示及跨頁面的拉取請求懸浮提示中。 */
export default {
  static: {
    'Archive settings could not be toggled at this time.': '目前無法切換封存設定。',
    'Code scanning will resume': '程式碼掃描將恢復',
    'This repository is being transferred to': '此儲存庫正在轉讓給',
    'Abort transfer': '取消轉讓',
    'Sorry, this repository transfer can’t be finished.': '抱歉，無法完成此儲存庫轉讓。',
    "Sorry, this repository transfer can't be finished.": '抱歉，無法完成此儲存庫轉讓。'
  },
  regexp: [
    [/^(.+) was installed on this repository$/, '已在此儲存庫安裝 $1'],
    [/^You and ([\w.-]+(?:\[bot\])?) approved this pull request$/, '你和 $1 已核准此拉取請求'],
    [/^Repository transfer to ([\w.-]+) requested$/, '已請求將儲存庫轉讓給 $1'],
    [/^Moving repository to ([\w.-]+\/[\w.-]+)\. This may take a few minutes\.$/, '正在將儲存庫移轉到 $1。這可能需要幾分鐘。'],
    [/^(\d[\d,]*) entit(?:y|ies)$/, '$1 個實體']
  ]
} satisfies PageDictionary
