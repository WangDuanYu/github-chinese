// @vitest-environment-options { "url": "https://github.com/octocat/hello-world/issues/16" }
import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import type { LocaleBundle } from '../../../src/core/types'
import { zhCN } from '../../../src/locales/zh-CN/index'
import { zhTW } from '../../../src/locales/zh-TW/index'
import { $, settle } from './helpers'

// 2026-12-01 实际议题侧栏 / 子议题弹窗的结构，省略图标路径和样式。
const typeOption = (name: string, id: string): string =>
  `<li role="option" data-id="IT_${id}" aria-selected="false" data-component="ActionList.Item">` +
  '<div data-component="ActionList.LeadingVisual"><div class="issueTypeColorIndicator__E5j3OD"></div></div>' +
  '<span data-component="ActionList.Item--DividerContainer"><div data-description-variant="block">' +
  `<span data-component="ActionList.Item.Label" id="${id}">${name}</span>` +
  '<span data-component="ActionList.Description">A specific piece of work</span></div></span></li>'

const selected = (kind: 'labels' | 'type', name: string, id: string, labelCount = 2): string =>
  `<button type="button" data-component="Button" data-id="original-${id}"><span data-component="text">` +
  '<div class="pickerContentContainer__14MPA8">' +
  `<div class="pickerLabelText__77O9Qz">${kind === 'labels' ? 'Labels' : 'Issue type'}</div>` +
  `<div class="leadingIconContainer__oLy1O3"><div class="${kind === 'labels' ? 'labelDotsContainer__ZoDpas' : 'issueTypeDot__93cmVB'}">` +
  (kind === 'labels' ? '<div class="labelDot__-9Ax-E"></div>'.repeat(Math.min(labelCount, 2)) : '') +
  '</div></div>' +
  `<div class="title__tddXS3"><div class="prc-Truncate-Truncate-2G1eo" title="${name}" id="${id}">` +
  (kind === 'labels' ? `<span data-component="Text">${name}</span>` : name) +
  '</div></div></div></span></button>'

let translator: Translator | undefined

function start(html: string, bundle: LocaleBundle = zhCN): Translator {
  document.body.innerHTML = html
  translator = createTranslator({ matcher: createMatcher(bundle), host: window, resolvePages: () => ['common', 'repository', 'issues'] })
  translator.start()
  return translator
}

afterEach(() => {
  translator?.stop()
  translator = undefined
  document.body.innerHTML = ''
})

