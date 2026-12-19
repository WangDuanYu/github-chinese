import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from './helpers'

const root = '/setube/effective-octo-happiness/agents'
const automationCopy = [
  ['Automations', '自动化', '自動化'],
  [
    'Set up automations that run on a schedule or in response to events like new issues or updated pull requests.',
    '设置按计划运行或响应新建议题、拉取请求更新等事件的自动化。',
    '設定依排程執行或回應新增議題、拉取請求更新等事件的自動化。'
  ],
  ['Learn more about automations', '了解自动化', '瞭解自動化'],
  ['Create automation', '创建自动化', '建立自動化'],
  ['Repository has no commits yet', '存储库尚无提交', '儲存庫尚無提交'],
  [
    'Automations need a base branch to run, so they’re unavailable until the repository has at least one commit.',
    '自动化需要基础分支才能运行，因此存储库至少有一次提交后才能使用。',
    '自動化需要基底分支才能執行，因此儲存庫至少有一次提交後才能使用。'
  ],
  ['Groups', '组', '群組'],
  [
    "Related automations that can share context, build on each other's work and improve themselves in response to feedback",
    '相关自动化可以共享上下文、在彼此的工作基础上继续推进，并根据反馈改进自身',
    '相關自動化可以共用內容、在彼此的工作基礎上繼續推進，並根據意見回應改進自身'
  ],
  ['No automation groups in this repository', '此存储库没有自动化组', '此儲存庫沒有自動化群組'],
  ['All automations', '所有自动化', '所有自動化'],
  ['No automations in this repository', '此存储库没有自动化', '此儲存庫沒有自動化']
] as const
const runCopy = [
  ['Automation runs', '自动化运行', '自動化執行'],
  ['Track automation progress and review results.', '跟踪自动化进度并查看结果。', '追蹤自動化進度並檢視結果。'],
  ['No automation runs yet', '尚无自动化运行', '尚無自動化執行'],
  [
    'Runs started by the automations in this repository will appear here.',
    '此存储库中自动化启动的运行将显示在这里。',
    '此儲存庫中自動化啟動的執行將顯示在這裡。'
  ],
  ['No runs match your search', '没有符合搜索条件的运行', '沒有符合搜尋條件的執行'],
  [
    'Try a different search, or clear it to see every run.',
    '尝试其他搜索条件，或清除搜索以查看所有运行。',
    '嘗試其他搜尋條件，或清除搜尋以檢視所有執行。'
  ]
] as const

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    column: 1 as const,
    runs: '运行',
    count: '次运行',
    collapse: '折叠自动化',
    search: '搜索或筛选运行',
    cli: '通过 copilot --remote 从网页控制 CLI 会话。',
    emptyPrefix: '你尚未创建任何会话。点击',
    emptySuffix: '开始免费试用 Copilot 云端智能体。'
  },
  {
    name: '繁体',
    bundle: zhTW,
    column: 2 as const,
    runs: '執行',
    count: '次執行',
    collapse: '摺疊自動化',
    search: '搜尋或篩選執行',
    cli: '透過 copilot --remote 從網頁控制 CLI 工作階段。',
    emptyPrefix: '你尚未建立任何工作階段。點選',
    emptySuffix: '開始免費試用 Copilot 雲端代理。'
  }
])('存储库智能体远程会话与自动化（$name）', locale => {
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  function start(path: string, contents: string): Translator {
    history.replaceState({}, '', path)
    document.body.innerHTML = contents
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle), translateTime: false })
    translator.start()
    expect(translator.pages).toEqual(['common', 'repository', 'copilot'])
    return translator
  }

  it('存储库智能体列表的自动化折叠按钮与运行入口使用 Copilot 词典', () => {
    start(
      root + '?author=setube',
      '<button id=collapse aria-label="Collapse Automations">Automations</button><a id=runs href="' + root + '/automation-runs">Runs</a>'
    )
    expect($('#collapse').getAttribute('aria-label')).toBe(locale.collapse)
    expect($('#collapse').textContent).toBe(automationCopy[0][locale.column])
    expect($('#runs').textContent).toBe(locale.runs)
    expect($('#runs').getAttribute('href')).toBe(root + '/automation-runs')
  })

  it('自动化页的标题、引导、空存储库说明、分组和空列表均覆盖，停用后恢复', () => {
    const t = start(root + '/automations', automationCopy.map(([source], i) => '<p id=copy-' + i + '>' + source + '</p>').join(''))
    automationCopy.forEach((entry, i) => expect($('#copy-' + i).textContent).toBe(entry[locale.column]))
    t.stop()
    automationCopy.forEach(([source], i) => expect($('#copy-' + i).textContent).toBe(source))
  })

  it('运行页的搜索属性、空结果和动态运行数量在重绘后仍翻译，保留搜索值', async () => {
    start(
      root + '/automation-runs?q=status%3Asuccess',
      '<input id=search placeholder="Search or filter runs" aria-label="Search or filter runs" value="status:success"><span id=count>0 runs</span><main id=copy></main>'
    )
    const input = $('#search') as HTMLInputElement
    expect(input.placeholder).toBe(locale.search)
    expect(input.getAttribute('aria-label')).toBe(locale.search)
    expect(input.value).toBe('status:success')
    expect($('#count').textContent).toBe('0 ' + locale.count)
    for (const [number, noun] of [
      ['1', 'run'],
      ['73', 'runs'],
      ['1,234', 'runs']
    ]) {
      $('#count').firstChild!.textContent = number + ' ' + noun
      await settle()
      expect($('#count').textContent).toBe(number + ' ' + locale.count)
    }
    $('#copy').innerHTML = runCopy.map(([source], i) => '<p id=copy-' + i + '>' + source + '</p>').join('')
    await settle()
    runCopy.forEach((entry, i) => expect($('#copy-' + i).textContent).toBe(entry[locale.column]))
  })

  it('真实 CLI 空会话面板保留命令、两个链接和原节点，语言切换后可还原', () => {
    const html =
      '<h2 id=cli class="Blankslate-Heading prc-Blankslate-Heading-tVZsq" data-component="Blankslate.Heading">Control your CLI sessions from the web via copilot --remote.</h2>' +
      '<span id=empty class="cliEmptyDescription__BpLpRm">You have not created any sessions yet. Click <a id=docs data-component="Link" data-inline="true" href="https://docs.github.com/copilot/how-tos/copilot-cli/steer-remotely">here</a> to learn more about --remote or <a id=trial data-component="Link" data-inline="true" href="https://github.com/github-copilot/pro/signup">here</a> to start a free trial of Copilot cloud agent.</span>'
    const t = start('/setube/miniature-octo-fishstick/agents?q=is%3Aopen', html)
    const heading = $('#cli')
    const command = heading.firstChild
    const docs = $('#docs')
    const trial = $('#trial')
    expect($('#cli').textContent).toBe(locale.cli)
    expect($('#empty').textContent).toContain(locale.emptyPrefix)
    expect($('#empty').textContent).toContain(locale.emptySuffix)
    expect($('#empty').textContent).toContain('--remote')
    expect(docs.getAttribute('href')).toBe('https://docs.github.com/copilot/how-tos/copilot-cli/steer-remotely')
    expect(trial.getAttribute('href')).toBe('https://github.com/github-copilot/pro/signup')
    t.setLocale(createMatcher(locale.name === '简体' ? zhTW : zhCN), locale.name === '简体' ? 'zh-TW' : 'zh-CN')
    expect($('#cli').textContent).toBe(
      locale.name === '简体' ? '透過 copilot --remote 從網頁控制 CLI 工作階段。' : '通过 copilot --remote 从网页控制 CLI 会话。'
    )
    t.stop()
    expect($('#cli')).toBe(heading)
    expect(heading.firstChild).toBe(command)
    expect($('#docs')).toBe(docs)
    expect($('#trial')).toBe(trial)
    expect($('#cli').textContent).toBe('Control your CLI sessions from the web via copilot --remote.')
    expect($('#empty').textContent).toBe(
      'You have not created any sessions yet. Click here to learn more about --remote or here to start a free trial of Copilot cloud agent.'
    )
  })

  it('延迟出现的远程会话片段和纯文本说明均翻译，正文与代码内的同名内容保持原文', async () => {
    start(
      root,
      '<main id=portal></main><div class=markdown-body><p id=user>Automation runs</p></div><pre id=code>Control your CLI sessions from the web via copilot --remote.</pre>'
    )
    $('#portal').innerHTML =
      '<p id=cli>Control your CLI sessions from the web via copilot --remote.</p>' +
      '<p id=empty>You have not created any sessions yet. Click <a href="/docs">here</a> to learn more about --remote or <a href="/trial">here</a> to start a free trial of Copilot cloud agent.</p>'
    await settle()
    expect($('#cli').textContent).toBe(locale.cli)
    expect($('#empty').textContent).toContain(locale.emptyPrefix)
    expect($('#empty').textContent).toContain(locale.emptySuffix)
    expect($('#user').textContent).toBe('Automation runs')
    expect($('#code').textContent).toBe('Control your CLI sessions from the web via copilot --remote.')
  })

  it('动态运行正则仅在 Copilot 页匹配，不误改其他计数或用户参数', () => {
    const matcher = createMatcher(locale.bundle)
    for (const source of ['many runs', 'run:123', 'Runs started by someone', '1.5 runs']) {
      expect(matcher.translate(source, ['common', 'repository', 'copilot'])).toBeUndefined()
    }
    expect(matcher.translate('57 runs', ['common', 'repository'])).toBeUndefined()
    expect(matcher.translate('57 runs', ['common', 'repository', 'copilot'])).toBe('57 ' + locale.count)
  })
})
