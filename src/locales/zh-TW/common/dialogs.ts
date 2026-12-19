import type { PageDictionary } from '../../../core/types'
import { DATE_SOURCE, relativeTime, translateTime } from '../helpers'

/**
 * 快捷键提示的无障碍文本（Primer KeybindingHint）：按键名小写、以空格连接，多个和弦以 “ then ” 连接，
 * 如 “g then d”“alt shift r”“control shift right angle bracket”；工具提示里另有括号包裹。
 * 按键名按 KEY_NAMES 译出（字母、数字、功能键大写），和弦内用 + 连接，then 译作“再按”。
 */
const HINT_MODIFIERS: ReadonlySet<string> = new Set(['control', 'alt', 'option', 'command', 'shift', 'meta', 'Windows'])

/** 按键名的译名；不在表中的（字母、数字、f1～f12）大写 */
const KEY_NAMES: Readonly<Record<string, string>> = {
  control: 'Ctrl',
  alt: 'Alt',
  option: 'Option',
  command: 'Command',
  shift: 'Shift',
  meta: 'Meta',
  Windows: 'Windows',
  enter: 'Enter',
  escape: 'Esc',
  tab: 'Tab',
  backspace: 'Backspace',
  delete: 'Delete',
  space: '空白鍵',
  home: 'Home',
  end: 'End',
  insert: 'Insert',
  'page up': 'Page Up',
  'page down': 'Page Down',
  'up arrow': '向上鍵',
  'down arrow': '向下鍵',
  'left arrow': '向左鍵',
  'right arrow': '向右鍵',
  'caps lock': 'Caps Lock',
  'print screen': 'Print Screen',
  backtick: '反引號',
  tilde: '波浪號',
  'exclamation point': '驚嘆號',
  at: 'at 符號',
  hash: '井字號',
  'dollar sign': '錢字號',
  percent: '百分比符號',
  caret: '插入號',
  ampersand: '& 符號',
  asterisk: '星號',
  'left parenthesis': '左括號',
  'right parenthesis': '右括號',
  'left bracket': '左方括號',
  'right bracket': '右方括號',
  'left curly brace': '左大括號',
  'right curly brace': '右大括號',
  'left angle bracket': '左角括號',
  'right angle bracket': '右角括號',
  underscore: '底線',
  dash: '連字號',
  plus: '加號',
  equals: '等號',
  backslash: '反斜線',
  pipe: '直線',
  semicolon: '分號',
  colon: '冒號',
  'single quote': '單引號',
  'double quote': '雙引號',
  comma: '逗號',
  period: '句點',
  'forward slash': '斜線',
  'question mark': '問號'
}

function keyName(name: string): string {
  return (Object.hasOwn(KEY_NAMES, name) ? KEY_NAMES[name] : undefined) ?? name.toUpperCase()
}

/** 逐个和弦校验，避免修饰键重复与和弦重复形成嵌套回溯；裸单键不收。 */
function hintLabel(hint: string): string | undefined {
  const chords = hint.split(' then ')
  const labels: string[] = []
  for (const chord of chords) {
    const words = chord.split(' ')
    let modifiers = 0
    while (modifiers < words.length && HINT_MODIFIERS.has(words[modifiers]!)) modifiers++
    const key = words.slice(modifiers).join(' ')
    const knownKey = Object.hasOwn(KEY_NAMES, key) && !HINT_MODIFIERS.has(key)
    if (!knownKey && !/^[a-z0-9]$/.test(key) && !/^f(?:[1-9]|1[0-2])$/.test(key)) return undefined
    if (chords.length === 1 && modifiers === 0) return undefined
    labels.push([...words.slice(0, modifiers), key].map(keyName).join('+'))
  }
  return labels.join(' 再按 ')
}

/** 括号包裹的快捷键提示：含中文时用全角括号，只有英文按键名时用半角 */
function hintParens(hint: string): string | undefined {
  const label = hintLabel(hint)
  if (label === undefined) return undefined
  return /\p{Script=Han}/u.test(label) ? `（${label}）` : `(${label})`
}

