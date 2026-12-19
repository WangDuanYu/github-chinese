import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { settle } from '../core/helpers'

const SECURITY_PATH = '/octo-org/hello-world/security/code-scanning'
const STATUS_PATH = `${SECURITY_PATH}/tools/CodeQL/status`
const SOURCE = 'Loading scanned files information '
const MORE =
  '<message-list><button><span class="Button-label">Show <span id="more" data-target="message-list.more">2 more</span><span id="less" data-target="message-list.less" hidden>less</span></span></button></message-list>'

describe.each([
  { name: '简体', bundle: zhCN, loading: '正在加载已扫描文件的信息 ', resolved: '所有警报均已解决。', more: '另外 2 项', less: '更少' },
  { name: '繁体', bundle: zhTW, loading: '正在載入已掃描檔案的資訊 ', resolved: '所有警示皆已解決。', more: '另外 2 項', less: '更少' }
])('安全页动态状态补报（$name）', locale => {
  let translator: Translator | undefined
  const originalUrl = location.href

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
    history.replaceState({}, '', originalUrl)
  })

  function start(html: string, path = STATUS_PATH): Translator {
    history.replaceState({}, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ matcher: createMatcher(locale.bundle), host: window })
    translator.start()
    return translator
  }

  it('无句点的扫描文件加载提示保留尾空格，动态重写后仍译出', async () => {
    const t = start(`<p id="loading">${SOURCE}<span aria-hidden="true">.</span></p>`)
    const paragraph = document.getElementById('loading')!
    const node = paragraph.firstChild!
    const spinner = paragraph.lastChild
    expect(node.textContent).toBe(locale.loading)
    node.textContent = SOURCE
    await settle()
    expect(node.textContent).toBe(locale.loading)
    expect(paragraph.lastChild).toBe(spinner)
    expect(spinner?.textContent).toBe('.')
    t.stop()
    expect(node.textContent).toBe(SOURCE)
  })

  it('动态插入的已解决空状态译出，用户正文及代码保持原文', async () => {
    const source = 'All alerts are resolved.'
    const t = start(`<main id="list"></main><div class="markdown-body">${source}</div><code>${SOURCE}</code>`, SECURITY_PATH)
    document.getElementById('list')!.innerHTML = `<h2 id="resolved">${source}</h2>`
    await settle()
    expect(document.getElementById('resolved')!.textContent).toBe(locale.resolved)
    expect(document.querySelector('.markdown-body')!.textContent).toBe(source)
    expect(document.querySelector('code')!.textContent).toBe(SOURCE)
    t.stop()
    expect(document.getElementById('resolved')!.textContent).toBe(source)
  })

  it('真实诊断展开按钮的2 more在动态重写、显隐和停用后正确更新', async () => {
    const t = start(MORE, `${STATUS_PATH}/configurations/automatic/0123456789abcdef`)
    const more = document.getElementById('more')!
    const less = document.getElementById('less')!
    const node = more.firstChild
    expect(more.textContent).toBe(locale.more)
    expect(less.textContent).toBe(locale.less)
    more.textContent = '2 more'
    more.hidden = true
    less.hidden = false
    await settle()
    expect(more.textContent).toBe(locale.more)
    expect(less.textContent).toBe(locale.less)
    more.hidden = false
    less.hidden = true
    await settle()
    expect(more.textContent).toBe(locale.more)
    t.stop()
    expect(more.textContent).toBe('2 more')
    expect(less.textContent).toBe('less')
    expect(node?.isConnected).toBe(false)
  })
})
