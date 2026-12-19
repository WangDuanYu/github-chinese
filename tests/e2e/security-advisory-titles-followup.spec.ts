import type { Page } from '@playwright/test'
import { expect, offlineTest as test } from './fixtures'

const REPOSITORY_PATH = '/octo-org/hello-world'
const REPOSITORY = 'https://github.com' + REPOSITORY_PATH
const PLACEHOLDER = 'Enter file contents here'
const EDITOR_URL = REPOSITORY + '/new/main?filename=.github%2Fworkflows%2Fcodeql.yml'
const ADVISORY_URL = REPOSITORY + '/security/advisories/new'
const ADVISORY_LIST_URL = REPOSITORY + '/security/advisories'
const STATUS_URL = REPOSITORY + '/security/code-scanning/tools/CodeQL/status'
const STATUS_TITLE = 'Code scanning tool status · octo-org/hello-world'
const HINTS = [
  {
    id: 'summary',
    source: 'A short summary of the problem. Make the impact and severity as clear as possible.',
    cn: '简要概述此问题。请尽可能清楚地说明影响和严重性。',
    tw: '簡要概述此問題。請盡可能清楚地說明影響和嚴重性。'
  },
  {
    id: 'details',
    source: 'Give all details on the vulnerability. Pointing to the incriminated source code is very helpful for the maintainer.',
    cn: '提供此漏洞的所有详细信息。指出存在问题的源代码对维护者非常有帮助。',
    tw: '提供此漏洞的所有詳細資料。指出有問題的原始碼對維護者非常有幫助。'
  },
  {
    id: 'proof_of_concept',
    source: 'Complete instructions, including specific configuration details, to reproduce the vulnerability.',
    cn: '提供重现此漏洞的完整步骤，包括具体的配置信息。',
    tw: '提供重現此漏洞的完整步驟，包括具體設定細節。'
  },
  {
    id: 'impact',
    source: 'What kind of vulnerability is it? Who is impacted?',
    cn: '这是什么类型的漏洞？谁会受到影响？',
    tw: '這是什麼類型的漏洞？誰會受到影響？'
  }
] as const
const FILTERS = [
  { id: 'severity', value: 'severity:', source: 'critical, high, moderate, low', cn: '严重、高、中、低', tw: '重大、高、中、低' },
  { id: 'package', value: 'package:', source: 'filter by package name', cn: '按软件包名称筛选', tw: '依套件名稱篩選' },
  { id: 'sort', value: 'sort:', source: 'newest, oldest, severity', cn: '最新、最早、严重性', tw: '最新、最舊、嚴重性' }
] as const

function documentHtml(title: string, body: string): string {
  return (
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>' +
    title +
    '</title></head><body class="logged-in"><main>' +
    body +
    '</main></body></html>'
  )
}

async function serve(page: Page, url: string, title: string, body: string): Promise<void> {
  await page.route(url, route => route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: documentHtml(title, body) }))
}

function placeholderMarkup(): string {
  return (
    '<img class="cm-widgetBuffer" aria-hidden="true"><span id="editor-placeholder" class="cm-placeholder" contenteditable="false" aria-hidden="true" style="pointer-events: none;">' +
    PLACEHOLDER +
    '</span><br>'
  )
}

/** 与 GitHub CodeMirror 的只读占位小部件保持相同祖先和属性；相邻代码行是作者输入。 */
const EDITOR_HTML =
  '<h1>File name</h1><input id="filename" name="filename" value="' +
  PLACEHOLDER +
  '"><textarea id="file-input" placeholder="' +
  PLACEHOLDER +
  '">' +
  PLACEHOLDER +
  '</textarea><div class="cm-editor" data-testid="codemirror-editor"><div class="cm-scroller"><div id="editor-content" class="cm-content" translate="no" contenteditable="true" role="textbox" aria-placeholder="Enter file contents here"><div id="placeholder-line" class="cm-line">' +
  placeholderMarkup() +
  '</div><div id="user-code" class="cm-line">' +
  PLACEHOLDER +
  '</div></div></div></div><pre id="raw-code">' +
  PLACEHOLDER +
  '</pre>'

