import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from './helpers'

const route = '/octo-org/example/settings/actions/runners/new'
const commandId = 'clipboard-copy-content-win-create-a-folder-under-the-drive-root'
// 固定合成命令；不使用真实注册链接、令牌或复制负载。
const command = 'mkdir actions-runner; echo &quot;Copied! Copy text&quot;; cd actions-runner'
const commandText = 'mkdir actions-runner; echo "Copied! Copy text"; cd actions-runner'
const folderComment = '# Create a folder under the drive root'
const yamlComment = '# Use this YAML in your workflow file for each job'

/** 原生运行器注册页 CopyBlock：for 关联按钮内命令，复制控件没有 value。 */
function runnerInstructions(platform = 'windows'): string {
  return (
    '<div id=instructions class="js-actions-runner-instructions"><div class="js-actions-runner-' +
    platform +
    '-instructions">' +
    '<p>Download</p><div id=block class="color-bg-subtle border-0 rounded-2 tmp-p-3">' +
    `<code id=code class="f6 p-0 lh-default"><span id=comment class="color-fg-muted px-2">${folderComment}</span><br>` +
    '<span id=line data-view-component="true"><clipboard-copy id=copy aria-label="Copy text" data-copy-feedback="Copied!" data-tooltip-direction="ne" role="button" tabindex="0" for="' +
    commandId +
    '" data-view-component="true" class="CopyBlock d-block position-relative px-2 tmp-px-2 py-1 tmp-py-1">' +
    '<span class=color-fg-muted>$</span><span id="' +
    commandId +
    '">' +
    command +
    '</span><svg class=octicon-copy aria-hidden=true></svg></clipboard-copy>' +
    '<div id=feedback aria-live="polite" aria-atomic="true" class=sr-only data-clipboard-copy-feedback></div></span></code></div></div></div>'
  )
}

/** 最后一条 YAML 用法不属于平台指令，使用固定 self-hosted-yaml 关联。 */
function runnerYaml(): string {
  return (
    '<div id=instructions class=js-actions-runner-instructions><code id=code class="f6 p-0 lh-default">' +
    `<span id=comment class="color-fg-muted px-2">${yamlComment}</span><br><span>` +
    '<clipboard-copy id=copy class=CopyBlock data-view-component=true role=button aria-label="Copy text" data-copy-feedback="Copied!" for=self-hosted-yaml>' +
    '<span id=self-hosted-yaml>runs-on: self-hosted</span></clipboard-copy>' +
    '<div id=feedback aria-live=polite aria-atomic=true data-clipboard-copy-feedback></div></span></code></div>'
  )
}

