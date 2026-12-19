import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

// StatusBadgeDialog.tsx: native Select.Option has an explicit event value; its surrounding
// region also contains the badge preview and the read-only Markdown generated from that value.
const events = [
  ['branch_protection_rule', '分支保护规则', '分支保護規則'],
  ['check_run', '检查运行', '檢查執行'],
  ['check_suite', '检查套件', '檢查套件'],
  ['create', '创建', '建立'],
  ['delete', '删除', '刪除'],
  ['discussion', '讨论', '討論'],
  ['discussion_comment', '讨论评论', '討論留言'],
  ['deployment_status', '部署状态', '部署狀態'],
  ['deployment', '部署', '部署'],
  ['gollum', 'Wiki 更新', 'Wiki 更新'],
  ['issue_comment', '议题评论', '議題留言'],
  ['issues', '议题', '議題'],
  ['merge_group', '合并组', '合併群組'],
  ['milestone', '里程碑', '里程碑'],
  ['page_build', '页面构建', '頁面建置'],
  ['project_card', '项目卡片', '專案卡片'],
  ['project_column', '项目列', '專案欄'],
  ['project', '项目', '專案'],
  ['public', '存储库设为公共', '儲存庫設為公開'],
  ['pull_request_review_comment', '拉取请求审查评论', '提取要求審查留言'],
  ['pull_request_review', '拉取请求审查', '提取要求審查'],
  ['pull_request', '拉取请求', '提取要求'],
  ['push', '推送', '推送'],
  ['registry_package', '注册表软件包', '登錄庫套件'],
  ['release', '发行版', '發行版本'],
  ['repository_dispatch', '存储库调度', '儲存庫調度'],
  ['status', '状态', '狀態'],
  ['watch', '星标', '加星號'],
  ['workflow_dispatch', '手动调度', '手動調度'],
  ['workflow_run', '工作流运行', '工作流程執行'],
  ['schedule', '计划', '排程'],
  ['pull_request_target', '拉取请求目标', '提取要求目標']
] as const
const base = 'https://github.com/lanedirt/OGameX/actions/workflows/pr-preview.yml'
const markdown = (event: string) => '[![PR Preview](' + base + '/badge.svg?event=' + event + ')](' + base + ')'
const option = (event: string) => '<option data-component="Select.Option" value="' + event + '">' + event + '</option>'
const content = () =>
  '<div role="region" aria-label="Status badge configuration"><div class="Content__jQRfxE">' +
  '<div class="BadgePreview__SVd15Z"><a href="' +
  base +
  '"><img id=badge src="' +
  base +
  '/badge.svg?event=pull_request_target"></a></div>' +
  '<div data-component="FormControl"><label for=events>Event</label><select id=events data-component="Select"><option value="">Default</option>' +
  events.map(([event]) => option(event)).join('') +
  option('future_event') +
  '</select></div><div class="MarkdownControl__CZmjyI"><textarea readonly id=markdown>' +
  markdown('pull_request_target') +
  '</textarea></div></div></div>'
const dialog = () => '<div role="dialog" data-component="Dialog">' + content() + '</div>'

// Captured at /lanedirt/OGameX/actions/runs/46387264973/workflow on 2026-12-04.
// The classic control replaces the entire remote GET form after each autosubmit.
const classicForm = (event = 'pull_request_target') =>
  '<form data-target="actions-status-badge-form.form" data-replace-remote-form="true" data-turbo="false" action="' +
  base +
  '/badge" method="get"><a href="' +
  base +
  '"><img id=badge src="' +
  base +
  '/badge.svg?event=' +
  event +
  '" alt="Workflow status badge"></a>' +
  '<label for=events>Event</label><select id=events class="form-select width-full" name="event" data-autosubmit value="' +
  event +
  '"><option value="">Default</option>' +
  events.map(([key]) => '<option value="' + key + '"' + (key === event ? ' selected' : '') + '>' + key + '</option>').join('') +
  '</select><textarea aria-label="Markdown for the workflow status badge" readonly id="badge-markdown">' +
  markdown(event) +
  '</textarea><clipboard-copy for="badge-markdown">Copy</clipboard-copy></form>'
const classicDialog = () =>
  '<dialog id="create-status-badge"><actions-status-badge-form><div data-replace-remote-form-target>' +
  classicForm() +
  '</div></actions-status-badge-form></dialog>'

