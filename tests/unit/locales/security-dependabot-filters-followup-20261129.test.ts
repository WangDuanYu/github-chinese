import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const SECURITY_PAGES = ['common', 'repository', 'security'] as const
const PATH = '/octo-org/hello-world/security/dependabot?q=is%3Aclosed'
const QUERY = 'is:closed resolution:fix-started package:sample-package'
const RESOLUTIONS = [
  ['fix-started', 'Fix started', '已开始修复', '已開始修正'],
  ['no-bandwidth', 'No bandwidth', '无暇修复', '無暇修正'],
  ['tolerable-risk', 'Tolerable risk', '风险可容忍', '風險可容忍'],
  ['inaccurate', 'Inaccurate', '不准确', '不準確'],
  ['not-used', 'Not used', '未使用', '未使用'],
  ['fixed', 'Fixed', '已修复', '已修正'],
  ['auto-dismissed', 'Auto-dismissed', '已自动消除', '已自動解除']
] as const
const QUALIFIERS = [
  ['Relationship', '关系', '關係'],
  ['Assignee', '受理人', '負責人'],
  ['EPSS percentage', 'EPSS 百分比', 'EPSS 百分比'],
  ['Topic', '主题', '主題'],
  ['Vulnerability scope', '漏洞范围', '漏洞範圍']
] as const
const SUGGESTIONS = [
  [
    'Relationship',
    'Relationship, Filter, Filter by the dependency relationship',
    '关系，筛选器，按依赖关系筛选',
    '關係，篩選器，依相依關係篩選'
  ],
  ['Assignee', 'Assignee, Filter, The assignee of the item', '受理人，筛选器，项的受理人', '負責人，篩選器，項目的負責人'],
  [
    'EPSS percentage',
    'EPSS percentage, Filter, Filter by the likelihood that a vulnerability will be exploited',
    'EPSS 百分比，筛选器，按漏洞被利用的可能性筛选',
    'EPSS 百分比，篩選器，依漏洞遭利用的可能性篩選'
  ],
  ['Topic', 'Topic, Filter, Filter by repository topic', '主题，筛选器，按存储库主题筛选', '主題，篩選器，依儲存庫主題篩選'],
  [
    'Vulnerability scope',
    'Vulnerability scope, Filter, Filter by the repository visibility associated with the vulnerability',
    '漏洞范围，筛选器，按与漏洞关联的存储库可见性筛选',
    '漏洞範圍，篩選器，依與漏洞相關聯的儲存庫可見度篩選'
  ],
  ['Exclude', 'Exclude', '排除', '排除']
] as const

const STRINGS = [
  ['Runtime dependency', '运行时依赖项', '執行階段相依項目'],
  ['Development dependency', '开发依赖项', '開發相依項目'],
  ['Filter by closed as', '按关闭原因筛选', '依關閉原因篩選'],
  ['More options are available.', '还有更多选项。', '還有更多選項。'],
  ['No options found', '未找到选项', '找不到選項'],
  ['Search or filter alerts', '搜索或筛选警报', '搜尋或篩選警示'],
  ['More Dependabot options', '更多 Dependabot 选项', '更多 Dependabot 選項'],
  ['Manage Advanced Security', '管理高级安全', '管理進階安全性'],
  ['Manage account notifications', '管理帐户通知', '管理帳號通知']
] as const

