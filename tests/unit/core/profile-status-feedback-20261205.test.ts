import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { settle } from './helpers'

const LIST_FORM =
  '<dialog open class="Overlay js-follow-list"><form class="js-user-list-form">' +
  '<auto-check src="/stars/1962257451/list-check?attr=name"><input id="user_list_name" value="sample" required></auto-check>' +
  '<p class="js-user-list-error" hidden></p></form></dialog>'

/** 隔离世界无法读取 GitHub Event 子类的自定义字段；原生消息在派发返回后才写入。 */
function dispatchValidity(input: HTMLInputElement, source: string, type = 'auto-check-error'): void {
  input.dispatchEvent(new Event(type, { bubbles: true }))
  input.setCustomValidity(source)
}

describe.each([
  {
    name: '简体中文',
    bundle: zhCN,
    status: '设置状态',
    updated: '你的状态已更新。',
    validation: '验证失败',
    verifying: '验证中…',
    verifyingAscii: '验证中...'
  },
  {
    name: '繁體中文',
    bundle: zhTW,
    status: '設定狀態',
    updated: '你的狀態已更新。',
    validation: '驗證失敗',
    verifying: '驗證中…',
    verifyingAscii: '驗證中...'
  }
])('$name 个人资料状态与列表自动校验', locale => {
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState(null, '', '/')
  })

  it('按个人资料页路由翻译状态入口、更新提示和列表验证提示', () => {
    history.replaceState(null, '', '/1962257451?tab=stars')
    document.body.innerHTML =
      '<button><span class="Button-label"><div class="d-flex"><div class="user-status-message-wrapper"><div class="css-truncate css-truncate-target"><span class="color-fg-muted">Set status</span></div></div></div></span></button>' +
      '<div class="user-status-message-wrapper"><div class="css-truncate"><span>On vacation</span></div></div>' +
      '<div role="status">Your status has been updated.</div>'

    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle), translateTime: false })
    translator.start()

    expect(document.querySelector('button span')?.textContent).toBe(locale.status)
    expect(document.querySelectorAll('.user-status-message-wrapper')[1]?.textContent?.trim()).toBe('On vacation')
    expect(document.querySelector('[role="status"]')?.textContent).toBe(locale.updated)
  })

  function startListForm(): HTMLInputElement {
    document.body.innerHTML = LIST_FORM
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle), translateTime: false })
    translator.start()
    return document.querySelector<HTMLInputElement>('#user_list_name')!
  }

  it.each(['/dashboard', '/1962257451?tab=stars', '/feed', '/stars/1962257451/lists/1', '/wrong-nebula/forma'])(
    '不依赖事件 detail，翻译派发返回后才设置的原生校验消息：%s',
    async path => {
      history.replaceState(null, '', path)
      const input = startListForm()
      for (const [type, source, translated] of [
        ['auto-check-start', 'Verifying…', locale.verifying],
        ['auto-check-error', 'Validation failed', locale.validation],
        ['auto-check-start', 'Verifying...', locale.verifyingAscii]
      ]) {
        dispatchValidity(input, source!, type)
        await Promise.resolve()
        expect(input.validationMessage).toBe(translated)
        expect(input.validity.customError).toBe(true)
        expect(input.value).toBe('sample')
      }
    }
  )

  it('保留站点后续设置的自定义错误及清空结果，停用时只还原自己的译文', async () => {
    const input = startListForm()
    dispatchValidity(input, 'Validation failed')
    await Promise.resolve()
    expect(input.validationMessage).toBe(locale.validation)

    input.setCustomValidity('Custom server error')
    translator!.setMatcher(createMatcher(locale.bundle))
    expect(input.validationMessage).toBe('Custom server error')
    translator!.stop()
    expect(input.validationMessage).toBe('Custom server error')

    translator!.start()
    dispatchValidity(input, 'Validation failed')
    await Promise.resolve()
    input.setCustomValidity('')
    translator!.stop()
    expect(input.validationMessage).toBe('')
    expect(input.validity.valid).toBe(true)

    translator!.start()
    dispatchValidity(input, 'Validation failed')
    await Promise.resolve()
    translator!.stop()
    expect(input.validationMessage).toBe('Validation failed')
    dispatchValidity(input, 'Verifying…', 'auto-check-start')
    await Promise.resolve()
    expect(input.validationMessage).toBe('Verifying…')
  })

  it('切换语言时重译当前原生错误，并在停用时还原英文', async () => {
    const input = startListForm()
    dispatchValidity(input, 'Validation failed')
    await Promise.resolve()
    expect(input.validationMessage).toBe(locale.validation)
    translator!.setLocale(createMatcher(locale.bundle === zhCN ? zhTW : zhCN), locale.bundle === zhCN ? 'zh-TW' : 'zh-CN')
    expect(input.validationMessage).toBe(locale.bundle === zhCN ? '驗證失敗' : '验证失败')
    translator!.stop()
    expect(input.validationMessage).toBe('Validation failed')
  })

  it('启用时处理已有消息，动态插入的弹窗也能处理已有原生错误', async () => {
    document.body.innerHTML = LIST_FORM
    const input = document.querySelector<HTMLInputElement>('#user_list_name')!
    input.setCustomValidity('Validation failed')
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle), translateTime: false })
    translator.start()
    expect(input.validationMessage).toBe(locale.validation)
    input.closest('dialog')!.remove()

    const container = document.createElement('div')
    container.innerHTML = LIST_FORM
    const replacement = container.querySelector<HTMLInputElement>('input')!
    replacement.setCustomValidity('Verifying…')
    document.body.append(container)
    await settle()
    expect(input.validationMessage).toBe('Validation failed')
    expect(replacement.validationMessage).toBe(locale.verifying)
  })

  it('停用后不执行尚在等待的原生校验翻译，断开的节点也不翻译', async () => {
    const input = startListForm()
    dispatchValidity(input, 'Validation failed')
    translator!.stop()
    await Promise.resolve()
    expect(input.validationMessage).toBe('Validation failed')
    translator!.start()
    dispatchValidity(input, 'Verifying…', 'auto-check-start')
    input.remove()
    await settle()
    expect(input.validationMessage).toBe('Verifying…')
  })

  it.each(['<div translate="no"><auto-check><input value="sample"></auto-check></div>', '<input value="sample">'])(
    '忽略退出翻译区域与 auto-check 之外的输入框：%s',
    async html => {
      startListForm()
      document.body.innerHTML = html
      const input = document.querySelector('input')!
      dispatchValidity(input, 'Validation failed')
      await settle()
      expect(input.validationMessage).toBe('Validation failed')
    }
  )
})
