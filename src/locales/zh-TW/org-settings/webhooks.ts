import type { PageDictionary } from '../../../core/types'

/** Web 钩子事件：名称与说明（组织与存储库 Web 钩子表单共用） */
const EVENTS: Readonly<Record<string, string>> = {
  'Branch protection rules': '分支保護規則',
  'Check runs': '檢查執行',
  'Commit comments': '提交留言',
  'Custom property': '自訂屬性',
  Memberships: '成員身分',
  Meta: 'Web 鉤子本身',
  'this discussion': '此討論',
  Pushes: '推送',
  Statuses: '狀態',
  Watches: '關注',
  'Personal access token requests': '個人存取權杖請求',
  'Personal access token request created, approved, denied, or cancelled.': '個人存取權杖請求已建立、核准、拒絕或取消。',
  Sponsorships: '贊助',
  Deployments: '部署',
  Milestones: '里程碑',
  Releases: '發行版本'
}

/**
 * 组织 Web 钩子：列表、添加 / 编辑表单、事件选择、最近请求。
 * 表单与存储库 Web 钩子相同；存储库设置已收录为 static 的表单文字与事件名不再重复，
 * 这里只放存储库设置未收录为 static 的短词与事件，全部放 scoped。
 */
export default {
  scoped: {
    "We couldn't deliver this payload:": '無法傳送此承載：',
    'failed to connect to host': '無法連線至主機',

    'Closure requests for license compliance alerts': '授權合規警示關閉要求',
    'Code scanning analyses': '程式碼掃描分析',
    'Code scanning analysis processing completed. This event is triggered when an uploaded SARIF analysis has finished processing.':
      '程式碼掃描分析處理完成。上傳的 SARIF 分析處理完成時會觸發此事件。',
    'Secret scanning custom patterns': '機密掃描自訂模式',
    'Secret scanning custom pattern bulk dry run completed.': '機密掃描自訂模式批次試執行已完成。',
    'Last delivery was not successful. failed to connect to host.': '最近一次要求失敗。無法連線至主機。',
    '/ Manage webhook': '/ 管理 Webhook',
    "We couldn't deliver this payload: failed to connect to host": '無法傳送此要求承載：無法連線至主機',
    Payload: '要求承載',

    // Web 钩子网址校验：<网址> is missing a scheme
    'is missing a scheme': '缺少通訊協定',
    // 事件：项目 v2 状态更新（「Feedback is welcome in <a> this discussion</a>.」见 inline）
    'Projects v2 status updates': '專案 v2 狀態更新',
    'Projects v2 feedback discussion': '專案 v2 意見回饋討論',
    'Projects v2 status update feedback discussion': '專案 v2 狀態更新意見回饋討論',
    'Webhooks /': 'Web 鉤子 /',
    '/ Add webhook': '/ 新增 Web 鉤子',
    // 列表项 URL 后：「(all events)」
    '(all events)': '（所有事件）',
    'all events': '所有事件',
    etc: '等',
    '). More information can be found in': '）。詳細資訊請參閱',
    'Content type': '內容類型',
    Secret: '機密',
    '(not recommended)': '（不建議）',
    'not recommended': '不建議',
    'Disable (not recommended)': '停用（不建議）',
    // 「Just the」+「push」+「event.」；「Send me」+「everything」+「.」；整句在同一文本节点时另收
    'Just the': '僅',
    'event.': '事件。',
    'Just the push event.': '僅 push 事件。',
    'Send me': '傳送',
    everything: '所有事件',
    'Send me everything.': '傳送所有事件。',
    'Okay, that hook was successfully created.': '已成功建立該 Web 鉤子。',
    'Okay, this hook was successfully updated.': '已成功更新該 Web 鉤子。',
    'Recent deliveries': '最近請求',
    redelivery: '重新請求',
    Request: '請求',
    Response: '回應',
    // 请求详情的区块名 Headers / Body 照原文（用户定）
    // 请求详情标签页的读屏名称（原文拼写如此，兼收正确拼写）
    'Hook request and reponse': 'Web 鉤子請求和回應',
    'Hook request and response': 'Web 鉤子請求和回應',
    // 重新传递失败提示
    'Oops, there was an error while trying to redeliver this payload.': '重新傳送此要求承載時發生錯誤。',
    Redeliver: '重新請求',
    ...EVENTS
  },
  regexp: [
    [/^(\S+) is missing a scheme$/, '$1 缺少通訊協定'],
    // 交付耗时（句号随原文，与存储库 Web 钩子一致）
    [/^Completed in (\d+(?:\.\d+)?) seconds?(\.?)$/, (_, seconds: string, dot: string) => `耗時 ${seconds} 秒${dot ? '。' : ''}`],
    [/^(\d+) webhooks?$/, '$1 個 Web 鉤子']
  ],
  inline: [['Feedback is welcome in {}.', '歡迎將意見回饋發表於{}。']]
} satisfies PageDictionary