/** 用户状态、功能预览、外观（对比度）、键盘快捷方式对话框、sudo 确认；Never / Today 等通用时间词归 common-ui */
export default {
  static: {
    'Pull Request Artifacts': '拉取請求附件',
    'Pull requests now have an Artifacts tab, a dedicated place for people, apps, and agents to attach analysis, demos, and other kinds of interactive evidence about a change.':
      '拉取請求現在有了附件分頁，讓使用者、應用程式和代理程式附上分析、示範及其他互動資料，協助審查者瞭解變更。',
    'Artifacts are Markdown or HTML attachments that live on a pull request. Use them to share walkthrough videos, before and after screenshots, architecture diagrams, analysis of test failures, and other evidence helping reviewers understand a change. Each artifact can be tied to a specific commit, so reviewers know exactly which version of the PR it describes.':
      '附件是附加在拉取請求上的 Markdown 或 HTML 檔案。你可以分享操作示範影片、變更前後的螢幕擷取畫面、架構圖、測試失敗分析等資料，協助審查者瞭解變更。每個附件都可以連結至特定提交，讓審查者清楚知道它對應拉取請求的哪個版本。',
    'People, CI workflows, and agents can publish artifacts. It’s a platform for creating what works for your team, with room for new kinds of interactive artifacts we haven’t imagined yet.':
      '使用者、CI 工作流程和代理程式都可以發佈附件。你可以依團隊需求建立附件，也能探索我們尚未想到的互動附件形式。',
    // Copilot 停靠聊天面板可在任意页面打开。
    'Upgrade plan': '升級方案',
    // 用户状态对话框。必填提示由链接拆成：Either an + Emoji + or a + Status + is required.
    'Clear status': '清除狀態',
    'Either an': '必須設定',
    Emoji: '表情符號',
    'or a': '或',
    'is required.': '其中之一。',
    "What's happening": '近況',
    "What's happening?": '近況如何？',
    'What’s happening': '近況',
    'What’s happening?': '近況如何？',
    Busy: '忙碌',
    'I may be slow to respond.': '我可能較晚回覆。',
    'When others mention you, assign you, or request your review, GitHub will let them know that you have limited availability.':
      '當其他人提及你、指派你或請求你審查時，GitHub 會告知對方你目前時間有限。',
    Expiration: '到期時間',
    'Clear status after': '狀態清除時間',
    'Your status will be cleared after the selected time.': '你的狀態將在所選時間後清除。',
    'Visible to': '可見範圍',
    Everyone: '所有人',
    'Limit status visibility to a single organization.': '將狀態的可見範圍限制為單一組織。',
    'Loading user status': '正在載入使用者狀態',
    'Select an Emoji': '選擇表情符號',
    'Select an emoji': '選擇表情符號',
    'Filter Emojis': '篩選表情符號',
    'Clear emoji': '清除表情符號',
    Suggestions: '建議',
    'On vacation': '休假中',
    'Out sick': '病假中',
    'Working from home': '在家工作',
    Focusing: '專注中',

    // 功能预览对话框（原生说明区由翻译器验证标签面板关联后放行）
    'Feature Preview': '功能預覽',
    'Get early access to new features and give feedback': '搶先體驗新功能並提供意見回饋',
    'Available Feature Previews': '可用的功能預覽',
    'Go back to the feature preview list': '返回功能預覽清單',
    'Close the feature preview dialog': '關閉功能預覽對話方塊',
    'Feature preview dialog': '功能預覽對話方塊',
    'Loading feature preview item': '正在載入功能預覽項目',
    'Sorry, something went wrong and we were not able to fetch the feature previews': '抱歉，發生錯誤，無法擷取功能預覽',
    'Feature enabled': '功能已啟用',
    'Feature disabled': '功能已停用',
    'Help us improve this and make your experience even better.': '協助我們改善此功能，讓你的體驗更好。',
    'Give feedback': '提供意見回饋',
    // 停用后的提示：Feature disabled. Please <a>give feedback</a> so we can improve it!（Please 全站通用）
    'Feature disabled.': '功能已停用。',
    Please: '請',
    'give feedback': '提供意見回饋',
    'so we can improve it!': '以便我們改善！',
    'Changes saved! Please': '變更已儲存！請',
    reload: '重新載入',
    'the page to view the changes.': '頁面以查看變更。',
    'Unable to save changes. Please try again.': '無法儲存變更。請再試一次。',
    // 服务端下发的功能预览名称
    'New Files Changed Experience': '變更的檔案新體驗',
    'New Files Changed Perf Experiment': '變更的檔案新體驗效能實驗',
    'Rich Jupyter Notebook Diffs': 'Jupyter Notebook 豐富差異',
    'Command Palette': '命令面板',
    'Organization Custom Instructions': '組織自訂指示',
    'New Pull Requests Dashboard': '拉取請求新儀表板',
    'New Dashboard Experience': '儀表板新體驗',
    'New Issue Timeline': '新的議題時間軸',
    'Slash Commands': '斜線命令',

    // 外观设置（对比度）。原文没有逗号，译文不加（同 settings-account/appearance.ts 带句号的同句）
    'Increase contrast': '增加對比',
    'Enable high contrast for light or dark mode (or both) based on your system settings':
      '在淺色或深色模式（或兩者）下依系統設定啟用高對比',
    'Light mode': '淺色模式',
    'Dark mode': '深色模式',

    // 键盘快捷方式对话框
    'Keyboard shortcuts': '鍵盤快速鍵',
    'Site-wide shortcuts': '全站快速鍵',
    'Keyboard shortcuts could not be loaded due to an unknown error. If the problem persists, please contact support.':
      '發生未知錯誤，無法載入鍵盤快速鍵。如果問題持續發生，請聯絡支援團隊。',
    'View all keyboard shortcuts': '查看所有鍵盤快速鍵',
    or: '或',
    // 快捷键对话框中按键序列的连接词（按键名各在独立元素中，原样保留）
    then: '再按',
    Hold: '按住',
    hold: '按住',
    'or hold': '或按住',
    'and click': '並按一下',
    // 快捷键分组
    'File tree': '檔案樹',
    'Navigating a Project': '瀏覽專案',
    'Manipulating a Project': '操作專案',
    'Commit list': '提交清單',
    'Browsing commits': '瀏覽提交',
    'Network graph': '網路圖表',
    'Pull request list': '拉取請求清單',
    'Pull request - Conversation tab': '拉取請求 - 對話分頁',
    'Pull request - Files changed tab': '拉取請求 - 變更的檔案分頁',
    Checks: '檢查',
    'Code view': '程式碼檢視',
    Commits: '提交',
    // 产品名按用户要求译成中文：Copilot Chat → Copilot 聊天
    'Copilot Chat': 'Copilot 聊天',
    'GitHub (site-wide)': 'GitHub（全站）',
    'Global navigation': '全域導覽',
    'Issues: issue body': '議題：議題內文',
    'Issue creation': '建立議題',
    'Issues: issue viewer': '議題：議題檢視器',
    'Item pickers': '項目選擇器',
    'Issue and pull request lists': '議題和拉取請求清單',
    'List views': '清單檢視',
    'Markdown editor': 'Markdown 編輯器',
    "Pull Requests: 'files changed' view": '拉取請求：「變更的檔案」檢視',
    'Pull Requests: conversations': '拉取請求：對話',
    'Pull Requests: file tree': '拉取請求：檔案樹',
    'Pull Requests: diff view': '拉取請求：差異檢視',
    'Repository label': '儲存庫標籤',
    'Dashboard lists': '儀表板清單',
    'Sub-issues': '子議題',
    // 快捷键：全站
    'Open search bar': '開啟搜尋列',
    'Focus search bar': '聚焦搜尋列',
    'Open command palette in command mode': '以命令模式開啟命令面板',
    'Go to notifications': '前往通知',
    'Go to dashboard': '前往儀表板',
    'Go to your issues': '前往你的議題',
    'Go to your pull requests': '前往你的拉取請求',
    'Go to your repositories': '前往你的儲存庫',
    'Bring up this help dialog': '開啟此說明對話方塊',
    'Show keyboard shortcuts dialog': '顯示鍵盤快速鍵對話方塊',
    'Move selection down': '向下移動選取項目',
    'Move selection up': '向上移動選取項目',
    'Toggle selection': '切換選取狀態',
    'Open selection': '開啟選取項目',
    "Expand and move focus into focused link's hovercard": '展開焦點所在連結的懸浮資訊卡並將焦點移入',
    'Show hovercard': '顯示懸浮資訊卡',
    'Open repository switcher': '開啟儲存庫切換器',
    // 快捷键：存储库
    'Open in codespace': '在程式碼空間中開啟',
    'Open in github.dev editor': '在 github.dev 編輯器中開啟',
    'Open github.dev editor in a new tab': '在新分頁中開啟 github.dev 編輯器',
    'Focus secondary search bar': '聚焦次要搜尋列',
    'Go to Code': '前往程式碼',
    'Go to Issues': '前往議題',
    'Go to Pull Requests': '前往拉取請求',
    'Go to Actions': '前往動作',
    'Go to Projects': '前往專案',
    'Go to Wiki': '前往 Wiki',
    'Go to Discussions': '前往討論',
    'Go to code': '前往程式碼',
    'Go to issues': '前往議題',
    'Go to pull requests': '前往拉取請求',
    'Go to actions': '前往動作',
    'Go to agents': '前往代理',
    'Go to discussions': '前往討論',
    'Go to insights': '前往洞察',
    'Go to models': '前往模型',
    'Go to projects': '前往專案',
    'Go to security': '前往安全性',
    'Go to settings': '前往設定',
    'Go to wiki': '前往 Wiki',
    // 快捷键：文件树、代码视图
    'Move focus to row starting with string': '將焦點移到以該字串開頭的列',
    'Focus previous row': '聚焦上一列',
    'Focus next row': '聚焦下一列',
    'Collapse row, or focus parent row': '摺疊列，或聚焦上層列',
    'Expand row, or focus child row': '展開列，或聚焦下層列',
    'Find next': '尋找下一個',
    'Find previous': '尋找上一個',
    'Find selection': '尋找選取內容',
    'Next item': '下一個項目',
    'Previous item': '上一個項目',
    'Highlight line': '醒目提示行',
    'Inspect symbol': '檢查符號',
    'Open cursor navigation help': '開啟游標導覽說明',
    'Open in github.dev': '在 github.dev 中開啟',
    'Open in github.dev (new window)': '在 github.dev 中開啟（新視窗）',
    'Open line menu': '開啟行選單',
    'Open ref selector': '開啟參考選擇器',
    'Page down': '向下翻頁',
    'Page up': '向上翻頁',
    'Get permalink': '取得永久連結',
    'Toggle edit/preview': '切換編輯/預覽',
    'Toggle focused pane': '切換焦點窗格',
    'Toggle symbols panel': '切換符號面板',
    'Toggle file tree': '切換檔案樹',
    'Toggle comments': '切換留言',
    'Create permalink': '建立永久連結',
    'Open find and search on selection': '開啟尋找並搜尋選取內容',
    'Expand URL to its canonical form': '將 URL 展開為標準形式',
    'Parent commit': '父提交',
    'Other parent commit': '另一個父提交',
    'Close form': '關閉表單',
    // 快捷键：動作（Actions 标签页）
    'Go to usage': '前往使用量',
    'Go to workflow file': '前往工作流程檔案',
    'Toggle timestamps in logs': '切換記錄中的時間戳記',
    'Toggle fullscreen logs': '切換全螢幕記錄',
    'Exit fullscreen logs': '結束全螢幕記錄',
    'Actions main view search bar': '動作主檢視的搜尋列',
    // 快捷键：项目
    'Open command palette': '開啟命令面板',
    'Focus filter field': '聚焦篩選器欄位',
    'Move cell focus to the left': '將儲存格焦點左移',
    'Move cell focus to the right': '將儲存格焦點右移',
    'Move cell focus up': '將儲存格焦點上移',
    'Move cell focus down': '將儲存格焦點下移',
    'Move focus to/from side panel': '將焦點移入/移出側邊面板',
    'Toggle edit mode for the focused cell': '切換焦點所在儲存格的編輯模式',
    'Cancel editing for the focused cell': '取消編輯焦點所在的儲存格',
    'Fill selected cells down': '向下填滿選取的儲存格',
    'Open row actions menu': '開啟此列的動作選單',
    'Open selected item': '開啟選取的項目',
    'Archive items': '封存項目',
    'Save view': '儲存檢視',
    // 快捷键：议题、拉取请求
    'Submit comment': '送出留言',
    'Preview comment': '預覽留言',
    'Open saved replies': '開啟已儲存的回覆',
    'Submit comment and close issue': '送出留言並關閉議題',
    'Filter by author': '依作者篩選',
    'Filter by or edit assignees': '依負責人篩選或編輯負責人',
    'Filter by or edit labels': '依標籤篩選或編輯標籤',
    'Filter by or edit projects': '依專案篩選或編輯專案',
    'Filter by or edit milestones': '依里程碑篩選或編輯里程碑',
    'Filter by or edit issue type': '依議題類型篩選或編輯議題類型',
    'Edit linked issues or pull requests': '編輯已連結的議題或拉取請求',
    'Reply (quoting selected text)': '回覆（引用選取的文字）',
    'Insert saved reply (with open saved replies)': '插入已儲存的回覆（已儲存的回覆選單開啟時）',
    'Add existing issue as sub-issue': '將現有議題新增為子議題',
    'Edit parent': '編輯父議題',
    'Assign parent': '設定父議題',
    'Edit parent issue': '編輯父議題',
    'Add or change parent issue': '新增或變更父議題',
    'Add or change blocked by': '新增或變更受阻關係',
    'Add or change blocking': '新增或變更阻擋關係',
    'Add or change relates to': '新增或變更相關議題',
    'Add or change security alert': '新增或變更安全性警示',
    'Open Write with Copilot panel': '開啟 Copilot 撰寫面板',
    'Open issue creation in fullscreen': '以全螢幕建立議題',
    'Submit and create more': '送出並繼續建立',
    'Focus next issue': '聚焦下一個議題',
    'Focus previous issue': '聚焦上一個議題',
    'Mark selected issues as read': '將選取的議題標示為已讀',
    'Mark selected issues as unread': '將選取的議題標示為未讀',
    'Open assignees panel': '開啟負責人面板',
    'Open author panel': '開啟作者面板',
    'Open development panel': '開啟開發面板',
    'Open fields panel': '開啟欄位面板',
    'Open issue type panel': '開啟議題類型面板',
    'Open labels panel': '開啟標籤面板',
    'Open milestone panel': '開啟里程碑面板',
    'Open projects panel': '開啟專案面板',
    'Open focused item': '開啟焦點所在的項目',
    'Toggle focused item selection': '切換焦點所在項目的選取狀態',
    'Focus next list item': '聚焦下一個清單項目',
    'Focus previous list item': '聚焦上一個清單項目',
    'Open manage item dialog': '開啟項目管理對話方塊',
    'Focus next issue or pull request': '聚焦下一個議題或拉取請求',
    'Focus previous issue or pull request': '聚焦上一個議題或拉取請求',
    'Focus next pull request': '聚焦下一個拉取請求',
    'Focus previous pull request': '聚焦上一個拉取請求',
    'Open focused issue or pull request': '開啟焦點所在的議題或拉取請求',
    'Submit comment and close or open pull request': '送出留言並關閉或重新開啟拉取請求',
    'Request reviewers': '請求審查者',
    'Link an issue or pull request from the same repository': '連結同一儲存庫中的議題或拉取請求',
    'Toggle visibility of all collapsed review comments instead of just the current one': '切換所有已摺疊審查留言的顯示',
    'Open commits list': '開啟提交清單',
    'Open files list': '開啟檔案清單',
    'Next commit': '下一個提交',
    'Previous commit': '上一個提交',
    'Show or hide annotations': '顯示或隱藏標註',
    'Show or hide comments': '顯示或隱藏留言',
    'Submit a review comment': '送出審查留言',
    'Collapse or expand all files instead of just the current one': '摺疊或展開所有檔案',
    'Open the commit menu': '開啟提交選單',
    'Focus file tree filter': '聚焦檔案樹篩選器',
    'Go to next commit': '前往下一個提交',
    'Go to previous commit': '前往上一個提交',
    'Open commit selector': '開啟提交選擇器',
    'Submit comment and review': '送出留言和審查',
    'Focus file tree': '聚焦檔案樹',
    'Close find': '關閉尋找',
    'Jump to next result': '跳至下一個結果',
    'Jump to previous result': '跳至上一個結果',
    'Open find': '開啟尋找',
    'Add comment on line': '在此行新增留言',
    'Navigate downstack': '在堆疊中向下瀏覽',
    'Navigate upstack': '在堆疊中向上瀏覽',
    'Mute thread': '靜音討論串',
    // 快捷键：网络图
    'Scroll left': '向左捲動',
    'Scroll right': '向右捲動',
    'Scroll up': '向上捲動',
    'Scroll down': '向下捲動',
    'Toggle visibility of the head labels': '切換分支標籤的顯示',
    'Scroll all the way left': '捲動到最左側',
    'Scroll all the way right': '捲動到最右側',
    'Scroll all the way up': '捲動到最上方',
    'Scroll all the way down': '捲動到最下方',
    // 快捷键：Copilot 聊天、通用
    'Continue conversation in immersive': '在沉浸模式中繼續對話',
    'Edit last message': '編輯上一則訊息',
    'Open Copilot Chat (assistive mode)': '開啟 Copilot 聊天（輔助模式）',
    'Open Copilot Chat (immersive mode)': '開啟 Copilot 聊天（沉浸模式）',
    'Close Copilot chat': '關閉 Copilot 聊天',
    'Expand/collapse Copilot chat': '展開/摺疊 Copilot 聊天',
    'Send message to new conversation': '將訊息傳送到新對話',
    'Minimize or restore chat': '最小化或還原聊天',
    'Focus next item': '聚焦下一個項目',
    'Go to end': '前往結尾',
    'Go to start': '前往開頭',
    'Select multiple items': '選取多個項目',
    'Select item': '選取項目',
    'Create issue': '建立議題',
    'Submit form': '送出表單',
    'Submit input': '送出輸入內容'
  },
  contextual: [['[role="tabpanel"][id$="-panel-command_palette"] .markdown-body', { 'macOS:': 'macOS：', 'other:': '其他系統：' }]],
  inline: [
    [
      'Simply type {} on Issues, PRs and Discussions to check out a list of available commands!',
      '只要在議題、PR 和討論中輸入 {}，即可查看可用命令清單！'
    ]
  ],
  regexp: [
    // 全站 Copilot 停靠面板：重置日期随帐户与月份变化。
    [
      new RegExp(
        `^You['’]ve run out of your included usage with the free plan\\. Limit resets on (${DATE_SOURCE}|\\d{1,2}月\\d{1,2}日)\\.$`
      ),
      (_, date: string) => `免費方案包含的使用量已用完。限額將於 ${translateTime(date)}重設。`
    ],
    // 快捷键提示：头部按钮与工具提示（g then d、(g then d)、(control shift l)）
    [/^\(([A-Za-z0-9 ]+)\)$/, (_, hint) => hintParens(hint)],
    [/^([A-Za-z0-9 ]+)$/, (_, hint) => hintLabel(hint)],
    // 用户状态过期时间选项（服务端下发，首字母大写）：In 30 minutes / In 4 hours；自定义时长可到天、周
    [/^In (\d+) (minute|hour|day|week)s?$/, (_, amount, unit) => relativeTime(Number(amount), unit as Intl.RelativeTimeFormatUnit)],
    [/^Select an emoji: (:[\w+-]+:)$/, '選擇表情符號：$1'],
    // 功能预览开关的无障碍名称
    [/^(Enable|Disable) the (.+) feature preview$/, (_, action, name) => `${action === 'Enable' ? '啟用' : '停用'} ${name} 功能預覽`],
    // sudo 确认对话框：电子邮件验证（设置、存储库设置等任意页面）。电子邮件用 [^\s@]+，避免大量 @ 时的二次方回溯
    [
      /^Enter the verification code sent to ([^\s@]+@[^\s@]+)\. If it doesn['’]t appear within a few minutes, check your spam folder\.$/,
      '輸入傳送至 $1 的驗證碼。如果幾分鐘內沒有收到，請檢查垃圾郵件資料夾。'
    ]
  ]
} satisfies PageDictionary
