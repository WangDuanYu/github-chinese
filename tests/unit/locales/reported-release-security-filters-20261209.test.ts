import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from '../core/helpers'

const SECURITY_PATHS = ['dependabot', 'malware', 'secret-scanning'] as const
const QUALIFIERS = [
  ['Text', '文本', '文字'],
  ['Has', '有', '有'],
  ['EPSS percentage', 'EPSS 百分比', 'EPSS 百分比'],
  ['Relationship', '关系', '關係'],
  ['Topic', '主题', '主題'],
  ['Vulnerability scope', '漏洞范围', '漏洞範圍']
] as const

describe.each([
  { name: '简体', bundle: zhCN, index: 1 },
  { name: '繁体', bundle: zhTW, index: 2 }
] as const)('12 月 9 日发行版与筛选器反馈（$name）', locale => {
  const matcher = createMatcher(locale.bundle)
  let translator: Translator | undefined

  function start(path: string, html: string): Translator {
    history.replaceState({}, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ matcher, host: window, translateTime: false })
    translator.start()
    return translator
  }

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  it.each(SECURITY_PATHS)('%s：限定符、添加筛选器和运算符菜单位于弹窗外，动态加载后仍译出', async page => {
    const t = start(
      `/setube/github-chinese/security/${page}`,
      '<div role="dialog"><div class="advanced-filter-dialog-content"><button id="field">Text</button></div></div>' +
        '<div id="portal"></div><span id="outside">Relationship</span>' +
        '<input id="query" value="package:Text assignee:octocat">'
    )
    const original = QUALIFIERS.map(([source]) => source)
    $('#portal').innerHTML =
      '<ul role="menu">' +
      QUALIFIERS.map(
        ([source]) =>
          `<li role="menuitemradio" data-component="ActionList.Item" data-telemetry-action="shared.filter.select_qualifier"><span data-component="ActionList.Item.Label">${source}</span></li>`
      ).join('') +
      '</ul><ul role="menu">' +
      QUALIFIERS.map(
        ([source]) =>
          `<li role="menuitem" data-component="ActionList.Item" data-telemetry-action="shared.filter.add_filter"><span data-component="ActionList.Item.Label">${source}</span></li>`
      ).join('') +
      '</ul><ul role="menu"><li data-component="ActionList.Item" data-telemetry-action="shared.filter.select_operator">' +
      '<span id="operator" data-component="ActionList.Item.Label">is not one of</span></li></ul>' +
      '<div role="dialog" data-component="AnchoredOverlay"><div data-component="SelectPanel">' +
      '<input id="values" placeholder="Filter values" aria-label="Filter values"><span id="me">Signed-in user</span>' +
      '</div></div>'
    await settle()
    const labels = [...$('#portal').querySelectorAll('[data-telemetry-action="shared.filter.select_qualifier"] span')]
    const addLabels = [...$('#portal').querySelectorAll('[data-telemetry-action="shared.filter.add_filter"] span')]
    for (const set of [labels, addLabels]) expect(set.map(e => e.textContent)).toEqual(QUALIFIERS.map(row => row[locale.index]))
    expect($('#field').textContent).toBe(QUALIFIERS[0][locale.index])
    expect($('#operator').textContent).toBe(locale.index === 1 ? '不是以下之一' : '不是下列其中之一')
    expect($('#values').getAttribute('placeholder')).toBe(locale.index === 1 ? '筛选值' : '篩選值')
    expect($('#values').getAttribute('aria-label')).toBe(locale.index === 1 ? '筛选值' : '篩選值')
    expect($('#me').textContent).toBe(locale.index === 1 ? '已登录用户' : '已登入使用者')
    expect(($('#query') as HTMLInputElement).value).toBe('package:Text assignee:octocat')
    expect($('#outside').textContent).toBe('Relationship')
    labels[0]!.firstChild!.textContent = 'Has'
    await settle()
    expect(labels[0]!.textContent).toBe('有')
    t.stop()
    expect(labels.map(e => e.textContent)).toEqual(['Has', ...original.slice(1)])
    expect(addLabels.map(e => e.textContent)).toEqual(original)
    expect($('#values').getAttribute('placeholder')).toBe('Filter values')
    expect($('#operator').textContent).toBe('is not one of')
  })

  it.each(SECURITY_PATHS)('%s：删除提示译出条件和运算符，同时保留软件包、用户名和列表值', page => {
    start(
      `/setube/github-chinese/security/${page}`,
      '<span data-component="Tooltip" id="tip">Delete filter 2: Text, IsNotOneOf, Text, octocat, @me</span>' +
        '<button id="qualifier" aria-label="Vulnerability scope, Qualifier 2"></button>' +
        '<button id="operator" aria-label="is not one of, Operator 2"></button>' +
        '<code id="query">package:Text assignee:octocat</code>'
    )
    expect($('#tip').textContent).toBe(
      locale.index === 1
        ? '删除筛选器 2：文本，不是以下之一， Text, octocat, @me'
        : '刪除篩選器 2：文字，不是下列其中之一， Text, octocat, @me'
    )
    expect($('#qualifier').getAttribute('aria-label')).toBe(locale.index === 1 ? '漏洞范围，限定符 2' : '漏洞範圍，限定符 2')
    expect($('#operator').getAttribute('aria-label')).toBe(locale.index === 1 ? '不是以下之一，运算符 2' : '不是下列其中之一，運算子 2')
    expect($('#query').textContent).toBe('package:Text assignee:octocat')
  })

  it.each(['dependabot', 'malware'] as const)('%s：实际关闭原因菜单翻译五种状态，并保留筛选 id 与 query', page => {
    const reasons = [
      ['fix-started', 'Fix started', '已开始修复', '已開始修正'],
      ['no-bandwidth', 'No bandwidth', '无暇修复', '無暇修正'],
      ['tolerable-risk', 'Tolerable risk', '风险可容忍', '風險可容忍'],
      ['inaccurate', 'Inaccurate', '不准确', '不準確'],
      ['not-used', 'Not used', '未使用', '未使用']
    ] as const
    start(
      `/setube/github-chinese/security/${page}?q=is%3Aclosed`,
      `<ul id="reasons">${reasons
        .map(
          ([id, source]) =>
            `<li role="option" data-component="ActionList.Item" data-id="${id}" query="is:closed resolution:${id}"><span data-component="ActionList.Item.Label">${source}</span></li>`
        )
        .join('')}</ul>`
    )
    const items = [...document.querySelectorAll('#reasons > li')]
    reasons.forEach(([id, , cn, tw], index) => {
      const item = items[index]!
      expect(item.querySelector('[data-component="ActionList.Item.Label"]')?.textContent).toBe(locale.index === 1 ? cn : tw)
      expect(item.getAttribute('data-id')).toBe(id)
      expect(item.getAttribute('query')).toBe(`is:closed resolution:${id}`)
    })
  })

  it.each(['discussions-daily-contributors', 'discussions-new-contributors'])(
    '%s 图表加载和重绘后翻译坐标轴及日期，同形用户 SVG 保持原文',
    async id => {
      const svg =
        '<svg class="viz"><text class="axis-label">Quantity</text><text class="axis-label">Timeline</text>' +
        '<g class="tick-labels-x"><text>12/09</text></g></svg>'
      const t = start('/setube/github-chinese/graphs/community', `<div id="${id}">${svg}</div><div id="user">${svg}</div>`)
      const expected = locale.index === 1 ? ['数量', '时间线', '12月9'] : ['數量', '時間軸', '12月9']
      expect([...$(`#${id}`).querySelectorAll('text')].map(e => e.textContent)).toEqual(expected)
      expect([...$('#user').querySelectorAll('text')].map(e => e.textContent)).toEqual(['Quantity', 'Timeline', '12/09'])
      $(`#${id}`).innerHTML = svg
      await settle()
      expect([...$(`#${id}`).querySelectorAll('text')].map(e => e.textContent)).toEqual(expected)
      t.stop()
      expect([...$(`#${id}`).querySelectorAll('text')].map(e => e.textContent)).toEqual(['Quantity', 'Timeline', '12/09'])
    }
  )

  it.each(['dependabot', 'malware'] as const)('%s：高级筛选值面板中的关闭原因译出', page => {
    const reasons = [
      ['Fix started', '已开始修复', '已開始修正'],
      ['No bandwidth', '无暇修复', '無暇修正'],
      ['Tolerable risk', '风险可容忍', '風險可容忍'],
      ['Inaccurate', '不准确', '不準確'],
      ['Not used', '未使用', '未使用']
    ] as const
    start(
      `/setube/github-chinese/security/${page}`,
      '<div data-component="SelectPanel"><ul role="listbox">' +
        reasons
          .map(
            ([source]) =>
              `<li role="option" data-component="ActionList.Item"><span data-component="ActionList.Item.Label">${source}</span></li>`
          )
          .join('') +
        '</ul></div>'
    )
    const labels = [...document.querySelectorAll('[data-component="SelectPanel"] [data-component="ActionList.Item.Label"]')]
    reasons.forEach(([, cn, tw], index) => expect(labels[index]?.textContent).toBe(locale.index === 1 ? cn : tw))
  })

  it('Actions 指标的筛选建议与 self-hosted 类型名称译出，运行器标签和查询值保持原文', () => {
    start(
      '/setube/github-chinese/actions/metrics/performance?tab=runner',
      '<span id="invalid">Invalid value for</span><span id="invalid-dynamic">Invalid value for runner_type: invalid</span>' +
        '<span id="invalid-inline">Invalid value <code>foo</code> for <code>runner_type</code></span>' +
        '<span id="has">Has runner type</span>' +
        '<span id="exclude">Exclude runner_type</span><span id="has-labels">Has runner labels</span>' +
        '<span id="exclude-labels">Exclude runner_labels</span><span id="exclude-group">Exclude</span>' +
        '<span id="exclude-dynamic">Exclude runner_type: invalid</span>' +
        '<span id="exclude-workflow">Exclude workflow</span><span id="exclude-status">Exclude is</span>' +
        '<span id="exclude-branch">Exclude branch</span><span id="exclude-key">Exclude key</span>' +
        '<li role="option" data-component="ActionList.Item" data-telemetry-action="shared.filter.select_suggestion" aria-label="Has Runner type, Runner type">' +
        '<span data-component="ActionList.Item.Label"><span id="actual-has">Has runner type</span></span></li>' +
        '<li role="option" data-component="ActionList.Item" data-telemetry-action="shared.filter.select_suggestion" aria-label="Exclude runner_type">' +
        '<span data-component="ActionList.Item.Label"><span id="actual-exclude">Exclude runner_type</span></span></li>' +
        '<li role="option" data-component="ActionList.Item" data-telemetry-action="shared.filter.select_suggestion" aria-label="Has Runner labels, Runner labels">' +
        '<span data-component="ActionList.Item.Label"><span id="actual-has-labels">Has runner labels</span></span></li>' +
        '<li role="option" data-component="ActionList.Item" data-telemetry-action="shared.filter.select_suggestion" aria-label="self-hosted, Runner type">' +
        '<span data-component="ActionList.Item.Label"><span id="type">self-hosted</span></span></li>' +
        '<input id="query" value="runner_type:self-hosted"><span id="outside">self-hosted</span>' +
        '<div class="SelfHostedRunners__example"><div data-listview-item-title-container><span data-component="Label" id="tag">self-hosted</span></div></div>'
    )
    expect($('#invalid').textContent).toBe(locale.index === 1 ? '无效值' : '無效值')
    expect($('#invalid-dynamic').textContent).toBe(locale.index === 1 ? '无效值 runner_type: invalid' : '無效值 runner_type: invalid')
    expect($('#invalid-inline').textContent).toBe(
      locale.index === 1 ? '无效值 foo 用于筛选器 runner_type' : '無效值 foo 用於篩選器 runner_type'
    )
    expect($('#has').textContent).toBe(locale.index === 1 ? '有运行器类型' : '有執行器類型')
    expect($('#exclude').textContent).toBe(locale.index === 1 ? '排除运行器类型' : '排除執行器類型')
    expect($('#has-labels').textContent).toBe(locale.index === 1 ? '有运行器标签' : '有執行器標籤')
    expect($('#exclude-labels').textContent).toBe(locale.index === 1 ? '排除运行器标签' : '排除執行器標籤')
    expect($('#exclude-group').textContent).toBe('排除')
    expect($('#exclude-dynamic').textContent).toBe(locale.index === 1 ? '排除 runner_type: invalid' : '排除 runner_type: invalid')
    expect($('#exclude-workflow').textContent).toBe(locale.index === 1 ? '排除工作流' : '排除工作流程')
    expect($('#exclude-status').textContent).toBe(locale.index === 1 ? '排除状态' : '排除狀態')
    expect($('#exclude-branch').textContent).toBe('排除分支')
    expect($('#exclude-key').textContent).toBe(locale.index === 1 ? '排除键' : '排除鍵')
    expect($('#actual-has').textContent).toBe(locale.index === 1 ? '有运行器类型' : '有執行器類型')
    expect($('#actual-exclude').textContent).toBe(locale.index === 1 ? '排除运行器类型' : '排除執行器類型')
    expect($('#actual-has-labels').textContent).toBe(locale.index === 1 ? '有运行器标签' : '有執行器標籤')
    expect($('#type').textContent).toBe(locale.index === 1 ? '自托管' : '自架')
    expect($('#outside').textContent).toBe('self-hosted')
    expect($('#tag').textContent).toBe('self-hosted')
    expect(($('#query') as HTMLInputElement).value).toBe('runner_type:self-hosted')
  })

  it('机密扫描的所有者和机密元数据字段译出，原有 Actions 日志混合文本也被整体替换', () => {
    const fields = [
      ['Owner email', '所有者邮箱', '擁有者電子郵件'],
      ['Owner ID', '所有者 ID', '擁有者 ID'],
      ['Owner name', '所有者名称', '擁有者名稱'],
      ['Secret ID', '机密 ID', '機密 ID'],
      ['Secret name', '机密名称', '機密名稱'],
      ['Secret issued date', '机密签发日期', '機密簽發日期'],
      ['Secret expiration date', '机密过期日期', '機密到期日'],
      ['Organization ID', '组织 ID', '組織 ID'],
      ['Last used date', '上次使用日期', '上次使用日期'],
      ['Actions 日志', '操作日志', '操作記錄']
    ] as const
    start(
      '/setube/github-chinese/security/secret-scanning',
      fields.map(([source], index) => `<div id="field-${index}">${source}</div>`).join('')
    )
    fields.forEach(([, cn, tw], index) => expect($(`#field-${index}`).textContent).toBe(locale.index === 1 ? cn : tw))
  })

  it.each(['new', 'edit/v1.0.0'])('不可变发行版 %s 页的横幅、帮助链接和发布确认均译出', page => {
    const first = 'You will not be able to edit the tag or assets after publishing because immutable releases are enabled.'
    const edit = 'You cannot edit the tag or assets on a published immutable release.'
    const confirm =
      'You will not be able to make changes to the tag or release assets once you publish. Verify that the release is accurate and complete.'
    start(
      `/setube/effective-octo-happiness/releases/${page}`,
      `<div id="banner">${first} <a id="help" href="https://docs.github.com/immutable">Learn more about immutable releases</a></div>` +
        `<p id="edit">${edit}</p><div role="dialog"><h1 id="title">Confirm to publish</h1><p id="confirm">${confirm}</p>` +
        '<p id="draft">Save your work as a draft if you’re not ready to publish.</p></div>'
    )
    expect($('#banner').firstChild!.textContent?.trim()).toBe(
      locale.index === 1 ? '由于已启用不可变发行版，发布后将无法编辑标签或资产。' : '由於已啟用不可變發行版本，發布後將無法編輯標記或資產。'
    )
    expect($('#help').textContent).toBe(locale.index === 1 ? '了解不可变发行版' : '瞭解不可變發行版本')
    expect($('#help').getAttribute('href')).toBe('https://docs.github.com/immutable')
    expect($('#edit').textContent).toBe(
      locale.index === 1 ? '无法编辑已发布的不可变发行版的标签或资产。' : '無法編輯已發布的不可變發行版本的標記或資產。'
    )
    expect($('#title').textContent).toBe(locale.index === 1 ? '确认发布' : '確認發布')
    expect($('#confirm').textContent).toBe(
      locale.index === 1
        ? '发布后将无法更改标签或发行版资产。请确认发行版准确且完整。'
        : '發布後將無法變更標記或發行版本資產。請確認發行版本正確且完整。'
    )
    expect($('#draft').textContent).toBe(
      locale.index === 1 ? '如果尚未准备好发布，请将当前内容保存为草稿。' : '如果尚未準備好發布，請將目前內容儲存為草稿。'
    )
  })

  it('仪表板更新公告译出', () => {
    const headlines = [
      [
        'Dependabot self-hosted runners will require Docker 23+',
        'Dependabot 自托管运行器将要求使用 Docker 23 及以上版本',
        'Dependabot 自架執行器將要求使用 Docker 23 以上版本'
      ],
      [
        'Dependabot alerts now pause on inactive repositories',
        'Dependabot 警报现在会在不活跃的存储库中暂停',
        'Dependabot 警示現在會在不活躍的儲存庫中暫停'
      ],
      ['Manage custom pattern dry runs via REST API', '通过 REST API 管理自定义模式的试运行', '透過 REST API 管理自訂模式的試執行'],
      [
        'Secret scanning for GitHub Actions workflow logs is generally available',
        'GitHub Actions 工作流日志的机密扫描现已全面可用',
        'GitHub Actions 工作流程記錄的機密掃描現已正式推出'
      ],
      [
        'Severity filters for GitHub Copilot code review',
        'GitHub Copilot 代码审查的严重性筛选器',
        'GitHub Copilot 程式碼審查的嚴重性篩選器'
      ]
    ] as const
    start('/dashboard', headlines.map(([source]) => `<a>${source}</a>`).join(''))
    expect([...document.querySelectorAll('a')].map(e => e.textContent)).toEqual(headlines.map(row => row[locale.index]))
  })
})