test('CodeMirror 只读占位随动态重建、简繁和停用变化，文件内容及输入值保持原文', async ({ page, extension }) => {
  await extension.setSettings({ language: 'zh-CN', updateCheck: false })
  await serve(page, EDITOR_URL, 'New file · octo-org/hello-world', EDITOR_HTML)
  await page.goto(EDITOR_URL)
  await expect(page.locator('#editor-placeholder')).toHaveText('在此输入文件内容')
  await expect(page.locator('#file-input')).toHaveAttribute('placeholder', '在此输入文件内容')
  await expect(page.locator('#user-code')).toHaveText(PLACEHOLDER)
  await expect(page.locator('#raw-code')).toHaveText(PLACEHOLDER)
  await expect(page.locator('#filename')).toHaveValue(PLACEHOLDER)
  await expect(page.locator('#file-input')).toHaveValue(PLACEHOLDER)

  const editedFile = 'name: Settings\nrun: echo "Enter file contents here"'
  await page.locator('#file-input').fill(editedFile)
  await page.locator('#filename').fill('Settings.yml')
  await page.evaluate(
    ({ placeholder, code }) => {
      document.querySelector('#placeholder-line')!.innerHTML = placeholder
      document.querySelector('#user-code')!.textContent = code
      document.querySelector('main')!.append(document.createElement('aside'))
    },
    { placeholder: placeholderMarkup(), code: editedFile }
  )
  await expect(page.locator('#editor-placeholder')).toHaveText('在此输入文件内容')
  await expect(page.locator('#user-code')).toHaveText(editedFile)
  await extension.setSettings({ language: 'zh-TW', updateCheck: false })
  await expect(page.locator('#editor-placeholder')).toHaveText('在此輸入檔案內容')
  await expect(page.locator('#file-input')).toHaveAttribute('placeholder', '在此輸入檔案內容')
  await expect(page.locator('#filename')).toHaveValue('Settings.yml')
  await expect(page.locator('#file-input')).toHaveValue(editedFile)
  await expect(page.locator('#user-code')).toHaveText(editedFile)
  await expect(page.locator('#raw-code')).toHaveText(PLACEHOLDER)

  await page.locator('#editor-content').evaluate(element => element.setAttribute('data-gcn-ignore', ''))
  await expect(page.locator('#editor-placeholder')).toHaveText(PLACEHOLDER)
  // 退出标记移除后，由编辑器重建占位小部件触发重新判断；不要求扫描整个可编辑内容。
  await page.locator('#editor-content').evaluate((element, placeholder) => {
    element.removeAttribute('data-gcn-ignore')
    element.querySelector('#placeholder-line')!.innerHTML = placeholder
  }, placeholderMarkup())
  await expect(page.locator('#editor-placeholder')).toHaveText('在此輸入檔案內容')
  await extension.setSettings({ language: 'zh-TW', translation: false, updateCheck: false })
  await expect(page.locator('#editor-placeholder')).toHaveText(PLACEHOLDER)
  await expect(page.locator('#file-input')).toHaveAttribute('placeholder', PLACEHOLDER)
  await expect(page.locator('#filename')).toHaveValue('Settings.yml')
  await expect(page.locator('#file-input')).toHaveValue(editedFile)
  await expect(page.locator('#user-code')).toHaveText(editedFile)
})

