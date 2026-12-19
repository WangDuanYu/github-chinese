import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from './helpers'

/** ReactionViewerAnchor 无 reactionContext：Primer label Tooltip 不设置 role。 */
function labelTooltip(hidden: string | null = 'true'): string {
  return (
    '<div role="toolbar" aria-label="Reactions"><button data-component="IconButton" aria-haspopup="true" ' +
    'aria-labelledby="reaction-label" aria-expanded="false"><svg class="octicon octicon-smiley"></svg></button>' +
    '<span id="reaction-label" data-component="Tooltip" popover="auto"' +
    (hidden === null ? '' : ' aria-hidden="' + hidden + '"') +
    '>React</span></div>'
  )
}

/** 原生 Files Changed 评论：正文与 ReactionViewerContainer 是同级，评论嵌在差异单元格内。 */
function diffComment(variant: 'label' | 'description'): string {
  const relation = variant === 'label' ? 'aria-labelledby' : 'aria-describedby'
  const tooltipRole = variant === 'description' ? ' role="tooltip"' : ''
  return (
    '<div class="highlight"><table class="diff-table"><tbody><tr><td data-diff-cell="text" class="diffTextCell__iDACzF" role="gridcell">' +
    '<span class="diffTextInner__YYVuoH" id="diff-code">React</span>' +
    '<div data-testid="review-thread"><div class="ReviewThreadContainer__zrJcUC" id="r4795866084" ' +
    'data-marker-navigation-comment-thread-id="42" data-marker-navigation-comment-id="4795866084">' +
    '<div class="ReviewThreadInnerContainer__cag4y4"><div class="ReviewThreadWrapper__vspFQB">' +
    '<div class="BodyHTMLContainer__vHY_bu"><div class="markdown-body SafeHTMLBox__N9Ecgv" id="comment-prose">React</div>' +
    '<div class="ReactionViewerContainer__sX2VEJ"><div role="toolbar" aria-label="Reactions">' +
    '<button id="reaction-button" data-component="IconButton" aria-haspopup="true" aria-expanded="false" ' +
    relation +
    '="reaction-label"><svg class="octicon octicon-smiley"></svg></button>' +
    '<span id="reaction-label" data-component="Tooltip" aria-hidden="true"' +
    tooltipRole +
    '>React</span></div></div></div></div></div></div></div></td></tr></tbody></table></div>'
  )
}

