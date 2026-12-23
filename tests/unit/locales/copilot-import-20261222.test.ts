import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from '../core/helpers'

const personalAgents = [
  'Add personal agents to .copilot/agents in your configured dotfiles repository, or select a repository with custom agents.',
  '将个人智能体添加到你配置的点文件存储库中的 .copilot/agents，或选择包含自定义智能体的存储库。',
  '將個人代理新增至你設定的點檔案儲存庫中的 .copilot/agents，或選取包含自訂代理的儲存庫。'
] as const
const repositoryHint = [
  'Pick a repository, then click "Next" to review the details before creating the automation.',
  '选择一个存储库，然后点击“下一步”，在创建自动化之前查看详细信息。',
  '選取一個儲存庫，然後點選「下一步」，在建立自動化之前檢視詳細資訊。'
] as const
const reviewTitle = ['Review this automation before creating it', '创建之前请检查此自动化', '建立之前請檢查此自動化'] as const
const reviewWarning = [
  'Before creating this automation, check the triggers, prompt and tools. Once created, this automation will run in response to the specified triggers, and may be able to make changes in your repository using the specified tools.',
  '创建此自动化之前，请检查触发条件、提示和工具。创建后，此自动化将响应指定的触发条件运行，并且可能使用指定工具更改你的存储库。',
  '建立此自動化之前，請檢查觸發條件、提示和工具。建立後，此自動化將回應指定的觸發條件執行，並且可能使用指定工具變更你的儲存庫。'
] as const
const description = [
  'Creates an issue summarizing merged PRs each week',
  '每周创建一个汇总已合并拉取请求的议题',
  '每週建立一個彙整已合併拉取請求的議題'
] as const
const payload = {
  v: 1,
  name: 'Create weekly changelog',
  description: description[0],
  prompt:
    'Review pull requests merged in the last 7 days and create an issue in this repository with a succinct changelog summarizing the changes.',
  triggers: [{ name: 'interval', fieldValues: { types: ['weekly'], hour_utc: ['9'], minute_utc: ['0'], day_of_week: ['5'] } }],
  tools: ['github/list_pull_requests', 'github/search_pull_requests', 'github/pull_request_read', 'github/create_issue']
}
const importPath = '/setube/boundless/agents/automations/new?import-automation=1#a=' + btoa(JSON.stringify(payload))

describe.each([
  { language: '简体', bundle: zhCN, column: 1 as const },
  { language: '繁体', bundle: zhTW, column: 2 as const }
])('个人智能体与自动化导入（$language）', ({ bundle, column }) => {
  const matcher = createMatcher(bundle)
  const originalUrl = location.href
  let translator: Translator | undefined

  function start(path: string, html: string): void {
    history.replaceState(null, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ host: window, matcher })
    translator.start()
  }

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState(null, '', originalUrl)
  })

  it('个人智能体空状态与路径拆分说明可翻译，保留代码节点', async () => {
    start('/copilot', `<div role="dialog"><p id="whole">${personalAgents[0]}</p><p id="split"></p></div>`)
    expect($('#whole').textContent).toBe(personalAgents[column])
    $('#split').innerHTML =
      'Add personal agents to <code>.copilot/agents</code> in your configured dotfiles repository, or select a repository with custom agents.'
    const code = $('#split code')
    await settle()
    expect($('#split').textContent).toBe(personalAgents[column])
    expect($('#split code')).toBe(code)
    expect(code.textContent).toBe('.copilot/agents')
  })

  it('选择存储库后的下一步引导覆盖动态对话框', async () => {
    start('/copilot/automations', '<div role="dialog" id="copy-dialog"></div>')
    $('#copy-dialog').textContent = repositoryHint[0]
    await settle()
    expect($('#copy-dialog').textContent).toBe(repositoryHint[column])
  })

  it('导入预览翻译确认文案和模板说明，保护用户内容、表单与链接载荷', async () => {
    start(
      importPath,
      `<main id="preview"></main>
       <p id="unrelated"><strong>Description:</strong> ${description[0]}</p>`
    )
    expect(translator?.pages).toEqual(['common', 'repository', 'copilot'])
    $('#preview').innerHTML = `
      <h2 id="title">${reviewTitle[0]}</h2>
      <p id="warning">${reviewWarning[0]}</p>
      <p id="description"><strong>Description:</strong> ${description[0]}</p>
      <p id="custom-description"><strong>Description:</strong> My custom weekly report</p>
      <ul><li id="user-name">${payload.name}</li><li><p id="user-description">${description[0]}</p></li></ul>
      <input id="name" value="${payload.name}">
      <input id="description-input" value="${description[0]}">
      <textarea id="prompt">${payload.prompt}</textarea>
      <div class="markdown-body" id="markdown"><p><strong>Description:</strong> ${description[0]}</p></div>`
    await settle()
    expect($('#title').textContent).toBe(reviewTitle[column])
    expect($('#warning').textContent).toBe(reviewWarning[column])
    const label = column === 1 ? '说明：' : '說明：'
    expect($('#description').textContent).toBe(`${label}${description[column]}`)
    expect($('#custom-description').textContent).toBe(`${label} My custom weekly report`)
    expect($('#user-name').textContent).toBe(payload.name)
    expect($('#user-description').textContent).toBe(description[0])
    expect($('#unrelated').textContent).toBe(`${label} ${description[0]}`)
    expect($('#markdown').textContent).toBe(`Description: ${description[0]}`)
    expect(($('input#name') as HTMLInputElement).value).toBe(payload.name)
    expect(($('input#description-input') as HTMLInputElement).value).toBe(description[0])
    expect(($('textarea#prompt') as HTMLTextAreaElement).value).toBe(payload.prompt)
    expect(location.pathname + location.search + location.hash).toBe(importPath)
    expect(JSON.parse(atob(location.hash.slice(3)))).toEqual(payload)
  })
})
