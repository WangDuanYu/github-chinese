import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { settle } from '../core/helpers'

describe.each([
  {
    name: '简体',
    key: 'cn',
    bundle: zhCN,
    publication: '于 2026年12月1日发布到 GitHub 公告数据库 • 于 2026年12月2日更新',
    originalDates: '于 Dec 1, 2026 发布到 GitHub 公告数据库 • 更新于 Dec 2, 2026',
    search: '按存储库或组织搜索…',
    edited: '此公告已编辑。',
    history: '查看历史记录。',
    withdrawn: '已撤回',
    withdrawnTitle: '标签：已撤回',
    references: '添加参考资料',
    reason: '更改原因'
  },
  {
    name: '繁体',
    key: 'tw',
    bundle: zhTW,
    publication: '於 2026年12月1日發布至 GitHub 公告資料庫 • 於 2026年12月2日更新',
    originalDates: '於 Dec 1, 2026 發布至 GitHub 公告資料庫 • 更新於 Dec 2, 2026',
    search: '依儲存庫或組織搜尋…',
    edited: '此公告已編輯。',
    history: '查看歷程記錄。',
    withdrawn: '已撤回',
    withdrawnTitle: '標籤：已撤回',
    references: '新增參考資料',
    reason: '變更原因'
  }
])('12 月安全页面真实结构跟进（$name）', locale => {
  const matcher = createMatcher(locale.bundle)
  let translator: Translator | undefined

  function start(html: string, path = '/advisories/GHSA-abcd-1234-wxyz', translateTime = false) {
    history.replaceState({}, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ matcher, host: window, translateTime })
    translator.start()
    return translator
  }

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  it('公告头部同一文本中的数据库目标及更新时间译出，两个时间元素与用户标题保留', () => {
    const t = start(
      '<div class="Subhead"><h1 class="lh-condensed Subhead-heading" id="user-title">Sample text</h1><div class="Subhead-description"><span class="Label">Malware</span><span class="v-align-middle" id="publication">Published <relative-time datetime="2026-12-01T00:00:00Z" id="published">Dec 1, 2026</relative-time> to the GitHub Advisory Database\n •\n Updated <relative-time datetime="2026-12-02T00:00:00Z" id="updated">Dec 2, 2026</relative-time></span></div></div>'.replaceAll(
        '\\n',
        '\n'
      ), '/advisories/GHSA-abcd-1234-wxyz', true
    )
    const published = document.getElementById('published')!
    const updated = document.getElementById('updated')!
    expect(document.getElementById('publication')?.textContent).toBe(locale.publication)
    expect(document.getElementById('published')).toBe(published)
    expect(document.getElementById('updated')).toBe(updated)
    expect(published.getAttribute('datetime')).toBe('2026-12-01T00:00:00Z')
    expect(updated.getAttribute('datetime')).toBe('2026-12-02T00:00:00Z')
    expect(document.getElementById('user-title')?.textContent).toBe('Sample text')
    t.setFeatures({ translateTime: false })
    expect(document.getElementById('publication')?.textContent).toBe(locale.originalDates)
    t.setFeatures({ translateTime: true })
    expect(document.getElementById('publication')?.textContent).toBe(locale.publication)
    t.stop()
    expect(document.getElementById('publication')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'Published Dec 1, 2026 to the GitHub Advisory Database • Updated Dec 2, 2026'
    )
  })

  it('已关闭公告列表的状态片段译出，保留作者链接和时间节点', async () => {
    const html =
      '<span class="opened-by" id="closed">by <a class="author Link--muted" href="/setube" id="author">setube</a> was closed <relative-time datetime="2026-12-01T10:17:31Z" class="no-wrap" id="time">Dec 1, 2026</relative-time></span>'
    const t = start(
      `<div class="Box-row">${html}</div><div class="markdown-body" id="body">was closed</div><main id="next-page"></main>`,
      '/setube/ogame-vue-ts/security/advisories?state=closed'
    )
    const author = document.getElementById('author')!
    const time = document.getElementById('time')!
    const translated = locale.key === 'cn' ? '关闭于' : '關閉於'
    expect(document.getElementById('closed')?.textContent).toContain(translated)
    expect(document.getElementById('closed')?.textContent).not.toContain('was closed')
    expect(document.getElementById('author')).toBe(author)
    expect(author.textContent).toBe('setube')
    expect(author.getAttribute('href')).toBe('/setube')
    expect(document.getElementById('time')).toBe(time)
    expect(time.textContent).toBe('Dec 1, 2026')
    expect(time.getAttribute('datetime')).toBe('2026-12-01T10:17:31Z')
    expect(document.getElementById('body')?.textContent).toBe('was closed')
    document.getElementById('next-page')!.innerHTML =
      '<span class="opened-by">was closed <relative-time datetime="2026-12-01T10:17:31Z">Dec 1, 2026</relative-time></span>'
    await settle()
    expect(document.getElementById('next-page')?.textContent).toBe(`${translated} Dec 1, 2026`)
    expect(matcher.translate('was closed', ['common', 'repository'])).toBeUndefined()
    t.stop()
    expect(document.getElementById('closed')?.textContent).toBe('by setube was closed Dec 1, 2026')
  })

  it('详情已关闭状态的 title 提示译出，用户正文和未知状态保留，重绘后仍能还原', async () => {
    const source = 'Advisory status: Closed'
    const translated = locale.key === 'cn' ? '公告状态：已关闭' : '公告狀態：已關閉'
    const t = start(
      `<div title="${source}" data-view-component="true" class="State State--merged" id="status"><svg aria-hidden="true"></svg><span aria-hidden="true">Closed</span></div><div class="markdown-body"><span title="${source}" id="user-status">${source}</span></div><div title="Advisory status: Custom" id="custom-status"></div>`,
      '/setube/ogame-vue-ts/security/advisories/GHSA-m47w-m673-45c7'
    )
    const status = document.getElementById('status')!
    const svg = status.querySelector('svg')!
    expect(status.title).toBe(translated)
    expect(status.textContent).toBe(locale.key === 'cn' ? '已关闭' : '已關閉')
    expect(status.querySelector('svg')).toBe(svg)
    expect(document.getElementById('user-status')?.title).toBe(source)
    expect(document.getElementById('user-status')?.textContent).toBe(source)
    expect(document.getElementById('custom-status')?.title).toBe('Advisory status: Custom')
    status.title = source
    await settle()
    expect(status.title).toBe(translated)
    expect(matcher.translate(source, ['common', 'repository', 'issues'])).toBeUndefined()
    t.stop()
    expect(status.title).toBe(source)
    expect(status.textContent).toBe('Closed')
  })

  it.each(['…', '...'])('受影响存储库的搜索属性匹配实际省略号 %s，查询值不变', punctuation => {
    const source = 'Search by repository or organization' + punctuation
    const expected = locale.search.replace('…', punctuation)
    const t = start(
      `<form action="/advisories/GHSA-abcd-1234-wxyz/dependabot"><input name="query" id="search" aria-label="${source}" placeholder="${source}" value="org:octo-org is:closed"></form>`,
      '/advisories/GHSA-abcd-1234-wxyz/dependabot'
    )
    const input = document.getElementById('search') as HTMLInputElement
    expect(input.placeholder).toBe(expected)
    expect(input.getAttribute('aria-label')).toBe(expected)
    expect(input.value).toBe('org:octo-org is:closed')
    t.stop()
    expect(input.placeholder).toBe(source)
    expect(input.getAttribute('aria-label')).toBe(source)
  })

  it('已编辑提示按分开的文本和链接译出，历史链接保留', () => {
    const t = start(
      '<div class="flash" id="edited">This advisory has been edited. <a href="#advisory-history" id="history">See History.</a></div><div class="markdown-body" id="body">This advisory has been edited. See History.</div>'
    )
    const history = document.getElementById('history')!
    expect(document.getElementById('edited')?.textContent).toBe(locale.edited + locale.history)
    expect(history.textContent).toBe(locale.history)
    expect(history.getAttribute('href')).toBe('#advisory-history')
    expect(document.getElementById('body')?.textContent).toBe('This advisory has been edited. See History.')
    t.stop()
    expect(document.getElementById('edited')?.textContent).toBe('This advisory has been edited. See History.')
  })

  it('实际公告列表的 Label 撤回状态译出，紧邻的软件包元数据仍受保护', async () => {
    const t = start(
      '<div class="Box-row"><div class="mt-1 text-small color-fg-muted"><span class="text-bold">GHSA-abcd-1234-wxyz</span> was published for <span id="package">withdrawn</span> (npm) <relative-time datetime="2026-12-01T00:00:00Z">Dec 1, 2026</relative-time> • <span title="Label: withdrawn" class="Label Label--secondary ml-1" id="state">withdrawn</span></div></div><div class="markdown-body" id="body"><span class="Label Label--secondary">withdrawn</span></div>',
      '/advisories?query=severity%3Acritical+type%3Areviewed'
    )
    const state = document.getElementById('state')!
    expect(state.textContent).toBe(locale.withdrawn)
    expect(state.getAttribute('title')).toBe(locale.withdrawnTitle)
    expect(document.getElementById('package')?.textContent).toBe('withdrawn')
    expect(document.getElementById('body')?.textContent).toBe('withdrawn')
    document.body.append(document.createElement('aside'))
    await settle()
    expect(state.textContent).toBe(locale.withdrawn)
    expect(state.getAttribute('title')).toBe(locale.withdrawnTitle)
    t.stop()
    expect(state.textContent).toBe('withdrawn')
    expect(state.getAttribute('title')).toBe('Label: withdrawn')
  })

  it('公告改进表单的参考资料与更改原因占位符译出，用户输入保持原文', () => {
    const t = start(
      '<form><label for="references" id="label">Add references</label><textarea id="references" placeholder="Add references">Sample text</textarea><textarea id="reason" placeholder="Reason for change">Reason for change</textarea></form>',
      '/advisories/GHSA-abcd-1234-wxyz/improve'
    )
    const references = document.getElementById('references') as HTMLTextAreaElement
    const reason = document.getElementById('reason') as HTMLTextAreaElement
    expect(document.getElementById('label')?.textContent).toBe(locale.references)
    expect(references.placeholder).toBe(locale.references)
    expect(reason.placeholder).toBe(locale.reason)
    expect(references.value).toBe('Sample text')
    expect(reason.value).toBe('Reason for change')
    t.stop()
    expect(references.placeholder).toBe('Add references')
    expect(reason.placeholder).toBe('Reason for change')
  })

  it.each(['Reason for change *', 'Reason for change <span aria-hidden="true">*</span>'])(
    '公告改进表单的必填原因标签按真实结构译出并保留星号：%s',
    async source => {
      const t = start(
        `<form><div class="form-group mt-2"><div class="form-group-header"><label for="vulnerability_justification">${source}</label></div><div class="form-group-body"><textarea name="vulnerability[justification]" id="vulnerability_justification" class="form-control width-full" required="required" rows="3">Reason for change *</textarea></div></div></form><div class="markdown-body" id="user-content">Reason for change *</div>`,
        '/advisories/GHSA-abcd-1234-wxyz/improve'
      )
      const label = document.querySelector('label')!
      const input = document.getElementById('vulnerability_justification') as HTMLTextAreaElement
      const marker = label.querySelector('span')
      expect(label.textContent).toBe(locale.reason + ' *')
      expect(label.htmlFor).toBe(input.id)
      expect(input.name).toBe('vulnerability[justification]')
      expect(input.required).toBe(true)
      expect(input.value).toBe('Reason for change *')
      expect(document.getElementById('user-content')?.textContent).toBe('Reason for change *')
      label.innerHTML = source
      await settle()
      expect(label.textContent).toBe(locale.reason + ' *')
      t.stop()
      expect(label.textContent).toBe('Reason for change *')
      expect(input.value).toBe('Reason for change *')
      if (marker) expect(label.querySelector('span')?.getAttribute('aria-hidden')).toBe('true')
    }
  )

  it('删除临时私有复刻实际弹窗标题译出，仓库名称和操作目标保留', async () => {
    const name = 'hello-world-ghsa-abcd-1234-wxyz'
    const t = start(
      `<button data-show-dialog-id="tpf-delete-menu-dialog"><span class="Button-content"><span class="Button-label" id="open">Delete temporary private fork</span></span></button><dialog id="tpf-delete-menu-dialog" aria-labelledby="tpf-delete-menu-dialog-title"><div class="Overlay-header"><h1 class="Overlay-title" id="tpf-delete-menu-dialog-title">Delete ${name}</h1></div><div class="Overlay-body"><p id="name">${name}</p></div><div class="Overlay-footer"><form action="/octo-org/hello-world/security/advisories/GHSA-abcd-1234-wxyz/delete_workspace" method="post"><button type="submit"><span class="Button-label" id="confirm">I want to delete this temporary private fork</span></button></form></div></dialog><div class="markdown-body" id="body">Delete ${name}</div>`,
      '/octo-org/hello-world/security/advisories/GHSA-abcd-1234-wxyz'
    )
    const title = document.getElementById('tpf-delete-menu-dialog-title')!
    const expected = locale.key === 'cn' ? '删除' : '刪除'
    expect(title.textContent).toBe(`${expected} ${name}`)
    expect(document.getElementById('name')?.textContent).toBe(name)
    expect(document.getElementById('body')?.textContent).toBe(`Delete ${name}`)
    expect(document.getElementById('confirm')?.textContent).toBe(locale.key === 'cn' ? '我要删除此临时专用复刻' : '我要刪除此臨時私人分叉')
    expect(document.querySelector('form')?.getAttribute('action')).toBe(
      '/octo-org/hello-world/security/advisories/GHSA-abcd-1234-wxyz/delete_workspace'
    )
    const success = document.createElement('div')
    success.textContent = 'The temporary fork was deleted!'
    document.body.append(success)
    await settle()
    expect(success.textContent).toBe(locale.key === 'cn' ? '临时复刻已删除！' : '臨時分叉已刪除！')
    t.stop()
    expect(title.textContent).toBe(`Delete ${name}`)
    expect(success.textContent).toBe('The temporary fork was deleted!')
  })

  it('公开公告菜单的强调立即文字保留样式和节点，用户正文不作替换', () => {
    const t = start(
      '<button data-advisory-info-show="js-show-if-publishing" role="menuitemradio"><div class="select-menu-item-text"><span class="select-menu-item-heading">Publish advisory</span><span class="description" id="warning">This advisory will become public <span class="text-bold" id="emphasis">immediately</span>.</span></div></button><div class="markdown-body" id="body">This advisory will become public <span class="text-bold">immediately</span>.</div>',
      '/octo-org/hello-world/security/advisories/GHSA-abcd-1234-wxyz'
    )
    const emphasis = document.getElementById('emphasis')!
    expect(document.getElementById('warning')?.textContent).toBe(locale.key === 'cn' ? '此公告将立即公开。' : '此公告將立即公開。')
    expect(document.getElementById('emphasis')).toBe(emphasis)
    expect(emphasis.className).toBe('text-bold')
    expect(emphasis.textContent).toBe('立即')
    expect(document.getElementById('body')?.textContent).toBe('This advisory will become public immediately.')
    t.stop()
    expect(document.getElementById('warning')?.textContent).toBe('This advisory will become public immediately.')
    expect(emphasis.textContent).toBe('immediately')
  })

  it('重复且带复杂位置弹窗的主机名诊断分段翻译，动态消息和还原正常', async () => {
    const prefix = 'This string, which is used as a regular expression'
    const suffix = ", has an unescaped '.' before 'w3.org/1999/xlink', so it might match more hosts than expected."
    const fragment = (index: number) =>
      `${prefix} <details class="d-inline-block details-overlay mb-0" data-deferred-details-content-url="/octo-org/hello-world/security/code-scanning/related-location?location=${index}"><summary class="code-scanning-related-location-summary btn-link">here</summary><div class="dropdown-menu"><include-fragment><span class="sr-only">Loading</span></include-fragment></div></details>${suffix}<br>`
    const t = start(
      `<div class="js-file-line-container"><table><tbody><tr><td><div class="blob-code-inner" id="code">${prefix} here${suffix}</div><aside class="code-scanning-alert-warning-message"><div class="text-mono code-scanning-font-size-inherit cs-message color-fg-muted" id="message">${fragment(1)}${fragment(2)}</div></aside></td></tr></tbody></table></div><div class="markdown-body" id="body">${prefix} here${suffix}</div><p id="outside">${prefix}</p>`,
      '/octo-org/hello-world/security/code-scanning/4'
    )
    const message = document.getElementById('message')!
    const details = [...message.querySelectorAll('details')]
    const textNodes = () =>
      [...message.childNodes]
        .filter(node => node.nodeType === Node.TEXT_NODE)
        .map(node => node.textContent)
        .join('')
    const translatedSuffix =
      locale.key === 'cn'
        ? '用作正则表达式，其中“w3.org/1999/xlink”前的“.”未经转义，因此可能匹配比预期更多的主机。'
        : '用作正規表示式，其中「w3.org/1999/xlink」前的「.」未經逸出，因此可能比預期匹配更多主機。'
    const translatedPrefix = locale.key === 'cn' ? '此字符串在' : '此字串在'
    expect(textNodes()).toBe((translatedPrefix + ' ' + translatedSuffix).repeat(2))
    expect([...message.querySelectorAll('summary')].map(node => node.textContent)).toEqual([
      locale.key === 'cn' ? '此处' : '此處',
      locale.key === 'cn' ? '此处' : '此處'
    ])
    expect(document.getElementById('code')?.textContent).toBe(`${prefix} here${suffix}`)
    expect(document.getElementById('body')?.textContent).toBe(`${prefix} here${suffix}`)
    expect(document.getElementById('outside')?.textContent).toBe(prefix)
    message.insertAdjacentHTML('beforeend', fragment(3))
    await settle()
    expect(textNodes()).toBe((translatedPrefix + ' ' + translatedSuffix).repeat(3))
    expect(message.querySelector('details')).toBe(details[0])
    const popup = message.querySelector('.dropdown-menu')!
    popup.innerHTML = '<div class="blob-code-inner" id="related-code">here</div>'
    await settle()
    expect(document.getElementById('related-code')?.textContent).toBe('here')
    expect(textNodes()).toBe((translatedPrefix + ' ' + translatedSuffix).repeat(3))
    t.stop()
    expect(textNodes()).toBe((prefix + ' ' + suffix).repeat(3))
    expect([...message.querySelectorAll('summary')].map(node => node.textContent)).toEqual(['here', 'here', 'here'])
    expect(message.querySelector('details')?.getAttribute('data-deferred-details-content-url')).toBe(
      '/octo-org/hello-world/security/code-scanning/related-location?location=1'
    )
  })
})
