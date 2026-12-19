import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from './helpers'

// 2026-12-01 右上角用户菜单功能预览的原生 feature id、面板结构与说明。
// 正文已收录于 dashboard/home.ts；这里验证生产翻译器能穿过指定原生 Markdown 边界。
const FEATURES = [
  {
    id: 'color_modes_color_blind_themes_2',
    title: 'Colorblind themes',
    sources: [
      'Varying by gender and geography, color blindness can affect on average 8% of men and up to 0.5% of women. Our previous colorblind theme has been split into two new themes:',
      'Light/dark Protanopia & Deuteranopia for red/green color blindness.',
      'Light/dark Tritanopia for blue/yellow color blindness.'
    ]
  },
  {
    id: 'command_palette',
    title: 'Command Palette',
    sources: [
      'Quickly navigate and jump between your organizations or repositories and search recent issues, pull requests, projects and more with the new command palette. You can also execute time saving commands all without lifting your fingers off the keyboard!',
      'To open the command palette:'
    ]
  },
  {
    id: 'copilot_chat_custom_instructions',
    title: 'Organization instructions for Copilot',
    sources: ['Organization administrators can apply custom instructions across all Copilot chats in github.com.']
  },
  {
    id: 'ipynb-diff',
    title: 'Jupyter Notebook',
    sources: [
      'Enables rich diffs of Jupyter Notebooks in pull requests',
      'Note: commenting on rich diff views of notebooks is not yet supported'
    ]
  },
  {
    id: 'prs_overview_react',
    title: 'New Pull Requests Overview',
    sources: [
      'Try the new pull request landing page, which replaces Conversation, and is designed to help you gain context faster and understand what actions you need to take next.'
    ]
  },
  {
    id: 'prx_files',
    title: 'New Files Changed Experience',
    sources: ['Feature enabling the new Files Changed Page']
  },
  {
    id: 'pull_request_files_virtualization',
    title: 'New Files Changed Page performance improvements',
    sources: [
      'Performance improvement for reviewing large pull requests in the New Files Changed experience. When enabled, the new experience uses virtualization to reduces the number of DOM elements and event listeners the browser has to manage. This can significantly improve memory utilization and the responsiveness of the page.',
      'Note: this features only works when the New Files Changed Experience feature preview is enabled.'
    ]
  },
  {
    id: 'repo_pulls_dashboard_surface',
    title: 'New Repository Pull Requests Dashboard',
    sources: [
      'The updated repository pull requests page unifies the experience with the new sidebar view and enhanced search, making it easier to organize and find pull requests.'
    ]
  },
  {
    id: 'slash_commands_beta',
    title: 'Slash commands',
    sources: [
      'Slash commands make it easier to type more complex Markdown, such as tables, tasklists, and code blocks.',
      'Simply type / on Issues, PRs and Discussions to check out a list of available commands!'
    ]
  },
  {
    id: 'issues_react_focused_timeline',
    title: 'New Issue Timeline',
    sources: [
      'Try the new focused issue timeline that keeps comments and key events together. Find issues and pull requests that mention the issue in Mentioned in, and open Activity to search and filter the full issue history.'
    ]
  }
] as const

type Feature = (typeof FEATURES)[number]
const SOURCE = FEATURES[0].sources[0]

function panel(feature: Feature, body?: string, controls = ''): string {
  const tab = '_r_1g_-tab-' + feature.id
  const id = '_r_1g_-panel-' + feature.id
  return (
    '<ul role="tablist"><li role="tab" id="' +
    tab +
    '" aria-controls="' +
    id +
    '" aria-selected="true">' +
    feature.title +
    '</li></ul><div role="tabpanel" id="' +
    id +
    '" aria-labelledby="' +
    tab +
    '" class="tabPanel__MGTxzF" data-selected=""><h1 data-component="Heading" id="feature-preview-dialog-heading-' +
    feature.id +
    '">' +
    feature.title +
    '</h1><div class="markdown-body" id="description">' +
    (body ?? feature.sources.map((source, i) => '<p id="source-' + i + '">' + source + '</p>').join('')) +
    '</div>' +
    controls +
    '</div>'
  )
}

function dialog(content: string): string {
  return (
    '<div id="__primerPortalRoot__"><div role="dialog" aria-labelledby="_r_16_" aria-describedby="_r_17_" aria-modal="true" data-component="Dialog">' +
    content +
    '</div></div>'
  )
}

