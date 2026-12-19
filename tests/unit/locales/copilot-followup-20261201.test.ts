import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import type { PageKey } from '../../../src/core/types'
import cnCodespaces from '../../../src/locales/zh-CN/codespaces'
import cnCommon from '../../../src/locales/zh-CN/common'
import cnCommonUi from '../../../src/locales/zh-CN/common-ui'
import cnCopilot from '../../../src/locales/zh-CN/copilot'
import cnSettings from '../../../src/locales/zh-CN/settings-developer'
import twCodespaces from '../../../src/locales/zh-TW/codespaces'
import twCommon from '../../../src/locales/zh-TW/common'
import twCommonUi from '../../../src/locales/zh-TW/common-ui'
import twCopilot from '../../../src/locales/zh-TW/copilot'
import twSettings from '../../../src/locales/zh-TW/settings-developer'

const bundles = {
  'zh-CN': [cnCommon, cnCommonUi, cnCopilot, cnCodespaces, cnSettings],
  'zh-TW': [twCommon, twCommonUi, twCopilot, twCodespaces, twSettings]
} as const

let translator: Translator | undefined

afterEach(() => {
  translator?.stop()
  translator = undefined
  document.body.innerHTML = ''
})

function start(html: string, language: keyof typeof bundles, pages: readonly PageKey[] = ['common', 'copilot']): void {
  const [common, commonUi, copilot, codespaces, settings] = bundles[language]
  document.body.innerHTML = html
  translator = createTranslator({
    host: window,
    matcher: createMatcher([
      ['common', common],
      ['common', commonUi],
      ['copilot', copilot],
      ['codespaces', codespaces],
      ['settings', settings]
    ]),
    resolvePages: () => pages
  })
  translator.start()
}

