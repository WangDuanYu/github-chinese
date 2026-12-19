import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const SCOPE = ['common', 'repository', 'pulls'] as const
const ROUTE = '/octo-org/hello-world/pull/1?panel=timeline'
const OFFICIAL_LOADING = 'Checking whether “works on my machine” applies here…'
const LOCALES = [
  {
    name: '简体',
    bundle: zhCN,
    loading: '正在检查“在我机器上能运行”是否适用于此',
    unresolved: ' 条未解决的评论',
    expand: '。展开评论',
    collapse: '。折叠评论',
    comments: ' 条评论'
  },
  {
    name: '繁体',
    bundle: zhTW,
    loading: '正在檢查「在我的電腦上可以執行」是否適用於此',
    unresolved: ' 則未解決的留言',
    expand: '。展開留言',
    collapse: '。摺疊留言',
    comments: ' 則留言'
  }
] as const

// GitHub comments-progress-open 按钮的同级 Tooltip，可见文字与无障碍名称分别匹配。
function commentProgress(count = '1', plural = ''): string {
  const source = count + ' open comment' + plural
  return (
    '<div data-testid="multicolor-progress-bar" class="Bar__sample">' +
    '<button id="open-button" class="Segment__sample" data-telemetry-action="pull_requests.activity.view_unresolved_comments" data-testid="comments-progress-open" aria-expanded="false" type="button" aria-labelledby="open-tooltip"></button>' +
    '<span id="open-tooltip" class="prc-TooltipV2-Tooltip-sample" data-component="Tooltip" aria-label="' +
    source +
    '. Expand comments" aria-hidden="true" popover="auto">' +
    source +
    '</span></div>'
  )
}

function reviewSummary(count = '4', plural = 's'): string {
  return (
    '<a id="review" class="fgColor-default text-semibold" data-component="Link" data-inline="true" href="/octo-org/hello-world/pull/1#pullrequestreview-123">reviewed these changes <span id="review-count" class="fgColor-muted">(' +
    count +
    ' comment' +
    plural +
    ')</span></a>'
  )
}

describe.each(LOCALES)('PR 评论与加载提示跟进（$name）', locale => {
  const matcher = createMatcher(locale.bundle)
  let translator: Translator | undefined
  const get = (id: string): HTMLElement => document.getElementById(id)!

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
    history.replaceState({}, '', '/')
  })

  function start(): void {
    history.replaceState({}, '', ROUTE)
    translator = createTranslator({ matcher, host: window, resolvePages: () => detectPages(new URL(location.href)) })
    translator.start()
  }

  it.each([
    ['“', '”'],
    ['“', '“'],
    ['"', '"'],
    ['”', '”'],
    ["'", "'"],
    ['‘', '’']
  ])('完整加载提示支持引号 %s %s 与实际省略号', (left, right) => {
    for (const dots of ['..', '...', '…']) {
      expect(matcher.translate('Checking whether ' + left + 'works on my machine' + right + ' applies here' + dots, SCOPE)).toBe(
        locale.loading + dots
      )
    }
  })

  it.each([
    ['1 open comment', '1'],
    ['4 open comments', '4'],
    ['1,234 open comments', '1,234']
  ])('翻译未解决计数 %s 及展开、折叠的完整无障碍名称', (source, count) => {
    expect(matcher.translate(source, SCOPE)).toBe(count + locale.unresolved)
    expect(matcher.translate(source + '. Expand comments', SCOPE)).toBe(count + locale.unresolved + locale.expand)
    expect(matcher.translate(source + '. Collapse comments', SCOPE)).toBe(count + locale.unresolved + locale.collapse)
  })

  it.each([
    ['(1 comment)', '1'],
    ['(4 comments)', '4'],
    ['(1,234 comments)', '1,234']
  ])('翻译审查摘要计数 %s', (source, count) => {
    expect(matcher.translate(source, SCOPE)).toBe('（' + count + locale.comments + '）')
  })

  it.each([
    'Checking whether works on my machine applies here...',
    'Checking whether “works on your machine” applies here…',
    'Checking whether “works on my machine” applies here',
    'works on my machine',
    'many open comments',
    '1 open comment thread',
    '1 open comment. Expand checks',
    '(comments)',
    '(4 comment threads)'
  ])('不匹配任意生成内容或不完整句子 %s', source => {
    expect(matcher.translate(source, SCOPE)).toBeUndefined()
  })

  it('真实原生 Tooltip 的可见文字和无障碍名称译出，节点与关联保持不变，停止后恢复', () => {
    document.body.innerHTML =
      '<main>' +
      commentProgress() +
      reviewSummary() +
      '<div aria-live="polite"><span id="loading">' +
      OFFICIAL_LOADING +
      '</span></div></main>'
    const before = document.body.innerHTML
    const elements = [...document.querySelectorAll('*')]
    const tooltipText = get('open-tooltip').firstChild
    const reviewText = get('review-count').firstChild
    start()
    expect(get('open-tooltip').textContent).toBe('1' + locale.unresolved)
    expect(get('open-tooltip').getAttribute('aria-label')).toBe('1' + locale.unresolved + locale.expand)
    expect(get('open-button').getAttribute('aria-labelledby')).toBe('open-tooltip')
    expect(get('review-count').textContent).toBe('（4' + locale.comments + '）')
    expect(get('review').getAttribute('href')).toBe('/octo-org/hello-world/pull/1#pullrequestreview-123')
    expect(get('loading').textContent).toBe(locale.loading + '…')
    expect(get('open-tooltip').firstChild).toBe(tooltipText)
    expect(get('review-count').firstChild).toBe(reviewText)
    expect([...document.querySelectorAll('*')]).toEqual(elements)
    translator!.stop()
    expect(document.body.innerHTML).toBe(before)
  })

  it('动态加载与同一文本节点从单数切换为复数后继续翻译', () => {
    document.body.innerHTML = '<main id="main"></main>'
    start()
    get('main').innerHTML = commentProgress() + reviewSummary('1', '')
    translator!.flush()
    const tooltip = get('open-tooltip')
    tooltip.firstChild!.textContent = '4 open comments'
    tooltip.setAttribute('aria-label', '4 open comments. Collapse comments')
    get('review-count').firstChild!.textContent = '(4 comments)'
    translator!.flush()
    expect(tooltip.textContent).toBe('4' + locale.unresolved)
    expect(tooltip.getAttribute('aria-label')).toBe('4' + locale.unresolved + locale.collapse)
    expect(get('review-count').textContent).toBe('（4' + locale.comments + '）')
  })

  it('同样文案在用户 Markdown、代码与显式忽略区域内保持原文', () => {
    document.body.innerHTML =
      '<main><div class="markdown-body" id="user">' +
      commentProgress() +
      reviewSummary() +
      '<p id="prose">' +
      OFFICIAL_LOADING +
      '</p></div><pre id="code">1 open comment</pre>' +
      '<div id="ignored" translate="no">(4 comments)</div></main>'
    const before = document.body.innerHTML
    start()
    expect(document.body.innerHTML).toBe(before)
  })
})
