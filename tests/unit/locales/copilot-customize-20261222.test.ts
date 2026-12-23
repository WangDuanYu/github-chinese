import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from '../core/helpers'

const environmentCopy = [
  ['No remote environments configured.', '尚未配置远程环境。', '尚未設定遠端環境。'],
  ['Create a custom environment', '创建自定义环境', '建立自訂環境'],
  ['reate a custom environment', '创建自定义环境', '建立自訂環境']
] as const

const customizationCopy = [
  ['MCP Servers', 'MCP 服务器', 'MCP 伺服器'],
  [
    'Your personal MCP servers are available for Copilot in the cloud. Verified MCP servers, currently in preview, are available even when Copilot runs locally.',
    '你的个人 MCP 服务器可供云端 Copilot 使用。目前处于预览阶段的已验证 MCP 服务器在 Copilot 本地运行时也可使用。',
    '你的個人 MCP 伺服器可供雲端 Copilot 使用。目前處於預覽階段的已驗證 MCP 伺服器在 Copilot 於本機執行時也可使用。'
  ],
  ['No MCP servers found.', '未找到 MCP 服务器。', '找不到 MCP 伺服器。'],
  [
    'Skills and custom agents come from your dotfiles repository.',
    '技能和自定义智能体来自你的点文件存储库。',
    '技能與自訂代理來自你的點檔案儲存庫。'
  ],
  ['Open dotfiles settings', '打开点文件设置', '開啟點檔案設定'],
  ['Resources for specialized tasks.', '用于特定任务的资源。', '用於特定工作的資源。'],
  ['No skills found.', '未找到技能。', '找不到技能。'],
  ['Custom Agents', '自定义智能体', '自訂代理'],
  ['Specialized Copilot agents for your workflows.', '专为你的工作流设计的 Copilot 智能体。', '專為你的工作流程設計的 Copilot 代理。'],
  ['No custom agents found.', '未找到自定义智能体。', '找不到自訂代理。']
] as const

const toolCopy = [
  ['Read issue artifacts', '读取议题产物', '讀取議題成品'],
  ['Write issue artifacts', '写入议题产物', '寫入議題成品'],
  ['Read PR artifacts', '读取拉取请求产物', '讀取拉取請求成品'],
  ['Write PR artifacts', '写入拉取请求产物', '寫入拉取請求成品'],
  ['Change branch', '更改分支', '變更分支']
] as const

const automationPath = '/setube/ogame/agents/automations/a6a7e556-b7dc-4969-84cd-f28991356326/edit'
const pricingCopy = ['Learn more about review effort level pricing.', '了解审查力度的定价。', '瞭解審查強度定價。'] as const

