import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from '../core/helpers'

const LICENSE_DESCRIPTION = 'Checks added dependencies for licenses outside a default set of commonly allowed open source licenses.'
const DEPENDENCY_DESCRIPTION =
  'Checks dependencies added in pull request diffs for known security vulnerabilities and advisories during code reviews.'
const LICENSE_LINK = 'https://docs.github.com/code-security/concepts/supply-chain-security/open-source-license-compliance'
const DEPENDENCY_LINK = 'https://docs.github.com/code-security/concepts/dependabot/dependabot-alerts/about-dependabot-alerts'
const BILLING_LINK = 'https://docs.github.com/copilot/concepts/agents/code-review#code-review-usage-and-billing'
const FILE_PATH_DESCRIPTION =
  'Limit approvals to pull requests that modify certain directories or file types by specifying the relevant file paths. Leave this box blank to allow Copilot to approve pull requests that modify any file in this repository. Enter one file glob per line. Up to 15 globs are supported.'
const MINIMUM_COVERAGE =
  'The absolute minimum line coverage percentage required. Pull requests with line coverage below this threshold will be blocked.'
const COVERAGE_DROP =
  'The maximum percentage points that line coverage may drop relative to the default branch. Pull requests that reduce line coverage by more than this amount will be blocked.'

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    sandbox: '未设置存储库专用规格。选择规格后会自动保存。',
    autosave: '更改会自动保存。资源分配可能会调整，但不会改变你选择的规格。',
    mcpSaved: '已成功保存 MCP 配置',
    invalidJson: '输入必须是有效的 JSON',
    deleteRule: '删除规则 ',
    invalidIp: (input: string) => 'IP 地址“' + input + '”无效。必须是有效的 IPv4 地址',
    licenseTitle: '许可证合规性',
    licenseDescription: '检查新增依赖项的许可证是否超出默认允许的常用开源许可证范围。',
    licenseLearn: '了解开源许可证合规性',
    dependencyTitle: '依赖项漏洞',
    dependencyDescription: '在代码审查期间，检查拉取请求差异中新增的依赖项是否存在已知安全漏洞和公告。',
    dependencyLearn: '了解 Dependabot 警报',
    credits: '审查消耗的 AI 额度',
    scans: '扫描会增加',
    availableEffort: 'Copilot 可以使用任何可用的审查力度',
    defaultEffort: '使用默认审查力度',
    lite: '轻量',
    balanced: '均衡',
    effort: (tier: string) => '审查因最高审查力度限制而使用' + tier + '力度。',
    pathTitle: '将批准限制在特定文件路径（可选）',
    pathDescription:
      '指定相关文件路径，将批准限制在修改特定目录或文件类型的拉取请求。留空则允许 Copilot 批准修改此存储库中任意文件的拉取请求。每行输入一个文件 glob 模式，最多支持 15 个。',
    savePaths: '保存文件路径',
    savedPaths: '已保存文件路径。',
    minimumCoverage: '要求的最低行覆盖率百分比。行覆盖率低于此阈值的拉取请求将被阻止。',
    coverageDrop: '相对于默认分支，行覆盖率允许下降的最大百分点数。行覆盖率降幅超过此值的拉取请求将被阻止。',
    addManually: '手动添加：',
    delete: '删除 ',
    deleteApp: '删除 utterances',
    apps: '应用'
  },
  {
    name: '繁体',
    bundle: zhTW,
    sandbox: '未設定儲存庫專用規格。選擇規格後會自動儲存。',
    autosave: '變更會自動儲存。資源配置可能會調整，但不會改變你選擇的規格。',
    mcpSaved: '已成功儲存 MCP 設定',
    invalidJson: '輸入必須是有效的 JSON',
    deleteRule: '刪除規則 ',
    invalidIp: (input: string) => 'IP 位址「' + input + '」無效。必須是有效的 IPv4 位址',
    licenseTitle: '授權條款遵循',
    licenseDescription: '檢查新增相依項目的授權條款是否超出預設允許的常用開放原始碼授權條款範圍。',
    licenseLearn: '瞭解開放原始碼授權條款遵循',
    dependencyTitle: '相依項目漏洞',
    dependencyDescription: '在程式碼審查期間，檢查拉取請求差異中新增的相依項目是否存在已知安全性漏洞和公告。',
    dependencyLearn: '瞭解 Dependabot 警示',
    credits: '審查消耗的 AI 額度',
    scans: '掃描會增加',
    availableEffort: 'Copilot 可以使用任何可用的審查強度',
    defaultEffort: '使用預設審查強度',
    lite: '輕量',
    balanced: '平衡',
    effort: (tier: string) => '審查因最高審查強度限制而使用' + tier + '強度。',
    pathTitle: '將核准限制在特定檔案路徑（選填）',
    pathDescription:
      '指定相關檔案路徑，將核准限制在修改特定目錄或檔案類型的拉取請求。留空則允許 Copilot 核准修改此儲存庫中任意檔案的拉取請求。每行輸入一個檔案 glob 模式，最多支援 15 個。',
    savePaths: '儲存檔案路徑',
    savedPaths: '已儲存檔案路徑。',
    minimumCoverage: '要求的最低行涵蓋率百分比。行涵蓋率低於此門檻的拉取請求將被封鎖。',
    coverageDrop: '相對於預設分支，行涵蓋率允許下降的最大百分點數。行涵蓋率降幅超過此值的拉取請求將被封鎖。',
    addManually: '手動新增：',
    delete: '刪除 ',
    deleteApp: '刪除 utterances',
    apps: '應用程式'
  }
])('存储库 Copilot 设置与规则集原生界面（$name）', locale => {
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  function start(html: string, path = '/setube/github-chinese/settings/copilot/code_review'): Translator {
    history.replaceState({}, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle), translateTime: false })
    translator.start()
    return translator
  }

  it('沙盒资源的自动保存提示出现后翻译，不改变已选规格与表单值', async () => {
    const t = start(
      '<select id="size"><option value="M" selected>Medium (M)</option></select><div id="feedback"></div>',
      '/setube/github-chinese/settings/copilot/coding_agent'
    )
    $('#feedback').innerHTML =
      '<p id="sandbox">No repository-specific size is set. Selecting a size saves it automatically.</p>' +
      '<p id="autosave">Changes are saved automatically. Resource allocations may change without changing your selected size.</p>'
    await settle()
    expect($('#sandbox').textContent).toBe(locale.sandbox)
    expect($('#autosave').textContent).toBe(locale.autosave)
    expect(($('#size') as HTMLSelectElement).value).toBe('M')
    t.stop()
    expect($('#sandbox').textContent).toBe('No repository-specific size is set. Selecting a size saves it automatically.')
  })

  it('允许列表删除标签与错误反馈保留动态 IP，并随错误变化继续翻译', async () => {
    const t = start(
      '<input id="rule" value="00"><button id="delete" aria-label="Delete rule 1.1.1.1">Delete rule 1.1.1.1</button>' +
        '<div id="error" role="alert">Invalid IP address \'00\'. Must be a valid IPv4 address</div>',
      '/setube/github-chinese/settings/copilot/internet_access/allowlist'
    )
    expect($('#delete').textContent).toBe(locale.deleteRule + '1.1.1.1')
    expect($('#delete').getAttribute('aria-label')).toBe(locale.deleteRule + '1.1.1.1')
    expect($('#error').textContent).toBe(locale.invalidIp('00'))
    const errorText = $('#error').firstChild!
    errorText.textContent = "Invalid IP address '256.0.0.1'. Must be a valid IPv4 address"
    ;($('#rule') as HTMLInputElement).value = '256.0.0.1'
    await settle()
    expect($('#error').textContent).toBe(locale.invalidIp('256.0.0.1'))
    expect($('#error').firstChild).toBe(errorText)
    expect(($('#rule') as HTMLInputElement).value).toBe('256.0.0.1')
    t.stop()
    expect($('#error').textContent).toBe("Invalid IP address '256.0.0.1'. Must be a valid IPv4 address")
  })

  it('MCP 校验失败后保存成功的同一反馈区域持续翻译，JSON 配置保持不变', async () => {
    const config = '{"mcpServers":{"example":{"type":"http","url":"https://example.com/mcp"}}}'
    const t = start(
      '<textarea id="config"></textarea><div id="feedback" role="status"></div>',
      '/setube/github-chinese/settings/copilot/mcp'
    )
    ;($('#config') as HTMLTextAreaElement).value = config
    $('#feedback').textContent = 'Input must be valid JSON'
    await settle()
    expect($('#feedback').textContent).toBe(locale.invalidJson)
    $('#feedback').innerHTML = '<span id=validation class=prc-components-ValidationText-JEfut>Input must be valid JSON.</span>'
    await settle()
    expect($('#validation').textContent).toBe(locale.invalidJson + '。')
    $('#feedback').textContent = 'MCP configuration saved successfully'
    await settle()
    expect($('#feedback').textContent).toBe(locale.mcpSaved)
    expect(($('#config') as HTMLTextAreaElement).value).toBe(config)
    t.stop()
    expect($('#feedback').textContent).toBe('MCP configuration saved successfully')
  })

  it.each([
    {
      id: 'licenseComplianceScan',
      description: LICENSE_DESCRIPTION,
      learn: 'Learn more about open source license compliance',
      url: LICENSE_LINK
    },
    {
      id: 'supplyChainVulnerabilityScan',
      description: DEPENDENCY_DESCRIPTION,
      learn: 'Learn more about Dependabot alerts',
      url: DEPENDENCY_LINK
    }
  ])('$id 的真实说明链接与 AI 额度句子完整翻译且保留链接节点和行为', ({ id, description, learn, url }) => {
    const license = id === 'licenseComplianceScan'
    const title = license ? 'License compliance' : 'Dependency vulnerabilities'
    const t = start(
      '<h3 id="title">' +
        title +
        '</h3><div class="description__-nN65w descriptionBox">' +
        '<div id="description" class="Box__brJthC">' +
        description +
        '<!-- --> ' +
        '<a id="learn" href="' +
        url +
        '">' +
        learn +
        '</a>.<!-- --> <!-- -->Scans add to the<!-- --> ' +
        '<a id="credits" href="' +
        BILLING_LINK +
        '">AI credits a review uses</a>.</div></div>'
    )
    const firstLink = $('#learn')
    const credits = $('#credits')
    expect($('#title').textContent).toBe(license ? locale.licenseTitle : locale.dependencyTitle)
    expect(firstLink.textContent).toBe(license ? locale.licenseLearn : locale.dependencyLearn)
    expect(credits.textContent).toBe(locale.credits)
    expect($('#description').textContent).toBe(
      (license ? locale.licenseDescription + locale.licenseLearn : locale.dependencyDescription + locale.dependencyLearn) +
        '。' +
        locale.scans +
        locale.credits +
        '。'
    )
    expect($('#learn')).toBe(firstLink)
    expect($('#credits')).toBe(credits)
    expect(firstLink.getAttribute('href')).toBe(url)
    expect(credits.getAttribute('href')).toBe(BILLING_LINK)
    t.stop()
    expect($('#description').textContent).toBe(description + ' ' + learn + '. Scans add to the AI credits a review uses.')
  })

  it('审查力度的整句与被子元素拆开的句子都随档位变化翻译', async () => {
    const t = start(
      '<p id="available">Copilot can use any available review effort</p><p id="default">Use the default review effort level</p>' +
        '<p id="whole">Reviews use Lite because of the maximum review effort.</p>' +
        '<p id="split">Reviews use <span id="tier">Lite</span> because of the maximum review effort.</p>'
    )
    const tier = $('#tier')
    expect($('#available').textContent).toBe(locale.availableEffort)
    expect($('#default').textContent).toBe(locale.defaultEffort)
    expect($('#whole').textContent).toBe(locale.effort(locale.lite))
    expect($('#split').textContent).toBe(locale.effort(locale.lite))
    $('#whole').textContent = 'Reviews use Balanced because of the maximum review effort.'
    tier.textContent = 'Balanced'
    await settle()
    expect($('#whole').textContent).toBe(locale.effort(locale.balanced))
    expect($('#split').textContent).toBe(locale.effort(locale.balanced))
    expect($('#tier')).toBe(tier)
    t.stop()
    expect($('#split').textContent).toBe('Reviews use Balanced because of the maximum review effort.')
  })

  it('批准文件路径说明与保存反馈翻译，但用户 glob 与换行不受影响', async () => {
    const globs = 'src/**\n*.ts\n!tests/**'
    const t = start(
      '<label id="path-label" for="paths">Limit approvals to certain file paths (optional)</label>' +
        '<p id="path-description">' +
        FILE_PATH_DESCRIPTION +
        '</p><textarea id="paths"></textarea>' +
        '<button id="save">Save file paths</button><div id="saved" role="status"></div>'
    )
    ;($('#paths') as HTMLTextAreaElement).value = globs
    expect($('#path-label').textContent).toBe(locale.pathTitle)
    expect($('#path-description').textContent).toBe(locale.pathDescription)
    expect($('#save').textContent).toBe(locale.savePaths)
    $('#saved').textContent = 'Saved file paths.'
    await settle()
    expect($('#saved').textContent).toBe(locale.savedPaths)
    expect(($('#paths') as HTMLTextAreaElement).value).toBe(globs)
    expect($('#path-label').getAttribute('for')).toBe('paths')
    t.stop()
    expect($('#saved').textContent).toBe('Saved file paths.')
  })

  it('覆盖率说明和手动参数菜单翻译，同时保留参数值与应用名称', async () => {
    const t = start(
      '<p id="minimum">' +
        MINIMUM_COVERAGE +
        '</p><p id="drop">' +
        COVERAGE_DROP +
        '</p>' +
        '<input id="value" value="000"><button id="manual">Add manually: 000</button>' +
        '<button id="delete" aria-label="Delete 000">Delete 000</button>' +
        '<span id="app-name">utterances</span><button data-telemetry-action="settings.actor_list.remove" ' +
        'aria-labelledby="delete-app" data-component="IconButton"><svg></svg></button>' +
        '<span id="delete-app" class="prc-TooltipV2-Tooltip-tLeuB" data-component="Tooltip" aria-hidden="true">Delete utterances</span>',
      '/setube/github-chinese/settings/rules/28740210'
    )
    expect($('#minimum').textContent).toBe(locale.minimumCoverage)
    expect($('#drop').textContent).toBe(locale.coverageDrop)
    expect($('#manual').textContent).toBe(locale.addManually + '000')
    expect($('#delete').textContent).toBe(locale.delete + '000')
    expect($('#delete').getAttribute('aria-label')).toBe(locale.delete + '000')
    expect($('#delete-app').textContent).toBe(locale.deleteApp)
    expect($('#app-name').textContent).toBe('utterances')
    $('#manual').textContent = 'Add manually: 92.5'
    $('#delete').textContent = 'Delete 92.5'
    await settle()
    expect($('#manual').textContent).toBe(locale.addManually + '92.5')
    expect($('#delete').textContent).toBe(locale.delete + '92.5')
    expect(($('#value') as HTMLInputElement).value).toBe('000')
    t.stop()
    expect($('#delete-app').textContent).toBe('Delete utterances')
  })

  it('规则列表的全部筛选翻译，选择具体分支后仍保留分支名', async () => {
    const t = start(
      '<button id="refs"><div style="max-width:125px" class="ref-selector-button-text-container RefSelectorBtnTextContainer__U9K7hH">' +
        '<span id="all" class="RefSelectorText__DKi677">All</span></div></button>',
      '/setube/github-chinese/settings/rules'
    )
    expect($('#all').textContent).toBe('全部')
    $('#all').firstChild!.textContent = 'main'
    await settle()
    expect($('#all').textContent).toBe('main')
    t.stop()
    expect($('#all').textContent).toBe('main')
  })

  it('原生分段分类开关翻译，保留开关状态和遥测值', async () => {
    const t = start(
      '<button id="apps" aria-pressed="false" data-telemetry-action="settings.actor_list.filter_category" class="prc-SegmentedControl-Button-E48xz">' +
        '<span class="prc-SegmentedControl-Content-1COlk segmentedControl-content">' +
        '<div id="apps-label" class="prc-SegmentedControl-Text-7S2y2 segmentedControl-text" data-text="Apps">Apps</div></span></button>',
      '/setube/github-chinese/settings/rules'
    )
    const apps = $('#apps')
    expect($('#apps-label').textContent).toBe(locale.apps)
    expect($('#apps-label').getAttribute('data-text')).toBe(locale.apps)
    expect(apps.getAttribute('aria-pressed')).toBe('false')
    expect(apps.getAttribute('data-telemetry-action')).toBe('settings.actor_list.filter_category')
    apps.setAttribute('aria-pressed', 'true')
    await settle()
    expect(apps.getAttribute('aria-pressed')).toBe('true')
    t.stop()
    expect($('#apps-label').textContent).toBe('Apps')
    expect($('#apps-label').getAttribute('data-text')).toBe('Apps')
  })

  it('同文出现在代码、用户正文、普通应用名称或无关提示中时保持原文', () => {
    start(
      '<div class="markdown-body" id="body">MCP configuration saved successfully</div>' +
        '<pre id="code">Add manually: 000</pre><input id="input" value="Delete utterances">' +
        '<span id="plain-delete">Delete utterances</span><span id="other-tooltip" data-component="Tooltip">Delete utterances</span>' +
        '<span id="glob-name">Delete src/**</span><span id="plain-all" class="branch-name">All</span>',
      '/setube/github-chinese/settings/rules/28740210'
    )
    expect($('#body').textContent).toBe('MCP configuration saved successfully')
    expect($('#code').textContent).toBe('Add manually: 000')
    expect(($('#input') as HTMLInputElement).value).toBe('Delete utterances')
    expect($('#plain-delete').textContent).toBe('Delete utterances')
    expect($('#other-tooltip').textContent).toBe('Delete utterances')
    expect($('#glob-name').textContent).toBe('Delete src/**')
    expect($('#plain-all').textContent).toBe('All')
  })
})
