import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const CATEGORIES = ['Announcements', 'General', 'Ideas', 'Polls', 'Q&A', 'Show and tell']

/** 原生转换弹窗：分类 ID 提交给 GitHub；不能把分类文字或选中值当成界面标识改写。 */
function dialog(names = CATEGORIES): string {
  return (
    '<div role="dialog" aria-modal="true" data-component="Dialog" aria-labelledby="dialog-title">' +
    '<h1 id="dialog-title" data-component="Dialog.Title">Convert issue to a discussion</h1>' +
    '<label data-component="FormControl.Label" for="category-picker">Category for new discussion</label>' +
    '<span data-component="TextInput"><select id="category-picker" aria-invalid="false" data-hasplaceholder="false" data-component="Select">' +
    names
      .map((name, index) => `<option id="category-${index}" value="DIC_category_${index}" data-component="Select.Option">${name}</option>`)
      .join('') +
    '</select></span></div>'
  )
}

describe.each([
  { name: '简体', bundle: zhCN, categories: ['公告', '常规', '想法', '投票', '问答', '展示与分享'] },
  { name: '繁体', bundle: zhTW, categories: ['公告', '一般', '想法', '投票', '問與答', '成果分享'] }
])('议题转换为讨论的分类选项（$name）', locale => {
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
    history.replaceState({}, '', '/')
  })

  function start(): Translator {
    history.replaceState({}, '', '/octocat/hello-world/issues/17')
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle) })
    translator.start()
    return translator
  }

  it('六个默认分类译出，保留原生节点、值和选择，停用后还原', () => {
    document.body.innerHTML = dialog()
    const select = document.querySelector('select')!
    select.value = 'DIC_category_4'
    const options = [...select.options]
    const original = options.map(option => option.textContent)
    const values = options.map(option => option.value)
    const t = start()
    expect(options.map(option => option.textContent)).toEqual(locale.categories)
    expect([...select.options]).toEqual(options)
    expect(options.map(option => option.value)).toEqual(values)
    expect(select.value).toBe('DIC_category_4')
    t.stop()
    expect(options.map(option => option.textContent)).toEqual(original)
    expect(select.value).toBe('DIC_category_4')
  })

  it('自定义分类即便与全局词条同名也保留原文，正文中的分类名不翻译', () => {
    const custom = ['Security', 'Settings', 'RFC', 'constructor']
    document.body.innerHTML = dialog([...CATEGORIES, ...custom]) + '<div class="markdown-body">' + CATEGORIES.join(' / ') + '</div>'
    start()
    expect([...document.querySelectorAll('option')].slice(CATEGORIES.length).map(option => option.textContent)).toEqual(custom)
    expect(document.querySelector('.markdown-body')!.textContent).toBe(CATEGORIES.join(' / '))
  })

  it('后插入弹窗与复用选项会重判，改为自定义分类后保留当前原文', () => {
    document.body.innerHTML = '<main></main>'
    const t = start()
    document.querySelector('main')!.innerHTML = dialog(['Announcements'])
    t.flush()
    const option = document.querySelector('option')!
    expect(option.textContent).toBe(locale.categories[0])
    option.firstChild!.textContent = 'Q&A'
    t.flush()
    expect(option.textContent).toBe(locale.categories[4])
    option.firstChild!.textContent = 'Security'
    t.flush()
    expect(option.textContent).toBe('Security')
    t.stop()
    expect(option.textContent).toBe('Security')
  })

  it.each([
    'class="markdown-body"',
    'class="comment-body"',
    'class="notranslate"',
    'translate="no"',
    'contenteditable="true"',
    'data-gcn-ignore'
  ])('%s 中嵌套的同形控件遵守正文及退出标记保护', marker => {
    document.body.innerHTML = `<div ${marker}>${dialog([...CATEGORIES, 'Security'])}</div>`
    const original = [...document.querySelectorAll('option')].map(option => option.textContent)
    start()
    expect([...document.querySelectorAll('option')].map(option => option.textContent)).toEqual(original)
  })
})