describe('Copilot 和代码空间反馈 2026-12-01', () => {
  it.each([
    ['zh-CN', '正在打开'],
    ['zh-TW', '正在開啟']
  ] as const)('议题页只翻译应用等待按钮内的 Opening，停止后恢复：%s', (language, opening) => {
    start(
      '<div role="dialog"><button id="app-launcher" disabled><span data-state="waiting"><span class="OpeningLabel">' +
        '<span class="OpeningWordShimmer"><span id="opening" class="OpeningWordInner">Opening</span></span>' +
        '<span>GitHub Copilot app</span></span></span></button>' +
        '<button id="other-button" disabled>Opening</button></div>' +
        '<p id="plain">Opening</p><div class="markdown-body"><p id="user-content">Opening</p></div>' +
        '<button id="idle-button"><span data-state="idle"><span class="OpeningLabel"><span class="OpeningWordInner">Opening</span></span></span></button>' +
        '<div data-state="waiting"><span class="OpeningLabel"><span id="outside-button" class="OpeningWordInner">Opening</span></span></div>',
      language,
      ['common', 'repository', 'issues']
    )
    expect(document.querySelector('#opening')?.textContent).toBe(opening)
    for (const id of ['other-button', 'plain', 'user-content', 'idle-button', 'outside-button']) {
      expect(document.getElementById(id)?.textContent).toBe('Opening')
    }
    translator!.stop()
    expect(document.querySelector('#opening')?.textContent).toBe('Opening')
    expect(document.querySelector('#app-launcher')?.textContent).toBe('OpeningGitHub Copilot app')
  })

  it.each([
    ['zh-CN', '配置并创建代码空间', '在启动代码空间前显示高级选项', '正在代码空间中打开'],
    ['zh-TW', '設定並建立程式碼空間', '啟動程式碼空間前顯示進階選項', '正在程式碼空間中開啟']
  ] as const)('代码空间页按独立节点翻译：%s', (language, heading, description, opening) => {
    start(
      '<p id="heading" class="ml-1 tmp-ml-1 mb-0 tmp-mb-0">Configure and create codespace</p>' +
        '<p id="description" class="tmp-ml-4 text-left pb-1 tmp-pb-1 text-small color-fg-muted">Show advanced options before launching codespace</p>' +
        '<a id="configure" data-target="create-button.configureAndCreateLink">Configure and create codespace</a>' +
        '<button id="open" disabled><span>Loading</span>Opening in codespace</button>',
      language,
      ['common', 'repository', 'codespaces']
    )
    expect(document.querySelector('#heading')?.textContent).toBe(heading)
    expect(document.querySelector('#description')?.textContent).toBe(description)
    expect(document.querySelector('#configure')?.textContent).toBe(heading)
    expect(document.querySelector('#open')?.textContent).toContain(opening)
  })

  it.each([
    ['zh-CN', '任务操作：Improve build', '我', '已登录用户'],
    ['zh-TW', '任務操作：Improve build', '我', '已登入的使用者']
  ] as const)('任务操作仅翻界面前缀并保留任务名：%s', (language, tooltip, me, signedIn) => {
    start(
      '<span id="tooltip" class="prc-TooltipV2-Tooltip-tLeuB" data-component="Tooltip">Actions for task: Improve build</span>' +
        '<button id="action" aria-label="Actions for task: Improve build">...</button>' +
        '<span id="me">Me</span><span id="signed-in">Signed-in user</span>' +
        '<div class="markdown-body"><p>Improve build</p><p>No active sessions</p></div>',
      language
    )
    expect(document.querySelector('#tooltip')?.textContent).toBe(tooltip)
    expect(document.querySelector('#action')?.getAttribute('aria-label')).toBe(tooltip)
    expect(document.querySelector('#me')?.textContent).toBe(me)
    expect(document.querySelector('#signed-in')?.textContent).toBe(signedIn)
    expect(document.querySelector('.markdown-body')?.textContent).toBe('Improve buildNo active sessions')
  })

  it.each([
    ['zh-CN', 'MCP 服务器已启动，提供 21 个工具', '获取拉取请求 octocat/hello-world'],
    ['zh-TW', '已啟動 MCP 伺服器，提供 21 個工具', '取得拉取請求 octocat/hello-world']
  ] as const)('会话工具状态翻译并保留来源链接与用户日志：%s', (language, mcp, pull) => {
    start(
      '<p id="mcp">MCP server started successfully with 21 tools</p>' +
        '<p id="pull">Get pull request on <a href="/octocat/hello-world">octocat/hello-world</a></p>' +
        '<pre id="output">MCP server started successfully with 21 tools</pre>' +
        '<div class="markdown-body"><p id="custom-step">Inspect current checkout and recent commits</p></div>',
      language
    )
    expect(document.querySelector('#mcp')?.textContent).toBe(mcp)
    expect(document.querySelector('#pull')?.textContent).toBe(pull)
    expect(document.querySelector('#pull a')?.getAttribute('href')).toBe('/octocat/hello-world')
    expect(document.querySelector('#output')?.textContent).toBe('MCP server started successfully with 21 tools')
    expect(document.querySelector('#custom-step')?.textContent).toBe('Inspect current checkout and recent commits')
  })

  it.each([
    ['zh-CN', '克隆存储库 octocat/hello-world', '启动 MCP 服务器“example-tools”'],
    ['zh-TW', '複製儲存庫 octocat/hello-world', '啟動 MCP 伺服器「example-tools」']
  ] as const)('工具状态只按完整模板翻译，命令输出和自定义步骤保持原文：%s', (language, clone, server) => {
    start(
      '<p id="clone">Clone repository octocat/hello-world</p>' +
        '<p id="server">Start &#39;example-tools&#39; MCP server</p>' +
        '<p id="custom-clone">Clone repository octocat/hello-world and inspect CI</p>' +
        '<p id="custom-server">Start example-tools MCP server and run checks</p>' +
        '<pre id="shell-output">Clone repository octocat/hello-world</pre>' +
        '<div class="markdown-body"><p id="user-clone">Clone repository octocat/hello-world</p><p id="user-mcp">Start &#39;example-tools&#39; MCP server</p></div>',
      language
    )
    expect(document.querySelector('#clone')?.textContent).toBe(clone)
    expect(document.querySelector('#server')?.textContent).toBe(server)
    expect(document.querySelector('#custom-clone')?.textContent).toBe('Clone repository octocat/hello-world and inspect CI')
    expect(document.querySelector('#custom-server')?.textContent).toBe('Start example-tools MCP server and run checks')
    expect(document.querySelector('#shell-output')?.textContent).toBe('Clone repository octocat/hello-world')
    expect(document.querySelector('#user-clone')?.textContent).toBe('Clone repository octocat/hello-world')
    expect(document.querySelector('#user-mcp')?.textContent).toBe("Start 'example-tools' MCP server")
  })

  it.each(['zh-CN', 'zh-TW'] as const)('空间占位说明翻译而输入内容保持原文：%s', language => {
    const placeholder =
      "Define Copilot's role, focus, and what to avoid in this space. Ex. “You are a [role]. Follow our [framework/patterns] to [type of task]. Avoid [practices or tools] unless specified”."
    const textarea = document.createElement('textarea')
    textarea.placeholder = placeholder
    textarea.textContent = 'Can view and make changes'
    start(textarea.outerHTML, language)
    const rendered = document.querySelector('textarea')!
    expect(rendered.placeholder).not.toBe(placeholder)
    expect(rendered.value).toBe('Can view and make changes')
    expect(rendered.placeholder).toContain('[角色]')
  })

  it.each([
    ['zh-CN', '云端沙盒付费使用量', '超额使用策略已更新。'],
    ['zh-TW', '雲端沙箱付費用量', '已更新超額用量政策。']
  ] as const)('Copilot 设置的沙盒策略：%s', (language, heading, status) => {
    start('<h2>Cloud Sandbox paid usage</h2><p>Overage policy updated successfully.</p>', language, ['common', 'settings'])
    expect(document.querySelector('h2')?.textContent).toBe(heading)
    expect(document.querySelector('p')?.textContent).toBe(status)
  })

  it.each([
    ['zh-CN', '获取 octocat/hello-world#42 的拉取请求'],
    ['zh-TW', '取得 octocat/hello-world#42 的拉取請求']
  ] as const)('动态工具参数保留：%s', (language, expected) => {
    const [common, commonUi, copilot] = bundles[language]
    const matcher = createMatcher([
      ['common', common],
      ['common', commonUi],
      ['copilot', copilot]
    ])
    expect(matcher.translate('Get pull request on octocat/hello-world#42', ['common', 'copilot'])).toBe(expected)
    expect(matcher.translate('Report Agent Merge outcome', ['common', 'copilot'])).toBe(
      language === 'zh-CN' ? '报告智能体合并结果' : '回報智能體合併結果'
    )
    for (const userContent of ['ls', 'Find Windows job error and failing stage', 'Verify authorized PR checkout head']) {
      expect(matcher.translate(userContent, ['common', 'copilot'])).toBeUndefined()
    }
  })

  it('繁体的代理式点数按术语表翻译，金额和日期保持对应', () => {
    const matcher = createMatcher([['copilot', twCopilot]])
    expect(
      matcher.translate(
        'Everything in Free, plus unlimited code completions, access to current premium models, and $15/month in Copilot agentic credits.',
        ['common', 'copilot']
      )
    ).toBe('包含免費版的所有功能，另有無限次程式碼補完、目前進階模型的存取權，以及每月 15 美元的 Copilot 代理式點數。')
    expect(
      matcher.translate(
        'You will be billed $15 today, which unlocks up to $20 in Copilot agentic credits. Your next payment will be $15 on Dec 1, 2026.',
        ['common', 'copilot']
      )
    ).toBe('今天將收取 $15，可取得最高 $20 的 Copilot 代理式點數。下次付款金額為 $15，付款日期為 2026年12月1日。')
  })
})