test('公告固定填写说明与筛选建议译出，动态更新和退出边界不改作者正文或筛选语法', async ({ page, extension }) => {
  const authorBody = HINTS.map(hint => hint.source).join('\n')
  const hintsHtml = HINTS.map(
    hint =>
      '<div id="description-' +
      hint.id +
      '" data-view-component="true" class="markdown-body note mb-2 tmp-mb-2 text-small"><p>' +
      hint.source +
      '</p></div>'
  ).join('')
  const formHtml =
    '<form id="new_repository_advisory">' +
    hintsHtml +
    '<input id="advisory-title" value="Settings"><textarea id="issue_body" placeholder=" " aria-describedby="description-details">' +
    authorBody +
    '</textarea></form><div id="author-body" class="markdown-body"><p>' +
    HINTS[0].source +
    '</p></div><pre id="author-code">' +
    HINTS[0].source +
    '</pre>'
  await extension.setSettings({ language: 'zh-CN', updateCheck: false })
  await serve(page, ADVISORY_URL, 'New security advisory · octo-org/hello-world', formHtml)
  await page.goto(ADVISORY_URL)
  for (const hint of HINTS) await expect(page.locator('#description-' + hint.id + ' > p')).toHaveText(hint.cn)
  await page.evaluate(hints => {
    for (const hint of hints) document.querySelector('#description-' + hint.id + ' > p')!.firstChild!.textContent = hint.source
    document.querySelector('main')!.append(document.createElement('aside'))
  }, HINTS)
  for (const hint of HINTS) await expect(page.locator('#description-' + hint.id + ' > p')).toHaveText(hint.cn)
  await expect(page.locator('#issue_body')).toHaveValue(authorBody)
  await expect(page.locator('#issue_body')).toHaveAttribute('placeholder', ' ')
  await expect(page.locator('#advisory-title')).toHaveValue('Settings')
  await expect(page.locator('#author-body > p')).toHaveText(HINTS[0].source)
  await expect(page.locator('#author-code')).toHaveText(HINTS[0].source)

  await extension.setSettings({ language: 'zh-TW', updateCheck: false })
  for (const hint of HINTS) await expect(page.locator('#description-' + hint.id + ' > p')).toHaveText(hint.tw)
  await page.locator('#description-summary').evaluate(element => element.setAttribute('translate', 'no'))
  await expect(page.locator('#description-summary > p')).toHaveText(HINTS[0].source)
  await page.evaluate(() => document.querySelector('main')!.append(document.createElement('aside')))
  await expect(page.locator('#description-summary > p')).toHaveText(HINTS[0].source)
  await page.locator('#description-summary').evaluate(element => element.removeAttribute('translate'))
  await expect(page.locator('#description-summary > p')).toHaveText(HINTS[0].tw)
  await extension.setSettings({ language: 'zh-TW', translation: false, updateCheck: false })
  for (const hint of HINTS) await expect(page.locator('#description-' + hint.id + ' > p')).toHaveText(hint.source)
  await expect(page.locator('#issue_body')).toHaveValue(authorBody)
  await expect(page.locator('#advisory-title')).toHaveValue('Settings')

  const query = 'severity:critical package:sample-package'
  const suggestionsHtml = FILTERS.map(
    filter =>
      '<div id="suggestion-' +
      filter.id +
      '" class="js-navigation-item" role="option" data-value="' +
      filter.value +
      '" data-action="navigation:focus:repository-advisories-filter#handleSuggestionNavigation" aria-label="' +
      filter.value +
      ' ' +
      filter.source +
      '"><span class="text-bold">' +
      filter.value +
      '</span><span class="autocomplete-text-qualifier color-fg-muted">&nbsp;' +
      filter.source +
      '</span></div>'
  ).join('')
  await serve(
    page,
    ADVISORY_LIST_URL,
    'Security advisories · octo-org/hello-world',
    '<repository-advisories-filter><input id="advisory-filter" value="' +
      query +
      '"><div role="listbox">' +
      suggestionsHtml +
      '</div></repository-advisories-filter>'
  )
  await extension.setSettings({ language: 'zh-CN', updateCheck: false })
  await page.goto(ADVISORY_LIST_URL)
  for (const filter of FILTERS) {
    const suggestion = page.locator('#suggestion-' + filter.id)
    await expect(suggestion.locator('.autocomplete-text-qualifier')).toHaveText(filter.cn)
    await expect(suggestion).toHaveAttribute('aria-label', filter.value + ' ' + filter.cn)
    await expect(suggestion).toHaveAttribute('data-value', filter.value)
    await expect(suggestion.locator('.text-bold')).toHaveText(filter.value)
  }
  await expect(page.locator('#advisory-filter')).toHaveValue(query)
  await page.evaluate(filters => {
    for (const filter of filters) {
      document.querySelector('#suggestion-' + filter.id + ' .autocomplete-text-qualifier')!.textContent = ' ' + filter.source
    }
  }, FILTERS)
  await extension.setSettings({ language: 'zh-TW', updateCheck: false })
  for (const filter of FILTERS) {
    const suggestion = page.locator('#suggestion-' + filter.id)
    await expect(suggestion.locator('.autocomplete-text-qualifier')).toHaveText(filter.tw)
    await expect(suggestion).toHaveAttribute('aria-label', filter.value + ' ' + filter.tw)
    await expect(suggestion).toHaveAttribute('data-value', filter.value)
  }
  await expect(page.locator('#advisory-filter')).toHaveValue(query)
  await extension.setSettings({ language: 'zh-TW', translation: false, updateCheck: false })
  for (const filter of FILTERS) {
    await expect(page.locator('#suggestion-' + filter.id + ' .autocomplete-text-qualifier')).toHaveText(filter.source)
    await expect(page.locator('#suggestion-' + filter.id)).toHaveAttribute('data-value', filter.value)
  }
  await expect(page.locator('#advisory-filter')).toHaveValue(query)
})

