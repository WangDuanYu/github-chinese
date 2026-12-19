import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from './helpers'

const metadata = () =>
  JSON.stringify({
    event_type: 'issue-hovercard-hover',
    payload: { originating_url: window.location.origin + '/setube/github-chinese/issues/40/hovercard' }
  })

// /issues/40/hovercard 的服务端摘要将表单字段的 h3 转为 p，末尾保持独立的 em。
const card = (id = 'blank') =>
  '<div class="tmp-p-3" id="card-' +
  id +
  '"><div data-hydro-view="' +
  metadata().replaceAll('"', '&quot;') +
  '"></div>' +
  '<div><a href="/setube/github-chinese/issues/40"><h4 class="markdown-title">[建议] 搜索结果更新时间着色</h4></a></div>' +
  '<div class="d-flex flex-column"><div class="lh-condensed markdown-body-short" id="summary-' +
  id +
  '">' +
  '<p dir="auto">建议内容</p><p dir="auto">[建议] 希望增加搜索结果更新时间着色</p>' +
  '<p dir="auto">使用场景</p><p dir="auto"><em id="' +
  id +
  '">No response</em></p></div></div></div>'

describe.each([
  { name: '简体', bundle: zhCN, blank: '未填写', other: zhTW, changed: '未填寫' },
  { name: '繁体', bundle: zhTW, blank: '未填寫', other: zhCN, changed: '未填写' }
])('议题悬浮卡片表单空字段（$name）', locale => {
  let translator: Translator | undefined
  function start(html: string) {
    history.replaceState({}, '', '/setube/github-chinese/pull/41')
    document.body.innerHTML = html
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle), translateTime: false })
    translator.start()
    return translator
  }
  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  it('仅翻译真实议题摘要的独立空字段，标题和其他内容保持原文，停用可恢复', () => {
    const t = start(card())
    expect($('#blank').textContent).toBe(locale.blank)
    expect($('#summary-blank p:first-child').textContent).toBe('建议内容')
    expect($('#card-blank h4').textContent).toBe('[建议] 搜索结果更新时间着色')
    t.stop()
    expect($('#blank').textContent).toBe('No response')
  })

  it('延迟插入卡片、重绘和替换原文后重新翻译，用户补写的内容保持原文', async () => {
    start('<div id="portal"></div>')
    $('#portal').innerHTML = card()
    await settle()
    expect($('#blank').textContent).toBe(locale.blank)
    $('#portal').innerHTML = card('repainted')
    await settle()
    expect($('#repainted').textContent).toBe(locale.blank)
    $('#repainted').firstChild!.textContent = 'Other response'
    await settle()
    expect($('#repainted').textContent).toBe('Other response')
    $('#repainted').firstChild!.textContent = 'No response'
    await settle()
    expect($('#repainted').textContent).toBe(locale.blank)
  })

  it('切换语言重新翻译，stop 恢复原文', () => {
    const t = start(card())
    t.setMatcher(createMatcher(locale.other))
    expect($('#blank').textContent).toBe(locale.changed)
    t.stop()
    expect($('#blank').textContent).toBe('No response')
  })

  it('卡片移出元数据结构或失去关联议题后还原，恢复结构可再译', async () => {
    start(card())
    const summary = $('#summary-blank')
    const parent = summary.parentElement!
    document.body.append(summary)
    await settle()
    expect($('#blank').textContent).toBe('No response')
    parent.append(summary)
    await settle()
    expect($('#blank').textContent).toBe(locale.blank)
    $('#card-blank a').setAttribute('href', '/setube/github-chinese/issues/41')
    await settle()
    expect($('#blank').textContent).toBe('No response')
    $('#card-blank a').setAttribute('href', '/setube/github-chinese/issues/40')
    await settle()
    expect($('#blank').textContent).toBe(locale.blank)
  })

  it.each(['translate="no"', 'data-gcn-ignore', 'class="notranslate"', 'contenteditable="true"'])(
    '外层退出标记 %s 生效，移除后翻译并可再次恢复',
    async exit => {
      start('<section ' + exit + ' id="exit">' + card() + '</section>')
      expect($('#blank').textContent).toBe('No response')
      const container = $('#exit')
      for (const attribute of [...container.attributes]) if (attribute.name !== 'id') container.removeAttribute(attribute.name)
      await settle()
      expect($('#blank').textContent).toBe(locale.blank)
      container.setAttribute('translate', 'no')
      await settle()
      expect($('#blank').textContent).toBe('No response')
    }
  )

  it('不翻译普通摘要、用户正文、代码或被仿造的摘要', () => {
    start(
      '<div class="markdown-body-short"><p>说明</p><p><em id="plain">No response</em></p></div>' +
        '<div class="markdown-body">' +
        card('markdown') +
        '</div><pre>' +
        card('code') +
        '</pre>' +
        card('wrong-event').replace('issue-hovercard-hover', 'user-hovercard-hover') +
        card('wrong-origin').replace(window.location.origin, 'https://example.com') +
        card('wrong-link').replace('href="/setube/github-chinese/issues/40"', 'href="/setube/github-chinese/issues/41"') +
        card('not-isolated').replace('No response</em>', 'No response</em> yet')
    )
    for (const id of ['plain', 'markdown', 'code', 'wrong-event', 'wrong-origin', 'wrong-link', 'not-isolated']) {
      expect($('#' + id).textContent).toBe('No response')
    }
  })
})
