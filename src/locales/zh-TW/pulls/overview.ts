import type { PageDictionary } from '../../../core/types'

/**
 * 拉取请求总览页（Overview 预览）：「為你推薦」动作项、迷你合并状态、活动摘要、侧栏分区（负责人、标签、审查者、
 * 部署、开发、参与者、通知）、描述编辑历史记录、功能预览与意见回馈。
 * 审查者行的提示（Request review from …、Reviewing at … effort）见 sidebar.ts。
 */
export default {
  attributeRules: [
    // PR 概述頁的 Dependabot 建立者連結指向不存在的 /dependabot[bot]；應用程式資料頁使用 /apps/dependabot
    [
      'a[data-testid="avatar-link"][data-hovercard-url="/users/dependabot%5Bbot%5D/hovercard"]',
      'href',
      /^\/dependabot\[bot\]$/,
      '/apps/dependabot'
    ]
  ],
  static: {
    'Checking if the dog ate your approvals...': '正在檢查是不是狗狗吃掉了你的批准...',
    'Checking if the dog ate your approvals…': '正在檢查是不是狗狗吃掉了你的批准…',
    'Convincing the merge conflicts to work it out...': '正在說服合併衝突自行解決...',
    'Convincing the merge conflicts to work it out…': '正在說服合併衝突自行解決…',
    'Garbage collecting stale opinions...': '正在清理過時的意見...',
    'Garbage collecting stale opinions…': '正在清理過時的意見…',
    // 功能预览
    'Try the new pull requests Overview page!': '試用新的拉取請求總覽頁面！',
    'Focus on what matters most and take action with confidence.': '專注於最重要的事項並從容採取行動。',
    'Welcome to the new pull requests Overview page!': '歡迎使用新的拉取請求總覽頁面！',
    'You can learn more, turn it off, or send feedback anytime from here.': '你可以隨時在這裡瞭解詳情、關閉此功能或傳送意見回饋。',
    'Overview preview could not be turned on. Try again.': '無法開啟總覽預覽。請再試一次。',
    'Try the Overview page': '試用總覽頁面',
    'Try the Overview page, try again': '試用總覽頁面，再試一次',
    'Preview: Overview preview options': '預覽：總覽預覽選項',
    'Private preview: Overview preview options': '私人預覽：總覽預覽選項',
    'View Conversation page': '查看對話頁面',
    'Temporarily return to the classic view': '暫時返回傳統檢視',
    'Turn off Overview preview': '關閉總覽預覽',
    'Turn off Overview preview?': '要關閉總覽預覽嗎？',
    'Failed to turn off Overview preview': '無法關閉總覽預覽',
    'Why are you turning off Overview preview?': '你為什麼要關閉總覽預覽？',
    'Looking for an old friend?': '在找原來的內容嗎？',
    'Status and details': '狀態和詳細資料',

    // 为你推荐：可合并性
    'Some non-required checks are failing': '部分非必要檢查失敗',
    'Some non-required checks are still in progress': '部分非必要檢查仍在進行中',
    'Some checks need approval': '部分檢查需要核准',
    'Blocked by a downstack pull request': '受阻於堆疊下層的拉取請求',
    'Required checks failing': '必要檢查失敗',
    'Fix the failing required checks.': '修正失敗的必要檢查。',
    'View merge status': '查看合併狀態',
    'Approvals unavailable': '無法取得核准資訊',
    'No approvals required': '不需要核准',
    'View approvals': '查看核准',
    'No checks available': '沒有可用的檢查',
    'View unresolved comments': '查看未解決的留言',
    'No comments available': '沒有可用的留言',
    'No checks have been reported for this pull request yet.': '此拉取請求尚未回報任何檢查。',
    // 程式碼掃描摘要；計數由相鄰節點提供
    'No new alerts in code changed by this pull request': '此拉取請求變更的程式碼中沒有新警示',
    'No new alerts in code changed by this pull request,': '此拉取請求變更的程式碼中沒有新警示，',
    'other unresolved': '項其他未解決警示',
    '(since this pull request was created)': '（自此拉取請求建立以來）',
    '(since this pull request was created).': '（自此拉取請求建立以來）。',
    '(since you last interacted)': '（自你上次互動以來）',
    // 概述頁活動篩選器標題和輔助標籤含有完整時間範圍
    'Activity (since this pull request was created)': '活動（自此拉取請求建立以來）',
    'Activity (since you last interacted)': '活動（自你上次互動以來）',
    'Activity (since marked ready for review)': '活動（自標記為可供審查以來）',
    'Filter activity: Since this pull request was created': '篩選活動：自此拉取請求建立以來',
    'Filter activity: Since you last interacted': '篩選活動：自你上次互動以來',
    // 连接两个分句的 - 译作——
    'All requirements are met - merge the pull request.': '已滿足所有要求——可以合併拉取請求。',
    'Address the requested changes before merging.': '合併前請處理要求的變更。',
    'Unresolved comments must be resolved': '必須解決所有未解決的留言',
    'Resolve all comments before merging.': '合併前請解決所有留言。',
    'Request another approving review before this can merge.': '需再請求一個核准審查才能合併。',
    'Request another review before this can merge.': '合併前請再次請求審查。',
    'No security issues detected': '未偵測到安全性問題',
    'Update your branch with the base branch before merging.': '合併前請以基底分支更新你的分支。',
    'Update your branch with the base branch when convenient.': '方便時請以基底分支更新你的分支。',

    // 为你推荐：拉取请求状态
    'An error occurred while deleting the head branch. Please try again.': '刪除來源分支時發生錯誤。請再試一次。',
    'An error occurred while restoring the branch. Please try again.': '還原分支時發生錯誤。請再試一次。',
    // ready for review → 可供審查
    'This pull request is not ready for review yet.': '此拉取請求尚不可供審查。',
    'Mark this pull request as ready when you want reviews.': '需要審查時請將此拉取請求標示為可供審查。',
    'Reopen it if you still need it.': '如仍需要可重新開啟。',
    'Restore the branch if you still need it.': '如仍需要可還原分支。',
    'Restoring head branch': '正在還原來源分支',
    'Opening revert pull request': '正在建立還原拉取請求',

    // 为你推荐：审查者
    'Review what changed since your approval.': '審查你核准後的變更。',
    'Review what changed since your last review.': '審查你上次審查後的變更。',
    'View new changes': '查看新的變更',
    'All of your comment threads have been resolved.': '你的所有留言討論串都已解決。',
    'Thank you for your time and thoughtful feedback.': '感謝你抽空提供用心的意見回饋。',
    'View your comments': '查看你的留言',
    "You're all set, thanks for your time!": '一切就緒，感謝你抽空！',
    'Your review is in progress': '你的審查進行中',
    'Failed to load pending comments': '無法載入待處理的留言',
    'You have been assigned to review from': '已透過以下團隊指派你審查',
    'You have been assigned to review': '已指派你審查',
    'Your review has been requested as a code owner': '已請求你以程式碼擁有者身分審查',
    'Start your review of the changes.': '開始審查這些變更。',
    'Review just your files': '只審查你負責的檔案',
    'You have a batch in progress': '你有進行中的批次',

    // 为你推荐：堆叠
    'A previous stacked PR was closed': '先前的堆疊式 PR 已關閉',
    'Review previous stacked PRs first': '請先審查先前的堆疊式 PR',
    'Review a previous stacked PR first': '請先審查先前的一個堆疊式 PR',
    'Complete your requested reviews in': '請先完成以下拉取請求中向你請求的審查',
    'Complete your requested review in': '請先完成以下拉取請求中向你請求的審查',

    // 活动摘要
    'Additional activity actions': '更多活動動作',
    'No new activity': '沒有新活動',
    "Deserializing your pull request's destiny.": '正在解碼你的拉取請求的命運。',
    'Deserializing your pull request’s destiny.': '正在解碼你的拉取請求的命運。',
    "Deserializing your pull request's destiny...": '正在解碼你的拉取請求的命運...',
    'Deserializing your pull request’s destiny...': '正在解碼你的拉取請求的命運...',
    "Deserializing your pull request's destiny…": '正在解碼你的拉取請求的命運…',
    'Deserializing your pull request’s destiny…': '正在解碼你的拉取請求的命運…',
    'Traversing the commit graph...': '正在走訪提交圖...',
    'Traversing the commit graph…': '正在走訪提交圖…',
    'Gathering the council of rubber ducks...': '正在召集橡皮鴨顧問團...',
    'Gathering the council of rubber ducks…': '正在召集橡皮鴨顧問團…',
    'Checking if your PR is in another castle...': '正在檢查你的 PR 是否在另一座城堡...',
    'Checking if your PR is in another castle…': '正在檢查你的 PR 是否在另一座城堡…',
    'Consulting the commit council...': '正在徵詢提交顧問團...',
    'Consulting the commit council…': '正在徵詢提交顧問團…',
    'Reticulating CI pipelines...': '正在整理 CI 管線...',
    'Reticulating CI pipelines…': '正在整理 CI 管線…',
    'One does not simply merge into main...': '合併到 main 可沒那麼簡單...',
    'One does not simply merge into main…': '合併到 main 可沒那麼簡單…',
    'Checking whether that test is flaky or just dramatic..': '正在檢查這個測試是不穩定還是只是在鬧脾氣..',
    'Checking whether that test is flaky or just dramatic...': '正在檢查這個測試是不穩定還是只是在鬧脾氣...',
    'Checking whether that test is flaky or just dramatic…': '正在檢查這個測試是不穩定還是只是在鬧脾氣…',

    // 侧栏分区
    'Unable to load assignees': '無法載入負責人',
    'Loading assignees': '正在載入負責人',
    "Assignees couldn't be loaded": '無法載入負責人',
    'Manage assignees': '管理負責人',
    'Unable to load labels': '無法載入標籤',
    'Manage labels': '管理標籤',
    'Unable to load reviewers': '無法載入審查者',
    'Manage reviewers': '管理審查者',
    'Filter reviewers': '篩選審查者',
    'No reviewers available': '沒有可用的審查者',
    'No reviewers match your search.': '沒有相符的審查者。',
    'No reviewers are available for this pull request.': '此拉取請求沒有可用的審查者。',
    'Failed to request review from Copilot.': '無法請求 Copilot 審查。',
    'Failed to re-request review.': '無法重新請求審查。',
    'Failed to update reviewers': '無法更新審查者',
    'Unable to load deployments': '無法載入部署',
    'Unable to load development': '無法載入開發資訊',
    'Merging this pull request may close these issues.': '合併此拉取請求可能會關閉這些議題。',
    'Unable to load participants': '無法載入參與者',
    "You're now unsubscribed from this thread.": '你已取消訂閱此討論串。',
    "You're ignoring this repository.": '你正在忽略此儲存庫。',
    'Updating subscription': '正在更新訂閱',
    'Set your default effort in': '可在以下位置設定預設審查強度',

    // 描述与评论
    'Description history is unavailable. Retry to load it again.': '無法取得描述歷史記錄。請重新嘗試載入。',
    'History unavailable. Retry': '無法取得歷史記錄。重試',
    '(loading description edit history)': '（正在載入描述編輯歷史記錄）',
    'Loading description history': '正在載入描述歷史記錄',
    '(view description edit history)': '（查看描述編輯歷史記錄）',
    'Failed to update description': '無法更新描述',
    'Pull request description updated successfully.': '已更新拉取請求描述。',
    'This comment could not be found. It may have been deleted or is no longer visible to you.': '找不到此留言。可能已刪除或你已無法查看。',
    'Skip comments': '略過留言',
    'Copilot summary warning': 'Copilot 摘要警告',
    'Copilot couldn’t regenerate this summary. The previous summary is shown.': 'Copilot 無法重新產生此摘要。目前顯示的是先前的摘要。'
  },
  scoped: {
    'since your last review': '自你上次審查以來',
    'Activity (since your last review)': '活動（自你上次審查以來）',
    'Searching for the missing semicolon...': '正在尋找遺失的分號...',
    'Searching for the missing semicolon…': '正在尋找遺失的分號…',
    "These are not the commits you're looking for...": '這些不是你要找的提交...',
    'These are not the commits you’re looking for...': '這些不是你要找的提交...',
    "These are not the commits you're looking for…": '這些不是你要找的提交…',
    'These are not the commits you’re looking for…': '這些不是你要找的提交…',
    'Reading between the diffs...': '正在細讀差異...',
    'Reading between the diffs…': '正在細讀差異…',
    'Asking git log --oneline for the meaning of life...': '正在向 git log --oneline 詢問生命的意義...',
    'Asking git log --oneline for the meaning of life…': '正在向 git log --oneline 詢問生命的意義…',
    '(actions)': '（動作）',
    '(pull_request)': '（拉取請求）',
    'No findings': '未發現問題',
    'There are no findings for this pull request': '此拉取請求未發現問題',
    'No findings need your attention': '沒有需要你關注的問題',
    'There are no higher-severity findings for this pull request.': '此拉取請求中沒有較高嚴重性的問題。',
    'View other findings': '查看其他問題',
    'Lower-severity': '較低嚴重性',
    'Agentic Commands': '智能體命令',
    'PR Specification Reviewer': 'PR 規範審查者',
    'This finding has been addressed': '此發現已處理',
    "This finding won't be addressed": '不會處理此發現',
    'This finding is incorrect or unhelpful': '此發現不正確或沒有幫助',
    'May degrade maintainability or performance': '可能降低可維護性或效能',
    'Not ready to approve': '尚無法核准',
    'Block author': '封鎖作者',
    unresolved: '未解決',
    // 功能预览
    'Try Overview': '試用總覽',
    'Not now': '暫時不要',
    "What's new": '新功能',
    "See what's new": '查看新功能',
    'Loved!': '已喜歡！',
    'Love this feature': '喜歡此功能',
    // 页脚：Try visiting the new homes for <merge box> and the <timeline>.（and the 由 common/pages.ts 的全局词条翻译）
    'Try visiting the new home for the': '可在新位置查看',
    'Try visiting the new homes for': '可在新位置查看',
    'merge box': '合併區塊',
    timeline: '時間軸',

    // 为你推荐
    'Recommended action': '建議的動作',
    'Unable to load this section': '無法載入此區段',
    'Try reloading the page.': '請嘗試重新載入頁面。',
    'Checks failing': '檢查失敗',
    'Ready to merge': '可以合併',
    'Approval required': '需要核准',
    'Required to update': '需要更新',
    'Out of date': '已過時',
    Reviewed: '已審查',
    Failed: '失敗',
    'Collapse checks': '摺疊檢查',
    'Expand checks': '展開檢查',
    'Resolved comments': '已解決的留言',
    'Nothing to do.': '無需採取動作。',
    'Branch deleted': '已刪除分支',
    'Branch restored': '已還原分支',
    'Failed to delete branch': '無法刪除分支',
    'Failed to restore branch': '無法還原分支',
    'New changes': '新的變更',
    'Comments resolved': '留言已解決',
    'Start your review': '開始審查',
    'Review all files': '審查所有檔案',
    'Loading item': '正在載入項目',
    'Unable to load this item': '無法載入此項目',
    'Collapse item': '摺疊項目',
    'Expand item': '展開項目',
    // Reopen or remove <#12> before merging this pull request.（堆叠下层的拉取请求已关闭；remove 指移出堆叠）
    'Reopen or remove': '請重新開啟或從堆疊中移除',
    // Resolve the issues in <#12> before merging this pull request.
    'Resolve the issues in': '請先解決以下拉取請求中的問題',
    'before merging this pull request.': '後再合併此拉取請求。',
    'before reviewing this pull request.': '後再審查此拉取請求。',
    // Resolve the <merge conflicts> before this can merge.
    'Resolve the': '請解決',
    'before this can merge.': '後才能合併。',
    // Delete the <branch> branch to tidy up.
    'Delete the': '刪除',
    'branch to tidy up.': '分支以保持整潔。',
    // This pull request was merged <时间>. 时间元素紧跟片段，拼作「此拉取請求合併於 3 天前」
    'This pull request was merged': '此拉取請求合併於',
    // <user> merged in <sha> 3 days ago. / Merged in <sha>.
    'merged in': '合併於提交',
    'Merged in': '合併於提交',
    'Marked as draft': '已標示為草稿',
    'Marked ready for review': '已標示為可供審查',
    Reopened: '已重新開啟',

    // 活动摘要
    'Copilot events': 'Copilot 事件',
    'Review comments': '審查留言',
    'PR updates': 'PR 更新',

    // 侧栏分区
    'No reviewers': '無審查者',
    'Everyone else': '其他人',
    'No deployments yet': '尚無部署',
    'View workflow': '查看工作流程',
    'No linked issues': '沒有已連結的議題',
    'No participants': '無參與者',
    'See less': '顯示較少',
    'None yet - feature coming soon': '尚無 - 功能即將推出',
    Prompt: '提示',
    'Failed to load comments': '無法載入留言',
    'refresh the page': '重新整理頁面'
  },
  contextual: [
    [
      '.merge-status-item .col-10.css-truncate',
      {
        '— Proof of presence': '— 在場證明',
        '— All CLA requirements met.': '— 已滿足所有 CLA 要求。'
      }
    ],
    // 僅翻譯通用狀態說明與使用者明確指定的 Cursor 檢查名稱，保留分隔符。
    [
      '[class*="titleDescription__"]',
      {
        '— No new alerts in code changed by this pull request': '— 此拉取請求變更的程式碼中沒有新警示',
        '— Supply chain scan completed': '— 供應鏈掃描已完成',
        '— Security review completed': '— 安全性審查已完成',
        '— Waiting for status to be reported': '— 正在等待回報狀態',
        '— No security issues detected': '— 未偵測到安全性問題',
        '— No secrets detected ✅': '— 未偵測到機密 ✅',
        '— All CLA requirements met.': '— 已滿足所有 CLA 要求。',
        '— Contributor License Agreement is not agreed yet.': '— 尚未同意貢獻者授權協議。',
        '— Cursor Security Agent: Security Reviewer': '— Cursor 安全性代理：安全性審查者'
      }
    ]
  ],
  regexp: [
    // GitHub 的活动加载提示存在直引号与弯引号变体，按完整固定句匹配。
    [/^Checking whether ["“”'‘’]works on my machine["“”'‘’] applies here(\.{2,3}|…)$/, '正在檢查「在我的電腦上可以執行」是否適用於此$1'],
    [/^last updated ([\d,]+) threads?$/, '最近更新了 $1 個討論串'],
    [
      /^([\d,]+) (?:unresolved(?: comments?)?|open comments?)(?:\. (Collapse|Expand) comments)?$/,
      (_, count, action) => `${count} 則未解決的留言${action ? `。${action === 'Collapse' ? '摺疊' : '展開'}留言` : ''}`
    ],
    // 迷你合并状态
    [/^(\d[\d,]*) approvals? received$/, '已獲得 $1 個批准'],
    [/^(\d[\d,]*) resolved comments?$/, '$1 條已解決的留言'],
    [/^\(([\d,]+) comments?\)$/, '（$1 則留言）'],
    [/^(\d+) of (\d+) approvals$/, '$1/$2 個核准'],
    [/^(\d+) of (\d+) required approvals received$/, '已取得 $1/$2 個必要的核准'],
    [/^(\d+) of (\d+) reviews approved$/, '$1/$2 個審查已核准'],
    [/^(\d+) of (\d+) successful checks$/, '$1/$2 項檢查成功'],
    [/^(\d+) of (\d+) resolved comments$/, '已解決 $1/$2 則留言'],
    // 活动摘要（原文无标点，译文不加逗号）
    [/^(\d+) approved with (\d+) comments?$/, '$1 個核准含 $2 則留言'],
    [/^(\d+) requested changes with (\d+) comments?$/, '$1 個變更要求含 $2 則留言'],
    // 活动摘要其余各行：时间轴面板的分组标题（N requested changes 见 mergebox.ts）；原文逗号转成顿号
    [/^(\d+) approved$/, '$1 個核准'],
    [/^(\d+) new commits?$/, '$1 個新提交'],
    [/^(\d+) review comments?$/, '$1 則審查留言'],
    [/^(\d+) requested reviewers? changed$/, '已變更 $1 位請求的審查者'],
    [/^(\d+) Copilot events?$/, '$1 個 Copilot 事件'],
    [/^(\d+) base changes?, (\d+) force push(?:es)?$/, '$1 次基底分支變更、$2 次強制推送'],
    [/^(\d+) base changes?$/, '$1 次基底分支變更'],
    [/^(\d+) force push(?:es)?$/, '$1 次強制推送'],
    // 待提交的批次（连接两个分句的破折号译作——）
    [/^(\d+) unsubmitted items? — only visible to you until submitted$/, '$1 個未送出的項目——送出前僅你可見'],
    // 参与者：+3 more（同一规则也可能命中其他列表的计数，量词用「個」）
    [/^\+(\d+) more$/, '還有 $1 個'],
    // 意见回馈字数
    [/^Feedback is too long\. Use (\d+) characters or fewer\.$/, '意見回饋過長。最多 $1 個字元。']
  ]
} satisfies PageDictionary