describe.each([
  { locale: '简体', bundle: zhCN, types: ['任务', '缺陷', '功能'], summary: '无效, 改进, 8+', mixed: '无效, scope: vapor, 8+' },
  { locale: '繁体', bundle: zhTW, types: ['任務', '錯誤', '功能'], summary: '無效, 改進, 8+', mixed: '無效, scope: vapor, 8+' }
])('真实议题元数据选择器（$locale）', ({ bundle, types, summary, mixed }) => {
  it('翻译类型菜单及已选类型，保留类型 ID、表单值和自定义名称；停止后还原', () => {
    const originals = ['Task', 'Bug', 'Feature', 'Epic', 'bug']
    const t = start(
      '<div role="dialog"><ul role="listbox" data-testid="item-picker-root">' +
        originals.map((name, i) => typeOption(name, `type-${i}`)).join('') +
        '</ul>' +
        selected('type', 'Task', 'selected-type') +
        '<input type="hidden" value="Task" name="issue[type]"></div>',
      bundle
    )
    types.forEach((name, i) => expect($(`#type-${i}`).textContent).toBe(name))
    expect($('#selected-type').textContent).toBe(types[0])
    expect($('#selected-type').getAttribute('title')).toBe(types[0])
    expect($('#type-3').textContent).toBe('Epic')
    expect($('#type-4').textContent).toBe('bug')
    expect($('#type-0').closest('li')?.getAttribute('data-id')).toBe('IT_type-0')
    expect($('#type-0').closest('li')?.getAttribute('aria-selected')).toBe('false')
    expect(document.querySelector('input')?.value).toBe('Task')
    t.stop()
    originals.forEach((name, i) => expect($(`#type-${i}`).textContent).toBe(name))
    expect($('#selected-type').getAttribute('title')).toBe('Task')
  })

  it('翻译子议题多个标签的摘要与原生悬浮提示，保留数量和自定义标签', () => {
    const t = start(
      '<div role="dialog">' +
        selected('labels', 'invalid, enhancement, 8+', 'summary') +
        selected('labels', 'invalid, scope: vapor, 8+', 'mixed') +
        selected('labels', 'scope: vapor, Epic, 8+', 'custom') +
        '</div>' +
        '<span class="IssueLabel" id="single-label">invalid, enhancement, 8+</span>',
      bundle
    )
    expect($('#summary').textContent).toBe(summary)
    expect($('#summary').getAttribute('title')).toBe(summary)
    expect($('#mixed').textContent).toBe(mixed)
    expect($('#mixed').getAttribute('title')).toBe(mixed)
    expect($('#custom').textContent).toBe('scope: vapor, Epic, 8+')
    expect($('#custom').getAttribute('title')).toBe('scope: vapor, Epic, 8+')
    // 普通单标签即使含逗号，也不允许按摘要拆开。
    expect($('#single-label').textContent).toBe('invalid, enhancement, 8+')
    expect($('#summary').closest('button')?.getAttribute('data-id')).toBe('original-summary')
    t.stop()
    expect($('#summary').textContent).toBe('invalid, enhancement, 8+')
    expect($('#summary').getAttribute('title')).toBe('invalid, enhancement, 8+')
    expect($('#mixed').textContent).toBe('invalid, scope: vapor, 8+')
  })

  it('后插入弹窗、React 替换名称元素和改写 title 后继续翻译', async () => {
    const t = start('<div id="portal"></div>', bundle)
    $('#portal').innerHTML =
      '<div role="dialog">' + selected('labels', 'invalid, enhancement, 8+', 'summary') + typeOption('Task', 'type') + '</div>'
    await settle()
    expect($('#summary').textContent).toBe(summary)
    expect($('#type').textContent).toBe(types[0])
    $('#summary').innerHTML = '<span data-component="Text">invalid, scope: vapor, 8+</span>'
    $('#summary').setAttribute('title', 'invalid, scope: vapor, 8+')
    $('#type').textContent = 'Feature'
    await settle()
    expect($('#summary').textContent).toBe(mixed)
    expect($('#summary').getAttribute('title')).toBe(mixed)
    expect($('#type').textContent).toBe(types[2])
    // 只改变 title 也要重译，随后改成自定义名称时保留新原文。
    $('#summary').setAttribute('title', 'invalid, enhancement, 8+')
    await settle()
    expect($('#summary').getAttribute('title')).toBe(summary)
    $('#summary').textContent = 'scope: vapor'
    $('#summary').setAttribute('title', 'scope: vapor')
    await settle()
    expect($('#summary').textContent).toBe('scope: vapor')
    expect($('#summary').getAttribute('title')).toBe('scope: vapor')
    t.stop()
    expect($('#type').textContent).toBe('Feature')
    expect($('#summary').getAttribute('title')).toBe('scope: vapor')
  })

  it('单个标签仍整名匹配，含逗号的自定义名称在按钮和 title 中都保持原文', () => {
    const custom = 'scope: release, enhancement'
    const t = start(selected('labels', custom, 'single-custom', 1) + selected('labels', 'enhancement', 'single-default', 1), bundle)
    expect($('#single-custom').textContent).toBe(custom)
    expect($('#single-custom').getAttribute('title')).toBe(custom)
    expect($('#single-default').textContent).toBe(summary.split(', ')[1])
    expect($('#single-default').getAttribute('title')).toBe(summary.split(', ')[1])
    t.stop()
    expect($('#single-default').textContent).toBe('enhancement')
    expect($('#single-default').getAttribute('title')).toBe('enhancement')
  })

  it('用户正文、退出标记、无类型 ID 的其他菜单不进入名称翻译流程', () => {
    const html = typeOption('Task', 'protected-type') + selected('labels', 'invalid, enhancement, 8+', 'protected-labels')
    start(
      '<div class="markdown-body">' +
        html +
        '</div><ul role="listbox"><li role="option" data-id="LA_custom">' +
        '<span data-component="ActionList.Item.Label" id="other-option">Task</span></li></ul>' +
        '<div translate="no">' +
        selected('type', 'Task', 'no-type') +
        '</div>',
      bundle
    )
    expect($('#protected-type').textContent).toBe('Task')
    expect($('#protected-labels').textContent).toBe('invalid, enhancement, 8+')
    expect($('#protected-labels').getAttribute('title')).toBe('invalid, enhancement, 8+')
    expect($('#other-option').textContent).toBe('Task')
    expect($('#no-type').textContent).toBe('Task')
  })
})
