import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { $, settle } from './helpers'

const workflowPath = '/setube/github-chinese/actions/runs/46387264973/workflow'
const changesPath = '/setube/github-chinese/pull/41/changes/BASE..abcdef'
const annotationSource = 'Check warning on line 1 in .github/workflows/pr-preview.yml'
const annotationTranslation = '检查警告位于 .github/workflows/pr-preview.yml 第 1 行'

function workflowAnnotation(): string {
  return (
    '<table class="js-file-line-container"><tbody><tr class="js-inline-annotations"><td>' +
    '<div class="check-annotation"><p><span id="native-label" class="color-fg-muted d-inline-block">' +
    annotationSource +
    '</span></p></div></td></tr></tbody></table>'
  )
}

function diffReaction(): string {
  return (
    '<div class="highlight"><table class="diff-table"><tbody><tr><td>' +
    '<div class="ReviewThreadContainer__native" data-marker-navigation-comment-id="4795866084" ' +
    'data-marker-navigation-comment-thread-id="42"><div class="ReactionViewerContainer__native">' +
    '<div role="toolbar"><button id="native-button" data-component="IconButton" aria-haspopup="true" ' +
    'aria-labelledby="native-label" aria-label="Add reaction"><svg class="octicon-smiley"></svg></button>' +
    '<span id="native-label" data-component="Tooltip" aria-hidden="true">React</span>' +
    '</div></div></div></td></tr></tbody></table></div>'
  )
}

describe('原生标签的软导航保留', () => {
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState(null, '', '/')
  })

  function start(path: string, html: string): Translator {
    history.replaceState(null, '', path)
    document.body.innerHTML = html + '<div id="spinner"></div>'
    translator = createTranslator({ host: window, matcher: createMatcher(zhCN), translateTime: false })
    translator.start()
    return translator
  }

  async function navigateWhileOldScreenRemains(t: Translator, path: string): Promise<void> {
    t.beginNavigation()
    history.replaceState(null, '', path)
    t.checkLocation()
    // Turbo / React 换屏期间会先插入加载提示，旧界面仍留在文档中。
    $('#spinner').insertAdjacentHTML('beforeend', '<span role="status">Loading...</span>')
    await settle()
  }

  it('Actions workflow 切到仪表板时旧屏保持中文，导航结束后还原失效标签', async () => {
    const t = start(workflowPath, workflowAnnotation())
    expect($('#native-label').textContent).toBe(annotationTranslation)
    await navigateWhileOldScreenRemains(t, '/dashboard')
    expect($('#native-label').textContent).toBe(annotationTranslation)
    t.endNavigation()
    expect($('#native-label').textContent).toBe(annotationSource)
  })

  it('PR changes 切到仪表板时保留提示与按钮名称，导航结束后都还原', async () => {
    const t = start(changesPath, diffReaction())
    expect($('#native-label').textContent).toBe('添加反应')
    expect($('#native-button').getAttribute('aria-label')).toBe('添加反应')
    await navigateWhileOldScreenRemains(t, '/dashboard')
    expect($('#native-label').textContent).toBe('添加反应')
    expect($('#native-button').getAttribute('aria-label')).toBe('添加反应')
    t.endNavigation()
    expect($('#native-label').textContent).toBe('React')
    expect($('#native-button').getAttribute('aria-label')).toBe('Add reaction')
  })

  it('Actions 页面类型相同的 workflow 到 job 导航也保留旧屏，结束后按新路径还原', async () => {
    const t = start(workflowPath, workflowAnnotation())
    const originalPages = t.pages.join('|')
    expect($('#native-label').textContent).toBe(annotationTranslation)
    await navigateWhileOldScreenRemains(t, '/setube/github-chinese/actions/runs/46387264973/job/142397682903')
    expect(t.pages.join('|')).toBe(originalPages)
    expect($('#native-label').textContent).toBe(annotationTranslation)
    t.endNavigation()
    expect($('#native-label').textContent).toBe(annotationSource)
  })
})
