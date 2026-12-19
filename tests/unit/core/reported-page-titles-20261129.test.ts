// @vitest-environment-options { "url": "https://github.com/setube/ogame-vue-ts/security" }
import { afterEach, describe, expect, it } from 'vitest'
import { createController, type Controller } from '../../../src/core/controller'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { translateTitleText } from '../../../src/core/title'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { DEFAULT_SETTINGS } from '../../../src/shared/settings'
import { settle } from './helpers'

const REPOSITORY = 'setube/ogame-vue-ts'
const SUFFIX = ' · ' + REPOSITORY
type TitleCase = readonly [path: string, source: string, simplified: string, traditional: string]

function repositoryTitle(path: string, source: string, simplified: string, traditional = simplified): TitleCase {
  return ['/' + REPOSITORY + path, source + SUFFIX, simplified + SUFFIX, traditional + SUFFIX]
}

// 2026-11-29 只读 GET 取得的全部 42 类原始标题；两条 404 的空标题也保持为空。
// 快照直接保存在测试里，避免依赖临时审计文件或实时 GitHub 页面。
const AUDITED_TITLES: readonly TitleCase[] = [
  repositoryTitle('/graphs/code-frequency', 'Code frequency', '代码频率', '程式碼頻率'),
  repositoryTitle('/graphs/community', 'Community', '社区', '社群'),
  repositoryTitle('/graphs/commit-activity', 'Commits', '提交'),
  ['/' + REPOSITORY + '/insights', '', '', ''],
  ['/' + REPOSITORY + '/graphs/contributors', 'Contributors to ' + REPOSITORY, REPOSITORY + ' 的贡献者', REPOSITORY + ' 的貢獻者'],
  repositoryTitle('/graphs/traffic', 'Traffic', '流量'),
  repositoryTitle('/network', 'Network Graph', '网络图', '網路圖表'),
  repositoryTitle('/security', 'Overview', '概述', '總覽'),
  repositoryTitle(
    '/security/code-scanning/25',
    'Missing origin verification in `postMessage` handler · Code scanning alert #25',
    '`postMessage` 处理程序缺少来源验证 · 代码扫描警报 #25',
    '`postMessage` 處理常式缺少來源驗證 · 程式碼掃描警示 #25'
  ),
  repositoryTitle('/network/dependencies', 'Dependencies', '依赖项', '相依項目'),
  repositoryTitle('/security/code-scanning', 'Code scanning alerts', '代码扫描警报', '程式碼掃描警示'),
  repositoryTitle(
    '/security/code-scanning/26',
    'action functionality is already included by the runner: use gh release in a script step · Code scanning alert #26',
    '运行器已包含此操作的功能：请在脚本步骤中使用 gh release · 代码扫描警报 #26',
    '執行器已包含此動作的功能：請在指令碼步驟中使用 gh release · 程式碼掃描警示 #26'
  ),
  repositoryTitle(
    '/security/code-scanning/28',
    'minimatch: minimatch: Denial of Service via crafted glob pattern expansion · Code scanning alert #28',
    'minimatch: minimatch: 特制 glob 模式展开导致拒绝服务 · 代码扫描警报 #28',
    'minimatch: minimatch: 特製 glob 模式展開導致阻斷服務 · 程式碼掃描警示 #28'
  ),
  repositoryTitle(
    '/security/code-scanning/27',
    'glob: glob: Denial of Service (DoS) via incomplete traversal cancellation · Code scanning alert #27',
    'glob: glob: 遍历取消不完整导致拒绝服务 (DoS) · 代码扫描警报 #27',
    'glob: glob: 遍歷取消不完整導致阻斷服務 (DoS) · 程式碼掃描警示 #27'
  ),
  repositoryTitle(
    '/security/code-scanning/29',
    'Improper Restriction of Operations within the Bounds of a Memory Buffe ... · Code scanning alert #29',
    '内存缓冲区边界内操作限制不当 · 代码扫描警报 #29',
    '記憶體緩衝區邊界內操作限制不當 · 程式碼掃描警示 #29'
  ),
  repositoryTitle(
    '/security/code-scanning/tools/CodeQL/status/configurations/automatic',
    'Code scanning tool status',
    '代码扫描工具状态',
    '程式碼掃描工具狀態'
  ),
  repositoryTitle('/security/code-scanning/tools/CodeQL/status', 'Code scanning tool status', '代码扫描工具状态', '程式碼掃描工具狀態'),
  repositoryTitle('/security/dependabot', 'Dependabot alerts', 'Dependabot 警报', 'Dependabot 警示'),
  repositoryTitle('/security/advisories', 'Security Advisories', '安全公告', '安全性公告'),
  repositoryTitle(
    '/security/dependabot/208',
    'node-tar: Decompression/parse DoS via unlimited input · Dependabot alert #208',
    'node-tar: Decompression/parse DoS via unlimited input · Dependabot 警报 #208',
    'node-tar: Decompression/parse DoS via unlimited input · Dependabot 警示 #208'
  ),
  repositoryTitle('/security/advisories/new', 'Draft Advisory', '公告草稿'),
  repositoryTitle('/settings/security_analysis', 'Settings · Advanced Security', '设置 · 高级安全', '設定 · 進階安全性'),
  repositoryTitle('/security/advisories/GHSA-m47w-m673-45c7', '11 · Advisory', '11 · 公告'),
  ['/' + REPOSITORY + '/settings/dependabot_rules', 'Dependabot rules', 'Dependabot 规则', 'Dependabot 規則'],
  [
    '/' + REPOSITORY + '/settings/dependabot_rules/new',
    'New rule · Dependabot rules',
    '新建规则 · Dependabot 规则',
    '新增規則 · Dependabot 規則'
  ],
  ['/' + REPOSITORY + '/settings/code-scanning/default-setup', 'CodeQL default configuration', 'CodeQL 默认配置', 'CodeQL 預設設定'],
  ['/' + REPOSITORY + '/settings/codespaces/prebuild_configurations', '', '', ''],
  repositoryTitle('/new/main?filename=.github%2Fworkflows%2Fmain.yml&workflow_template=blank', 'New File at /', '新建文件', '新增檔案'),
  [
    '/' + REPOSITORY + '/settings/codespaces/prebuild_configurations/new',
    'Codespaces New Prebuild Configuration',
    '新建代码空间预生成配置',
    '新增程式碼空間預先建置設定'
  ],
  repositoryTitle(
    '/pull/65/checks',
    'build(deps-dev): bump typescript from 6.0.3 to 7.0.2 by dependabot[bot] · Pull Request #65',
    'build(deps-dev): bump typescript from 6.0.3 to 7.0.2 by dependabot[bot] · 拉取请求 #65',
    'build(deps-dev): bump typescript from 6.0.3 to 7.0.2 by dependabot[bot] · 拉取請求 #65'
  ),
  [
    '/setube/github-chinese/graphs/community',
    'Community · setube/github-chinese',
    '社区 · setube/github-chinese',
    '社群 · setube/github-chinese'
  ],
  [
    '/setube/github-chinese/issues?layout=board',
    'Issues · setube/github-chinese',
    '议题 · setube/github-chinese',
    '議題 · setube/github-chinese'
  ],
  ['/microsoft/autogen/insights', 'Repo insights · microsoft/autogen', '存储库洞察 · microsoft/autogen', '存放庫見解 · microsoft/autogen'],
  repositoryTitle(
    '/settings/security_analysis/private_vulnerability_reporting',
    'Private vulnerability reporting · Advanced Security',
    '专用漏洞报告 · 高级安全',
    '私下回報漏洞 · 進階安全性'
  ),
  ['/crewAIInc/crewAI/deployments/agents-md-eval', 'Deployments · crewAIInc/crewAI', '部署 · crewAIInc/crewAI', '部署 · crewAIInc/crewAI'],
  [
    '/orgs/dependabot/followers',
    'GitHub · Where software is built',
    'GitHub · Where software is built',
    'GitHub · Where software is built'
  ],
  ['/orgs/aerry/followers', 'GitHub · Where software is built', 'GitHub · Where software is built', 'GitHub · Where software is built'],
  ['/settings/personal-access-tokens/new', 'Confirm access', '确认访问', '確認存取'],
  ['/orgs/microsoft/projects/989/views/4', 'AutoGen Priority Roadmap', 'AutoGen Priority Roadmap', 'AutoGen Priority Roadmap'],
  ['/orgs/microsoft/projects/989/insights', 'AutoGen Priority Roadmap', 'AutoGen Priority Roadmap', 'AutoGen Priority Roadmap'],
  ['/dashboard', 'GitHub Dashboard', 'GitHub 仪表板', 'GitHub 儀表板'],
  ['/users/setube/packages/container/vue-xiuxiangame/settings', 'Package vue-xiuxiangame', '软件包 vue-xiuxiangame', '套件 vue-xiuxiangame']
]

