import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

describe.each([
  {
    bundle: zhCN,
    standard: '标准 GitHub 托管的运行器',
    larger: '更大的 GitHub 托管运行器',
    more: '运行器的更多操作',
    item: '运行器列表项的更多操作'
  },
  {
    bundle: zhTW,
    standard: '標準 GitHub 代管的執行器',
    larger: '較大的 GitHub 代管執行器',
    more: '執行器的更多動作',
    item: '執行器清單項目的更多動作'
  }
])('托管运行器固定类别', locale => {
  let translator: Translator | undefined
  afterEach(() => {
    translator?.stop()
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  function start(label = 'GitHub-hosted runners list'): Translator {
    history.replaceState({}, '', '/owner/repo/actions/runners')
    document.body.innerHTML = `<h2 id=list-title>${label}</h2><ul data-listview-component=items-list aria-labelledby=list-title>
      <li><div data-listview-item-title-container=true><h4 id=standard><span>Standard GitHub-hosted runners</span></h4></div><span data-component=Tooltip id=more>More Runner actions</span></li>
      <li><div data-listview-item-title-container=true><h4 id=larger><span>Larger GitHub-hosted runners</span></h4></div><span data-component=Tooltip id=item>More Runner list item actions</span></li>
      <li><div data-listview-item-title-container=true><h4 id=custom>My custom runner</h4></div></li></ul>
      <div class=markdown-body id=body>Standard GitHub-hosted runners</div>`
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle) })
    translator.start()
    return translator
  }

  it('实际列表结构中的固定类别翻译，保留自定义运行器与正文', () => {
    const t = start()
    const standard = document.getElementById('standard')!
    expect(standard.textContent).toBe(locale.standard)
    expect(document.getElementById('larger')!.textContent).toBe(locale.larger)
    expect(document.getElementById('more')!.textContent).toBe(locale.more)
    expect(document.getElementById('item')!.textContent).toBe(locale.item)
    expect(document.getElementById('custom')!.textContent).toBe('My custom runner')
    expect(document.getElementById('body')!.textContent).toBe('Standard GitHub-hosted runners')
    standard.firstElementChild!.textContent = 'A self-hosted runner'
    t.flush()
    expect(standard.textContent).toBe('A self-hosted runner')
    standard.firstElementChild!.textContent = 'Standard GitHub-hosted runners'
    t.flush()
    expect(standard.textContent).toBe(locale.standard)
    t.stop()
    expect(standard.textContent).toBe('Standard GitHub-hosted runners')
  })

  it('自托管运行器的同名自定义名称保留原文', () => {
    start('Self-hosted runners list')
    expect(document.getElementById('standard')!.textContent).toBe('Standard GitHub-hosted runners')
    expect(document.getElementById('larger')!.textContent).toBe('Larger GitHub-hosted runners')
  })

  it('空列表标题晚到文本后重判其关联托管类别', () => {
    start('')
    const heading = document.getElementById('standard')!
    expect(heading.textContent).toBe('Standard GitHub-hosted runners')
    document.getElementById('list-title')!.textContent = 'GitHub-hosted runners list'
    translator!.flush()
    expect(heading.textContent).toBe(locale.standard)
  })
})
