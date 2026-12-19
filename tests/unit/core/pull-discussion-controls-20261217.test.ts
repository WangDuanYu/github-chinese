import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from './helpers'

const labels = [
  'accessibility',
  'dependencies',
  'duplicate',
  'enhancement',
  'good first issue',
  'help wanted',
  'invalid',
  'question',
  'wontfix'
]
const artifactSources = [
  'Artifacts shared with this pull request will be available in this section.',
  'Learn how to create your first artifact',
  'Add context to your code review',
  'Reports, diagrams, and other supporting material help reviewers understand your changes.',
  'Publish an artifact to this pull request from your tools or workflows to see it here.',
  'Learn more about artifacts'
]
const previewSources = [
  'Pull requests now have an Artifacts tab, a dedicated place for people, apps, and agents to attach analysis, demos, and other kinds of interactive evidence about a change.',
  'Artifacts are Markdown or HTML attachments that live on a pull request. Use them to share walkthrough videos, before and after screenshots, architecture diagrams, analysis of test failures, and other evidence helping reviewers understand a change. Each artifact can be tied to a specific commit, so reviewers know exactly which version of the PR it describes.',
  'People, CI workflows, and agents can publish artifacts. It’s a platform for creating what works for your team, with room for new kinds of interactive artifacts we haven’t imagined yet.'
]

