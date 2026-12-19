import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from './helpers'

const base = '/setube/miniature-octo-fishstick/settings/actions/rules'
const events = [
  ['branch_protection_rule', '分支保护规则', '分支保護規則'],
  ['check_run', '检查运行', '檢查執行'],
  ['check_suite', '检查套件', '檢查套件'],
  ['create', '创建', '建立'],
  ['delete', '删除', '刪除'],
  ['deployment', '部署', '部署'],
  ['deployment_status', '部署状态', '部署狀態'],
  ['discussion', '讨论', '討論'],
  ['discussion_comment', '讨论评论', '討論留言'],
  ['fork', '复刻', '分叉'],
  ['gollum', 'Wiki 更新', 'Wiki 更新'],
  ['image_version', '映像版本', '映像版本'],
  ['issue_comment', '议题评论', '議題留言'],
  ['issues', '议题', '議題'],
  ['label', '标签', '標籤'],
  ['merge_group', '合并组', '合併群組'],
  ['milestone', '里程碑', '里程碑'],
  ['page_build', '页面构建', '頁面建置'],
  ['project', '项目', '專案'],
  ['project_card', '项目卡片', '專案卡片'],
  ['project_column', '项目列', '專案欄'],
  ['public', '存储库设为公共', '儲存庫設為公開'],
  ['pull_request', '拉取请求', '拉取請求'],
  ['pull_request_review', '拉取请求审查', '拉取請求審查'],
  ['pull_request_review_comment', '拉取请求审查评论', '拉取請求審查留言'],
  ['push', '推送', '推送'],
  ['registry_package', '注册表软件包', '登錄庫套件'],
  ['release', '发行版', '發行版本'],
  ['repository_dispatch', '存储库调度', '儲存庫分派'],
  ['schedule', '计划', '排程'],
  ['status', '状态', '狀態'],
  ['watch', '星标', '加星號'],
  ['workflow_call', '工作流调用', '工作流程呼叫'],
  ['workflow_dispatch', '手动调度', '工作流程分派'],
  ['workflow_run', '工作流运行', '工作流程執行'],
  ['pull_request_target', '拉取请求目标', '拉取請求目標']
] as const
const eventIds = events.map(([event]) => event)
const raw = JSON.stringify({ events: eventIds, include: ['.github/workflows/deploy.yml'] })

// Captured at /setube/miniature-octo-fishstick/settings/actions/rules/22824 on 2026-12-04.
// Labels and native tooltip text are siblings of the icon button; values remain in separate controls.
const row = (event: string) =>
  '<li class="Box-row d-flex flex-justify-between flex-items-center py-2">' +
  '<span class="d-flex flex-items-center gap-2 wb-break-word" id="event-' +
  event +
  '">' +
  event +
  '</span><button type="button" data-component="IconButton" data-telemetry-action="repo.ruleset_form.delete_option" ' +
  'aria-labelledby="delete-' +
  event +
  '"><svg aria-hidden="true"></svg></button><span data-component="Tooltip" aria-hidden="true" id="delete-' +
  event +
  '">Delete ' +
  event +
  '</span><input type="hidden" name="allowed_events[]" value="' +
  event +
  '"></li>'
