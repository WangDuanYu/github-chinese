import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from './helpers'

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    installed: '已在此存储库安装 Sourcery',
    approved: '你和 sourcery-ai[bot] 已批准此拉取请求',
    transfer: '此存储库正在转让给',
    requested: '已请求将存储库转让给 setube',
    abort: '取消转让',
    moving: '正在将存储库转移到 setube/miniature-octo-fishstick。这可能需要几分钟。',
    entities: '个实体',
    commit: '提交说明',
    titles: ['管理讨论类别', '新建讨论分组', '新建讨论类别', '编辑讨论类别'],
    templateTitle: '为 setube/fluffy-giggle 添加议题模板',
    emptyTemplate: '没有模板内容。',
    emptyUpload: '请添加要包含在此次提交中的文件。'
  },
  {
    name: '繁体',
    bundle: zhTW,
    installed: '已在此儲存庫安裝 Sourcery',
    approved: '你和 sourcery-ai[bot] 已核准此拉取請求',
    transfer: '此儲存庫正在轉讓給',
    requested: '已請求將儲存庫轉讓給 setube',
    abort: '取消轉讓',
    moving: '正在將儲存庫移轉到 setube/miniature-octo-fishstick。這可能需要幾分鐘。',
    entities: '個實體',
    commit: '提交訊息',
    titles: ['管理討論類別', '新增討論分組', '新增討論類別', '編輯討論類別'],
    templateTitle: '為 setube/fluffy-giggle 新增議題範本',
    emptyTemplate: '沒有範本內容。',
    emptyUpload: '請新增要包含在此次提交中的檔案。'
  }
])('存储库跨页面反馈与讨论管理标题（$name）', locale => {
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    document.title = ''
    history.replaceState({}, '', '/')
  })

  function start(html: string, path = '/setube/fluffy-giggle'): Translator {
    history.replaceState({}, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle), translateTime: false })
    translator.start()
    return translator
  }

  it('跨页面出现的安装提示和机器人审查反馈翻译，用户名及正文保持原文', async () => {
    start('<main id=portal></main><div class=markdown-body id=user>Sourcery was installed on this repository</div>')
    $('#portal').innerHTML =
      '<p id=installed>Sourcery was installed on this repository</p>' +
      '<p id=approved>You and sourcery-ai[bot] approved this pull request</p>' +
      '<a id=account class=author href="/sourcery-ai">sourcery-ai[bot]</a>' +
      '<pre id=code>You and sourcery-ai[bot] approved this pull request</pre>'
    await settle()
    expect($('#installed').textContent).toBe(locale.installed)
    expect($('#approved').textContent).toBe(locale.approved)
    expect($('#account').textContent).toBe('sourcery-ai[bot]')
    expect($('#user').textContent).toBe('Sourcery was installed on this repository')
    expect($('#code').textContent).toBe('You and sourcery-ai[bot] approved this pull request')
  })

  it('转让提示的链接拆分和动态存储库名保留，主页后台反馈同样覆盖', () => {
    const t = start(
      '<p id=requested>Repository transfer to setube requested</p>' +
        '<p><span id=transfer>This repository is being transferred to</span> <a id=owner href="/setube">setube</a></p>' +
        '<button id=abort>Abort transfer</button><p id=moving>Moving repository to setube/miniature-octo-fishstick. This may take a few minutes.</p>',
      '/feed'
    )
    const owner = $('#owner')
    expect($('#requested').textContent).toBe(locale.requested)
    expect($('#transfer').textContent).toBe(locale.transfer)
    expect($('#abort').textContent).toBe(locale.abort)
    expect($('#moving').textContent).toBe(locale.moving)
    expect(owner.textContent).toBe('setube')
    expect(owner.getAttribute('href')).toBe('/setube')
    t.stop()
    expect($('#owner')).toBe(owner)
    expect($('#requested').textContent).toBe('Repository transfer to setube requested')
    expect($('#transfer').textContent).toBe('This repository is being transferred to')
  })

  it('实体数量在单复数、千位分隔和 React 回写后仍翻译', async () => {
    const t = start('<span id=count>1 entity</span><input id=query value="1 entity">', '/setube/miniature-octo-fishstick/settings/access')
    const text = $('#count').firstChild!
    expect(text.textContent).toBe('1 ' + locale.entities)
    for (const count of ['0', '28', '1,234']) {
      text.textContent = count + ' entities'
      await settle()
      expect(text.textContent).toBe(count + ' ' + locale.entities)
    }
    expect(($('#query') as HTMLInputElement).value).toBe('1 entity')
    t.stop()
    expect(text.textContent).toBe('1,234 entities')
  })

  it.each([
    ['categories', 'Manage Discussion Categories', 0],
    ['sections/new', 'New Discussion Section', 1],
    ['categories/new', 'New Discussion Category', 2],
    ['categories/53646055/edit', 'Edit Discussion Category', 3]
  ] as const)('讨论管理 %s 的真实网页标题翻译并保留存储库名', async (suffix, source, index) => {
    const original = source + ' · setube/fluffy-giggle'
    document.title = original
    const t = start('<main></main>', '/setube/fluffy-giggle/discussions/' + suffix)
    expect(document.title).toBe(locale.titles[index] + ' · setube/fluffy-giggle')
    document.title = original
    await settle()
    expect(document.title).toBe(locale.titles[index] + ' · setube/fluffy-giggle')
    t.stop()
    expect(document.title).toBe(original)
  })

  it('议题模板的提交说明标签翻译，不改说明输入值', () => {
    start(
      '<dt><label id=label for=commit-title>Commit message</label></dt><dd><input id=commit-title value="Commit message"></dd>',
      '/setube/fluffy-giggle/issues/templates/edit'
    )
    expect($('#label').textContent).toBe(locale.commit)
    expect(($('#commit-title') as HTMLInputElement).value).toBe('Commit message')
    expect($('#label').getAttribute('for')).toBe('commit-title')
  })

  it('议题模板真实标题和延迟展开的空模板提示翻译，模板正文及输入值保持原文', async () => {
    const original = 'Add an issue template to setube/fluffy-giggle'
    document.title = original
    const t = start(
      '<form class=js-template-form><div class=preview-section><div class="comment-body markdown-body" id=preview-root>' +
        '<div class=js-template-content-preview id=preview></div></div></div><textarea id=body>No template content.</textarea></form>' +
        '<div class=markdown-body id=markdown><p>No template content.</p></div>',
      '/setube/fluffy-giggle/issues/templates/edit'
    )
    expect(document.title).toBe(locale.templateTitle)
    $('#preview').innerHTML = '<span class=color-fg-muted id=empty>No template content.</span>'
    await settle()
    expect($('#empty').textContent).toBe(locale.emptyTemplate)
    $('#preview').innerHTML = '<p dir=auto>No template content.</p>'
    await settle()
    expect($('#preview').textContent).toBe('No template content.')
    $('#preview').innerHTML = '<span class=color-fg-muted id=empty>No template content.</span>'
    await settle()
    expect($('#empty').textContent).toBe(locale.emptyTemplate)
    expect($('#markdown').textContent).toBe('No template content.')
    expect(($('#body') as HTMLTextAreaElement).value).toBe('No template content.')
    document.title = original
    await settle()
    expect(document.title).toBe(locale.templateTitle)
    t.stop()
    expect(document.title).toBe(original)
    expect($('#empty').textContent).toBe('No template content.')
  })

  it('空模板提示失去表单结构或进入退出区域时恢复原文', async () => {
    start(
      '<form class=js-template-form id=form><div class=preview-section><div class="comment-body markdown-body" id=preview-root>' +
        '<div class=js-template-content-preview><span class=color-fg-muted id=empty>No template content.</span></div></div></div></form>',
      '/setube/fluffy-giggle/issues/templates/edit'
    )
    expect($('#empty').textContent).toBe(locale.emptyTemplate)
    $('#form').className = ''
    await settle()
    expect($('#empty').textContent).toBe('No template content.')
    $('#form').className = 'js-template-form'
    await settle()
    expect($('#empty').textContent).toBe(locale.emptyTemplate)
    $('#preview-root').setAttribute('translate', 'no')
    await settle()
    expect($('#empty').textContent).toBe('No template content.')
  })

  it('同议题页型导航保留旧屏译文，换屏结束后即使复用 DOM 也重判空模板提示', () => {
    const t = start(
      '<form class=js-template-form><div class=preview-section><div class="comment-body markdown-body">' +
        '<div class=js-template-content-preview><span class=color-fg-muted id=empty>No template content.</span></div></div></div></form>',
      '/setube/fluffy-giggle/issues/templates/edit'
    )
    t.flush()
    t.flush()
    t.beginNavigation()
    history.replaceState({}, '', '/setube/fluffy-giggle/issues/templates')
    t.checkLocation()
    expect($('#empty').textContent).toBe(locale.emptyTemplate)
    t.endNavigation()
    expect($('#empty').textContent).toBe('No template content.')
    t.beginNavigation()
    history.replaceState({}, '', '/setube/fluffy-giggle/issues/templates/edit')
    t.checkLocation()
    t.endNavigation()
    expect($('#empty').textContent).toBe(locale.emptyTemplate)
  })

  it('上传页空提交反馈延迟到达并回写后仍翻译，不改变提交说明', async () => {
    const source = 'Add some files to include in this commit.'
    const t = start(
      '<div class=flash-error><div role=alert id=flash></div></div><input id=commit-summary>' +
        '<pre id=user-code>Add some files to include in this commit.</pre>',
      '/setube/effective-octo-happiness/upload'
    )
    ;($('#commit-summary') as HTMLInputElement).value = source
    for (let i = 0; i < 2; i++) {
      $('#flash').textContent = source
      await settle()
      expect($('#flash').textContent).toBe(locale.emptyUpload)
    }
    expect(($('#commit-summary') as HTMLInputElement).value).toBe(source)
    expect($('#user-code').textContent).toBe(source)
    t.stop()
    expect($('#flash').textContent).toBe(source)
  })

  it('All 筛选器延迟插入、重绘及导航后按原生结构重判，用户同名内容不翻译', async () => {
    const html = '<div class=ref-selector-button-text-container><span id=all class=RefSelectorText__DKi677>All</span></div>'
    const t = start(
      '<main id=portal></main><div class=markdown-body>' + html.replace('id=all', 'id=user-all') + '</div>',
      '/setube/fluffy-giggle/settings/rules'
    )
    $('#portal').innerHTML = html
    await settle()
    const node = $('#all').firstChild!
    expect(node.textContent).toBe('全部')
    expect($('#user-all').textContent).toBe('All')
    node.textContent = 'All'
    await settle()
    expect(node.textContent).toBe('全部')
    $('#all').className = 'branch-name'
    await settle()
    expect(node.textContent).toBe('All')
    $('#all').className = 'RefSelectorText__DKi677'
    await settle()
    expect(node.textContent).toBe('全部')
    t.beginNavigation()
    history.replaceState({}, '', '/setube/fluffy-giggle/settings/rules/28740210')
    t.checkLocation()
    $('#portal').append(document.createElement('div'))
    await settle()
    expect(node.textContent).toBe('全部')
    t.endNavigation()
    expect(node.textContent).toBe('All')
  })
})