describe.each([
  { name: '简体', bundle: zhCN, other: zhTW, copy: '复制文本', copied: '已复制！', otherCopy: '複製文字', otherCopied: '已複製！' },
  { name: '繁体', bundle: zhTW, other: zhCN, copy: '複製文字', copied: '已複製！', otherCopy: '复制文本', otherCopied: '已复制！' }
])('自托管运行器原生复制反馈（$name）', locale => {
  let translator: Translator | undefined
  const simplified = locale.name === '简体'
  const folder = simplified ? '# 在驱动器根目录下创建文件夹' : '# 在磁碟機根目錄下建立資料夾'

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  function start(html = runnerInstructions(), path = route): Translator {
    history.replaceState({}, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle), translateTime: false })
    translator.start()
    return translator
  }

  function expectTranslated(): void {
    expect($('#copy').getAttribute('aria-label')).toBe(locale.copy)
    expect($('#copy').getAttribute('data-copy-feedback')).toBe(locale.copied)
  }

  function expectOriginal(): void {
    expect($('#copy').getAttribute('aria-label')).toBe('Copy text')
    expect($('#copy').getAttribute('data-copy-feedback')).toBe('Copied!')
  }

  it('平台指令外的 self-hosted YAML 复制反馈译出，YAML 内容和 for 不变', async () => {
    const t = start(runnerYaml())
    const control = $('#copy')
    const yaml = $('#self-hosted-yaml')
    const node = yaml.firstChild
    expectTranslated()
    expect($('#comment').textContent).toBe(simplified ? '# 在工作流文件的每个作业中使用以下 YAML' : '# 在工作流程檔案的每個作業中使用以下 YAML')
    expect(yaml.textContent).toBe('runs-on: self-hosted')
    expect(control.getAttribute('for')).toBe('self-hosted-yaml')
    control.setAttribute('aria-label', 'Copied!')
    await settle()
    expect(control.getAttribute('aria-label')).toBe(locale.copied)
    control.setAttribute('aria-label', 'Copy text')
    yaml.firstChild!.textContent = 'runs-on: [self-hosted, Linux, X64] # Copy text Copied!'
    await settle()
    expectTranslated()
    expect(yaml.textContent).toBe('runs-on: [self-hosted, Linux, X64] # Copy text Copied!')
    t.stop()
    expectOriginal()
    expect($('#comment').textContent).toBe(yamlComment)
    expect(yaml.firstChild).toBe(node)
    expect(yaml.textContent).toBe('runs-on: [self-hosted, Linux, X64] # Copy text Copied!')
    expect(control.getAttribute('for')).toBe('self-hosted-yaml')
  })

  it.each([
    ['缺少原生根容器', (html: string) => html.replace('js-actions-runner-instructions', 'custom-instructions')],
    ['缺少固定关联 id', (html: string) => html.replaceAll('self-hosted-yaml', 'custom-yaml')],
    [
      '目标不是 span',
      (html: string) =>
        html.replace('<span id=self-hosted-yaml>runs-on: self-hosted</span>', '<div id=self-hosted-yaml>runs-on: self-hosted</div>')
    ],
    ['目标含子元素', (html: string) => html.replace('>runs-on: self-hosted</span>', '><b>runs-on: self-hosted</b></span>')],
    ['反馈身份缺失', (html: string) => html.replace('data-clipboard-copy-feedback', 'data-custom-feedback')],
    ['位于正文', (html: string) => '<div class=markdown-body>' + html + '</div>'],
    ['位于纯代码容器', (html: string) => '<pre>' + html + '</pre>']
  ])('YAML %s 时保持原文', (_name, transform) => {
    start(transform(runnerYaml()))
    expectOriginal()
    expect($('#comment').textContent).toBe(yamlComment)
  })

  it('企业注册页复用运行器步骤说明，复制命令和原生关联保持不变', () => {
    const t = start(runnerInstructions(), '/enterprises/octo/settings/actions/runners/new')
    expectTranslated()
    expect($('#comment').textContent).toBe(folder)
    expect($('#copy').getAttribute('for')).toBe(commandId)
    expect(document.getElementById(commandId)!.textContent).toBe(commandText)
    t.stop()
    expectOriginal()
    expect($('#comment').textContent).toBe(folderComment)
  })

  it.each(['windows', 'unix'])('%s 指令翻译步骤说明和固定反馈，保留命令、for、节点和复制负载', platform => {
    const t = start(runnerInstructions(platform))
    const control = $('#copy')
    const commandNode = document.getElementById(commandId)!
    const children = [...control.childNodes]
    const comment = $('#comment').firstChild
    expect(t.pages).toEqual(['common', 'repository', 'repo-settings'])
    expectTranslated()
    expect(control.hasAttribute('value')).toBe(false)
    expect(control.getAttribute('for')).toBe(commandId)
    expect(commandNode.textContent).toBe(commandText)
    expect($('#comment').textContent).toBe(folder)
    expect($('#feedback').textContent).toBe('')
    expect(control.getAttribute('data-tooltip-direction')).toBe('ne')
    control.setAttribute('value', 'SYNTHETIC_COPY_VALUE: Copy text Copied!')
    t.flush()
    expect(control.getAttribute('value')).toBe('SYNTHETIC_COPY_VALUE: Copy text Copied!')
    t.stop()
    expectOriginal()
    expect(control.getAttribute('for')).toBe(commandId)
    expect(control.getAttribute('value')).toBe('SYNTHETIC_COPY_VALUE: Copy text Copied!')
    expect($('#comment').firstChild).toBe(comment)
    expect($('#code').textContent).toBe(folderComment + '$' + commandText)
    expect([...control.childNodes]).toEqual(children)
    expect(document.getElementById(commandId)).toBe(commandNode)
  })

  it('原生步骤说明动态更新时只翻译已知注释，不改写同文的复制目标', async () => {
    const t = start(runnerInstructions('unix'))
    const comment = $('#comment')
    const target = document.getElementById(commandId)!
    const steps = [
      ['# Create a folder', '# 创建文件夹', '# 建立資料夾'],
      ['# Download the latest runner package', '# 下载最新版运行器安装包', '# 下載最新版執行器套件'],
      ['# Optional: Validate the hash', '# 可选：验证哈希值', '# 選用：驗證雜湊值'],
      ['# Extract the installer', '# 解压安装包', '# 解壓縮安裝套件'],
      ['# Create the runner and start the configuration experience', '# 创建运行器并开始配置', '# 建立執行器並開始設定'],
      ['# Run it!', '# 启动运行器！', '# 啟動執行器！'],
      ['# Custom step', '# Custom step', '# Custom step'],
      ['Download', 'Download', 'Download'],
      ['# Last step, run it!', '# 最后一步：启动运行器！', '# 最後一步：啟動執行器！']
    ] as const
    for (const [source, cn, tw] of steps) {
      comment.firstChild!.textContent = source
      target.textContent = source
      await settle()
      expect(comment.textContent).toBe(simplified ? cn : tw)
      expect(target.textContent).toBe(source)
    }
    t.stop()
    expect(comment.textContent).toBe('# Last step, run it!')
  })

  it('仅翻译紧邻复制行的单节点说明，移入命令、替换或停用时恢复', async () => {
    const t = start()
    const comment = $('#comment')
    const replacement = comment.cloneNode(false) as Element
    replacement.textContent = folderComment
    comment.replaceWith(replacement)
    $('#copy').append(comment)
    await settle()
    expect(comment.textContent).toBe(folderComment)
    expect(replacement.textContent).toBe(folder)
    replacement.setAttribute('translate', 'no')
    await settle()
    expect(replacement.textContent).toBe(folderComment)
    replacement.removeAttribute('translate')
    await settle()
    expect(replacement.textContent).toBe(folder)
    replacement.append(document.createElement('span'))
    await settle()
    expect(replacement.textContent).toBe(folderComment)
    t.stop()
    expect(comment.textContent).toBe(folderComment)
  })

  it('点击后英文反馈及原标签反复写回时重译，异步代码变化仍保持原文', async () => {
    start()
    const control = $('#copy')
    for (let i = 0; i < 2; i++) {
      control.setAttribute('aria-label', 'Copied!')
      control.setAttribute('data-copy-feedback', 'Copied!')
      await settle()
      expect(control.getAttribute('aria-label')).toBe(locale.copied)
      control.setAttribute('aria-label', 'Copy text')
      await settle()
      expectTranslated()
    }
    document.getElementById(commandId)!.textContent = 'echo "Copied!"; echo "Copy text"'
    await settle()
    expectTranslated()
    expect(document.getElementById(commandId)!.textContent).toBe('echo "Copied!"; echo "Copy text"')
  })

  it('复制组件缓存本实例译文并写回后，停用仍恢复正确英文原文', async () => {
    const t = start()
    const control = $('#copy')
    const savedLabel = control.getAttribute('aria-label')!
    control.setAttribute('aria-label', control.getAttribute('data-copy-feedback')!)
    await settle()
    expect(control.getAttribute('aria-label')).toBe(locale.copied)
    control.setAttribute('aria-label', savedLabel)
    await settle()
    expectTranslated()
    t.stop()
    expectOriginal()
  })

  it('延迟插入及整个指令区域替换后翻译新控件，并还原脱离文档的旧控件', async () => {
    start('<main id=portal></main>')
    $('#portal').innerHTML = runnerInstructions()
    await settle()
    expectTranslated()
    const previous = $('#copy')
    $('#portal').innerHTML = runnerInstructions('unix')
    await settle()
    expect($('#copy')).not.toBe(previous)
    expectTranslated()
    expect(previous.getAttribute('aria-label')).toBe('Copy text')
    expect(previous.getAttribute('data-copy-feedback')).toBe('Copied!')
  })

  it('for 或目标 id 不再匹配时还原，重新关联同控件内命令时重译', async () => {
    start()
    const control = $('#copy')
    control.setAttribute('for', commandId + '-missing')
    await settle()
    expectOriginal()
    expect($('#comment').textContent).toBe(folderComment)
    control.setAttribute('for', commandId)
    await settle()
    expectTranslated()
    expect($('#comment').textContent).toBe(folder)
    const target = document.getElementById(commandId)!
    target.id = commandId + '-next'
    await settle()
    expectOriginal()
    control.setAttribute('for', target.id)
    await settle()
    expectTranslated()
    expect(target.textContent).toBe(commandText)
  })

  it('移动到正文、退出区域或纯代码容器中还原；移回原生页面后重译', async () => {
    start(runnerInstructions() + '<div id=user class=markdown-body></div><div id=exit translate=no></div><pre id=source></pre>')
    const native = $('#instructions')
    for (const selector of ['#user', '#exit', '#source']) {
      $(selector).append(native)
      await settle()
      expectOriginal()
      document.body.prepend(native)
      await settle()
      expectTranslated()
    }
  })

  it('同类型路由换屏等待时保留旧屏译文，结束后还原不再符合路径的控件', async () => {
    const t = start()
    t.beginNavigation()
    history.replaceState({}, '', '/octo-org/example/settings/actions')
    t.checkLocation()
    $('#block').append(document.createElement('span'))
    await settle()
    expectTranslated()
    expect($('#comment').textContent).toBe(folder)
    t.endNavigation()
    expectOriginal()
    expect($('#comment').textContent).toBe(folderComment)
    t.beginNavigation()
    history.replaceState({}, '', route)
    t.checkLocation()
    document.body.innerHTML = runnerInstructions('unix')
    t.endNavigation()
    expectTranslated()
    expect(document.getElementById(commandId)!.textContent).toBe(commandText)
  })

  it('语言切换更新固定属性和注释，脱离文档后立即停用也还原', () => {
    const t = start()
    const comment = $('#comment')
    t.setLocale(createMatcher(locale.other), locale.name === '简体' ? 'zh-TW' : 'zh-CN')
    expect(comment.textContent).toBe(simplified ? '# 在磁碟機根目錄下建立資料夾' : '# 在驱动器根目录下创建文件夹')
    expect($('#copy').getAttribute('aria-label')).toBe(locale.otherCopy)
    expect($('#copy').getAttribute('data-copy-feedback')).toBe(locale.otherCopied)
    expect(document.getElementById(commandId)!.textContent).toBe(commandText)
    const control = $('#copy')
    $('#instructions').remove()
    t.stop()
    expect(comment.textContent).toBe(folderComment)
    expect(control.getAttribute('aria-label')).toBe('Copy text')
    expect(control.getAttribute('data-copy-feedback')).toBe('Copied!')
  })

  it('自定义反馈和标签、value 及非关联来源保持原文', () => {
    start(
      runnerInstructions()
        .replace('aria-label="Copy text"', 'aria-label="Copy custom command"')
        .replace('data-copy-feedback="Copied!"', 'data-copy-feedback="Copied custom command!"')
    )
    expect($('#copy').getAttribute('aria-label')).toBe('Copy custom command')
    expect($('#copy').getAttribute('data-copy-feedback')).toBe('Copied custom command!')
    expect(document.getElementById(commandId)!.textContent).toBe(commandText)
  })

  it.each([
    '/octo-org/example/settings/actions',
    '/octo-org/example/settings/actions/runners',
    '/octo-org/example/settings/actions/runners/new/custom',
    '/octo-org/example/issues/1',
    '/octo-org/example/pkgs/container/example'
  ])('其他路径 %s 上同形 for 控件保持原文', path => {
    start(runnerInstructions(), path)
    expectOriginal()
    expect($('#comment').textContent).toBe(folderComment)
  })

  it.each([
    ['缺少原生指令容器', (html: string) => html.replace('js-actions-runner-windows-instructions', 'user-instructions')],
    ['缺少原生 code 身份', (html: string) => html.replace('f6 p-0 lh-default', 'example-code')],
    ['缺少 CopyBlock 身份', (html: string) => html.replace('CopyBlock ', 'ExampleBlock ')],
    ['缺少 for 关联', (html: string) => html.replace('for="' + commandId + '"', '')],
    ['for 前缀不匹配', (html: string) => html.replaceAll(commandId, 'example-command')],
    [
      '目标位于控件外',
      (html: string) =>
        html
          .replace('<span id="' + commandId + '">' + command + '</span>', '')
          .replace('</code>', '<span id="' + commandId + '">' + command + '</span></code>')
    ],
    ['缺少原生反馈节点', (html: string) => html.replace('data-clipboard-copy-feedback', 'data-example-feedback')],
    ['位于正文', (html: string) => '<div class=markdown-body>' + html + '</div>'],
    ['位于评论', (html: string) => '<div class=comment-body>' + html + '</div>'],
    ['显式禁止翻译', (html: string) => '<div translate=no>' + html + '</div>'],
    ['编辑区', (html: string) => '<div contenteditable=true>' + html + '</div>'],
    ['扩展退出区', (html: string) => '<div data-gcn-ignore>' + html + '</div>'],
    ['不翻译类名', (html: string) => '<div class=notranslate>' + html + '</div>'],
    ['纯代码容器', (html: string) => '<div class=js-file-line-container>' + html + '</div>'],
    ['嵌套 pre', (html: string) => '<pre>' + html + '</pre>']
  ])('%s 时不会放行或改写原始命令', (_name, transform) => {
    start(transform(runnerInstructions()))
    expectOriginal()
    expect($('#comment').textContent).toBe(folderComment)
    const target = document.getElementById(commandId)
    if (target) expect(target.textContent).toBe(commandText)
  })
})
