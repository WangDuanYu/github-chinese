import type { PageDictionary } from '../../core/types'

/** 企业与存储库机密扫描的自定义模式表单。输入中的正则表达式和示例保持原值。 */
export default {
  ignore: ['#generate-expressions-sidebar .js-generated-expression'],
  scoped: {
    'In progress': '進行中',
    'Dry run in progress': '試執行進行中',
    'Nothing to display yet. Click refresh above to check again': '目前沒有內容可顯示。按一下上方的重新整理以再次檢查',
    'Unpublished pattern': '未發佈的模式',
    'Edit pattern': '編輯模式',
    'Showing all time activity.': '顯示所有時間的活動。',
    'View open alerts': '檢視未解決的警示',
    'View closed alerts': '檢視已關閉的警示',
    'Closed as false positive': '已以誤判關閉',
    'View false positive alerts': '檢視誤判警示',
    'Push protection insights': '推送保護深入解析',
    'Published. Any alerts no longer matching the updated pattern will be closed.': '已發布。不再符合更新後模式的警示將會關閉。',
    'Are you sure you want to delete this pattern?': '確定要刪除此模式嗎？',
    'Delete all alerts associated with the pattern': '刪除與此模式相關的所有警示',
    'Alerts will not be accessible, not appear in overview counts and will not be recoverable.':
      '警示將無法存取、不會計入總覽數量，且無法復原。',
    'Close alerts associated with the pattern as resolved': '將與此模式相關的警示關閉為已解決',
    'Alerts will be accessible and appear in overview counts. You will no longer have the option to delete those alerts.':
      '警示仍可存取並計入總覽數量。你將無法再刪除這些警示。',
    'Yes, delete this pattern': '是，刪除此模式',

    'Push protection is disabled.': '推送保護已停用。',
    'custom pattern from all repositories with GitHub Advanced Security enabled. If this pattern created alerts, choose whether to delete or close them.':
      '自訂模式，它將從所有已啟用 GitHub 進階安全性的儲存庫中移除。如果此模式曾建立警示，請選擇刪除或關閉這些警示。',
    'Dry run successfully cancelled.': '已成功取消試執行。',
    'Dry run cancelled': '試執行已取消',

    'This regular expression matches URLs that start with either "http://" or "https://". It looks for any characters that are not whitespace (using [^\\s]*) after the protocol but requires that the string "CompanyXYZ" appears somewhere in the URL before any additional non-whitespace characters follow. It effectively captures the desired pattern for valid URLs containing the specified word.':
      '此規則運算式符合以「http://」或「https://」開頭的網址。通訊協定之後透過 [^\\s]* 比對非空白字元，並要求網址中包含「CompanyXYZ」，其後還可以有其他非空白字元，從而符合包含該詞的有效網址。',
    'Delete pattern': '刪除模式',

    'This regular expression matches URLs that start with either "http://" or "https://". It includes the term "CompanyXYZ" anywhere in the URL by allowing any character except whitespace characters before and after "CompanyXYZ".':
      '此規則運算式符合以「http://」或「https://」開頭的網址。它允許「CompanyXYZ」前後出現空白字元以外的任意字元，因此網址中任意位置都可以包含「CompanyXYZ」。',
    'This regular expression matches URLs that start with either "http://" or "https://". It looks for any characters that are not whitespace (using [^\\\\s]*) after the protocol but requires that the string "CompanyXYZ" appears somewhere in the URL before any additional non-whitespace characters follow. It effectively captures the desired pattern for valid URLs containing the specified word.':
      '此規則運算式符合以「http://」或「https://」開頭的網址。通訊協定之後透過 [^\\\\s]* 比對非空白字元，並要求網址中包含「CompanyXYZ」，其後還可以有其他非空白字元，從而符合包含該詞的有效網址。',
    'This regular expression matches URLs that start with either "http://" or "https://". It then continues with any characters that are not spaces (indicated by [^ ]*), ensuring that the URL includes the substring "CompanyXYZ" somewhere in its path or query. The expression allows for any characters to follow, ensuring it captures the full URL until a space is encountered.':
      '此規則運算式符合以「http://」或「https://」開頭的網址，之後透過 [^ ]* 比對空格以外的任意字元，並確保路徑或查詢中包含「CompanyXYZ」。後續可以包含任意字元，直到遇到空格為止，以比對完整網址。',
    'This regular expression matches URLs that start with either "http" or "https". The "s?" allows for the optional "s" in "https". The "://"" follows, indicating the start of a URL. The "[^ \\n]*" portion matches any characters except spaces and new lines, allowing any valid characters in the URL up until it encounters "CompanyXYZ". After "CompanyXYZ", it again matches any characters except spaces and new lines, allowing for the rest of the URL to be captured.':
      '此規則運算式符合以「http」或「https」開頭的網址。「s?」表示「https」中的「s」可省略，接著是標示網址開頭的「://」。「[^ \\n]*」比對空格和換行字元以外的任意字元，直到遇到「CompanyXYZ」；其後再次比對空格和換行字元以外的任意字元，以包含網址的剩餘部分。',

    Results: '結果',
    'Use result': '使用此結果',
    'Dry run': '試執行',
    'Total matches': '符合項目總數',
    'Expecting something? Try changing your secret format': '未得到預期結果？請嘗試變更機密格式',
    'Discard this pattern': '捨棄此模式',
    'Once you discard this pattern, dry run results will be lost.': '捨棄此模式後，試執行結果將遺失。',
    'Discard pattern': '捨棄模式',
    'Publish changes': '發佈變更',
    'Dry run results are only from repositories that you have access to. There may be additional detections in other repositories.':
      '試執行結果僅來自你有權存取的儲存庫。其他儲存庫中可能還偵測到更多符合項目。',
    'Publishing will scan all repositories with secret scanning enabled and alert all related users. Broad patterns may cause significant noise.':
      '發佈後，將掃描所有已啟用機密掃描的儲存庫，並向所有相關使用者傳送警示。過於寬泛的模式可能產生大量雜訊。',

    'Dry run queued': '試執行已加入佇列',
    'Update pattern': '更新模式',
    'No dry runs queued': '沒有排隊中的試執行',
    'Nothing to display yet. Queue a dry run to see results': '目前沒有內容可顯示。將試執行加入佇列以檢視結果',
    'Delete this pattern': '刪除此模式',
    'Once you delete this pattern, it will stop scanning repositories.': '刪除此模式後，將停止使用它掃描儲存庫。',
    'Unpublish this pattern?': '取消發佈此模式？',
    "A dry run unpublishes this pattern. Until you publish it again, push protection won't block its matches and secret scanning won't surface its alerts.":
      '試執行會取消發佈此模式。重新發佈前，推送保護不會封鎖符合項目，機密掃描也不會顯示相關警示。',
    'Unpublish and dry run': '取消發佈並試執行',
    "Pattern saved. The dry run is in progress, you'll get an email when results are available.":
      '模式已儲存。試執行正在進行，結果可供檢視時會以電子郵件通知你。',
    'Cancel dry run': '取消試執行',
    'Cancelling...': '正在取消...',
    'New custom pattern': '新增自訂模式',
    'Pattern name *': '模式名稱 *',
    'Pattern name': '模式名稱',
    'A distinctive name for the pattern': '方便辨識此模式的名稱',
    'This cannot be edited after saving.': '儲存後無法編輯。',
    'Secret format (specified as a regular expression) *': '機密格式（以規則運算式指定）*',
    'Secret format (specified as a regular expression)': '機密格式（以規則運算式指定）',
    'The pattern for the secret, specified as a regular expression.': '以規則運算式指定的機密模式。',
    'Learn more about defining custom patterns.': '進一步瞭解如何定義自訂模式。',
    'Less options': '收合選項',
    'Before secret': '機密之前',
    'After secret': '機密之後',
    'Additional match requirements': '其他比對條件',
    'Add extra patterns that detected secrets must or must not match, e.g. "[a-z]" would ensure any detected secrets contain at least one lowercase character.':
      '新增偵測到的機密必須符合或不得符合的模式。例如，使用「[a-z]」可確保偵測到的機密至少包含一個小寫字母。',
    'Add requirement': '新增條件',
    'Test string *': '測試字串 *',
    'Test string': '測試字串',
    'Provide a sample test string to make sure your configuration matches the patterns you expect.':
      '提供測試字串範例，確認設定能如預期比對模式。',
    'Patterns must be published to be included in push protection. Enable push protection for this pattern under':
      '模式必須先發佈才能用於推送保護。如要為此模式啟用推送保護，請前往',
    'Pattern configurations.': '模式設定。',
    'Additional secret format': '其他機密格式',
    'Generate with AI': '使用 AI 產生',
    'Generate with Al': '使用 AI 產生',
    'Generate regular expression': '產生規則運算式',
    'I want a regular expression that *': '我需要能達成以下目的的規則運算式 *',
    'I want a regular expression that': '我需要能達成以下目的的規則運算式',
    'finds a valid URL that starts with http or https and contains the word CompanyXYZ':
      '找出以 http 或 https 開頭且包含 CompanyXYZ 這個單字的有效網址',
    'Examples of what I am looking for': '我希望比對到的範例',
    'This AI-powered feature may produce inaccurate results. Double-check the expressions generated and make any necessary adjustments.':
      '這項 AI 功能可能會產生不正確的結果。請仔細檢查產生的運算式，並視需要調整。',
    'Generate suggestions': '產生建議',
    'Field cannot be blank': '欄位不得空白',
    'No expressions were generated. Please retry with a different description.': '未產生任何運算式。請改用其他描述再試一次。',
    'Learn more about defining custom patterns': '深入了解如何定義自訂模式',
    'Save and dry run': '儲存並試執行',
    '- No matches': '－ 沒有符合項目',
    '- Finding matches..': '正在尋找相符項目…',
    'Alert insights': '警示分析',
    'to learn more about its performance.': '以了解其表現。'
  },
  inline: [
    [
      'Publishing will scan all repositories with secret scanning enabled and alert {} related users. Broad patterns may cause significant noise.',
      '發佈後，將掃描所有已啟用機密掃描的儲存庫，並向{}相關使用者傳送警示。過於寬泛的模式可能產生大量雜訊。'
    ]
  ],
  contextual: [
    ['#custom-pattern-form-frame p.color-fg-muted.f5 > b, .js-custom-secret-scanning-pattern-form p.color-fg-muted.f5 > b', { all: '所有' }]
  ],
  regexp: [
    [/^(\d[\d,]*) patterns?$/, '$1 個模式'],

    [/^-\s*(\d[\d,]*) match(?:es)?$/, '－ $1 個相符項目'],
    [/^(.{1,100}) custom pattern$/, '$1 自訂模式']
  ]
} satisfies PageDictionary
