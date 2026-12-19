import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from './helpers'

// GitHub 为有语言的代码和无语言纯文本代码使用两类外壳，复制按钮结构相同。
const codeBlockFor = (classes: string) =>
  '<div class="' +
  classes +
  ' notranslate position-relative overflow-auto" id="highlight">' +
  '<pre class="notranslate" id="code">Copied! Copy code to clipboard</pre>' +
  '<div class="zeroclipboard-container position-absolute right-0 top-0" id="copy-container">' +
  '<clipboard-copy id="copy" class="ClipboardButton btn js-clipboard-copy" role="button" tabindex="0" ' +
  'aria-label="Copy code to clipboard" data-copy-feedback="Copied!" value="Copied! Copy code to clipboard">' +
  '<svg aria-hidden="true" class="js-clipboard-copy-icon"></svg></clipboard-copy></div></div>'

describe.each([
  { name: '语法高亮', classes: 'highlight highlight-source-js' },
  { name: '纯文本代码', classes: 'snippet-clipboard-content' }
])('Markdown 复制外壳（$name）', wrapper => {
  const codeBlock = () => codeBlockFor(wrapper.classes)
  describe.each([
    { name: '简体', bundle: zhCN, copy: '复制代码到剪贴板', copied: '已复制！' },
    { name: '繁体', bundle: zhTW, copy: '將程式碼複製到剪貼簿', copied: '已複製！' }
  ])('Markdown 原生复制反馈（$name）', locale => {
    let translator: Translator | undefined
    function start(body = '<div class="markdown-body" id="body">' + codeBlock() + '</div>', path = '/microsoft/vscode/issues/519') {
      history.replaceState(null, '', path)
      document.body.innerHTML = body
      translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle) })
      translator.start()
      return translator
    }
    afterEach(() => {
      translator?.stop()
      document.body.replaceChildren()
      history.replaceState(null, '', '/')
    })

    it('翻译代码复制提示并保留代码及剪贴板内容，停用后恢复', () => {
      const t = start()
      expect($('#copy').getAttribute('aria-label')).toBe(locale.copy)
      expect($('#copy').getAttribute('data-copy-feedback')).toBe(locale.copied)
      expect($('#copy').getAttribute('value')).toBe('Copied! Copy code to clipboard')
      expect($('#code').textContent).toBe('Copied! Copy code to clipboard')
      t.stop()
      expect($('#copy').getAttribute('aria-label')).toBe('Copy code to clipboard')
      expect($('#copy').getAttribute('data-copy-feedback')).toBe('Copied!')
    })

    it('点击后反馈变更、延迟插入与原生按钮复用都能翻译', async () => {
      start('<div class="markdown-body" id="body"></div>')
      $('#body').innerHTML = codeBlock()
      await settle()
      expect($('#copy').getAttribute('data-copy-feedback')).toBe(locale.copied)
      $('#copy').setAttribute('aria-label', 'Copied!')
      await settle()
      expect($('#copy').getAttribute('aria-label')).toBe(locale.copied)
      $('#copy').setAttribute('aria-label', 'Copy code to clipboard')
      $('#copy').setAttribute('data-copy-feedback', 'Copied!')
      await settle()
      expect($('#copy').getAttribute('aria-label')).toBe(locale.copy)
      expect($('#copy').getAttribute('data-copy-feedback')).toBe(locale.copied)
    })

    it.each(['translate="no"', 'data-gcn-ignore', 'contenteditable="true"', 'class="notranslate"'])('不越过外层退出标记 %s', exit => {
      start('<section ' + exit + '><div class="markdown-body">' + codeBlock() + '</div></section>')
      expect($('#copy').getAttribute('aria-label')).toBe('Copy code to clipboard')
      expect($('#copy').getAttribute('data-copy-feedback')).toBe('Copied!')
    })

    it('不修改普通正文、嵌入代码中的仿制控件或自定义反馈', () => {
      start(
        '<div class="markdown-body"><p id="prose">Copied!</p><pre>' +
          codeBlock() +
          '</pre>' +
          '<clipboard-copy id="ordinary" class="ClipboardButton js-clipboard-copy" role="button" value="x" ' +
          'aria-label="Copy code to clipboard" data-copy-feedback="Copied!"></clipboard-copy></div>'
      )
      expect($('#prose').textContent).toBe('Copied!')
      expect($('#copy').getAttribute('data-copy-feedback')).toBe('Copied!')
      expect($('#ordinary').getAttribute('data-copy-feedback')).toBe('Copied!')
    })

    it('原生结构或外层保护改变后还原，恢复结构后重译', async () => {
      start()
      $('#body').setAttribute('translate', 'no')
      await settle()
      expect($('#copy').getAttribute('data-copy-feedback')).toBe('Copied!')
      $('#body').removeAttribute('translate')
      await settle()
      expect($('#copy').getAttribute('data-copy-feedback')).toBe(locale.copied)
      $('#copy').classList.remove('js-clipboard-copy')
      await settle()
      expect($('#copy').getAttribute('data-copy-feedback')).toBe('Copied!')
      $('#copy').classList.add('js-clipboard-copy')
      await settle()
      expect($('#copy').getAttribute('data-copy-feedback')).toBe(locale.copied)
      $('#copy').setAttribute('data-copy-feedback', 'Custom Copied!')
      await settle()
      expect($('#copy').getAttribute('data-copy-feedback')).toBe('Custom Copied!')
    })

    it('GitHub 把译文缓存为临时反馈和原始标签时，停用仍恢复英文', async () => {
      const t = start()
      const savedLabel = $('#copy').getAttribute('aria-label')!
      $('#copy').setAttribute('aria-label', $('#copy').getAttribute('data-copy-feedback')!)
      await settle()
      expect($('#copy').getAttribute('aria-label')).toBe(locale.copied)
      $('#copy').setAttribute('aria-label', savedLabel)
      await settle()
      t.stop()
      expect($('#copy').getAttribute('aria-label')).toBe('Copy code to clipboard')
      expect($('#copy').getAttribute('data-copy-feedback')).toBe('Copied!')
    })

    it.each(['translate="no"', 'data-gcn-ignore'])('高亮外壳的显式退出属性 %s 继续生效', async exit => {
      start('<div class="markdown-body">' + codeBlock().replace('id="highlight"', 'id="highlight" ' + exit) + '</div>')
      expect($('#copy').getAttribute('data-copy-feedback')).toBe('Copied!')
    })

    it('纯代码容器内不放行复制按钮', () => {
      start('<div class="js-file-line-container">' + codeBlock() + '</div>')
      expect($('#copy').getAttribute('data-copy-feedback')).toBe('Copied!')
    })

    it('PR 正文延迟加载、反馈重绘与整体代码块替换后保持汉化', async () => {
      const t = start('<div class="markdown-body" id="body"></div>', '/spinel-coop/spinel/pull/294')
      $('#body').innerHTML = codeBlock()
      await settle()
      expect($('#copy').getAttribute('data-copy-feedback')).toBe(locale.copied)
      const control = $('#copy')
      const code = $('#code')
      for (let index = 0; index < 3; index++) {
        control.setAttribute('aria-label', 'Copied!')
        control.setAttribute('data-copy-feedback', 'Copied!')
        await settle()
        expect(control.getAttribute('aria-label')).toBe(locale.copied)
        expect(control.getAttribute('data-copy-feedback')).toBe(locale.copied)
        expect($('#code')).toBe(code)
        expect(code.textContent).toBe('Copied! Copy code to clipboard')
      }
      $('#body').innerHTML = codeBlock()
      await settle()
      expect($('#copy')).not.toBe(control)
      expect($('#copy').getAttribute('aria-label')).toBe(locale.copy)
      expect($('#copy').getAttribute('data-copy-feedback')).toBe(locale.copied)
      t.stop()
      expect($('#copy').getAttribute('aria-label')).toBe('Copy code to clipboard')
      expect($('#copy').getAttribute('data-copy-feedback')).toBe('Copied!')
    })
  })
})