const createRow = (event: string) => {
  const item = document.createElement('li')
  item.className = 'Box-row d-flex flex-justify-between flex-items-center py-2'

  const label = document.createElement('span')
  label.className = 'd-flex flex-items-center gap-2 wb-break-word'
  label.id = 'event-' + event
  label.textContent = event

  const button = document.createElement('button')
  button.type = 'button'
  button.setAttribute('data-component', 'IconButton')
  button.setAttribute('data-telemetry-action', 'repo.ruleset_form.delete_option')
  button.setAttribute('aria-labelledby', 'delete-' + event)
  const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  icon.setAttribute('aria-hidden', 'true')
  button.append(icon)

  const tooltip = document.createElement('span')
  tooltip.setAttribute('data-component', 'Tooltip')
  tooltip.setAttribute('aria-hidden', 'true')
  tooltip.id = 'delete-' + event
  tooltip.textContent = 'Delete ' + event

  const input = document.createElement('input')
  input.type = 'hidden'
  input.name = 'allowed_events[]'
  input.value = event

  item.append(label, button, tooltip, input)
  return item
}
const form = (rows = events.map(([event]) => row(event)).join('')) =>
  '<form id="policy" action="' +
  base +
  '/22824" method="post"><div class="Box"><div class="Box-header">' +
  '<div class="Box-title">Allowed events</div><div><button type="button" data-telemetry-action="repo.ruleset_form.toggle_all">Deselect all</button>' +
  '<button type="button" data-telemetry-action="repo.rulesets.open_values_picker">Add events</button></div></div><ul id="selected">' +
  rows +
  '</ul></div>' +
  '<input id="rule-value" type="hidden" name="rule_value" value="workflow_run"><textarea id="source">' +
  raw +
  '</textarea></form>'
const option = (event: string) =>
  '<li role="option" data-id="' +
  event +
  '" source="[object Object]" data-component="ActionList.Item"><div>' +
  '<span data-component="ActionList.Item--DividerContainer"><span data-component="ActionList.Item.Label">' +
  event +
  '</span></span></div></li>'
const picker = () =>
  '<div role="dialog" data-component="AnchoredOverlay" aria-labelledby="event-title" id="picker">' +
  '<h1 data-component="SelectPanel.Title" id="event-title">Add values</h1>' +
  '<ul role="listbox" data-component="ActionList" data-id="item-picker-root-id" data-testid="item-picker-root" ' +
  'aria-multiselectable="true" aria-labelledby="event-title">' +
  events.map(([event]) => option(event)).join('') +
  option('future_event') +
  '</ul></div>'

