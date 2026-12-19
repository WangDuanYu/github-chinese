import type { PageDictionary } from '../../core/types'

/** 僅 GitHub 應用程式安裝頁使用；市集中的動作名稱屬於發行者內容，不套用此動態標題。 */
export default {
  static: {
    'Select Account': '選擇帳號',
    'Select user to authorize': '選擇要授權的使用者',
    'This app will have': '此應用程式將擁有',
    'access to': '權限並可存取',
    resources: '資源'
  },
  scoped: { read: '讀取', public: '公開' },
  regexp: [
    [/^Install & Authorize on your personal account (\S+)$/, '在個人帳號 $1 上安裝並授權'],
    [/^Install & Authorize on your organization (\S+)$/, '在組織 $1 上安裝並授權'],
    [/^Install on your personal account (\S+)$/, '安裝到個人帳號 $1'],
    [/^Install on your organization (\S+)$/, '安裝到組織 $1'],
    [/^Authorize & Request on your organization (\S+)$/, '授權並向組織 $1 申請'],
    [/^Request on your organization (\S+)$/, '向組織 $1 申請'],
    [/^Install (.+)$/, '安裝 $1'],
    [/^Installing (.+)$/, '正在安裝 $1']
  ],
} satisfies PageDictionary