describe.each([
  { language: '简体', bundle: zhCN, column: 1 as const },
  { language: '繁体', bundle: zhTW, column: 2 as const }
])('Copilot 自定义与自动化补漏（$language）', ({ bundle, column }) => {
  const matcher = createMatcher(bundle)
  const originalUrl = location.href
  let translator: Translator | undefined

  function start(path: string, html: string): void {
    history.replaceState(null, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ host: window, matcher })
    translator.start()
    expect(translator.pages).toEqual(detectPages(new URL(location.href)))
  }

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState(null, '', originalUrl)
  })

  it.each([
    ...environmentCopy.map(copy => ['/copilot', copy] as const),
    ...customizationCopy.map(copy => ['/copilot/customize', copy] as const),
    ['/copilot/automations', ['Copy to another repository', '复制到其他存储库', '複製到其他儲存庫']],
    [automationPath, ["Couldn't suggest tools. Please try again.", '无法推荐工具。请重试。', '無法建議工具。請再試一次。']],
    ['/setube/ogame/settings/copilot/code_review', pricingCopy],
    ['/organizations/octo-org/settings/copilot/code_review', pricingCopy]
  ] as const)('按实际路由覆盖 %s：%s', (path, copy) => {
    expect(matcher.translate(copy[0], detectPages(new URL(path, 'https://github.com')))).toBe(copy[column])
  })

  it('自定义页后加载的标题、空状态和说明可翻译，保护用户内容和标识符', async () => {
    start('/copilot/customize', '<main id="customize"></main><div class="markdown-body" id="user-copy">No skills found.</div>')
    $('#customize').innerHTML =
      customizationCopy.map(([source], i) => `<p id="copy-${i}">${source}</p>`).join('') +
      '<a id="settings" href="/settings/copilot/coding_agent">Open dotfiles settings</a><input id="name" value="MCP Servers"><code id="config">.copilot/mcp.json</code>'
    await settle()
    customizationCopy.forEach((copy, i) => expect($('#copy-' + i).textContent).toBe(copy[column]))
    expect($('#settings').getAttribute('href')).toBe('/settings/copilot/coding_agent')
    expect(($('#name') as HTMLInputElement).value).toBe('MCP Servers')
    expect($('#config').textContent).toBe('.copilot/mcp.json')
    expect($('#user-copy').textContent).toBe('No skills found.')
  })

  it('工具菜单名称、移除按钮和 React 分隔文本均翻译，查询值保持原文', async () => {
    start(automationPath, '<main id="tools"></main><textarea id="prompt">Read issue artifacts</textarea>')
    $('#tools').innerHTML =
      toolCopy
        .map(
          ([source], i) =>
            `<li role="option" data-value="${source}"><span id="tool-${i}">${source}</span><button id="remove-${i}" aria-label="Remove ${source}"></button></li>`
        )
        .join('') + '<span id="split">Change <!-- -->branch</span><button id="unknown" aria-label="Remove octo-custom-tool"></button>'
    await settle()
    toolCopy.forEach((copy, i) => {
      expect($('#tool-' + i).textContent).toBe(copy[column])
      expect($('#remove-' + i).getAttribute('aria-label')).toBe(column === 1 ? `移除“${copy[column]}”工具` : `移除「${copy[column]}」工具`)
      expect($('#tool-' + i).parentElement!.getAttribute('data-value')).toBe(copy[0])
    })
    expect($('#split').textContent).toBe(toolCopy[4][column])
    expect($('#unknown').getAttribute('aria-label')).toBe('Remove octo-custom-tool')
    expect(($('#prompt') as HTMLTextAreaElement).value).toBe('Read issue artifacts')
  })

  it('Type 筛选区区分条目种类与默认类型，重绘和复用后仍正确处理', async () => {
    start(
      '/pulls/authored',
      '<input id="query" value="type:issue"><ul id="options">' +
        ['Issue', 'Pull Request', 'Feature', 'Task', 'Epic']
          .map(
            (name, i) =>
              `<li id="option-${i}" role="option" aria-label="${name}, Type"><span id="type-${i}" class="displayName__sample">${name}</span></li>`
          )
          .join('') +
        '</ul>'
    )
    expect($('#type-0').textContent).toBe(column === 1 ? '议题' : '議題')
    expect($('#type-1').textContent).toBe(column === 1 ? '拉取请求' : '拉取請求')
    expect($('#type-2').textContent).toBe('功能')
    expect($('#type-3').textContent).toBe(column === 1 ? '任务' : '任務')
    expect($('#type-4').textContent).toBe('Epic')
    $('#type-1').innerHTML = '<mark>Pull</mark> Request'
    await settle()
    expect($('#type-1').textContent).toBe(column === 1 ? '拉取请求' : '拉取請求')
    $('#option-0').setAttribute('aria-label', 'Issue, Author')
    await settle()
    expect($('#type-0').textContent).toBe('Issue')
    expect(($('#query') as HTMLInputElement).value).toBe('type:issue')
    expect(matcher.translateLabel('Issue', 'type')).toBeUndefined()
    expect(matcher.translateLabel('Pull Request', 'type')).toBeUndefined()
  })
})