describe.each([
  { name: '简体', bundle: zhCN, column: 1, deleted: '删除' },
  { name: '繁体', bundle: zhTW, column: 2, deleted: '刪除' }
])('操作策略界面（$name）', locale => {
  let translator: Translator | undefined
  const expected = (event: string) => events.find(([key]) => event === key)![locale.column]
  function start(html: string, path = base + '/22824') {
    history.replaceState(null, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle) })
    translator.start()
    return translator
  }
  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState(null, '', '/')
  })

  it.each([true, false])('企业策略选择器和已选事件使用相同译名，兼容隐藏输入为 %s 并保留同名参与者', hiddenInput => {
    const path = '/enterprises/octo/settings/policies/actions'
    const html =
      '<div class="settingsEditable">' +
      (hiddenInput ? form() : form().replaceAll(/<input type="hidden" name="allowed_events\[\]"[^>]*>/g, '')).replace(base, path) +
      '<ul><li class="Box-row"><span class="wb-break-word" id="actor">workflow_run</span></li></ul></div>' +
      picker()
    const t = start(html, path + '/new')
    for (const [event] of events) {
      expect($('#event-' + event).textContent, event).toBe(expected(event))
      expect($('[role="option"][data-id="' + event + '"]').textContent, event).toBe(expected(event))
      expect($('#delete-' + event).textContent, event).toBe(locale.deleted + (event === 'gollum' ? ' ' : '') + expected(event))
      if (hiddenInput) expect(($('input[value="' + event + '"]') as HTMLInputElement).value).toBe(event)
    }
    expect($('#actor').textContent).toBe('workflow_run')
    expect(($('input[name="rule_value"]') as HTMLInputElement).value).toBe('workflow_run')
    t.stop()
    expect($('#event-workflow_run').textContent).toBe('workflow_run')
    expect($('[data-id="workflow_run"]').textContent).toBe('workflow_run')
  })

  it('企业新建策略兼容无事件标识、数字标识和嵌套选项，只改内置显示文字', () => {
    const html =
      '<h3 data-component="ActionList.GroupHeading">Automation</h3><div data-testid="item-picker-root" role="listbox">' +
      events
        .map(
          ([key], i) =>
            '<div role="option"' + (i % 2 ? ' data-id="' + i + '"' : '') + '><span class="ActionListItem-label">' + key + '</span></div>'
        )
        .join('') +
      '<div role="option" data-id="actor-8">workflow_run</div><div role="option"><code>future_event</code></div></div>' +
      '<div data-testid="event-picker"><div role="menuitemcheckbox"><code>check_run</code></div></div>' +
      '<label><input type="checkbox" name="rule[allowed_events][]" value="deployment"><span><span data-filterable-item-text="">deployment</span></span></label>' +
      '<select name="allowed_events[]"><option value="schedule">schedule</option><option>label</option></select>' +
      '<div data-testid="allowed-events"><div role="option"><code translate="no">workflow_run</code><pre><code>check_run</code></pre></div></div>' +
      '<p>Automation</p><code id="other">workflow_run</code>'
    const t = start(html, '/enterprises/octo/settings/policies/actions/new?target=actions&enforcement=disabled')
    expect($('h3').textContent).toBe(locale.column === 1 ? '自动化' : '自動化')
    expect([...document.querySelectorAll('.ActionListItem-label')].map(item => item.textContent)).toEqual(eventIds.map(expected))
    expect($('[data-id="actor-8"]').textContent).toBe('workflow_run')
    expect($('[role="listbox"] code').textContent).toBe('future_event')
    expect($('[role="menuitemcheckbox"] code').textContent).toBe(expected('check_run'))
    expect($('[data-filterable-item-text]').textContent).toBe(expected('deployment'))
    expect(($('input') as HTMLInputElement).value).toBe('deployment')
    expect($('option[value]').textContent).toBe(expected('schedule'))
    expect(($('select') as HTMLSelectElement).value).toBe('schedule')
    expect($('option:not([value])').textContent).toBe('label')
    expect($('code[translate]').textContent).toBe('workflow_run')
    expect($('pre code').textContent).toBe('check_run')
    expect($('p').textContent).toBe('Automation')
    expect($('#other').textContent).toBe('workflow_run')
    t.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it('企业事件的移除提示兼容仅有动词已汉化的动态内容', () => {
    const path = '/enterprises/octo/settings/policies/actions'
    const t = start(form(row('pull_request_target')).replace(base, path), path + '/new')
    const tooltip = $('#delete-pull_request_target')
    for (const verb of ['Delete', '删除', '刪除']) {
      tooltip.textContent = verb + ' pull_request_target'
      t.flush()
      expect(tooltip.textContent).toBe(locale.deleted + expected('pull_request_target'))
      expect(($('input[name="allowed_events[]"]') as HTMLInputElement).value).toBe('pull_request_target')
    }
    t.stop()
    expect(tooltip.textContent).toBe('刪除 pull_request_target')
  })

  it.each(['repositories/42', 'code/71', 'actions/new'])('企业策略 %s 仅在原生参与者控件内翻译移除提示', section => {
    const path = '/enterprises/octo/settings/policies/' + section
    const tooltip = (key: string, name: string, link = key) =>
      `<button data-telemetry-action="settings.actor_list.remove" aria-labelledby="${link}"></button>` +
      `<span data-component="Tooltip" id="${key}">Delete ${name}</span>`
    const t = start(
      `<form action="${path}">` +
        tooltip('role', 'Enterprise Security Manager') +
        tooltip('custom', 'octo-bot[bot]') +
        tooltip('unlinked', 'octo-bot[bot]', 'other') +
        '</form>' +
        '<p id="outside">Delete octo-bot[bot]</p><div data-component="AnchoredOverlay"><ul role="listbox">' +
        '<li role="option" id="app">GitHub Copilot Android</li><li role="option" id="name">name</li>' +
        '<li role="option" id="org">org</li></ul></div>',
      path
    )
    expect($('#role').textContent).toBe(locale.column === 1 ? '删除企业安全管理员' : '刪除企業安全性管理員')
    expect($('#custom').textContent).toBe(locale.deleted + ' octo-bot[bot]')
    expect($('#unlinked').textContent).toBe('Delete octo-bot[bot]')
    expect($('#outside').textContent).toBe('Delete octo-bot[bot]')
    expect($('#app').textContent).toBe('GitHub Copilot Android 版')
    expect($('#name').textContent).toBe(locale.column === 1 ? '名称' : '名稱')
    expect($('#org').textContent).toBe(locale.column === 1 ? '组织' : '組織')
    $('#custom').textContent = 'Delete Copilot CLI'
    t.flush()
    expect($('#custom').textContent).toBe(locale.deleted + ' Copilot CLI')
    t.stop()
    expect($('#role').textContent).toBe('Delete Enterprise Security Manager')
    expect($('#custom').textContent).toBe('Delete Copilot CLI')
  })

  it('组织策略保留与计数和可见性词条同名的事件标识符', () => {
    const path = '/organizations/octo/settings/actions/rules'
    start('<div class="settingsEditable">' + form(row('label') + row('public')).replace(base, path) + '</div>', path + '/new')
    expect($('#event-label').textContent).toBe('label')
    expect($('#event-public').textContent).toBe('public')
  })

  it('翻译事件选择与移除提示，保留提交值、源码和按钮关联', () => {
    const t = start(form())
    for (const [event] of events) {
      expect($('#event-' + event).textContent, event).toBe(expected(event))
      expect($('#delete-' + event).textContent, event).toBe(locale.deleted + (event === 'gollum' ? ' ' : '') + expected(event))
      const input = $('input[value="' + event + '"]') as HTMLInputElement
      expect(input.value, event).toBe(event)
      expect($('button[aria-labelledby="delete-' + event + '"]').getAttribute('aria-labelledby')).toBe('delete-' + event)
    }
    expect(($('#source') as HTMLTextAreaElement).value).toBe(raw)
    expect(($('#rule-value') as HTMLInputElement).value).toBe('workflow_run')
    t.stop()
    for (const [event] of events) {
      expect($('#event-' + event).textContent, event).toBe(event)
      expect($('#delete-' + event).textContent, event).toBe('Delete ' + event)
    }
  })

  it('延迟打开原生事件选择器后翻译，点击与重绘使用原始事件标识', async () => {
    const t = start(form(''))
    document.body.insertAdjacentHTML('beforeend', picker())
    await settle()
    for (const [event] of events) {
      const item = $('[role="option"][data-id="' + event + '"]')
      expect(item.textContent, event).toBe(expected(event))
      expect(item.getAttribute('data-id'), event).toBe(event)
      expect(item.getAttribute('source'), event).toBe('[object Object]')
    }
    expect($('[data-id="future_event"]').textContent).toBe('future_event')
    $('#picker').addEventListener('click', event => {
      const item = (event.target as Element).closest('[role="option"]')
      if (item) {
        const eventId = item.getAttribute('data-id')
        if (eventId === null) return
        ;($('#rule-value') as HTMLInputElement).value = eventId
        $('#selected').replaceChildren(createRow(eventId))
      }
    })
    const chosen = $('[role="option"][data-id="workflow_run"] [data-component="ActionList.Item.Label"]')
    chosen.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await settle()
    expect(($('#rule-value') as HTMLInputElement).value).toBe('workflow_run')
    expect($('#event-workflow_run').textContent).toBe(expected('workflow_run'))
    for (let index = 0; index < 3; index++) {
      chosen.textContent = 'workflow_run'
      $('#event-workflow_run').textContent = 'workflow_run'
      t.flush()
      expect(chosen.textContent).toBe(expected('workflow_run'))
      expect($('#event-workflow_run').textContent).toBe(expected('workflow_run'))
    }
    const unsafeId = '<img src=x onerror=alert(1)>'
    const unsafeOption = document.createElement('li')
    unsafeOption.setAttribute('role', 'option')
    unsafeOption.setAttribute('data-id', unsafeId)
    unsafeOption.textContent = unsafeId
    $('#picker ul').append(unsafeOption)
    unsafeOption.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(document.getElementById('event-' + unsafeId)?.textContent).toBe(unsafeId)
    expect(document.querySelector('#selected img')).toBeNull()
    expect(($('input[name="allowed_events[]"]') as HTMLInputElement).value).toBe(unsafeId)
  })

  it('事件选择器整块替换与切换语言后持续翻译，停止后恢复原文', async () => {
    const t = start(form() + picker())
    $('#picker').outerHTML = picker()
    await settle()
    expect($('[data-id="workflow_run"]').textContent).toBe(expected('workflow_run'))
    t.setLocale(createMatcher(zhTW), 'zh-TW')
    expect($('#event-workflow_run').textContent).toBe('工作流程執行')
    t.setLocale(createMatcher(zhCN), 'zh-CN')
    expect($('#event-workflow_run').textContent).toBe('工作流运行')
    t.stop()
    expect($('[data-id="workflow_run"]').textContent).toBe('workflow_run')
  })

  it('不翻译代码、用户正文、其他表单以及已知事件之外的标识', () => {
    start(
      '<pre id="code">workflow_run pull_request_target</pre><div class="markdown-body" id="prose">workflow_run</div>' +
        '<span class="wb-break-word" id="ordinary">workflow_run</span>' +
        form(row('future_event')) +
        '<form action="/settings/other"><ul>' +
        row('workflow_run') +
        '</ul></form>'
    )
    expect($('#code').textContent).toBe('workflow_run pull_request_target')
    expect($('#prose').textContent).toBe('workflow_run')
    expect($('#ordinary').textContent).toBe('workflow_run')
    expect($('#event-future_event').textContent).toBe('future_event')
    expect($('#delete-future_event').textContent).toBe('Delete future_event')
    expect($('#event-workflow_run').textContent).toBe('workflow_run')
    expect($('#delete-workflow_run').textContent).toBe('Delete workflow_run')
  })

  it('同一策略表单中与事件同名的参与者不被事件词表修改', () => {
    start(
      form(row('workflow_run')).replace(
        '</form>',
        '<div class="Box"><div class="Box-header"><div class="Box-title">Allowed actors</div></div>' +
          '<ul>' +
          row('create') +
          '</ul></div></form>'
      )
    )
    expect($('#event-workflow_run').textContent).toBe(expected('workflow_run'))
    expect($('#event-create').textContent).toBe('create')
    expect($('#delete-create').textContent).toBe('Delete create')
  })

  it.each(['translate="no"', 'data-gcn-ignore', 'contenteditable="true"', 'class="notranslate"'])('事件标签尊重退出标记 %s', exit => {
    start('<section ' + exit + '>' + form() + picker() + '</section>')
    expect($('#event-workflow_run').textContent).toBe('workflow_run')
    expect($('[data-id="workflow_run"]').textContent).toBe('workflow_run')
  })

  it('缺少策略表单时同型选择面板不汉化事件标识', () => {
    start(picker(), '/setube/miniature-octo-fishstick/settings/other')
    expect($('[data-id="workflow_run"]').textContent).toBe('workflow_run')
  })

  it('策略列表的限制公告、计数与菜单翻译后保留事件代码和导出地址', () => {
    const t = start(
      '<div data-component="Banner"><p id="notice">GitHub restricts <code id="identifier">pull_request_target</code> ' +
        'on public repositories by default. To allow the event trigger, configure an Actions policy.</p></div>' +
        '<h2 id="count">3 actions policies</h2><button aria-label="Policy menu" id="menu"></button>' +
        '<li role="menuitem" data-telemetry-action="repo.rulesets.export" data-component="ActionList.Item">' +
        '<a href="' +
        base +
        '/22824/export"><span data-component="ActionList.Item.Label" id="export">Export policy</span></a></li>',
      base
    )
    expect($('#notice').textContent).toBe(
      locale.column === 1
        ? 'GitHub 默认限制公共存储库中的 pull_request_target 事件。如需允许此事件触发器，请配置操作策略。'
        : 'GitHub 預設限制公開儲存庫中的 pull_request_target 事件。如需允許此事件觸發程序，請設定動作政策。'
    )
    expect($('#identifier').textContent).toBe('pull_request_target')
    expect($('#count').textContent).toBe(locale.column === 1 ? '3 个操作策略' : '3 個動作政策')
    expect($('#menu').getAttribute('aria-label')).toBe(locale.column === 1 ? '策略菜单' : '政策選單')
    expect($('#export').textContent).toBe(locale.column === 1 ? '导出策略' : '匯出政策')
    expect($('#export').closest('a')!.getAttribute('href')).toBe(base + '/22824/export')
    $('#count').textContent = '1 actions policy'
    t.flush()
    expect($('#count').textContent).toBe(locale.column === 1 ? '1 个操作策略' : '1 個動作政策')
    $('#count').textContent = '52 actions policies'
    t.flush()
    expect($('#count').textContent).toBe(locale.column === 1 ? '52 个操作策略' : '52 個動作政策')
    t.stop()
    expect($('#notice').textContent).toBe(
      'GitHub restricts pull_request_target on public repositories by default. To allow the event trigger, configure an Actions policy.'
    )
    expect($('#count').textContent).toBe('52 actions policies')
  })

  it('删除目标的提示保留动态文件路径及输入值', () => {
    const path = '.github/workflows/deploy.yml'
    const nextPath = 'src/[a-z]/部署.yml'
    const t = start(
      form('') +
        '<div><button data-telemetry-action="repo.ruleset_form.delete_target" aria-labelledby="target-delete">' +
        '<svg aria-hidden="true"></svg></button><span data-component="Tooltip" aria-hidden="true" id="target-delete">' +
        'Delete include of ' +
        path +
        '</span></div><input id="path" value="' +
        path +
        '">'
    )
    expect($('#target-delete').textContent).toBe((locale.column === 1 ? '删除包含项 ' : '刪除包含項目 ') + path)
    expect(($('#path') as HTMLInputElement).value).toBe(path)
    $('#target-delete').textContent = 'Delete include of ' + nextPath
    t.flush()
    expect($('#target-delete').textContent).toBe((locale.column === 1 ? '删除包含项 ' : '刪除包含項目 ') + nextPath)
    t.stop()
    expect($('#target-delete').textContent).toBe('Delete include of ' + nextPath)
  })

  it('评估说明兼容间隔差异，历史版本恢复提示支持延迟插入', async () => {
    start(
      '<li data-telemetry-action="repo.ruleset_form.select_enforcement" role="menuitemradio">' +
        '<span data-component="ActionList.Description" id="evaluate">Evaluate this policy to trial policies and view insights</span></li>' +
        '<p id="tight">Evaluate this policy to trial policies and viewinsights</p><div id="history"></div>',
      base + '/22824/history'
    )
    const description = locale.column === 1 ? '评估此策略以试用策略并查看洞察' : '評估此政策以試用政策並檢視深入解析'
    expect($('#evaluate').textContent).toBe(description)
    expect($('#tight').textContent).toBe(description)
    $('#history').innerHTML =
      '<button id="restore" aria-label="Restore the policy to this version">Restore the policy to this version</button>'
    await settle()
    const restored = locale.column === 1 ? '将策略恢复到此版本' : '將政策還原至此版本'
    expect($('#restore').textContent).toBe(restored)
    expect($('#restore').getAttribute('aria-label')).toBe(restored)
  })
})