describe.each([
  { name: '简体', bundle: zhCN, typeNames: ['任务', '缺陷', '功能'], backlog: '待办池', group: '分组受理人' },
  { name: '繁体', bundle: zhTW, typeNames: ['任務', '錯誤', '功能'], backlog: '待辦清單', group: '分組負責人' }
])('拉取请求与讨论原生控件（$name）', locale => {
  let engine: Translator | undefined
  const matcher = createMatcher(locale.bundle)
  afterEach(() => {
    engine?.stop()
    engine = undefined
    document.body.replaceChildren()
    document.title = ''
    history.replaceState({}, '', '/')
  })

  function start(path: string, html: string) {
    history.replaceState({}, '', path)
    document.body.innerHTML = html
    engine = createTranslator({ matcher, host: window, translateTime: false })
    engine.start()
    return engine
  }

  it('拉取请求加载选择器空状态和代码空间预算说明，不改变评论内容', () => {
    const sources = [
      'No labels were found',
      'No assignees were found',
      'Try searching for a different name for results.',
      'You are out of monthly free usage or have exceeded your budget for Codespaces. Increase your budget to continue using Codespaces.'
    ]
    const t = start(
      '/octocat/sample/pull/42',
      sources.map((s, i) => `<p id="ui-${i}">${s}</p>`).join('') + '<div class="markdown-body" id="comment">No labels were found</div>'
    )
    for (const [i, source] of sources.entries()) expect($(`#ui-${i}`).textContent).not.toBe(source)
    expect($('#comment').textContent).toBe(sources[0])
    t.stop()
    expect($('#ui-0').textContent).toBe(sources[0])
  })

  it.each(['/pull/42', '/pull/42/artifacts'])('附件空状态在 %s 上生效，用户正文仍受保护', path => {
    start(
      '/octocat/sample' + path,
      artifactSources.map((s, i) => `<p id="artifact-${i}">${s}</p>`).join('') +
        '<div class="markdown-body" id="body">Add context to your code review</div>'
    )
    for (const [i, source] of artifactSources.entries()) expect($(`#artifact-${i}`).textContent).not.toBe(source)
    expect($('#body').textContent).toBe(artifactSources[2])
  })

  it('新版 LA 标签菜单整名翻译默认标签，保留自定义名称、说明和选择值', () => {
    const names = [...labels, 'Bug', 'scope: duplicate']
    const t = start(
      '/octocat/sample/issues',
      '<div role="dialog"><ul role="listbox">' +
        names
          .map(
            (name, i) =>
              `<li role="option" data-id="LA_${i}" aria-selected="false"><span data-component="ActionList.Item.Label" id="label-${i}"><span class="LabelPickerBase-module_fixture_labelNameText">${name}</span></span><span data-component="ActionList.Description" id="description-${i}">${i === 0 ? 'Barrier affecting people with disabilities' : 'Custom description'}</span></li>`
          )
          .join('') +
        '</ul></div>'
    )
    for (const [i, name] of labels.entries()) expect($(`#label-${i}`).textContent).not.toBe(name)
    expect($('#label-9').textContent).toBe('Bug')
    expect($('#label-10').textContent).toBe('scope: duplicate')
    expect($('#description-0').textContent).not.toContain('Barrier affecting')
    expect($('#description-1').textContent).toBe('Custom description')
    expect($('#label-0').closest('li')?.getAttribute('data-id')).toBe('LA_0')
    expect($('#label-0').closest('li')?.getAttribute('aria-selected')).toBe('false')
    t.stop()
    expect($('#label-0').textContent).toBe(labels[0])
  })

  it('新版已选议题类型按类型表翻译，同名的标签和自定义类型不混用', () => {
    const names = ['Task', 'Bug', 'Feature', 'enhancement', 'Custom type']
    start(
      '/octocat/sample/issues/new',
      names
        .map(
          (name, i) =>
            `<div data-testid="issue-type-container"><a href="/octocat/sample/issues?q=type:${name}"><span class="prc-Token-TokenTextContainer-fixture" id="type-${i}"><span class="IssueTypeToken-module_fixture_issueTypeTokenContainer">${name}</span></span></a></div>`
        )
        .join('') +
        '<div class="markdown-body"><div data-testid="issue-type-container"><span class="prc-Token-TokenTextContainer-fixture" id="user-type">Task</span></div></div>'
    )
    for (const [i, expected] of locale.typeNames.entries()) expect($(`#type-${i}`).textContent).toBe(expected)
    expect($('#type-3').textContent).toBe('enhancement')
    expect($('#type-4').textContent).toBe('Custom type')
    expect($('#user-type').textContent).toBe('Task')
    expect($('#type-0').closest('a')?.getAttribute('href')).toBe('/octocat/sample/issues?q=type:Task')
  })

  it.each(['/issues', '/issues/7'])('分组受理人在 %s 中可译', path => {
    start('/octocat/sample' + path, '<button id="group">Group assignees</button>')
    expect($('#group').textContent).toBe(locale.group)
  })

  it('新建议题的原生状态菜单翻译默认状态并保护自定义状态', () => {
    const names = ['Backlog', 'Todo', 'In review', 'Custom status']
    start(
      '/octocat/sample/issues',
      '<div role="dialog">' +
        names
          .map(
            (name, i) =>
              `<li role="menuitemradio" data-telemetry-action="issues.create.select_status" data-id="state-${i}"><span data-component="ActionList.Item.Label" id="state-${i}">${name}</span></li>`
          )
          .join('') +
        '</div>'
    )
    expect($('#state-0').textContent).toBe(locale.backlog)
    for (const i of [1, 2]) expect($(`#state-${i}`).textContent).not.toBe(names[i])
    expect($('#state-3').textContent).toBe(names[3])
    expect($('#state-0').parentElement?.getAttribute('data-id')).toBe('state-0')
  })

  it('讨论搜索只翻译限定符和状态建议，查询、作者及类别同名值保持原文', () => {
    const query = 'is:open label:question'
    const option = (name: string, kind: string, id: string) =>
      `<li role="option" data-type="filter-item" data-value="${name}" aria-label="${name}, autocomplete this ${kind}"><span class="ActionListItem-label" id="${id}">${name}</span></li>`
    const states = ['open', 'closed', 'answered', 'unanswered', 'locked', 'unlocked']
    const t = start(
      '/octocat/sample/discussions',
      `<input id="query" value="${query}"><ul role="listbox" id="discussions-search-combobox-results">` +
        ['author', 'category', 'is', 'label']
          .map(
            name =>
              `<li role="option" data-type="filter-result" data-value="${name}" aria-label="${name}, filter"><span class="ActionListItem-label" id="qualifier-${name}">${name}:</span></li>`
          )
          .join('') +
        states.map((name, i) => option(name, 'state', 'state-' + i)).join('') +
        option('open', 'author', 'author') +
        option('question', 'category', 'category') +
        option('dependencies', 'author', 'label-author') +
        '</ul>'
    )
    for (const qualifier of ['author', 'category', 'is', 'label']) {
      expect($(`#qualifier-${qualifier}`).textContent).not.toBe(qualifier + ':')
      expect($(`#qualifier-${qualifier}`).parentElement?.getAttribute('data-value')).toBe(qualifier)
      expect($(`#qualifier-${qualifier}`).parentElement?.getAttribute('aria-label')).not.toContain(', filter')
    }
    for (const [i, name] of states.entries()) expect($(`#state-${i}`).textContent).not.toBe(name)
    expect($('#author').textContent).toBe('open')
    expect($('#category').textContent).toBe('question')
    expect($('#label-author').textContent).toBe('dependencies')
    expect(($('#query') as HTMLInputElement).value).toBe(query)
    expect($('#state-0').parentElement?.getAttribute('data-value')).toBe('open')
    t.stop()
    expect($('#state-0').textContent).toBe('open')
  })

  it('讨论标签菜单和搜索建议共享默认标签表，节点复用后恢复作者原名', async () => {
    const t = start(
      '/octocat/sample/discussions',
      '<a class="label-select-menu-item" href="?discussions_q=label:dependencies"><span class="ActionListItem-label" id="menu">dependencies</span><span class="ActionListItem-description">Pull requests that update a dependency file</span></a><ul id="discussions-search-combobox-results"><li role="option" data-type="filter-item" data-value="question" aria-label="question, autocomplete this label" id="suggestion"><span class="ActionListItem-label" id="name">question</span></li></ul>'
    )
    expect($('#menu').textContent).not.toBe('dependencies')
    expect($('#name').textContent).not.toBe('question')
    expect($('#menu').parentElement?.getAttribute('href')).toBe('?discussions_q=label:dependencies')
    $('#suggestion').setAttribute('aria-label', 'question, autocomplete this author')
    await settle()
    expect($('#name').textContent).toBe('question')
    t.stop()
    expect($('#menu').textContent).toBe('dependencies')
  })

  it('功能预览只放行关联原生面板中的附件说明，普通 Markdown 不译', () => {
    const feature = 'pull_request_artifacts_tab_ui'
    const t = start(
      '/octocat/sample/pull/42',
      `<div role="dialog" data-component="Dialog" aria-modal="true"><ul role="tablist"><li role="tab" id="preview-tab-${feature}" aria-controls="preview-panel-${feature}">Pull Request Artifacts</li></ul><div role="tabpanel" id="preview-panel-${feature}" aria-labelledby="preview-tab-${feature}"><h1 data-component="Heading" id="feature-preview-dialog-heading-${feature}">Pull Request Artifacts</h1><div class="markdown-body">${previewSources.map((s, i) => `<p id="preview-${i}">${s}</p>`).join('')}</div></div></div><div class="markdown-body" id="user-preview">${previewSources[0]}</div>`
    )
    for (const [i, source] of previewSources.entries()) expect($(`#preview-${i}`).textContent).not.toBe(source)
    expect($('#user-preview').textContent).toBe(previewSources[0])
    t.stop()
    expect($('#preview-0').textContent).toBe(previewSources[0])
  })

  it('首页新闻标题译出并保留实际链接', () => {
    const sources = [
      'Download GitHub Enterprise Server licenses with the REST API',
      'New IP ranges for GitHub Enterprise Importer',
      'MCP Apps in the GitHub Copilot app'
    ]
    start('/dashboard', sources.map((s, i) => `<a id="news-${i}" href="https://github.blog/changelog/sample-${i}">${s}</a>`).join(''))
    for (const [i, source] of sources.entries()) {
      expect($(`#news-${i}`).textContent).not.toBe(source)
      expect($(`#news-${i}`).getAttribute('href')).toBe(`https://github.blog/changelog/sample-${i}`)
    }
  })
})