describe.each([
  { name: '简体', bundle: zhCN, react: '添加反应' },
  { name: '繁体', bundle: zhTW, react: '新增表情回應' }
])('原生反应提示（$name）', locale => {
  let translator: Translator | undefined
  afterEach(() => {
    translator?.stop()
    document.body.replaceChildren()
    history.replaceState(null, '', '/')
  })

  function start(html: string): void {
    history.replaceState(null, '', '/microsoft/vscode/pull/351887/changes/BASE..b43bbadb229f3a680463de273b0ba558afb659c4')
    document.body.innerHTML = html
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle) })
    translator.start()
  }

  it('翻译由按钮标签关联的原生 label 提示，保留普通技术名词', () => {
    start(labelTooltip() + '<p id="technology">React</p><span id="other-tip" data-component="Tooltip" role="tooltip">React</span>')
    expect($('#reaction-label').textContent).toBe(locale.react)
    expect($('#technology').textContent).toBe('React')
    expect($('#other-tip').textContent).toBe('React')
  })

  it.each(['false', null])('翻译实际页面中 aria-hidden=%s 的 label 提示', hidden => {
    start(labelTooltip(hidden))
    expect($('#reaction-label').textContent).toBe(locale.react)
  })

  it('实际差异评论的提示在显示、隐藏及重绘后始终保持译文', async () => {
    // 用户提供的页面实际输出无 role 的 label Tooltip，aria-hidden 为 false。
    // 可见性只是 Primer 的生命周期状态，不是原生表情控件的身份。
    start(diffComment('label').replace('aria-hidden="true"', 'aria-hidden="false" popover="auto"'))
    const label = $('#reaction-label')
    expect(label.textContent).toBe(locale.react)
    for (const hidden of ['true', 'false', 'true', 'false']) {
      label.setAttribute('aria-hidden', hidden)
      label.firstChild!.textContent = 'React'
      await settle()
      expect(label.textContent).toBe(locale.react)
      expect($('#comment-prose').textContent).toBe('React')
      expect($('#diff-code').textContent).toBe('React')
    }
  })

  it('延迟出现的 label 提示可翻译，失去原生按钮标签关联后恢复', async () => {
    start('<main id="container"></main>')
    $('#container').innerHTML = labelTooltip()
    await settle()
    expect($('#reaction-label').textContent).toBe(locale.react)
    document.querySelector('button')!.removeAttribute('aria-labelledby')
    await settle()
    expect($('#reaction-label').textContent).toBe('React')
  })

  it('反应菜单连续打开和关闭后，原生 label 提示保持翻译', async () => {
    start(labelTooltip())
    const button = document.querySelector('button')!
    // 官方 ReactionViewer / Primer 的点击只切换 aria-expanded，并把菜单放到 portal。
    // 此结构另经原生 Chrome 装载官方组件进行点击、Escape 与选择表情验证。
    button.addEventListener('click', () => {
      const open = button.getAttribute('aria-expanded') !== 'true'
      button.setAttribute('aria-expanded', String(open))
      document.querySelector('#reaction-menu')?.remove()
      if (open)
        document.body.insertAdjacentHTML(
          'beforeend',
          '<div id="reaction-menu" role="menu"><button role="menuitemcheckbox">👍</button></div>'
        )
    })

    for (let index = 0; index < 5; index++) {
      button.click()
      await settle()
      expect(button.getAttribute('aria-expanded')).toBe('true')
      expect($('#reaction-label').textContent).toBe(locale.react)
      button.click()
      await settle()
      expect(button.getAttribute('aria-expanded')).toBe('false')
      expect($('#reaction-label').textContent).toBe(locale.react)
    }
  })

  it('表情操作触发组件重绘并写回英文时重新翻译 label 提示', async () => {
    start(labelTooltip())
    const button = document.querySelector('button')!
    button.addEventListener('click', () => {
      // 只替换提示的文本节点，保留按钮关联与 React 拥有的元素。
      $('#reaction-label').replaceChildren(document.createTextNode('React'))
    })

    for (let index = 0; index < 5; index++) {
      button.click()
      await settle()
      expect($('#reaction-label').textContent).toBe(locale.react)
    }
  })

  it('不放行代码或 Markdown 正文中的相同提示结构', () => {
    start('<div class="markdown-body">' + labelTooltip() + '</div><pre id="source">React</pre>')
    expect($('#reaction-label').textContent).toBe('React')
    expect($('#source').textContent).toBe('React')
  })

  it.each(['label', 'description'] as const)('差异评论的 %s 提示越过差异外壳，正文与技术名词继续保留', variant => {
    start(diffComment(variant))
    expect($('#reaction-label').textContent).toBe(locale.react)
    expect($('#comment-prose').textContent).toBe('React')
    expect($('#diff-code').textContent).toBe('React')
  })

  it.each(['label', 'description'] as const)('代码表格外壳里的原生评论 %s 提示仍只处理固定按钮', variant => {
    start('<div class="js-file-line-container">' + diffComment(variant) + '</div>')
    expect($('#reaction-label').textContent).toBe(locale.react)
    expect($('#comment-prose').textContent).toBe('React')
    expect($('#diff-code').textContent).toBe('React')
  })

  it.each(['translate="no"', 'data-gcn-ignore', 'contenteditable="true"', 'class="notranslate"'])('差异原生提示尊重显式退出 %s', exit => {
    start('<section ' + exit + '>' + diffComment('description') + '</section>')
    expect($('#reaction-label').textContent).toBe('React')
  })

  it.each(['markdown-body', 'blob-code', 'blob-code-inner', 'react-code-text'])(
    '用户正文或纯代码 %s 中仿造的评论提示仍保留',
    protectedClass => {
      start('<div class="' + protectedClass + '">' + diffComment('description') + '</div>')
      expect($('#reaction-label').textContent).toBe('React')
    }
  )

  it.each(['label', 'description'] as const)('晚插入的差异评论 %s 提示在点击、重绘及关联失效后正确翻译和还原', async variant => {
    start('<main id="container"></main>')
    $('#container').innerHTML = diffComment(variant)
    await settle()
    expect($('#reaction-label').textContent).toBe(locale.react)
    const button = $('#reaction-button') as HTMLButtonElement
    button.addEventListener('click', () => {
      button.setAttribute('aria-expanded', String(button.getAttribute('aria-expanded') !== 'true'))
      $('#reaction-label').replaceChildren(document.createTextNode('React'))
    })
    for (let index = 0; index < 5; index++) {
      button.click()
      await settle()
      expect($('#reaction-label').textContent).toBe(locale.react)
      expect($('#comment-prose').textContent).toBe('React')
    }
    button.removeAttribute(variant === 'label' ? 'aria-labelledby' : 'aria-describedby')
    await settle()
    expect($('#reaction-label').textContent).toBe('React')
  })

  it('评论身份标记失效后恢复，再次成为原生控件时重译', async () => {
    start(diffComment('description'))
    const comment = document.querySelector('[data-marker-navigation-comment-id]')!
    comment.removeAttribute('data-marker-navigation-comment-id')
    await settle()
    expect($('#reaction-label').textContent).toBe('React')
    comment.setAttribute('data-marker-navigation-comment-id', '4795866084')
    await settle()
    expect($('#reaction-label').textContent).toBe(locale.react)
  })

  it('更换词典与停用后保留原生节点并还原英文', () => {
    start(diffComment('description'))
    const label = $('#reaction-label')
    translator!.setMatcher(createMatcher(locale.name === '简体' ? zhTW : zhCN))
    expect(label.textContent).toBe(locale.name === '简体' ? '新增表情回應' : '添加反应')
    expect($('#reaction-label')).toBe(label)
    translator!.stop()
    expect(label.textContent).toBe('React')
    expect($('#comment-prose').textContent).toBe('React')
    expect($('#diff-code').textContent).toBe('React')
  })
})