test('安全页面标题经同标签页 Turbo 导航和动态改写译出，用户的 Settings 标题保持原文且停用恢复', async ({ page, extension }) => {
  await extension.setSettings({ language: 'zh-CN', updateCheck: false })
  await serve(page, STATUS_URL, STATUS_TITLE, '<h1>Code scanning tool status</h1><div class="markdown-body">Settings</div>')
  await page.goto(STATUS_URL)
  await expect(page).toHaveTitle('代码扫描工具状态 · octo-org/hello-world')
  await page.evaluate(source => {
    document.title = source
  }, STATUS_TITLE)
  await expect(page).toHaveTitle('代码扫描工具状态 · octo-org/hello-world')
  await extension.setSettings({ language: 'zh-TW', updateCheck: false })
  await expect(page).toHaveTitle('程式碼掃描工具狀態 · octo-org/hello-world')

  const cases = [
    {
      path: REPOSITORY_PATH + '/security/dependabot/208',
      source: 'Settings · Dependabot alert #208 · octo-org/hello-world',
      cn: 'Settings · Dependabot 警报 #208 · octo-org/hello-world',
      tw: 'Settings · Dependabot 警示 #208 · octo-org/hello-world'
    },
    {
      path: REPOSITORY_PATH + '/security/advisories/GHSA-m47w-m673-45c7',
      source: 'Settings · Advisory · octo-org/hello-world',
      cn: 'Settings · 公告 · octo-org/hello-world',
      tw: 'Settings · 公告 · octo-org/hello-world'
    },
    {
      path: REPOSITORY_PATH + '/security/code-scanning/25',
      source: 'Settings · Code scanning alert #25 · octo-org/hello-world',
      cn: 'Settings · 代码扫描警报 #25 · octo-org/hello-world',
      tw: 'Settings · 程式碼掃描警示 #25 · octo-org/hello-world'
    }
  ] as const
  for (const entry of cases) {
    await page.evaluate(
      ({ path, title }) => {
        document.dispatchEvent(new Event('turbo:visit'))
        history.pushState({}, '', path)
        document.title = title
        document.querySelector('main')!.innerHTML = '<div id="user-title" class="markdown-body">Settings</div><button>Settings</button>'
        document.dispatchEvent(new Event('turbo:render'))
        document.dispatchEvent(new Event('turbo:load'))
      },
      { path: entry.path, title: entry.source }
    )
    await expect(page).toHaveTitle(entry.tw)
    await expect(page.locator('#user-title')).toHaveText('Settings')
    await page.evaluate(source => {
      document.title = source
    }, entry.source)
    await expect(page).toHaveTitle(entry.tw)
    await extension.setSettings({ language: 'zh-CN', updateCheck: false })
    await expect(page).toHaveTitle(entry.cn)
    await extension.setSettings({ language: 'zh-TW', updateCheck: false })
    await expect(page).toHaveTitle(entry.tw)
  }
  await extension.setSettings({ enabled: false, language: 'zh-TW', updateCheck: false })
  await expect(page).toHaveTitle(cases[cases.length - 1]!.source)
  await expect(page.locator('#user-title')).toHaveText('Settings')
})
