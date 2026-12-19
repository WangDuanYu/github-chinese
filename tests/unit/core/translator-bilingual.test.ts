// @vitest-environment-options { "url": "https://github.com/vuejs/core/issues" }
import { afterEach, describe, expect, it } from 'vitest'
import { createTranslator, type Translator, type TranslatorOptions } from '../../../src/core/translator'
import type { LocaleBundle } from '../../../src/core/types'
import { $, settle, TEST_BUNDLE, testMatcher, texts } from './helpers'

const HOME = '/vuejs/core/issues'
const LONG = 'There are no open security alerts for this repository.'
const BUNDLE: LocaleBundle = [
  ...TEST_BUNDLE,
  [
    'common',
    {
      static: { [LONG]: '此仓库没有未解决的安全警报。', 'Press K to search': '按 K 搜索' },
      inline: [
        ['Opened by {} now', '由 {} 打开'],
        ['Compare {} versus the {}', '比较 {} 与 {}'],
        ['{} merged', '{} 已合并']
      ],
      mergeText: ['.merge-example'],
      labels: { bug: '缺陷' }
    }
  ]
]
let translator: Translator | undefined

function start(html: string, options: Partial<TranslatorOptions> = {}): Translator {
  document.body.innerHTML = html
  translator = createTranslator({ host: window, matcher: testMatcher({}, BUNDLE), bilingual: true, ...options })
  translator.start()
  return translator
}

function hover(selector: string): string | null {
  $(selector).dispatchEvent(new Event('pointerover', { bubbles: true }))
  return document.querySelector('[data-gcn-bilingual-tooltip]')?.shadowRoot?.querySelector('[role="tooltip"]')?.textContent ?? null
}

afterEach(() => {
  translator?.stop()
  translator = undefined
  document.head.innerHTML = ''
  document.body.innerHTML = ''
  history.replaceState(null, '', HOME)
})

