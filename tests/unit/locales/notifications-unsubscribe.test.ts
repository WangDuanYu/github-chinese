import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher, type Matcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN/index'
import { zhTW } from '../../../src/locales/zh-TW/index'

const SUBSCRIPTIONS_URL = new URL('https://github.com/notifications/subscriptions')
const COUNTS = [
  ['1', 'thread'],
  ['2', 'threads'],
  ['25', 'threads'],
  ['100', 'threads'],
  ['1,234', 'threads']
] as const
const LANGUAGES = [
  { name: '简体', bundle: zhCN, expected: (count: string) => `你已取消订阅 ${count} 个线程。` },
  { name: '繁体', bundle: zhTW, expected: (count: string) => `你已取消訂閱 ${count} 個討論串。` }
] as const

describe('通知订阅页的批量取消订阅提示（DOM）', () => {
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
  })

  function start(using: Matcher, html = ''): void {
    document.body.innerHTML = html
    translator = createTranslator({ matcher: using, host: window, resolvePages: () => detectPages(SUBSCRIPTIONS_URL) })
    translator.start()
  }

  function flash(content: string): string {
    return `<div class="flash flash-full flash-notice">
      <button class="flash-close js-flash-close" type="button" aria-label="Dismiss this message"><svg></svg></button>
      <div class="js-flash-alert" role="alert" aria-atomic="true">${content}</div>
    </div>`
  }

  function message(): HTMLElement {
    return document.querySelector<HTMLElement>('.js-flash-alert')!
  }

  it('订阅路径同时启用通用词典和通知词典', () => {
    expect(detectPages(SUBSCRIPTIONS_URL)).toEqual(['common', 'notifications'])
  })

  for (const language of LANGUAGES) {
    describe(language.name, () => {
      const using = createMatcher(language.bundle)

      it.each(COUNTS.flatMap(([count, noun]) => ["'", '’'].map(apostrophe => [count, noun, apostrophe] as const)))(
        '数量 %s、名词 %s、撇号 %s 使用正式语言包动态翻译',
        (count, noun, apostrophe) => {
          const source = `You${apostrophe}ve been unsubscribed from ${count} ${noun}.`
          start(using, flash(source))
          expect(message().textContent).toBe(language.expected(count))

          translator!.stop()
          expect(message().textContent).toBe(source)
        }
      )

      it('React 相邻文本节点、注释分段及数量更新均保留节点并重译', () => {
        start(using, flash(''))
        const target = message()
        const prefix = document.createTextNode('You’ve been unsubscribed from ')
        const count = document.createTextNode('1')
        const suffix = document.createTextNode(' thread.')
        target.append(prefix, document.createComment(''), count, document.createComment(''), suffix)
        translator!.flush()
        expect(target.textContent).toBe(language.expected('1'))

        count.data = '25'
        suffix.data = ' threads.'
        translator!.flush()
        expect(target.textContent).toBe(language.expected('25'))

        count.data = '1,234'
        translator!.flush()
        expect(target.textContent).toBe(language.expected('1,234'))
        expect([...target.childNodes]).toContain(count)
        expect([...target.childNodes]).toContain(prefix)
        expect([...target.childNodes]).toContain(suffix)

        translator!.stop()
        expect(target.textContent).toBe('You’ve been unsubscribed from 1,234 threads.')
      })

      it.each(["'", '’'])('运行中新插入的单数提示转为复数（撇号 %s）', async apostrophe => {
        start(using)
        document.body.insertAdjacentHTML('beforeend', flash(`You${apostrophe}ve been unsubscribed from 1 thread.`))
        await new Promise(resolve => setTimeout(resolve, 0))
        translator!.flush()
        expect(message().textContent).toBe(language.expected('1'))

        for (const count of ['25', '1,234']) {
          message().firstChild!.textContent = `You${apostrophe}ve been unsubscribed from ${count} threads.`
          await new Promise(resolve => setTimeout(resolve, 0))
          translator!.flush()
          expect(message().textContent).toBe(language.expected(count))
        }

        translator!.stop()
        expect(message().textContent).toBe(`You${apostrophe}ve been unsubscribed from 1,234 threads.`)
      })

      it.each(["'", '’'])('strong 数量槽位动态翻译（撇号 %s），停止翻译时还原原文', apostrophe => {
        const source = `You${apostrophe}ve been unsubscribed from <strong>1</strong> thread.`
        start(using, flash(source))
        const target = message()
        const strong = target.querySelector('strong')!
        const suffix = strong.nextSibling!
        expect(target.textContent).toBe(language.expected('1'))
        expect(strong.textContent).toBe('1')

        strong.firstChild!.textContent = '25'
        suffix.textContent = ' threads.'
        translator!.flush()
        expect(target.textContent).toBe(language.expected('25'))

        strong.firstChild!.textContent = '1,234'
        translator!.flush()
        expect(target.textContent).toBe(language.expected('1,234'))
        expect(target.querySelector('strong')).toBe(strong)
        expect(strong.nextSibling).toBe(suffix)

        translator!.stop()
        expect(target.innerHTML).toBe(`You${apostrophe}ve been unsubscribed from <strong>1,234</strong> threads.`)
      })

      it('非数字元素不被作为取消订阅数量翻译', () => {
        const source = 'You’ve been unsubscribed from <strong>all</strong> threads.'
        start(using, flash(source))
        expect(message().innerHTML).toBe(source)
      })

      it('用户正文中同形的提示及数字加粗保持原文', () => {
        const content = ["'", '’']
          .flatMap(apostrophe =>
            COUNTS.map(
              ([count, noun]) =>
                `<p>You${apostrophe}ve been unsubscribed from ${count} ${noun}.</p>` +
                `<p>You${apostrophe}ve been unsubscribed from <strong>${count}</strong> ${noun}.</p>`
            )
          )
          .join('')
        start(using, `<div class="markdown-body">${content}</div>`)
        expect(document.querySelector('.markdown-body')!.innerHTML).toBe(content)
      })
    })
  }
})