describe.each([
  { name: '简体', bundle: zhCN, column: 1 },
  { name: '繁体', bundle: zhTW, column: 2 }
])('状态徽章事件选项（$name）', locale => {
  let translator: Translator | undefined
  function start(html = dialog()) {
    history.replaceState({}, '', '/lanedirt/OGameX/actions/runs/46387264973/workflow')
    document.body.innerHTML = html
    const select = document.getElementById('events') as HTMLSelectElement | null
    if (select) select.value = 'pull_request_target'
    translator = createTranslator({ matcher: createMatcher(locale.bundle), host: window })
    translator.start()
    return translator
  }
  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  it('翻译全部事件显示名称，保留选项值、已选值、徽章地址和 Markdown', () => {
    const t = start()
    const select = document.getElementById('events') as HTMLSelectElement
    events.forEach(([event, cn, tw]) => {
      const node = select.querySelector('option[value="' + event + '"]') as HTMLOptionElement
      expect(node.textContent, event).toBe(locale.column === 1 ? cn : tw)
      expect(node.value, event).toBe(event)
      expect(node.getAttribute('value'), event).toBe(event)
    })
    expect(select.value).toBe('pull_request_target')
    expect(select.querySelector('option[value="future_event"]')?.textContent).toBe('future_event')
    expect((document.getElementById('badge') as HTMLImageElement).src).toBe(base + '/badge.svg?event=pull_request_target')
    expect((document.getElementById('markdown') as HTMLTextAreaElement).value).toBe(markdown('pull_request_target'))
    t.stop()
    events.forEach(([event]) => expect(select.querySelector('option[value="' + event + '"]')?.textContent).toBe(event))
    expect(select.value).toBe('pull_request_target')
  })

  it('切换事件时仍按原始机器值生成链接和复制内容，异步重绘后名称保持汉化', () => {
    const t = start()
    const select = document.getElementById('events') as HTMLSelectElement
    const output = document.getElementById('markdown') as HTMLTextAreaElement
    const image = document.getElementById('badge') as HTMLImageElement
    select.addEventListener('change', () => {
      const badgeUrl = new URL(base + '/badge.svg')
      badgeUrl.searchParams.set('event', select.value)
      image.src = badgeUrl.href
      output.value = markdown(select.value)
    })
    for (const event of ['push', 'pull_request_review_comment', 'workflow_dispatch']) {
      select.value = event
      select.dispatchEvent(new Event('change'))
      select.querySelector('option[value="' + event + '"]')!.textContent = event
      t.flush()
      expect(select.value).toBe(event)
      expect(image.src).toBe(base + '/badge.svg?event=' + event)
      expect(output.value).toBe(markdown(event))
      const expected = events.find(([key]) => key === event)!
      expect(select.selectedOptions[0]!.textContent).toBe(expected[locale.column])
    }
  })

  it('延迟打开弹窗后再翻译；其他表单、源码、用户正文及没有显式值的选项保留原文', () => {
    const t = start(
      '<pre id=code>branch_protection_rule</pre><div class=markdown-body id=prose>pull_request_target</div>' +
        '<select id=unrelated><option value="branch_protection_rule">branch_protection_rule</option></select>'
    )
    document.body.insertAdjacentHTML('beforeend', dialog())
    const select = document.getElementById('events') as HTMLSelectElement
    select.insertAdjacentHTML('beforeend', '<option data-component="Select.Option" id=implicit>pull_request_target</option>')
    t.flush()
    expect(select.querySelector('option[value="branch_protection_rule"]')?.textContent).toBe(
      locale.column === 1 ? '分支保护规则' : '分支保護規則'
    )
    expect(document.getElementById('code')?.textContent).toBe('branch_protection_rule')
    expect(document.getElementById('prose')?.textContent).toBe('pull_request_target')
    expect(document.getElementById('unrelated')?.textContent).toBe('branch_protection_rule')
    expect((document.getElementById('implicit') as HTMLOptionElement).value).toBe('pull_request_target')
  })

  it('现场经典弹窗的事件名称可译，GET 表单及 clipboard-copy 仍使用原始机器值', () => {
    const t = start(classicDialog())
    const select = document.getElementById('events') as HTMLSelectElement
    const form = select.form!
    events.forEach(([event, cn, tw]) => {
      const node = select.querySelector('option[value="' + event + '"]') as HTMLOptionElement
      expect(node.textContent, event).toBe(locale.column === 1 ? cn : tw)
      expect(node.value, event).toBe(event)
      select.value = event
      expect(new FormData(form).get('event')).toBe(event)
    })
    expect(form.method).toBe('get')
    expect(form.action).toBe(base + '/badge')
    expect((document.getElementById('badge-markdown') as HTMLTextAreaElement).value).toBe(markdown('pull_request_target'))
    expect(document.querySelector('clipboard-copy')?.getAttribute('for')).toBe('badge-markdown')
    t.stop()
    events.forEach(([event]) => expect(select.querySelector('option[value="' + event + '"]')?.textContent).toBe(event))
  })

  it('经典弹窗自动提交后替换整个表单，仍译新选项并保留新事件的 Markdown', () => {
    const t = start(classicDialog())
    const target = document.querySelector('[data-replace-remote-form-target]')!
    for (const event of ['push', 'pull_request_review_comment', 'workflow_dispatch']) {
      target.innerHTML = classicForm(event)
      const select = document.getElementById('events') as HTMLSelectElement
      // Match Chromium's parsed selected attribute; happy-dom currently chooses the wrong option.
      select.value = event
      t.flush()
      const expected = events.find(([key]) => key === event)!
      expect(select.selectedOptions[0]!.textContent).toBe(expected[locale.column])
      expect(select.value).toBe(event)
      expect(select.getAttribute('value')).toBe(event)
      expect(new FormData(select.form!).get('event')).toBe(event)
      expect((document.getElementById('badge') as HTMLImageElement).src).toBe(base + '/badge.svg?event=' + event)
      expect((document.getElementById('badge-markdown') as HTMLTextAreaElement).value).toBe(markdown(event))
    }
  })

  it('移动端的懒加载经典弹窗同样翻译事件名称', () => {
    const t = start('<dialog id="create-status-badge-mobile"><include-fragment></include-fragment></dialog>')
    document.querySelector('include-fragment')!.outerHTML =
      '<actions-status-badge-form><div data-replace-remote-form-target>' + classicForm() + '</div></actions-status-badge-form>'
    t.flush()
    const select = document.getElementById('events') as HTMLSelectElement
    expect(select.querySelector('option[value="branch_protection_rule"]')?.textContent).toBe(
      locale.column === 1 ? '分支保护规则' : '分支保護規則'
    )
    expect(select.querySelector('option[value="pull_request_target"]')?.getAttribute('value')).toBe('pull_request_target')
  })
})
