import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const element = (id: string): HTMLElement => document.getElementById(id)!
const workflowRoute = '/lanedirt/OGameX/actions/runs/46387264973/workflow'

const eventIdentifiers = [
  'branch_protection_rule',
  'check_run',
  'check_suite',
  'create',
  'delete',
  'discussion',
  'discussion_comment',
  'deployment_status',
  'deployment',
  'gollum',
  'issue_comment',
  'issues',
  'merge_group',
  'milestone',
  'page_build',
  'project_card',
  'project_column',
  'project',
  'public',
  'pull_request_review_comment',
  'pull_request_review',
  'pull_request',
  'push',
  'registry_package',
  'release',
  'repository_dispatch',
  'status',
  'watch',
  'workflow_dispatch',
  'workflow_run',
  'schedule',
  'pull_request_target'
]

const actionNames = [
  'Prepare MinGW x64 cross compiler',
  'Select Ubuntu package archive',
  'Publish MCP Registry metadata',
  'Prepare qualified release inputs',
  'Portable build cache',
  'Cache npm package downloads',
  'Install hosted Ubuntu packages'
]

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    install: '安装 Codecov',
    warning: '检查警告位于 .github/workflows/pr-preview.yml 第 1 行',
    updatedWarning: '检查警告位于 .github/workflows/release.yml 第 55 行',
    policy: '工作流执行策略警告（评估模式）'
  },
  {
    name: '繁体',
    bundle: zhTW,
    install: '安裝 Codecov',
    warning: '檢查警告位於 .github/workflows/pr-preview.yml 第 1 行',
    updatedWarning: '檢查警告位於 .github/workflows/release.yml 第 55 行',
    policy: '工作流程執行原則警告（評估模式）'
  }
])('Actions 与市场原生界面和用户内容边界（$name）', locale => {
  let translator: Translator | undefined
  const matcher = createMatcher(locale.bundle)

  function start(html: string, route: string) {
    history.replaceState({}, '', route)
    document.body.innerHTML = html
    translator = createTranslator({ matcher, host: window })
    translator.start()
    return translator
  }

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    document.title = ''
    history.replaceState({}, '', '/')
  })

  it('发布者定义的 Action 名保持原文，Install 不再在新建市场列表中被泛化替换', () => {
    const t = start(actionNames.map((name, index) => '<h3 id=action' + index + '>' + name + '</h3>').join(''), '/marketplace/new')
    actionNames.forEach((name, index) => expect(element('action' + index).textContent).toBe(name))
    element('action6').textContent = 'Install other hosted packages'
    t.flush()
    expect(element('action6').textContent).toBe('Install other hosted packages')
  })

  it.each(['/apps/codecov/installations/new', '/apps/codecov/installations/select_target'])(
    '应用安装动态标题只在真正的安装流程中生效：%s',
    route => {
      document.title = 'Install Codecov'
      const t = start('<h1 id=install>Install Codecov</h1>', route)
      expect(element('install').textContent).toBe(locale.install)
      expect(document.title).toBe(locale.install)
      t.stop()
      expect(element('install').textContent).toBe('Install Codecov')
      expect(document.title).toBe('Install Codecov')
    }
  )

  it.each(['/marketplace/actions/example', '/marketplace/example/edit', '/apps/codecov', '/apps/codecov/installations/12345'])(
    '安装标题规则不渗入其他页面：%s',
    route => {
      start('<h3 id=action>Install hosted Ubuntu packages</h3>', route)
      expect(element('action').textContent).toBe('Install hosted Ubuntu packages')
    }
  )

  it('原生工作流行号提示和已知政策标题可译，代码及自定义标注正文保持原文', () => {
    const source = 'Check warning on line 1 in .github/workflows/pr-preview.yml'
    const policy = 'Workflow execution policy warning (evaluate mode)'
    const t = start(
      '<table class="highlight js-file-line-container"><tbody><tr><td class=blob-code id=source>pull_request_target: [opened]</td></tr>' +
        '<tr class=js-inline-annotations><td><div class="check-annotation check-annotation-warning">' +
        '<p class=text-small><span class=annotation-octicon></span><span id=warning class="color-fg-muted d-inline-block">' +
        source +
        '</span></p>' +
        '<h4><span>GitHub Actions</span><span id=workflow> / Install hosted Ubuntu packages</span></h4>' +
        '<p><span id=policy class=annotation-title>' +
        policy +
        '</span></p>' +
        '<div><code><pre><div id=body>Preview deployed at https://example.com</div></pre></code></div></div></td></tr></tbody></table>' +
        '<pre id=code>' +
        source +
        '</pre><div class=markdown-body id=prose>' +
        policy +
        '</div>',
      workflowRoute
    )
    expect(element('warning').textContent).toBe(locale.warning)
    expect(element('policy').textContent).toBe(locale.policy)
    expect(element('source').textContent).toBe('pull_request_target: [opened]')
    expect(element('workflow').textContent).toBe(' / Install hosted Ubuntu packages')
    expect(element('body').textContent).toBe('Preview deployed at https://example.com')
    expect(element('code').textContent).toBe(source)
    expect(element('prose').textContent).toBe(policy)
    element('warning').textContent = 'Check warning on line 55 in .github/workflows/release.yml'
    t.flush()
    expect(element('warning').textContent).toBe(locale.updatedWarning)
    t.stop()
    expect(element('warning').textContent).toBe('Check warning on line 55 in .github/workflows/release.yml')
    expect(element('policy').textContent).toBe(policy)
  })

  it('YAML 事件标识、用户定义步骤和脚本输出保持原文，原生操作按钮照常翻译', () => {
    start(
      '<table class="highlight js-file-line-container"><tbody><tr><td class=blob-code id=events>' +
        eventIdentifiers.join('\n') +
        '</td></tr></tbody></table>' +
        '<check-step data-name="Output preview URL"><span id=step class=CheckStep-titleName>Output preview URL</span>' +
        '<div id=log class=js-check-line-content>Preview deployed at https://example.com</div></check-step>' +
        '<button id=logs>View raw logs</button>',
      '/lanedirt/OGameX/actions/runs/46387264973/job/141740634099'
    )
    expect(element('events').textContent).toBe(eventIdentifiers.join('\n'))
    expect(element('step').textContent).toBe('Output preview URL')
    expect(element('log').textContent).toBe('Preview deployed at https://example.com')
    expect(element('logs').textContent).toBe(locale.name === '简体' ? '查看原始日志' : '查看原始記錄')
  })
})
