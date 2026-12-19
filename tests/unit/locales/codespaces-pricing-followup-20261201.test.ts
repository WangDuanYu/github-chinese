import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { settle } from '../core/helpers'

let translator: Translator | undefined
let originalHref: string
let originalTitle: string
beforeEach(() => {
  originalHref = location.href
  originalTitle = document.title
})
afterEach(() => {
  translator?.stop()
  translator = undefined
  document.body.replaceChildren()
  history.replaceState(null, '', originalHref)
  document.title = originalTitle
})

describe.each([
  { language: 'zh-CN', bundle: zhCN, tw: false },
  { language: 'zh-TW', bundle: zhTW, tw: true }
])('$language 代码空间空名称和定价比较表补漏', locale => {
  const matcher = createMatcher(locale.bundle)
  const expected = (cn: string, tw: string) => (locale.tw ? tw : cn)

  function start(path: string, html: string): Translator {
    history.replaceState(null, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ host: window, matcher })
    translator.start()
    return translator
  }

  it.each(['', ' '])('删除空名称 %j 的成功消息可译出，隐藏空引号', name => {
    const source = `Codespace "${name}" deleted.`
    expect(matcher.translate(source, ['common', 'codespaces'])).toBe(expected('代码空间已删除。', '程式碼空間已刪除。'))
    expect(matcher.translate(source, ['common', 'repository'])).toBeUndefined()
  })

  it.each(['', '  '])('删除确认支持空名称 %j，使用完整的代码空间提示', name => {
    const source = `Are you sure you want to delete ${name}?`
    expect(matcher.translate(source, ['common', 'codespaces'])).toBe(expected('确定要删除此代码空间吗？', '確定要刪除此程式碼空間嗎？'))
    expect(matcher.translate(source, ['common', 'repository'])).toBeUndefined()
  })

  it('实采删除确认和特殊使用时间可翻译，沿用标点空白规则并保留非空名称', async () => {
    const source = '\n      Are you sure you want to delete ?\n'
    start(
      '/codespaces',
      `<main><p id="last-used" class="f6 mb-0 mr-2 text-small color-fg-muted">Last used less than a minute ago</p><dialog id="delete-codespace-dialog" class="Overlay"><div id="confirm" data-view-component="true" class="Overlay-body">${source}</div></dialog></main>`
    )
    const confirm = document.querySelector('#confirm')!
    const lastUsed = document.querySelector('#last-used')!
    const confirmText = confirm.firstChild as Text
    const lastUsedText = lastUsed.firstChild as Text
    // 全角句末标点后的空白按匹配器的既有规则省略，开头缩进保留。
    expect(confirm.textContent).toBe(expected('\n      确定要删除此代码空间吗？', '\n      確定要刪除此程式碼空間嗎？'))
    expect(lastUsed.textContent).toBe(expected('上次于不到 1分钟前使用', '上次於不到 1 分鐘前使用'))

    confirmText.data = 'Are you sure you want to delete fluffy-space-waffle?'
    lastUsedText.data = 'Last used 1 minute ago'
    await settle()
    expect(confirm.textContent).toBe(expected('确定要删除 fluffy-space-waffle 吗？', '確定要刪除 fluffy-space-waffle 嗎？'))
    expect(lastUsed.textContent).toBe(expected('上次于 1分钟前使用', '上次於 1 分鐘前使用'))
    expect(confirm.firstChild).toBe(confirmText)
    expect(lastUsed.firstChild).toBe(lastUsedText)
    translator!.stop()
    expect(confirm.textContent).toBe('Are you sure you want to delete fluffy-space-waffle?')
    expect(lastUsed.textContent).toBe('Last used 1 minute ago')
  })

  it('晚插入的空名称确认和特殊时间仍翻译，用户正文、代码、输入值保留原文', async () => {
    const confirm = 'Are you sure you want to delete ?'
    const time = 'Last used less than a minute ago'
    start(
      '/codespaces',
      `<main><div id="late"></div><article class="markdown-body"><p id="user-confirm">${confirm}</p><p id="user-time">${time}</p></article><pre id="code-confirm">${confirm}</pre><code id="code-time">${time}</code><input id="input-confirm" value="${confirm}"><textarea id="input-time">${time}</textarea></main>`
    )
    document.querySelector('#late')!.innerHTML =
      `<dialog><div id="late-confirm" class="Overlay-body">${confirm}</div></dialog><p id="late-time">${time}</p>`
    await settle()
    expect(document.querySelector('#late-confirm')!.textContent).toBe(expected('确定要删除此代码空间吗？', '確定要刪除此程式碼空間嗎？'))
    expect(document.querySelector('#late-time')!.textContent).toBe(expected('上次于不到 1分钟前使用', '上次於不到 1 分鐘前使用'))
    for (const id of ['user-confirm', 'code-confirm']) expect(document.getElementById(id)!.textContent).toBe(confirm)
    for (const id of ['user-time', 'code-time']) expect(document.getElementById(id)!.textContent).toBe(time)
    expect((document.querySelector('#input-confirm') as HTMLInputElement).value).toBe(confirm)
    expect((document.querySelector('#input-time') as HTMLTextAreaElement).value).toBe(time)
    translator!.stop()
    expect(document.querySelector('#late-confirm')!.textContent).toBe(confirm)
    expect(document.querySelector('#late-time')!.textContent).toBe(time)
  })

  it.each(['fluffy-space-waffle', 'my project-123', '研究环境'])('非空名称原样保留：%s', name => {
    expect(matcher.translate(`Codespace "${name}" deleted.`, ['common', 'codespaces'])).toBe(
      expected(`代码空间“${name}”已删除。`, `程式碼空間「${name}」已刪除。`)
    )
    expect(matcher.translate(`${name} has unpushed changes, are you sure you want to delete?`, ['common', 'codespaces'])).toBe(
      expected(`${name} 有未推送的更改，确定要删除吗？`, `${name} 有未推送的變更，確定要刪除嗎？`)
    )
  })

  it('名称为空的弹窗文本和异步删除结果均翻译，停用后恢复最新英文', async () => {
    const source = 'has unpushed changes, are you sure you want to delete?'
    start('/codespaces', `<main><div role="dialog"><p id="warning">${source}</p></div><div id="notice" role="status"></div></main>`)
    expect(document.querySelector('#warning')!.textContent).toBe(
      expected('有未推送的更改，确定要删除吗？', '有未推送的變更，確定要刪除嗎？')
    )
    document.querySelector('#notice')!.textContent = 'Codespace "" deleted.'
    await settle()
    expect(document.querySelector('#notice')!.textContent).toBe(expected('代码空间已删除。', '程式碼空間已刪除。'))
    translator!.stop()
    expect(document.querySelector('#warning')!.textContent).toBe(source)
    expect(document.querySelector('#notice')!.textContent).toBe('Codespace "" deleted.')
  })

  it('显示名单独放入元素的警告只翻译固定说明，不改变节点和名称', () => {
    start(
      '/codespaces',
      '<main><div role="dialog"><p id="warning"><strong>fluffy-space-waffle</strong> has unpushed changes, are you sure you want to delete?</p></div></main>'
    )
    const name = document.querySelector('strong')!
    expect(name.textContent).toBe('fluffy-space-waffle')
    expect(document.querySelector('#warning')!.textContent).toBe(
      expected('fluffy-space-waffle 有未推送的更改，确定要删除吗？', 'fluffy-space-waffle 有未推送的變更，確定要刪除嗎？')
    )
    translator!.stop()
    expect(document.querySelector('strong')).toBe(name)
    expect(document.querySelector('#warning')!.textContent).toBe(
      'fluffy-space-waffle has unpushed changes, are you sure you want to delete?'
    )
  })

  it('用户正文、代码与输入值中的同样内容保持原文', () => {
    const source = 'has unpushed changes, are you sure you want to delete?'
    start(
      '/codespaces',
      `<main><article class="markdown-body"><p id="user">${source}</p><p>Codespace "" deleted.</p></article><pre id="code">${source}</pre><input value="${source}"></main>`
    )
    expect(document.querySelector('#user')!.textContent).toBe(source)
    expect(document.querySelector('#code')!.textContent).toBe(source)
    expect(document.querySelector('input')!.value).toBe(source)
  })

  it('实采宽屏比较表价格节点的完整金额和周期翻译，结构及非价格区域保持原样', () => {
    const prices = ['$0 USD', '$4 USD per user/month', '$21 USD per user/month']
    start(
      '/pricing',
      '<main class="font-mktg"><react-app app-name="landing-pages" initial-path="/pricing"><div data-testid="FeatureComparisonTable"><div role="row">' +
        prices
          .map(
            (price, i) =>
              `<div role="columnheader"><p class="Primer_Brand__FeatureComparisonTable-module__FeatureComparisonTable__price___5a2qj" data-testid="FeatureComparisonTable__price" id="price-${i}">${price}</p></div>`
          )
          .join('') +
        '</div></div><aside id="outside">$4 USD per user/month</aside><article class="markdown-body"><p id="user-price">$21 USD per user/month</p></article></react-app></main>'
    )
    const table = document.querySelector('[data-testid="FeatureComparisonTable"]')!
    const headers = Array.from(table.querySelectorAll('[role="columnheader"]'))
    const priceSelector = '[data-testid="FeatureComparisonTable__price"]'
    expect(Array.from(table.querySelectorAll(priceSelector), e => e.textContent)).toEqual(
      locale.tw ? ['0 美元', '每位使用者每月 4 美元', '每位使用者每月 21 美元'] : ['0 美元', '每位用户每月 4 美元', '每位用户每月 21 美元']
    )
    expect(document.querySelector('#outside')!.textContent).toBe(prices[1])
    expect(document.querySelector('#user-price')!.textContent).toBe(prices[2])
    translator!.stop()
    expect(Array.from(table.querySelectorAll(priceSelector), e => e.textContent)).toEqual(prices)
    expect(Array.from(table.querySelectorAll('[role="columnheader"]'))).toEqual(headers)
  })

  it('定价比较表晚插入与价格变化持续翻译，停用恢复最新原文', async () => {
    start(
      '/pricing',
      '<main><react-app app-name="landing-pages" initial-path="/pricing"><div data-testid="FeatureComparisonTable" id="table"></div></react-app></main>'
    )
    document.querySelector('#table')!.innerHTML =
      '<p class="Primer_Brand__FeatureComparisonTable-module__FeatureComparisonTable__price___5a2qj" data-testid="FeatureComparisonTable__price" id="price">$4 USD per user/month</p>'
    await settle()
    const price = document.querySelector('#price')!
    expect(price.textContent).toBe(expected('每位用户每月 4 美元', '每位使用者每月 4 美元'))
    price.textContent = '$21 USD per user/month'
    await settle()
    expect(price.textContent).toBe(expected('每位用户每月 21 美元', '每位使用者每月 21 美元'))
    translator!.stop()
    expect(price.textContent).toBe('$21 USD per user/month')
  })

  it('不在定价页把产品比较表中的相同货币文本改写', () => {
    const original =
      '<main><react-app app-name="landing-pages" initial-path="/features/copilot"><div data-testid="FeatureComparisonTable"><p>$4 USD per user/month</p></div></react-app></main>'
    start('/features/copilot', original)
    expect(document.body.innerHTML).toBe(original)
  })
})
