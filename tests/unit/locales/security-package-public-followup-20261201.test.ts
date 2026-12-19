import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { settle } from '../core/helpers'

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    title: 'URL 子字符串净化不完整',
    quote: '“ASP.NET”可能出现在 URL 中的任意位置，其前后可能包含任意主机名。'
  },
  {
    name: '繁体',
    bundle: zhTW,
    title: 'URL 子字串淨化不完整',
    quote: '「ASP.NET」可能出現在 URL 中的任意位置，其前後可能包含任意主機名稱。'
  }
])('公开页面跟进：扫描诊断与版本徽标（$name）', locale => {
  let translator: Translator | undefined
  const matcher = createMatcher(locale.bundle)
  function start(path: string, html: string) {
    history.replaceState({}, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ matcher, host: window })
    translator.start()
    return translator
  }
  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    document.title = ''
    history.replaceState({}, '', '/')
  })

  it('标准诊断标题和含相关位置弹窗的 URL 说明译出，代码和弹窗保留', () => {
    document.title = 'Incomplete URL substring sanitization · Code scanning alert #1 · setube/stackprism'
    const t = start(
      '/setube/stackprism/security/code-scanning/1',
      `
      <react-partial partial-name="code-scanning-alert-show-header"><h1 class="text-wrap-balance"><span id="title">Incomplete URL substring sanitization</span><span>#1</span></h1></react-partial>
      <div class="js-file-line-container"><div class="blob-code-inner" id="code">Incomplete URL substring sanitization</div>
        <aside class="code-scanning-alert-warning-message"><div class="cs-message" id="message">'<details class="d-inline-block" id="location"><summary class="code-scanning-related-location-summary">ASP.NET</summary><div class="dropdown-menu"><a href="/setube/stackprism/blob/main/test.ts#L54" id="link">test.ts:54</a></div></details>' can be anywhere in the URL, and arbitrary hosts may come before or after it.</div></aside>
      </div><div class="markdown-body" id="body">Incomplete URL substring sanitization</div>`
    )
    const location = document.getElementById('location')!
    const link = document.getElementById('link')!
    expect(document.getElementById('title')?.textContent).toBe(locale.title)
    expect(document.title).toContain(locale.title)
    // 弹窗内部作为原始槽位保留，标题句只改动槽位两侧的文字。
    expect(document.getElementById('message')?.textContent?.replace('test.ts:54', '')).toBe(locale.quote)
    expect(document.getElementById('location')).toBe(location)
    expect(document.getElementById('link')).toBe(link)
    expect(link.getAttribute('href')).toBe('/setube/stackprism/blob/main/test.ts#L54')
    expect(location.querySelector('summary')?.textContent).toBe('ASP.NET')
    expect(document.getElementById('body')?.textContent).toBe('Incomplete URL substring sanitization')
    expect(document.getElementById('code')?.textContent).toBe('Incomplete URL substring sanitization')
    t.stop()
    expect(document.getElementById('message')?.textContent).toBe(
      "'ASP.NETtest.ts:54' can be anywhere in the URL, and arbitrary hosts may come before or after it."
    )
  })

  it('版本号内部的 Latest 徽标可译出，同名标签和正文不变，支持异步重绘及还原', async () => {
    const t = start(
      '/microsoft/retina/pkgs/container/retina%2Fretina-agent/1667704433?tag=sha256-example',
      `
      <h1><span class="overflow-hidden lh-condensed ml-1" id="version">Settings<span data-view-component="true" class="Label Label--secondary ml-1 tmp-ml-1" id="latest">Latest</span></span></h1>
      <a class="Label" href="?tag=Latest" id="tag">Latest</a>
      <div class="markdown-body"><h1><span class="overflow-hidden lh-condensed"><span data-view-component="true" class="Label" id="body">Latest</span></span></h1></div>`
    )
    const version = document.getElementById('version')!
    const latest = document.getElementById('latest')!
    expect(latest.textContent).toBe('最新')
    expect(version.firstChild?.textContent).toBe('Settings')
    expect(document.getElementById('tag')?.textContent).toBe('Latest')
    expect(document.getElementById('body')?.textContent).toBe('Latest')
    latest.textContent = 'Latest'
    await settle()
    expect(latest.textContent).toBe('最新')
    latest.remove()
    version.append(latest)
    await settle()
    expect(latest.textContent).toBe('最新')
    t.stop()
    expect(latest.textContent).toBe('Latest')
    expect(version.firstChild?.textContent).toBe('Settings')
  })

  it('相同徽标在显式禁译区保持原文', () => {
    start(
      '/microsoft/retina/pkgs/container/retina%2Fretina-agent/1667704433',
      '<h1 translate="no"><span class="overflow-hidden lh-condensed"><span data-view-component="true" class="Label" id="badge">Latest</span></span></h1>'
    )
    expect(document.getElementById('badge')?.textContent).toBe('Latest')
  })

  it('已译徽标移入正文后还原，回到包版本标题后重新翻译', async () => {
    start(
      '/microsoft/retina/pkgs/container/retina%2Fretina-agent/1667704433',
      '<h1><span class="overflow-hidden lh-condensed" id="version">sha256-example<span data-view-component="true" class="Label" id="badge">Latest</span></span></h1><div class="markdown-body" id="body"></div>'
    )
    const badge = document.getElementById('badge')!
    expect(badge.textContent).toBe('最新')
    document.getElementById('body')!.append(badge)
    await settle()
    expect(badge.textContent).toBe('Latest')
    document.getElementById('version')!.append(badge)
    await settle()
    expect(badge.textContent).toBe('最新')
  })

  it('高级支持的计划按钮、下拉与粘性表头译出，提交键及用户正文保留', () => {
    const t = start(
      '/enterprise/premium-support',
      '<main class="font-mktg"><details class="js-plans-dropdown"><button data-value="standard" id="standard">Standard</button></details><div class="js-plan"><h3 id="premium">Premium</h3></div><span data-default-plan="premium" id="selected">Premium</span><button data-plan="premium-plus" id="plus">Premium Plus</button><div class="position-sticky"><h3 id="sticky">Premium Plus</h3></div><div class="markdown-body" id="user-plan">Premium</div></main>'
    )
    const premium = locale.name === '简体' ? '高级' : '進階'
    const plus = locale.name === '简体' ? '高级增强' : '進階加強'
    expect(document.getElementById('standard')?.textContent).toBe(locale.name === '简体' ? '标准' : '標準')
    expect(document.getElementById('premium')?.textContent).toBe(premium)
    expect(document.getElementById('selected')?.textContent).toBe(premium)
    expect(document.getElementById('plus')?.textContent).toBe(plus)
    expect(document.getElementById('sticky')?.textContent).toBe(plus)
    expect(document.getElementById('user-plan')?.textContent).toBe('Premium')
    expect(document.getElementById('standard')?.getAttribute('data-value')).toBe('standard')
    expect(document.getElementById('plus')?.getAttribute('data-plan')).toBe('premium-plus')
    t.stop()
    expect(document.getElementById('selected')?.textContent).toBe('Premium')
  })

  it('营销导航的 Build 分组译出，其他同名内容保持原文', () => {
    start(
      '/resources',
      '<header data-marketing-header="true"><span class="GroupTitle__PxvdbX" id="group">Build</span></header><p id="other">Build</p><div class="markdown-body"><span class="GroupTitle__PxvdbX" id="user-group">Build</span></div>'
    )
    expect(document.getElementById('group')?.textContent).toBe(locale.name === '简体' ? '构建' : '建置')
    expect(document.getElementById('other')?.textContent).toBe('Build')
    expect(document.getElementById('user-group')?.textContent).toBe('Build')
  })
})
