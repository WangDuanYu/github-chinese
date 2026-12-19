import type { PageDictionary } from '../../../core/types'
import { DATE_SOURCE, translateDate } from '../helpers'

/** 企业网络、应用和公告。 */
export default {
  scoped: {
    'our documentation': '我們的文件',
    '. We will be launching a new region request process soon.': '。我們即將推出新的區域申請流程。',
    'Enterprise owner': '企業擁有者',
    "Can't grant permission because the manager is invalid or missing": '無法授與權限，因為管理員無效或未指定',
    Hooks: 'Web 鉤子',
    'Add new hook': '新增 Web 鉤子',
    'Organization custom property is created, updated, or deleted': '建立、更新或刪除了組織自訂屬性',
    'Secret scanning custom patterns': '機密掃描自訂模式',
    'Secret scanning custom pattern bulk dry run completed.': '機密掃描自訂模式的批次試執行已完成。',
    'Secret scanning public monitoring alerts': '機密掃描公開監控警示',
    'Secret scanning public monitoring alert lifecycle or validity change.': '機密掃描公開監控警示的生命週期或有效性已變更。',
    'Supported regions can be found in': '支援的區域請參閱',
    'our documentation.': '我們的說明文件。',
    'We will be launching a new region request process soon.': '我們即將推出新的區域申請流程。',
    'Where can I get the resource ID?': '在哪裡可以找到資源識別碼？',
    'Resource name': '資源名稱',
    'Azure subscription ID': 'Azure 訂用帳戶識別碼',
    'Virtual network': '虛擬網路',
    Subnet: '子網路',
    'Resource group': '資源群組',
    Region: '區域',
    'Azure Virtual Network must not be empty.': 'Azure 虛擬網路不得空白。',
    'No resource with the given ID was found.': '找不到符合指定識別碼的資源。',
    'New Private Network': '新增私人網路',
    'Preview announcement': '預覽公告',
    'Set up the required network settings for your GitHub-hosted compute with network configurations.':
      '透過網路組態為 GitHub 代管運算資源設定必要的網路選項。',
    'No network configurations added': '尚未新增網路組態',
    'Network configurations associated with your GitHub Enterprise account will be listed here.':
      '與 GitHub 企業帳號關聯的網路組態會列在這裡。',
    'Back to 托管计算网络': '返回代管運算網路',
    'Back to hosted compute networking': '返回代管運算網路',
    'Back to': '返回',
    'Back to Hosted compute networking': '返回代管運算網路',
    'Back to 代管運算網路': '返回代管運算網路',
    'Connect your Azure Virtual Network to align hosted runners to GitHub Actions with your network policies.':
      '連接 Azure 虛擬網路，讓 GitHub Actions 代管執行器符合你的網路政策。',
    'Configuration name': '組態名稱',
    'Azure Virtual Networks': 'Azure 虛擬網路',
    'Add an Azure Virtual Network to align hosted runners with your Azure network policies.':
      '新增 Azure 虛擬網路，讓代管執行器符合你的 Azure 網路政策。',
    'No Azure private network added': '尚未新增 Azure 私人網路',
    'My Apps': '我的應用程式',
    'Installed Apps': '已安裝的應用程式',
    'Critical message': '重要訊息',
    'Critical message for all members of this enterprise': '給此企業所有成員的重要訊息',
    'Expiration date': '到期日',
    'If set, the announcement will expire at midnight UTC at the start of the chosen day.': '設定後，公告會在所選日期的 UTC 零時到期。',
    'Allow users to dismiss the announcement': '允許使用者關閉公告',
    'Publish announcement': '發佈公告',
    Guidelines: '指引',
    'Use this announcement to display a critical message on all pages of this enterprise.': '使用這則公告在企業的所有頁面顯示重要訊息。',
    'Publishing announcement...': '正在發佈公告...',
    'Error setting announcement: announcements must either have an expiration date or be dismissible.':
      '設定公告時發生錯誤：公告必須設定到期日或允許使用者關閉。',
    'The announcement message is empty.': '公告內容為空。',
    'The announcement banner will appear to users as shown above.': '使用者會看到如上所示的公告橫幅。'
  },
  // 公告日期之后的内容由企业管理员填写，可能包含与界面同名的文字。
  ignore: ['.js-notice .flex-1 > b + p.f6.color-fg-muted ~ *'],
  regexp: [
    [
      /^(?:这些人员|這些人員)可以管理 (.+?) 的(?:设置、权限|設定、權限)和 Webhook[。.]$/,
      '這些人員可以管理 $1 的設定、權限和 Web 鉤子。'
    ],

    [/^Only (.+?)-owned organizations$/, '僅限 $1 擁有的組織'],
    [
      /^Only allow this GitHub App to be installed on organizations owned by the (.+?) enterprise\.$/,
      '僅允許在企業 $1 擁有的組織中安裝此 GitHub 應用程式。'
    ],
    [
      /^Must be (\d+)[-–](\d+) characters, and may only contain letters, numbers, periods \(\.\), hyphens \(-\), and underscores \(_\)\.$/,
      '長度須為 $1 至 $2 個字元，只能包含英文字母、數字、句點 (.)、連字號 (-) 和底線 (_)。'
    ],
    [
      /^Limit the message to (\d+)[-–](\d+) brief sentences to occupy less display space\. Avoid adding headings because they can reduce accessibility\.$/,
      '請將訊息限制在 $1 至 $2 個短句內，以節省顯示空間。請避免加入標題，以免影響無障礙使用。'
    ],
    [
      new RegExp(`^Posted to (.+?) on (${DATE_SOURCE})$`),
      (_, enterprise: string, date: string) => `於 ${translateDate(date)} 發佈至 ${enterprise}`
    ]
  ]
} satisfies PageDictionary