describe('中英对照正文', () => {
  it('默认仍为单语，启用后原文在前，保留 React 文本节点与空白', () => {
    const t = start('<p>  Pull requests </p>', { bilingual: false })
    const node = $('p').firstChild
    expect($('p').textContent).toBe('  拉取请求 ')
    t.setFeatures({ bilingual: true })
    expect($('p').textContent).toBe('  Pull requests 拉取请求 ')
    expect($('p').firstChild).toBe(node)
    expect($('p').childNodes).toHaveLength(1)
    t.stop()
    expect($('p').textContent).toBe('  Pull requests ')
  })

  it('支持括号样式和悬停样式，反复切换不把上次展示作原文', async () => {
    const t = start('<p>Issues</p>')
    expect($('p').textContent).toBe('Issues 议题')
    t.setFeatures({ bilingualStyle: 'brackets' })
    expect($('p').textContent).toBe('议题（Issues）')
    t.setFeatures({ bilingualStyle: 'hover' })
    expect($('p').textContent).toBe('议题')
    expect(hover('p')).toContain('Issues')
    t.setFeatures({ bilingual: false })
    expect($('p').textContent).toBe('议题')
    expect(document.querySelector('[data-gcn-bilingual-tooltip]')).toBeNull()
    t.setFeatures({ bilingual: true, bilingualStyle: 'inline' })
    await settle()
    expect($('p').textContent).toBe('Issues 议题')
  })

  it('正则词条展示实际命中原文，未命中和用户内容不重复', () => {
    start('<p>3 comments</p><p id="miss">Sample content</p><div class="markdown-body">Issues</div>')
    expect($('p').textContent).toBe('3 comments 3 条评论')
    expect($('#miss').textContent).toBe('Sample content')
    expect($('.markdown-body').textContent).toBe('Issues')
  })

  it('自定义词典更新以最初英文重译，换简繁也不累加', () => {
    const t = start('<p>Issues</p>', { matcher: testMatcher({ custom: { Issues: '问题' } }, BUNDLE) })
    expect($('p').textContent).toBe('Issues 问题')
    t.setMatcher(testMatcher({ custom: { Issues: '工单' } }, BUNDLE))
    expect($('p').textContent).toBe('Issues 工单')
    t.setLocale(testMatcher({}, [['common', { static: { Issues: '議題' } }]]), 'zh-TW')
    expect($('p').textContent).toBe('Issues 議題')
    t.stop()
    expect($('p').textContent).toBe('Issues')
  })

  it('React 改写与动态插入重新匹配，停止后还原新原文', async () => {
    const t = start('<main><p>Issues</p></main>')
    const node = $('p').firstChild as Text
    node.data = 'Pull requests'
    $('main').insertAdjacentHTML('beforeend', '<p id="new">Comments</p>')
    await settle()
    expect(node.data).toBe('Pull requests 拉取请求')
    expect($('#new').textContent).toBe('Comments 评论')
    expect($('p').firstChild).toBe(node)
    t.stop()
    expect(node.data).toBe('Pull requests')
    expect($('#new').textContent).toBe('Comments')
  })

  it('相邻节点拼接的原文只展示一次，各节点原文可精确还原', () => {
    const t = start('<p>Pull <!-- react -->requests</p>')
    const before = [...$('p').childNodes]
    expect(texts($('p'))).toEqual(['Pull requests 拉取请求', ''])
    expect([...$('p').childNodes]).toEqual(before)
    t.setFeatures({ bilingualStyle: 'brackets' })
    expect($('p').textContent).toBe('拉取请求（Pull requests）')
    t.stop()
    expect(texts($('p'))).toEqual(['Pull ', 'requests'])
  })

  it('整段合并保留嵌套节点，实际英文完整显示', () => {
    const t = start('<div class="merge-example"><span>Pull </span><em>requests</em></div>')
    const nested = $('em')
    expect($('.merge-example').textContent).toBe('Pull requests 拉取请求')
    expect($('em')).toBe(nested)
    t.stop()
    expect($('.merge-example').innerHTML).toBe('<span>Pull </span><em>requests</em>')
  })

  it('带链接的行内句以完整英文悬停，保持链接、槽位和中文语序', () => {
    const t = start('<p>Opened by <a href="/octocat">octocat</a> now</p>')
    const link = $('a')
    expect($('p').textContent).toBe('由 octocat 打开')
    expect(hover('p')).toContain('Opened by octocat now')
    expect($('a')).toBe(link)
    expect(link.getAttribute('href')).toBe('/octocat')
    t.stop()
    expect($('p').textContent).toBe('Opened by octocat now')
  })

  it('kbd 整句不逐片段重复英文，原文包含快捷键', () => {
    start('<p>Press <kbd>K</kbd> to search</p>')
    const key = $('kbd')
    expect($('p').textContent).toBe('按 K 搜索')
    expect(hover('p')).toContain('Press K to search')
    expect($('kbd')).toBe(key)
  })

  it('行内句的链接槽位文字更新时，悬停原文立即使用最新内容', async () => {
    start('<p>Opened by <a href="/octocat">octocat</a> now</p>')
    expect(hover('p')).toContain('Opened by octocat now')
    $('a').textContent = 'hubot'
    await settle()
    expect($('p').textContent).toBe('由 hubot 打开')
    expect(hover('a')).toContain('Opened by hubot now')
  })

  it('复杂句槽位里的界面文字也回退为悬停，不插入交错的英文片段', async () => {
    const t = start('<p>Compare <a>Open</a> versus the <a>Close</a></p>')
    expect($('p').textContent).toBe('比较 未解决 与 关闭')
    expect(hover('a')).toContain('Compare Open versus the Close')
    const first = $('a').firstChild as Text
    first.data = 'Settings'
    await settle()
    expect($('p').textContent).toBe('比较 设置 与 关闭')
    expect(hover('a')).toContain('Compare Settings versus the Close')
    t.stop()
    expect($('p').textContent).toBe('Compare Settings versus the Close')
  })

  it('从元素槽位开始的句子，在遍历槽位之前就确定整句悬停方式', () => {
    start('<p><a>Open</a> merged</p>')
    expect($('p').textContent).toBe('未解决 已合并')
    expect(hover('a')).toContain('Open merged')
  })

  it('长句、按钮与导航自动悬停，现有 title 与无障碍属性不受影响', () => {
    start(`<p>${LONG}</p><button title="Copy" aria-label="Copy">Copy</button><nav><a>Issues</a></nav>`)
    expect($('p').textContent).toBe('此仓库没有未解决的安全警报。')
    expect(hover('p')).toContain(LONG)
    expect($('button').textContent).toBe('复制')
    expect(hover('button')).toContain('Copy')
    expect($('button').getAttribute('title')).toBe('复制')
    expect($('button').getAttribute('aria-label')).toBe('复制')
    expect($('a').textContent).toBe('议题')
  })

  it('属性、浏览器标题和时间不拼接双语', () => {
    document.head.innerHTML = '<title>Issues · vuejs/core</title>'
    start('<p title="Issues">Issues</p><input placeholder="Search"><relative-time>Open</relative-time>')
    expect($('p').textContent).toBe('Issues 议题')
    expect($('p').getAttribute('title')).toBe('议题')
    expect($('input').getAttribute('placeholder')).toBe('搜索')
    expect(document.title).toBe('议题 · vuejs/core')
    expect($('relative-time').textContent).toBe('Open')
    expect($('relative-time').getAttribute('lang')).toBe('zh-CN')
  })

  it('镜像属性只保存单语译文并随开关恢复', () => {
    const t = start('<span data-component="text" data-content="Issues">Issues</span>')
    expect($('span').textContent).toBe('Issues 议题')
    expect($('span').getAttribute('data-content')).toBe('议题')
    t.setFeatures({ bilingualStyle: 'brackets' })
    expect($('span').getAttribute('data-content')).toBe('议题')
    t.stop()
    expect($('span').getAttribute('data-content')).toBe('Issues')
  })

  it('名称区域内的默认标签也使用对照，用户自定义标签保持原样', () => {
    start('<a class="IssueLabel"><span>bug</span></a><a class="IssueLabel"><span>Sample label</span></a>')
    expect($('a').textContent).toBe('bug 缺陷')
    expect($('a:nth-child(2)').textContent).toBe('Sample label')
  })

  it('按最具体页面选择范围，导航后重新判定并保留原文', () => {
    const t = start('<p>Open</p>', { bilingualScopes: ['repository'] })
    expect($('p').textContent).toBe('未解决')
    t.setFeatures({ bilingualScopes: ['issues'] })
    expect($('p').textContent).toBe('Open 未解决')
    history.pushState(null, '', '/vuejs/core/pulls')
    t.checkLocation()
    expect($('p').textContent).toBe('开启中')
    t.setFeatures({ bilingualScopes: ['pulls'] })
    expect($('p').textContent).toBe('Open 开启中')
    t.stop()
    expect($('p').textContent).toBe('Open')
  })

  it('节点变为忽略区域时立即还原，不留下悬停原文', async () => {
    start('<p>Issues</p>', { bilingualStyle: 'hover' })
    expect(hover('p')).toContain('Issues')
    $('p').setAttribute('translate', 'no')
    await settle()
    expect($('p').textContent).toBe('Issues')
    $('p').dispatchEvent(new Event('pointerout', { bubbles: true }))
    expect(hover('p')).toBeNull()
  })
})
