import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import secretScanning from '../../../src/locales/zh-CN/security/secret-scanning'
import secretScanningTW from '../../../src/locales/zh-TW/security/secret-scanning'

const SECURITY_PAGES = ['common', 'repository', 'security'] as const
const PATH = '/octo-org/hello-world/security/secret-scanning'

const STRINGS = [
  ['Location', '位置', '位置'],
  ['Repository content', '存储库内容', '儲存庫內容'],
  ['Commit metadata', '提交元数据', '提交中繼資料'],
  ['Commit comments', '提交评论', '提交留言'],
  ['Actions logs', '操作日志', '動作記錄'],
  ['Clear locations', '清除位置', '清除位置'],
  ['Clear validity', '清除有效性', '清除有效性'],
  ['Assignee', '受理人', '負責人'],
  ['Campaign', '活动', '活動'],
  ['Secret Type', '机密类型', '機密類型'],
  ['Resolution', '处理结果', '處理結果'],
  ['False', '否', '否'],
  ['Invalid query.', '查询无效。', '查詢無效。'],
  ['Try removing invalid search terms, or', '请尝试移除无效的搜索词，或', '請嘗試移除無效的搜尋詞，或'],
  ['clear filters', '清除筛选器', '清除篩選器'],
  ['No is', '不含 is', '不含 is'],
  ['Publicly leaked', '已公开泄露', '已公開洩漏'],
  ['Multi-repository', '多个存储库', '多個儲存庫'],
  ['Exclude validity', '排除有效性', '排除有效性'],
  ['No assignee', '无受理人', '無負責人'],
  ['Has assignee', '有受理人', '有負責人'],
  ['Exclude assignee', '排除受理人', '排除負責人'],
  ['Exclude resolution', '排除处理结果', '排除處理結果'],
  ['Recently Updated', '最近更新', '最近更新'],
  ['Least Recently Updated', '最久未更新', '最久未更新'],
  ['Exclude', '排除', '排除'],
  ['Me', '我', '我']
] as const

describe.each([
  { language: '简体', dictionary: secretScanning, index: 1 },
  { language: '繁体', dictionary: secretScanningTW, index: 2 }
] as const)('机密扫描筛选器补充（$language）', locale => {
  const matcher = createMatcher([['security', locale.dictionary]])
  let translator: Translator | undefined
  const originalUrl = location.href

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
    history.replaceState({}, '', originalUrl)
  })

  it.each(STRINGS)('翻译界面文案 %s', (...row) => {
    expect(matcher.translate(row[0], SECURITY_PAGES)).toBe(row[locale.index])
  })

  it('翻译筛选错误提示，并保留用户输入的查询表达式', () => {
    const errorOne = locale.index === 1 ? '筛选器有 1 处错误：' : '篩選器有 1 處錯誤：'
    const errorMany = locale.index === 1 ? '筛选器有 12 处错误：' : '篩選器有 12 處錯誤：'
    expect(matcher.translate('Filter contains 1 issue:', SECURITY_PAGES)).toBe(errorOne)
    expect(matcher.translate('Filter contains 12 issues:', SECURITY_PAGES)).toBe(errorMany)
    expect(matcher.translateRaw('Invalid value for ', SECURITY_PAGES)).toBe(locale.index === 1 ? '无效值 ' : '無效值 ')

    history.replaceState({}, '', PATH)
    document.body.innerHTML =
      '<main><p id="validation">Filter contains 1 issue:</p><input id="query" aria-label="Search or filter alerts"><div id="query-preview" class="QueryBuilder-StyledInputContent"></div></main>'
    const query = document.getElementById('query') as HTMLInputElement
    const expression = 'is:closed location:repository-content validity:false'
    query.value = expression
    document.getElementById('query-preview')!.textContent = expression

    translator = createTranslator({ matcher, host: window, resolvePages: () => SECURITY_PAGES })
    translator.start()
    expect(document.getElementById('validation')?.textContent).toBe(errorOne)
    expect(query.value).toBe(expression)
    expect(document.getElementById('query-preview')?.textContent).toBe(expression)
    translator.stop()
    translator = undefined
    expect(document.getElementById('validation')?.textContent).toBe('Filter contains 1 issue:')
    expect(query.value).toBe(expression)
  })

  it('这些专用筛选词条不影响其他页面', () => {
    expect(matcher.translate('Location', ['common', 'repository', 'issues'])).toBeUndefined()
    expect(matcher.translate('No assignee', ['common', 'repository', 'issues'])).toBeUndefined()
  })
})
