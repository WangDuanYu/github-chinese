import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { settle } from './helpers'

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    variable: '变量',
    header: '标头',
    field: '名称',
    docs: '工作流入门',
    plan: '计划',
    detailed: '详细',
    agent: '智能体机密'
  },
  {
    name: '繁体',
    bundle: zhTW,
    variable: '變數',
    header: '標頭',
    field: '名稱',
    docs: '工作流程入門',
    plan: '計畫',
    detailed: '詳細',
    agent: '代理機密'
  }
])('Copilot 与工作流文档真实节点补漏（$name）', locale => {
  const matcher = createMatcher(locale.bundle)
  let translator: Translator | undefined
  const originalUrl = location.href

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState(null, '', originalUrl)
  })

  function start(path: string, html: string) {
    history.replaceState(null, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ host: window, matcher })
    translator.start()
    return translator
  }

  it('MCP 本地服务器的动态字段编号、关联提示和用户输入', async () => {
    const t = start(
      '/copilot/customize',
      `<div role="dialog">
      <label id="name">Variable name 37</label><input value="COPILOT_MCP_KEY" />
      <button data-telemetry-action="copilot.key_value_fields.remove" aria-labelledby="tip"></button>
      <span id="tip" data-component="Tooltip" popover="auto" aria-hidden="true">Remove Variable name 37</span>
      <code>Bearer $COPILOT_MCP_SECRET_NAME</code></div>`
    )
    const tip = document.querySelector('#tip')!
    expect(document.querySelector('#name')!.textContent).toBe(`${locale.variable}${locale.field} 37`)
    expect(tip.textContent).toBe(`${locale.name === '简体' ? '删除' : '刪除'}${locale.variable}${locale.field} 37`)
    expect(document.querySelector('button')!.getAttribute('aria-labelledby')).toBe('tip')
    expect(document.querySelector('input')!.value).toBe('COPILOT_MCP_KEY')
    expect(document.querySelector('code')!.textContent).toBe('Bearer $COPILOT_MCP_SECRET_NAME')
    tip.textContent = 'Remove Variable name 102'
    await settle()
    expect(tip.textContent).toContain('102')
    expect(tip.textContent).not.toContain('Variable')
    t.stop()
    expect(tip.textContent).toBe('Remove Variable name 102')
  })

  it('任意页面的快捷聊天及其门户菜单，保留正文和输入', () => {
    const t = start(
      '/setube/ogame',
      `<div class="EmbeddedContainer__sample" role="dialog">
      <button data-telemetry-action="copilot.mode_picker.open_menu">Plan</button>
      <button aria-label="Remove my-org/my-repo"></button>
      <span>Remove <b>My Space 123</b></span>
      <div class="markdown-body">Plan Detailed</div><textarea>Plan</textarea></div>
      <ul role="menu"><li data-telemetry-action="copilot.task.select_verbosity">Detailed</li><li>Balanced</li><li>Minimal</li></ul>
      <div id="outside">Detailed</div>`
    )
    expect(document.querySelector('[data-telemetry-action="copilot.mode_picker.open_menu"]')!.textContent).toBe(locale.plan)
    expect(document.querySelector('li')!.textContent).toBe(locale.detailed)
    expect(document.querySelector('[aria-label="移除 my-org/my-repo"]')).not.toBeNull()
    expect(document.querySelector('b')!.textContent).toBe('My Space 123')
    expect(document.querySelector('.markdown-body')!.textContent).toBe('Plan Detailed')
    expect(document.querySelector('textarea')!.value).toBe('Plan')
    expect(document.querySelector('#outside')!.textContent).toBe('Detailed')
    t.stop()
    expect(document.querySelector('li')!.textContent).toBe('Detailed')
  })

  it('工作流官方文档异步出现时翻译说明，保留示例、编辑器和用户 Markdown', async () => {
    const t = start(
      '/setube/ogame/new/main?filename=main.yml',
      `<div data-testid="editor-side-panel"></div>
      <div class="cm-content" contenteditable="true">Getting started with a workflow</div>
      <div class="markdown-body" id="user">Getting started with a workflow</div>`
    )
    const panel = document.querySelector('[data-testid="editor-side-panel"]')!
    panel.innerHTML = `<div class="markdown-body ServerSideDocumentation-module_sample_VerifiedHTMLBox">
      <h2>Getting started with a workflow</h2>
      <p>To help you get started, this guide shows you some basic examples. For the full GitHub Actions documentation on workflows, see "<a href="https://docs.github.com/articles/configuring-workflows">Configuring workflows</a>."</p>
      <p>Set your workflow to run on push events to the <code class="notranslate">main</code> and <code class="notranslate">release/*</code> branches</p>
      <div class="highlight"><pre class="notranslate">name: Workflow\non: push\nrun: echo Hello</pre></div></div>`
    const original = panel.innerHTML
    const link = panel.querySelector('a')!
    await settle()
    expect(panel.querySelector('h2')!.textContent).toBe(locale.docs)
    expect(panel.querySelector('p')!.textContent).not.toContain('To help you')
    expect(panel.querySelectorAll('p')[1]!.textContent).toBe(
      locale.name === '简体' ? '将工作流设为在向 main 和 release/* 分支推送时运行' : '將工作流程設為在向 main 和 release/* 分支推送時執行'
    )
    expect(panel.querySelector('a')).toBe(link)
    expect(link.getAttribute('href')).toBe('https://docs.github.com/articles/configuring-workflows')
    expect([...panel.querySelectorAll('code')].map(e => e.textContent)).toEqual(['main', 'release/*'])
    expect(panel.querySelector('pre')!.textContent).toBe('name: Workflow\non: push\nrun: echo Hello')
    expect(document.querySelector('#user')!.textContent).toBe('Getting started with a workflow')
    expect(document.querySelector('.cm-content')!.textContent).toBe('Getting started with a workflow')
    t.stop()
    expect(panel.innerHTML).toBe(original)
  })

  it('外观相同的文档放在正文或普通页面时保持原文', () => {
    start(
      '/setube/ogame/issues/123',
      `<div data-testid="editor-side-panel"><div class="markdown-body ServerSideDocumentation-module_sample_VerifiedHTMLBox"><h2>Getting started with a workflow</h2><a href="https://docs.github.com/articles/configuring-workflows">Configuring workflows</a></div></div>`
    )
    expect(document.querySelector('h2')!.textContent).toBe('Getting started with a workflow')
    expect(document.querySelector('a')!.textContent).toBe('Configuring workflows')
  })

  it('安全日志里的动态机密名、环境链接和详情表的原始值', () => {
    const entry = (content: string, id: string) =>
      `<div class="audit-log-details-cont"><div class="actor-and-action">setube</div><div id="${id}">${content}</div></div>`
    const t = start(
      '/settings/security-log',
      entry('Updated the <span class="context">Agent Secrets</span> secret <span class="context">COPILOT_MCP_TEST_789</span>', 'updated') +
        entry('Removed the <span class="context">Agent Secrets</span> secret COPILOT_MCP_TEST_789', 'removed') +
        entry('Created the <span class="context">Agent Secrets</span> secret <span class="context">COPILOT_MCP_456</span>', 'created') +
        entry(
          'Created a secret <a href="/environment">YOUR_SECRET_NAME</a> for <span class="context"><a href="/environment">production-7</a></span>',
          'environment'
        ) +
        `<div class="audit-log-details-cont"><table class="entry-details-table"><tbody>
      <tr><th>environment_name</th><td>Production</td></tr><tr><th>key</th><td>COPILOT_MCP_TEST_789</td></tr></tbody></table></div>`
    )
    for (const id of ['updated', 'removed', 'created']) {
      const text = document.querySelector('#' + id)!.textContent!
      expect(text).toContain(locale.agent)
      expect(text).not.toMatch(/Updated the|Removed the|Created the| secret /)
      expect(text).toContain('COPILOT_MCP_')
    }
    expect([...document.querySelectorAll('#environment a')].map(e => e.textContent)).toEqual(['YOUR_SECRET_NAME', 'production-7'])
    expect([...document.querySelectorAll('th')].map(e => e.textContent)).toEqual([
      locale.name === '简体' ? '环境名称' : '環境名稱',
      locale.name === '简体' ? '键' : '鍵'
    ])
    expect([...document.querySelectorAll('td')].map(e => e.textContent)).toEqual(['Production', 'COPILOT_MCP_TEST_789'])
    t.stop()
    expect(document.querySelector('#removed')!.textContent).toBe('Removed the Agent Secrets secret COPILOT_MCP_TEST_789')
  })

  it('动态组名、空间名、额度与代码空间预算报错', () => {
    expect(matcher.translate('Part of the Team 123 automation group', ['common', 'copilot'])).toContain('Team 123')
    expect(matcher.translate('Remove Space: New Space 27', ['common', 'copilot'])).toBe(
      locale.name === '简体' ? '移除空间：New Space 27' : '移除空間：New Space 27'
    )
    expect(matcher.translate('25 credits', ['common', 'copilot'])).toBe(locale.name === '简体' ? '25 额度' : '25 點數')
    const message =
      'Codespace could not be created: Usage not allowed: another-user, you are out of monthly free usage or have exceeded your budget for Codespaces. Increase your budget to continue using Codespaces.'
    const translated = matcher.translate(message, ['common', 'codespaces'])!
    expect(translated).toContain('another-user')
    expect(translated).not.toContain('Usage not allowed')
  })

  it('首页快捷聊天的仓库附件删除提示保留动态仓库名', () => {
    start(
      '/',
      '<div class="EmbeddedContainer__sample" role="dialog"><span data-component="Tooltip" popover="auto" aria-hidden="true">Remove another-org/project-123</span></div>'
    )
    expect(document.querySelector('[data-component="Tooltip"]')!.textContent).toBe(
      `${locale.name === '简体' ? '删除' : '移除'} another-org/project-123`
    )
  })
})