describe.each([
  { name: '简体', bundle: zhCN, index: 1 },
  { name: '繁体', bundle: zhTW, index: 2 }
] as const)('Dependabot 依赖类型与关闭列表筛选器（$name）', locale => {
  const matcher = createMatcher(locale.bundle)
  const originalUrl = location.href
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
    history.replaceState({}, '', originalUrl)
  })

  it.each(STRINGS)('补齐界面文案 %s', (...row) => {
    expect(matcher.translate(row[0], SECURITY_PAGES)).toBe(row[locale.index])
  })

  it.each(['fix-started', 'no-bandwidth', 'tolerable-risk', 'inaccurate', 'not-used', 'runtime', 'development', 'sample-package'])(
    '不把真实查询值 %s 加入词典',
    source => {
      expect(matcher.translate(source, SECURITY_PAGES)).toBeUndefined()
    }
  )

  it('动态加载筛选控件后译出提示和依赖类型，保持查询值及停用还原', () => {
    history.replaceState({}, '', PATH)
    document.body.innerHTML = '<main id="main"></main>'
    translator = createTranslator({ matcher, host: window, resolvePages: () => SECURITY_PAGES })
    translator.start()
    document.getElementById('main')!.innerHTML = `
      <input id="query" placeholder="Search or filter alerts" aria-label="Search or filter alerts">
      <div class="QueryBuilder-StyledInputContent" id="overlay">${QUERY}</div>
      <div class="QueryBuilder-Sizer" id="sizer">${QUERY}</div>
      <button aria-label="More Dependabot options" id="options">More Dependabot options</button>
      <div id="dependency">Runtime dependency</div><div id="status" role="status">More options are available.</div>
      <a id="advanced" href="/octo-org/hello-world/settings/security_analysis">Manage Advanced Security</a>
      <div class="markdown-body" id="advisory">Development dependency</div>
      <code id="code">Runtime dependency</code>`
    const query = document.getElementById('query') as HTMLInputElement
    query.value = QUERY
    const dependency = document.getElementById('dependency')!
    const sourceNode = dependency.firstChild
    translator.flush()
    expect(dependency.textContent).toBe(STRINGS[0][locale.index])
    expect(query.getAttribute('placeholder')).toBe(STRINGS[5][locale.index])
    expect(query.getAttribute('aria-label')).toBe(STRINGS[5][locale.index])
    expect(query.value).toBe(QUERY)
    expect(document.getElementById('options')?.getAttribute('aria-label')).toBe(STRINGS[6][locale.index])
    expect(document.getElementById('status')?.textContent).toBe(STRINGS[3][locale.index])
    expect(document.getElementById('advanced')?.getAttribute('href')).toBe('/octo-org/hello-world/settings/security_analysis')
    for (const id of ['overlay', 'sizer']) expect(document.getElementById(id)?.textContent).toBe(QUERY)
    expect(document.getElementById('advisory')?.textContent).toBe('Development dependency')
    expect(document.getElementById('code')?.textContent).toBe('Runtime dependency')
    dependency.firstChild!.textContent = 'Development dependency'
    translator.flush()
    expect(dependency.textContent).toBe(STRINGS[1][locale.index])
    expect(dependency.firstChild).toBe(sourceNode)
    translator.stop()
    expect(dependency.textContent).toBe('Development dependency')
    expect(query.getAttribute('placeholder')).toBe('Search or filter alerts')
    expect(query.getAttribute('aria-label')).toBe('Search or filter alerts')
    expect(query.value).toBe(QUERY)
    expect(dependency.firstChild).toBe(sourceNode)
  })

  it('关闭原因菜单只改可见名称，保留 query/data-id 与点击后写入的筛选值', () => {
    history.replaceState({}, '', PATH)
    document.body.innerHTML = '<main><input id="filter-query"><ul id="reasons"></ul></main>'
    translator = createTranslator({ matcher, host: window, resolvePages: () => SECURITY_PAGES })
    translator.start()
    const list = document.getElementById('reasons')!
    list.innerHTML = RESOLUTIONS.map(
      ([id, label]) =>
        `<li role="option" data-component="ActionList.Item" data-id="${id}" query="is:closed package:sample-package resolution:${id}"><span data-component="ActionList.Item.Label">${label}</span></li>`
    ).join('')
    list.insertAdjacentHTML(
      'afterend',
      '<ul><li role="option" data-component="ActionList.Item" data-id="Inaccurate" query="is:closed resolution:fix-started package:Inaccurate"><span data-component="ActionList.Item.Label" id="package-label">Inaccurate</span></li><li role="option" data-component="ActionList.Item" data-id="fixed" query="is:closed resolution:fixed package:fixed"><span data-component="ActionList.Item.Label" id="same-id-package-label">Fixed</span></li></ul><p id="outside-reason">Inaccurate</p><div class="markdown-body"><li role="option" data-component="ActionList.Item" query="is:closed resolution:inaccurate"><span data-component="ActionList.Item.Label" id="user-reason">Inaccurate</span></li></div>'
    )
    const items = [...list.querySelectorAll('li')]
    const labels = items.map(item => item.firstElementChild!)
    const input = document.getElementById('filter-query') as HTMLInputElement
    translator.flush()
    RESOLUTIONS.forEach(([id, , cn, tw], index) => {
      const item = items[index]!
      expect(labels[index]?.textContent).toBe(locale.index === 1 ? cn : tw)
      expect(item.getAttribute('data-id')).toBe(id)
      expect(item.getAttribute('query')).toBe(`is:closed package:sample-package resolution:${id}`)
      expect(item.firstElementChild).toBe(labels[index])
      const onClick = (): void => {
        input.value = item.getAttribute('query')!
      }
      item.addEventListener('click', onClick, { once: true })
      item.click()
      expect(input.value).toBe(`is:closed package:sample-package resolution:${id}`)
    })
    for (const id of ['package-label', 'outside-reason', 'user-reason']) {
      expect(document.getElementById(id)?.textContent).toBe('Inaccurate')
    }
    expect(document.getElementById('same-id-package-label')?.textContent).toBe('Fixed')
    translator.stop()
    RESOLUTIONS.forEach(([id, label], index) => {
      expect(labels[index]?.textContent).toBe(label)
      expect(items[index]?.getAttribute('data-id')).toBe(id)
      expect(items[index]?.getAttribute('query')).toBe(`is:closed package:sample-package resolution:${id}`)
    })
  })

  it('高级筛选器限定符仅在选择菜单翻译，其他位置的同名软件包或用户内容保持原文', () => {
    history.replaceState({}, '', PATH)
    document.body.innerHTML = `<main><ul id="qualifiers">${QUALIFIERS.map(
      ([label], index) =>
        `<li role="menuitemradio" data-telemetry-action="shared.filter.select_qualifier" data-component="ActionList.Item" data-id="qualifier-${index}"><span data-component="ActionList.Item.Label">${label}</span></li>`
    ).join('')}</ul>
      <span data-component="ActionList.Item.Label" id="outside-qualifier">Relationship</span>
      <ul><li role="option" data-component="ActionList.Item" query="package:Relationship"><span data-component="ActionList.Item.Label" id="named-package">Relationship</span></li></ul>
      <pre id="qualifier-code">Vulnerability scope</pre>
      <div class="markdown-body"><li role="menuitemradio" data-telemetry-action="shared.filter.select_qualifier" data-component="ActionList.Item"><span data-component="ActionList.Item.Label" id="user-qualifier">Relationship</span></li></div>
    </main>`
    const labels = [...document.querySelectorAll('#qualifiers [data-component="ActionList.Item.Label"]')]
    translator = createTranslator({ matcher, host: window, resolvePages: () => SECURITY_PAGES })
    translator.start()
    QUALIFIERS.forEach((row, index) => expect(labels[index]?.textContent).toBe(row[locale.index]))
    for (const id of ['outside-qualifier', 'named-package', 'user-qualifier']) {
      expect(document.getElementById(id)?.textContent).toBe('Relationship')
    }
    expect(document.getElementById('qualifier-code')?.textContent).toBe('Vulnerability scope')
    labels[0]!.textContent = 'Vulnerability scope'
    translator.flush()
    expect(labels[0]?.textContent).toBe(QUALIFIERS[4][locale.index])
    translator.stop()
    expect(labels[0]?.textContent).toBe('Vulnerability scope')
    QUALIFIERS.slice(1).forEach(([source], index) => expect(labels[index + 1]?.textContent).toBe(source))
    expect(document.querySelector('#qualifiers li')?.getAttribute('data-id')).toBe('qualifier-0')
    expect(document.querySelector('#qualifiers li')?.getAttribute('data-telemetry-action')).toBe('shared.filter.select_qualifier')
  })

  it('搜索建议同时翻译限定符名称与读屏说明，原/译属性均保留区域匹配，同名包和查询值不变', () => {
    history.replaceState({}, '', PATH)
    document.body.innerHTML = `<main><input id="suggestion-query"><ul role="listbox" id="suggestions">${SUGGESTIONS.map(
      ([label, aria], index) =>
        `<li role="option" data-telemetry-action="shared.filter.select_suggestion" data-component="ActionList.Item" aria-label="${aria}" data-id="suggestion-${index}" data-query="${index === 5 ? '-' : 'qualifier:'}">${index === 5 ? '<svg class="octicon octicon-no-entry"></svg>' : ''}<span data-component="ActionList.Item.Label"><span class="displayName__vz3s9U normalText__haV_1j">${label}</span></span></li>`
    ).join('')}</ul>
      <ul>
        <li role="option" data-telemetry-action="shared.filter.select_suggestion" data-component="ActionList.Item" aria-label="Topic, 1 alert, Package" id="topic-package"><svg class="octicon octicon-package"></svg><span data-component="ActionList.Item.Label"><span>Topic</span></span></li>
        <li role="option" data-telemetry-action="shared.filter.select_suggestion" data-component="ActionList.Item" aria-label="Exclude" id="exclude-package"><svg class="octicon octicon-package"></svg><span data-component="ActionList.Item.Label"><span>Exclude</span></span></li>
      </ul>
      <div class="QueryBuilder-StyledInputContent" id="suggestion-overlay">is:closed </div>
    </main>`
    const input = document.getElementById('suggestion-query') as HTMLInputElement
    input.value = 'is:closed '
    const items = [...document.querySelectorAll('#suggestions li')]
    const labels = items.map(item => item.querySelector('[data-component="ActionList.Item.Label"]')!)
    translator = createTranslator({ matcher, host: window, resolvePages: () => SECURITY_PAGES })
    translator.start()
    SUGGESTIONS.forEach(([label, , cnAria, twAria], index) => {
      expect(labels[index]?.textContent).toBe(label === 'Exclude' ? '排除' : QUALIFIERS.find(([key]) => key === label)?.[locale.index])
      expect(items[index]?.getAttribute('aria-label')).toBe(locale.index === 1 ? cnAria : twAria)
      expect(items[index]?.getAttribute('data-id')).toBe(`suggestion-${index}`)
      expect(items[index]?.getAttribute('data-query')).toBe(index === 5 ? '-' : 'qualifier:')
    })
    expect(document.getElementById('topic-package')?.textContent).toBe('Topic')
    expect(document.getElementById('topic-package')?.getAttribute('aria-label')).toBe('Topic, 1 alert, Package')
    expect(document.getElementById('exclude-package')?.textContent).toBe('排除')
    expect(document.getElementById('exclude-package')?.getAttribute('aria-label')).toBe('排除')
    expect(input.value).toBe('is:closed ')
    expect(document.getElementById('suggestion-overlay')?.textContent).toBe('is:closed ')
    items[0]!.setAttribute('aria-label', SUGGESTIONS[3][1])
    labels[0]!.firstElementChild!.textContent = 'Topic'
    translator.flush()
    expect(labels[0]?.textContent).toBe(QUALIFIERS[3][locale.index])
    expect(items[0]?.getAttribute('aria-label')).toBe(SUGGESTIONS[3][locale.index + 1])
    items[0]!.setAttribute('aria-label', 'Topic, 1 alert, Package')
    translator.flush()
    expect(labels[0]?.textContent).toBe('Topic')
    translator.stop()
    expect(items[0]?.getAttribute('aria-label')).toBe('Topic, 1 alert, Package')
    SUGGESTIONS.slice(1).forEach(([source, aria], index) => {
      expect(labels[index + 1]?.textContent).toBe(source)
      expect(items[index + 1]?.getAttribute('aria-label')).toBe(aria)
    })
    expect(input.value).toBe('is:closed ')
  })
})