// GitHub chunk-15411 / Primer ToggleSwitch：状态文字与 aria-pressed 按钮为兄弟节点。
function nativeToggle(feature = FEATURES[0].id): string {
  return (
    '<div class="prc-ToggleSwitch-ToggleSwitch-rQz-0" data-telemetry-action="shared.feature_preview.toggle_feature">' +
    '<span class="prc-ToggleSwitch-StatusText-7fNOA" aria-hidden="true">' +
    '<span id="native-on" class="prc-ToggleSwitch-StatusTextItem-VE86e" data-hidden="false">On</span>' +
    '<span id="native-off" class="prc-ToggleSwitch-StatusTextItem-VE86e" data-hidden="true">Off</span></span>' +
    '<button class="prc-ToggleSwitch-SwitchButton-1CtM6" aria-pressed="true" aria-labelledby="feature-preview-dialog-heading-' +
    feature +
    '"><div aria-hidden="true"></div></button></div>'
  )
}

describe.each([
  { language: '简体', bundle: zhCN, macOS: 'macOS：', other: '其他系统：', on: '开', off: '关' },
  { language: '繁体', bundle: zhTW, macOS: 'macOS：', other: '其他系統：', on: '開', off: '關' }
])('功能预览原生说明重新进入（$language）', locale => {
  const matcher = createMatcher(locale.bundle)
  let translator: Translator | undefined
  const translated = (source: string) => {
    const result = matcher.translate(source, ['common', 'dashboard'])
    expect(result, source).toBeTypeOf('string')
    expect(result, source).not.toBe(source)
    return result!
  }

  function start(html: string, path = '/dashboard'): Translator {
    history.replaceState(null, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ host: window, matcher })
    translator.start()
    return translator
  }

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState(null, '', '/')
  })

  it.each(FEATURES)('$id 的所有说明用生产语言包译出并在停用时恢复', feature => {
    const t = start(dialog(panel(feature)))
    feature.sources.forEach((source, i) => expect($('#source-' + i).textContent).toBe(translated(source)))
    const description = $('#description')
    const paragraphs = [...description.children]
    t.stop()
    expect($('#description')).toBe(description)
    expect([...description.children]).toEqual(paragraphs)
    feature.sources.forEach((source, i) => expect($('#source-' + i).textContent).toBe(source))
  })

  it.each([
    '/dashboard',
    '/projects',
    '/setube/stackprism',
    '/setube/stackprism/security/code-scanning/tools/CodeQL/status/configurations/automatic'
  ])('功能预览开关在 %s 统一显示开 / 关，不受当前页面同形词影响', route => {
    const controls =
      '<div role="radiogroup" id="preview-state"><button role="radio" aria-checked="true"><span id="preview-on">On</span></button>' +
      '<button role="radio" aria-checked="false"><span id="preview-off">Off</span></button></div>'
    const t = start(dialog(panel(FEATURES[0], undefined, controls)), route)
    expect($('#preview-on').textContent).toBe(locale.on)
    expect($('#preview-off').textContent).toBe(locale.off)
    t.stop()
    expect($('#preview-on').textContent).toBe('On')
    expect($('#preview-off').textContent).toBe('Off')
  })

  it.each([
    '/dashboard',
    '/projects',
    '/setube/stackprism',
    '/setube/stackprism/security/code-scanning/tools/CodeQL/status/configurations/automatic'
  ])('真实 Primer ToggleSwitch 的按钮外状态在 %s 统一翻译并可还原', async route => {
    const t = start(dialog(panel(FEATURES[0], undefined, nativeToggle())), route)
    expect($('#native-on').textContent).toBe(locale.on)
    expect($('#native-off').textContent).toBe(locale.off)
    const button = $('[aria-pressed]')
    button.setAttribute('aria-pressed', 'false')
    $('#native-on').setAttribute('data-hidden', 'true')
    $('#native-off').setAttribute('data-hidden', 'false')
    await settle()
    expect($('#native-on').textContent).toBe(locale.on)
    expect($('#native-off').textContent).toBe(locale.off)
    expect(button.getAttribute('aria-pressed')).toBe('false')
    t.stop()
    expect($('#native-on').textContent).toBe('On')
    expect($('#native-off').textContent).toBe('Off')
  })

  it('窄屏详情没有 tabpanel 时，原生开关仍通过标题关联翻译', () => {
    const t = start(
      dialog(
        '<h1 data-component="Heading" id="feature-preview-dialog-heading-' + FEATURES[0].id + '">Colorblind themes</h1>' + nativeToggle()
      ),
      '/setube/stackprism/security/code-scanning/tools/CodeQL/status/configurations/automatic'
    )
    expect($('#native-on').textContent).toBe(locale.on)
    expect($('#native-off').textContent).toBe(locale.off)
    t.stop()
  })

  it('原生开关的标记晚到、状态复用及标题关联恢复后持续重判', async () => {
    const markup = dialog(panel(FEATURES[0], undefined, nativeToggle())).replace(
      ' data-telemetry-action="shared.feature_preview.toggle_feature"',
      ''
    )
    const route = '/setube/stackprism/security/code-scanning/tools/CodeQL/status/configurations/automatic'
    start(markup, route)
    const toggle = $('[class*="prc-ToggleSwitch-ToggleSwitch-"]')
    expect($('#native-off').textContent).toBe('Off')
    toggle.setAttribute('data-telemetry-action', 'shared.feature_preview.toggle_feature')
    await settle()
    expect($('#native-on').textContent).toBe(locale.on)
    expect($('#native-off').textContent).toBe(locale.off)
    $('#native-on').textContent = 'On'
    $('#native-off').textContent = 'Off'
    await settle()
    expect($('#native-on').textContent).toBe(locale.on)
    expect($('#native-off').textContent).toBe(locale.off)
    const button = $('[aria-pressed]')
    const headingId = button.getAttribute('aria-labelledby')!
    button.setAttribute('aria-labelledby', 'unrelated-heading')
    await settle()
    expect($('#native-off').textContent).toBe('Off')
    button.setAttribute('aria-labelledby', headingId)
    await settle()
    expect($('#native-on').textContent).toBe(locale.on)
    expect($('#native-off').textContent).toBe(locale.off)
  })

  it('原生开关移出预览弹窗时还原状态语境，移回后重译', async () => {
    const route = '/setube/stackprism/security/code-scanning/tools/CodeQL/status/configurations/automatic'
    start(dialog(panel(FEATURES[0], undefined, nativeToggle())) + '<div id="outside"></div>', route)
    const toggle = $('[class*="prc-ToggleSwitch-ToggleSwitch-"]')
    const nativePanel = $('[role="tabpanel"]')
    $('#outside').append(toggle)
    await settle()
    expect($('#native-on').textContent).toBe(locale.language === '简体' ? '位于' : '位於')
    expect($('#native-off').textContent).toBe('Off')
    nativePanel.append(toggle)
    await settle()
    expect($('#native-on').textContent).toBe(locale.on)
    expect($('#native-off').textContent).toBe(locale.off)
  })

  it('原生开关状态上的退出标记仍受保护', () => {
    start(dialog(panel(FEATURES[0], undefined, nativeToggle().replace('id="native-on"', 'id="native-on" translate="no"'))))
    expect($('#native-on').textContent).toBe('On')
    expect($('#native-off').textContent).toBe(locale.off)
  })

  it('正文中的相同开关结构仍受保护', () => {
    start('<div class="markdown-body" id="user-switch">' + dialog(panel(FEATURES[0], undefined, nativeToggle())) + '</div>')
    expect($('#native-on').textContent).toBe('On')
    expect($('#native-off').textContent).toBe('Off')
  })

  it('不翻译功能预览面板以外的成对开关', () => {
    const controls =
      '<div role="radiogroup" id="outside-state"><button role="radio"><span id="outside-on">On</span></button>' +
      '<button role="radio"><span id="outside-off">Off</span></button></div>'
    const t = start(
      dialog(panel(FEATURES[0]) + controls),
      '/setube/stackprism/security/code-scanning/tools/CodeQL/status/configurations/automatic'
    )
    // 面板外仍按当前页面词典处理；安全页中的 On 是“位于”，不应套用功能预览开关译文。
    expect($('#outside-on').textContent).toBe(locale.language === '简体' ? '位于' : '位於')
    expect($('#outside-off').textContent).toBe('Off')
    t.stop()
  })

  it('安全页面上的 On branch 仍按分支语境翻译', () => {
    const route = '/setube/stackprism/security/code-scanning/25'
    const t = start(dialog(panel(FEATURES[0], '<p id="branch-phrase">On branch</p>')), route)
    expect($('#branch-phrase').textContent).toBe(locale.language === '简体' ? '位于分支' : '位於分支')
    t.stop()
    expect($('#branch-phrase').textContent).toBe('On branch')
  })

  it('命令面板真实快捷键 li 分段翻译前缀和连接词，保留代码按键和节点身份', () => {
    const t = start(
      dialog(
        panel(
          FEATURES[1],
          '<p>To open the command palette:</p><ul><li id="mac">macOS: <code class="notranslate">⌘ k</code> or <code class="notranslate">⌘ opt k</code></li><li id="other">other: <code class="notranslate">Ctrl k</code> or <code class="notranslate">Ctrl alt k</code></li></ul>'
        )
      )
    )
    const keys = [...document.querySelectorAll('code')]
    expect($('#mac').textContent).toBe(locale.macOS + '⌘ k 或 ⌘ opt k')
    expect($('#other').textContent).toBe(locale.other + 'Ctrl k 或 Ctrl alt k')
    expect(keys.map(key => key.textContent)).toEqual(['⌘ k', '⌘ opt k', 'Ctrl k', 'Ctrl alt k'])
    t.stop()
    expect([...document.querySelectorAll('code')]).toEqual(keys)
    expect($('#mac').textContent).toBe('macOS: ⌘ k or ⌘ opt k')
    expect($('#other').textContent).toBe('other: Ctrl k or Ctrl alt k')
  })

  it('斜杠命令的真实 p/code 拆分整句译出，保留原始代码节点和退出保护', () => {
    const source = FEATURES[8].sources[1]
    const prose =
      'Simply type <code class="notranslate" id="slash">/</code> on Issues, PRs and Discussions to check out a list of available commands!'
    const ignored =
      'Simply type <code class="notranslate" id="ignored-slash">/</code> on Issues, PRs and Discussions to check out a list of available commands!'
    history.replaceState(null, '', '/dashboard')
    document.body.innerHTML = dialog(
      panel(FEATURES[8], '<p id="slash-prose">' + prose + '</p><p id="ignored-prose" translate="no">' + ignored + '</p>')
    )
    const code = $('#slash')
    const ignoredCode = $('#ignored-slash')
    const paragraph = $('#slash-prose')
    translator = createTranslator({ host: window, matcher })
    translator.start()
    expect(paragraph.textContent).toBe(translated(source))
    expect($('#slash')).toBe(code)
    expect(code.textContent).toBe('/')
    expect(code.className).toBe('notranslate')
    expect($('#ignored-prose').textContent).toBe(source)
    expect($('#ignored-slash')).toBe(ignoredCode)
    translator.stop()
    expect($('#slash-prose')).toBe(paragraph)
    expect(paragraph.innerHTML).toBe(prose)
    expect($('#slash')).toBe(code)
    expect($('#ignored-prose').innerHTML).toBe(ignored)
    expect($('#ignored-slash')).toBe(ignoredCode)
  })

  it('说明内部的退出标记和 code、kbd 仍受保护', () => {
    start(
      dialog(
        panel(
          FEATURES[0],
          '<p id="native">' +
            SOURCE +
            '</p><p class="notranslate" id="notranslate">' +
            SOURCE +
            '</p><code id="code">' +
            SOURCE +
            '</code><kbd id="kbd">' +
            SOURCE +
            '</kbd><span translate="no" id="no">' +
            SOURCE +
            '</span><span contenteditable="true" id="editable">' +
            SOURCE +
            '</span><span data-gcn-ignore id="ignore">' +
            SOURCE +
            '</span>'
        )
      )
    )
    expect($('#native').textContent).toBe(translated(SOURCE))
    for (const id of ['notranslate', 'code', 'kbd', 'no', 'editable', 'ignore']) expect($('#' + id).textContent).toBe(SOURCE)
  })

  it('普通用户 Markdown、仅有标题的假弹窗以及正文内伪造的原生结构都不放行', () => {
    start(
      '<div class="markdown-body" id="ordinary">' +
        SOURCE +
        '</div><div role="dialog" data-component="Dialog"><h1 id="feature-preview-dialog-heading-command_palette">Command Palette</h1><div class="markdown-body" id="fake">' +
        SOURCE +
        '</div></div><div class="markdown-body" id="user">' +
        dialog(panel(FEATURES[0])) +
        '</div>'
    )
    expect($('#ordinary').textContent).toBe(SOURCE)
    expect($('#fake').textContent).toBe(SOURCE)
    expect($('#user #source-0').textContent).toBe(SOURCE)
  })

  it.each(['translate="no"', 'data-gcn-ignore', 'contenteditable="true"', 'class="notranslate"'])(
    '祖先退出标记 %s 不被原生关联绕过',
    attribute => {
      start('<section ' + attribute + '>' + dialog(panel(FEATURES[0])) + '</section>')
      expect($('#source-0').textContent).toBe(SOURCE)
    }
  )

  it('弹窗后插入、说明后插入以及更换功能面板都能翻译并在停用后恢复', async () => {
    const t = start('<div id="mount"></div>')
    $('#mount').innerHTML = dialog(panel(FEATURES[0], '<div id="late"></div>'))
    await settle()
    $('#late').innerHTML = '<p id="late-source">' + SOURCE + '</p>'
    await settle()
    expect($('#late-source').textContent).toBe(translated(SOURCE))
    const popup = $('[data-component="Dialog"]')
    popup.innerHTML = panel(FEATURES[6])
    await settle()
    FEATURES[6].sources.forEach((source, i) => expect($('#source-' + i).textContent).toBe(translated(source)))
    t.stop()
    FEATURES[6].sources.forEach((source, i) => expect($('#source-' + i).textContent).toBe(source))
  })

  it.each(['title', 'aria-label'])('说明根元素的 %s 更新和移除后正文持续保持译文', async attribute => {
    start(dialog(panel(FEATURES[0])))
    const description = $('#description')
    const assertBody = () => FEATURES[0].sources.forEach((source, i) => expect($('#source-' + i).textContent).toBe(translated(source)))
    assertBody()
    for (const source of ['Colorblind themes', 'New Pull Requests Overview']) {
      description.setAttribute(attribute, source)
      await settle()
      expect(description.getAttribute(attribute)).toBe(translated(source))
      assertBody()
    }
    description.removeAttribute(attribute)
    await settle()
    expect(description.hasAttribute(attribute)).toBe(false)
    assertBody()
  })

  it.each(['/setube/github-chinese/settings/security_analysis', '/setube/github-chinese/issues/16', '/setube/github-chinese'])(
    '非仪表板页面 %s 打开的全局功能预览说明仍会翻译',
    path => {
      const t = start(dialog(panel(FEATURES[0])), path)
      FEATURES[0].sources.forEach((source, i) => expect($('#source-' + i).textContent).toBe(translated(source)))
      t.stop()
      FEATURES[0].sources.forEach((source, i) => expect($('#source-' + i).textContent).toBe(source))
    }
  )

  it.each([
    { selector: '[role="tab"]', attribute: 'aria-controls', invalid: 'unrelated-panel' },
    { selector: '[role="tabpanel"]', attribute: 'aria-labelledby', invalid: 'unrelated-tab' },
    { selector: '[role="tab"]', attribute: 'id', invalid: 'unrelated-tab' },
    { selector: '[role="tabpanel"]', attribute: 'id', invalid: 'unrelated-panel' },
    { selector: 'h1[data-component="Heading"]', attribute: 'id', invalid: 'feature-preview-dialog-heading-command_palette' },
    { selector: '[role="tab"]', attribute: 'role', invalid: 'button' },
    { selector: '[role="tabpanel"]', attribute: 'role', invalid: 'region' },
    { selector: '[role="dialog"]', attribute: 'role', invalid: 'region' },
    { selector: '[role="dialog"]', attribute: 'aria-modal', invalid: 'false' }
  ])('原生关联 $selector/$attribute 失效后还原，恢复关联后重译', async testCase => {
    start(dialog(panel(FEATURES[0])))
    const element = $(testCase.selector)
    const original = element.getAttribute(testCase.attribute)!
    expect($('#source-0').textContent).toBe(translated(SOURCE))
    element.setAttribute(testCase.attribute, testCase.invalid)
    await settle()
    expect($('#source-0').textContent).toBe(SOURCE)
    element.setAttribute(testCase.attribute, original)
    await settle()
    expect($('#source-0').textContent).toBe(translated(SOURCE))
  })

  it('说明移出关联面板后还原，移回原生面板后重新翻译', async () => {
    start(dialog(panel(FEATURES[0])) + '<div id="outside"></div>')
    const description = $('#description')
    const nativePanel = $('[role="tabpanel"]')
    expect($('#source-0').textContent).toBe(translated(SOURCE))
    $('#outside').append(description)
    await settle()
    expect($('#source-0').textContent).toBe(SOURCE)
    nativePanel.append(description)
    await settle()
    expect($('#source-0').textContent).toBe(translated(SOURCE))
  })
})