let controller: Controller | undefined

afterEach(() => {
  controller?.dispose()
  controller = undefined
  document.head.innerHTML = ''
  document.body.innerHTML = ''
  history.replaceState(null, '', '/setube/ogame-vue-ts/security')
})

describe.each([
  { language: 'zh-CN', bundle: zhCN, expected: 2 as const, scanning: '代码扫描警报', dependabot: 'Dependabot 警报', community: '社区' },
  { language: 'zh-TW', bundle: zhTW, expected: 3 as const, scanning: '程式碼掃描警示', dependabot: 'Dependabot 警示', community: '社群' }
])('reported page titles: $language', ({ bundle, expected, scanning, dependabot, community }) => {
  const matcher = createMatcher(bundle)
  const title = (source: string, path: string): string => {
    const url = new URL(path, 'https://github.com')
    return translateTitleText(source, text => matcher.translate(text, detectPages(url)), url.pathname, url.hostname)
  }

  it('保留完整的 42 类实页标题审计快照', () => {
    expect(AUDITED_TITLES).toHaveLength(42)
    expect(AUDITED_TITLES.filter(([, source]) => source)).toHaveLength(40)
  })

  it.each(AUDITED_TITLES)('翻译 %s 的真实标题', (...row) => {
    expect(title(row[1], row[0])).toBe(row[expected])
  })

  it('配置哈希详情沿用扫描工具状态标题', () => {
    const path =
      '/' +
      REPOSITORY +
      '/security/code-scanning/tools/CodeQL/status/configurations/automatic/0f299070bcd5abf0aba264d27efa13cff70e0a37bd29bb62ad5d546024478b1d'
    expect(title('Code scanning tool status' + SUFFIX, path)).toBe((expected === 2 ? '代码扫描工具状态' : '程式碼掃描工具狀態') + SUFFIX)
  })

  it.each([
    ['Settings', 'dependabot', '208'],
    ['Settings · Search', 'dependabot', '208'],
    ['Dependabot alert #1 · Settings', 'dependabot', '208'],
    ['Remote property injection', 'dependabot', '208'],
    ['Settings', 'code-scanning', '25'],
    ['Settings · Search', 'code-scanning', '25'],
    ['Remote property injection · Settings', 'code-scanning', '25'],
    ['Code scanning alert #1 · Remote property injection', 'code-scanning', '25']
  ])('不翻译警报的自定义标题 %s (%s)', (content, section, number) => {
    const marker = section === 'dependabot' ? 'Dependabot alert #' : 'Code scanning alert #'
    const translatedMarker = section === 'dependabot' ? dependabot + ' #' : scanning + ' #'
    expect(title(content + ' · ' + marker + number + SUFFIX, '/' + REPOSITORY + '/security/' + section + '/' + number)).toBe(
      content + ' · ' + translatedMarker + number + SUFFIX
    )
  })

  it.each(['Settings', 'Settings · Search', 'Advisory · Settings'])('不翻译公告作者标题 %s', content => {
    expect(title(content + ' · Advisory' + SUFFIX, '/' + REPOSITORY + '/security/advisories/GHSA-m47w-m673-45c7')).toBe(
      content + ' · 公告' + SUFFIX
    )
  })

  it.each([
    '/orgs/microsoft/projects/989',
    '/orgs/microsoft/projects/989/views/4',
    '/orgs/microsoft/projects/989/insights',
    '/users/setube/projects/1/views/2'
  ])('保留数字项目详情页的自定义名称 %s', path => {
    expect(title('Settings · Community · GitHub', path)).toBe('Settings · Community · GitHub')
    expect(title('Settings', path)).toBe('Settings')
  })

  it('项目列表仍翻译界面标题', () => {
    expect(title('Community · GitHub', '/orgs/microsoft/projects')).toBe(community + ' · GitHub')
  })

  it('动态改写标题后翻译最新标记，停用时还原最新原题', async () => {
    const path = '/' + REPOSITORY + '/security/dependabot/208'
    const original = 'Settings · Dependabot alert #208' + SUFFIX
    history.replaceState(null, '', path)
    document.title = original
    controller = createController({
      bundle,
      settings: { ...DEFAULT_SETTINGS, translateTitle: true },
      customEntries: {},
      isPathExcluded: () => false,
      host: window
    })
    expect(document.title).toBe('Settings · ' + dependabot + ' #208' + SUFFIX)

    const latest = 'Search · Dependabot alert #209' + SUFFIX
    document.title = latest
    await settle()
    controller.translator.flush()
    expect(document.title).toBe('Search · ' + dependabot + ' #209' + SUFFIX)

    controller.updateSettings({ ...DEFAULT_SETTINGS, translateTitle: false })
    expect(document.title).toBe(latest)
    controller.updateSettings({ ...DEFAULT_SETTINGS, translateTitle: true })
    expect(document.title).toBe('Search · ' + dependabot + ' #209' + SUFFIX)
    controller.dispose()
    controller = undefined
    expect(document.title).toBe(latest)
  })

  it.each([
    ['turbo:visit', 'turbo:load'],
    ['soft-nav:start', 'soft-nav:end'],
    ['pjax:send', 'pjax:end']
  ])('%s 后使用新路径保护公告标题并在停止时还原', async (start, complete) => {
    history.replaceState(null, '', '/' + REPOSITORY + '/graphs/community')
    document.title = 'Community' + SUFFIX
    controller = createController({
      bundle,
      settings: { ...DEFAULT_SETTINGS, translateTitle: true },
      customEntries: {},
      isPathExcluded: () => false,
      host: window
    })
    expect(document.title).toBe(community + SUFFIX)

    document.dispatchEvent(new Event(start))
    history.pushState(null, '', '/' + REPOSITORY + '/security/advisories/GHSA-m47w-m673-45c7')
    controller.checkLocation()
    const latest = 'Settings · Advisory' + SUFFIX
    document.title = latest
    document.dispatchEvent(new Event(complete))
    await settle()
    controller.translator.flush()
    expect(document.title).toBe('Settings · 公告' + SUFFIX)
    controller.dispose()
    controller = undefined
    expect(document.title).toBe(latest)
  })
})

describe('title identity protection', () => {
  it('仓库完整名与账号段不接受同名自定义词条', () => {
    const translate = (): string => '不应出现'
    expect(translateTitleText('Community/Settings · Community', translate, '/Community/Settings/security')).toBe(
      'Community/Settings · Community'
    )
    expect(translateTitleText('Documentation · GitHub', translate, '/Documentation')).toBe('Documentation · 不应出现')
  })
})
