import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createBilingualDisplay, type BilingualTextOptions } from '../../../src/core/bilingual'
import { createRecordStore, type RecordStore } from '../../../src/core/records'
import type { BilingualStyle } from '../../../src/shared/bilingual'

let records: RecordStore
let display: ReturnType<typeof createBilingualDisplay>
let enabled: boolean
let style: BilingualStyle

function sample(source: string, tag = 'p'): { host: HTMLElement; node: Text } {
  const host = document.createElement(tag)
  const node = document.createTextNode(source)
  host.append(node)
  document.body.append(host)
  return { host, node }
}

function write(node: Text, source: string, translated: string, options?: BilingualTextOptions): string {
  const desired = display.format(node, source, translated, options)
  records.writeText(node, source, desired)
  return desired
}

function tooltip(): HTMLElement | null {
  return document.querySelector('[data-gcn-bilingual-tooltip]')
}

function shownSource(): string | null | undefined {
  return tooltip()?.shadowRoot?.querySelector('[role="tooltip"]')?.textContent
}

function hover(target: Element): void {
  target.dispatchEvent(new MouseEvent('pointerover', { bubbles: true }))
}

function focus(target: Element): void {
  target.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
}

async function settle(): Promise<void> {
  await new Promise(resolve => setTimeout(resolve, 0))
}

beforeEach(() => {
  document.body.replaceChildren()
  records = createRecordStore(() => 0)
  enabled = true
  style = 'inline'
  display = createBilingualDisplay({ doc: document, records, enabled: () => enabled, style: () => style })
  display.attach()
})

afterEach(() => {
  display.detach()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('短文本对照', () => {
  it('仅格式化，不写入文本节点或更改其原文记录', () => {
    const { node } = sample('Pull requests')
    expect(display.format(node, 'Pull requests', '拉取请求')).toBe('Pull requests 拉取请求')
    expect(node.data).toBe('Pull requests')
    expect(records.hasText(node)).toBe(false)
    expect(tooltip()).toBeNull()
  })

  it('并排保留原文两端空白和内部原始空白', () => {
    const source = ' \nPull   requests\t '
    const { node } = sample(source)
    expect(display.format(node, source, ' 拉取请求 ')).toBe(' \nPull   requests 拉取请求\t ')
  })

  it('括号模式把原文放在译文后，也支持繁体译文', () => {
    style = 'brackets'
    const { node } = sample(' Issues ')
    expect(display.format(node, ' Issues ', '議題')).toBe(' 議題（Issues） ')
  })

  it.each([
    ['没有英文字母', '关注', '粉丝'],
    ['纯数字', '123', '一二三'],
    ['相同文字', 'GitHub', 'GitHub'],
    ['仅边缘空白不同', ' GitHub ', 'GitHub'],
    ['空译文', 'Issues', ''],
    ['纯空白译文', 'Issues', '  ']
  ])('%s时直接保留译文', (_, source, translated) => {
    const { node } = sample(source)
    expect(display.format(node, source, translated)).toBe(translated)
    hover(node.parentElement!)
    expect(tooltip()).toBeNull()
  })

  it('禁用时清除已有悬停条目', () => {
    style = 'hover'
    const { host, node } = sample('Issues')
    write(node, 'Issues', '议题')
    hover(host)
    expect(shownSource()).toBe('Issues')
    enabled = false
    expect(display.format(node, 'Issues', '议题')).toBe('议题')
    expect(tooltip()).toBeNull()
    enabled = true
    hover(host)
    expect(tooltip()).toBeNull()
  })
})

describe('安全降级为悬停原文', () => {
  it.each(['inline', 'brackets'] as const)('%s模式的长英文保留紧凑译文', mode => {
    style = mode
    const source = 'This source sentence is deliberately longer than forty characters.'
    const { host, node } = sample(source)
    expect(write(node, source, '这是一句较长的原文。')).toBe('这是一句较长的原文。')
    expect(tooltip()).toBeNull()
    hover(host)
    expect(shownSource()).toBe(source)
  })

  it('英文虽短但对照总长度超过上限时降级', () => {
    const { host, node } = sample('Short sentence')
    const translation = '中'.repeat(60)
    expect(write(node, 'Short sentence', translation)).toBe(translation)
    hover(host)
    expect(shownSource()).toBe('Short sentence')
  })

  it.each(['button', 'summary', 'nav'])('%s及其后代的短文不扩宽布局', tag => {
    const { host } = sample('', tag)
    const span = document.createElement('span')
    const node = document.createTextNode('Issues')
    span.append(node)
    host.append(span)
    expect(write(node, 'Issues', '议题')).toBe('议题')
    hover(span)
    expect(shownSource()).toBe('Issues')
  })

  it.each(['button', 'tab', 'menuitem', 'option'])('role=%s的控件使用悬停', role => {
    const { host, node } = sample('Issues', 'span')
    host.setAttribute('role', role)
    expect(write(node, 'Issues', '议题')).toBe('议题')
    hover(host)
    expect(shownSource()).toBe('Issues')
  })

  it.each(['btn', 'Button', 'css-truncate', 'css-truncate-target', 'Truncate', 'Truncate-text', 'prc-Truncate-text-Abc'])(
    '%s截断容器保留紧凑译文',
    className => {
      const { host } = sample('', 'a')
      host.className = className
      host.style.cssText = 'max-width:44px;overflow:hidden;white-space:nowrap'
      const span = document.createElement('span')
      const node = document.createTextNode('Issues')
      span.append(node)
      host.append(span)
      expect(write(node, 'Issues', '议题')).toBe('议题')
      hover(span)
      expect(shownSource()).toBe('Issues')
    }
  )

  it('复杂句使用完整原文，不移动或复制链接节点', () => {
    const { host, node } = sample('Opened by ')
    const link = document.createElement('a')
    link.href = '/octocat'
    link.textContent = 'octocat'
    host.append(link)
    const source = 'Opened by octocat'
    expect(write(node, 'Opened by ', '由 ', { forceHover: true, host, hoverSource: source })).toBe('由 ')
    hover(link)
    expect(shownSource()).toBe(source)
    expect(host.childNodes).toHaveLength(2)
    expect(host.lastChild).toBe(link)
    expect(link.getAttribute('href')).toBe('/octocat')
  })

  it('同宿主句子的多个片段只显示一份完整原文', () => {
    style = 'hover'
    const { host, node } = sample('Opened by ')
    const other = document.createTextNode(' yesterday')
    host.append(document.createElement('a'), other)
    const options = { host, hoverSource: 'Opened by octocat yesterday' }
    write(node, 'Opened by ', '由 ', options)
    write(other, ' yesterday', ' 昨天打开', options)
    hover(host)
    expect(shownSource()).toBe('Opened by octocat yesterday')
  })

  it('普通片段按DOM顺序组合，保留原来的单词间隔', () => {
    style = 'hover'
    const { host, node } = sample('Pull ')
    const second = document.createTextNode('requests')
    host.append(second)
    write(second, 'requests', '请求')
    write(node, 'Pull ', '拉取')
    hover(host)
    expect(shownSource()).toBe('Pull requests')
  })

  it('复杂句子中的子链接继承整句悬停，不再显示行内双语', () => {
    const { host, node } = sample('Compare ')
    const link = document.createElement('a')
    const linkText = document.createTextNode('Open')
    link.append(linkText)
    host.append(link)
    const getHoverSource = (): string => records.peekText(node) + records.peekText(linkText)
    write(node, 'Compare ', '比较 ', { host, getHoverSource, forceHover: true })
    expect(write(linkText, 'Open', '打开')).toBe('打开')
    hover(link)
    expect(shownSource()).toBe('Compare Open')
  })

  it('被继承的子条目不会在显式根失效后继续强制其他后代悬停', () => {
    const { host, node } = sample('Compare ')
    const link = document.createElement('a')
    const linkText = document.createTextNode('Open')
    link.append(linkText)
    host.append(link)
    write(node, 'Compare ', '比较 ', { host, getHoverSource: () => 'Compare Open', forceHover: true })
    expect(write(linkText, 'Open', '打开')).toBe('打开')
    node.data = 'Custom heading '
    const other = document.createElement('span')
    const otherText = document.createTextNode('Close')
    other.append(otherText)
    host.append(other)
    expect(write(otherText, 'Close', '关闭')).toBe('Close 关闭')
  })
})

describe('悬停和键盘提示', () => {
  beforeEach(() => {
    style = 'hover'
  })

  it('只在交互时创建shadow提示，不覆盖原有属性，也不解析原文HTML', () => {
    const source = '<img src=x onerror=alert(1)> Settings'
    const { host, node } = sample(source)
    host.setAttribute('title', 'Existing title')
    host.setAttribute('aria-label', 'Existing label')
    host.setAttribute('placeholder', 'Existing placeholder')
    write(node, source, '设置')
    expect(tooltip()).toBeNull()
    hover(host)
    const tip = tooltip()!
    expect(tip.parentElement).toBe(document.documentElement)
    expect(tip.getAttribute('translate')).toBe('no')
    expect(tip.hasAttribute('data-gcn-ignore')).toBe(true)
    expect(shownSource()).toBe(source)
    expect(tip.shadowRoot?.querySelector('img')).toBeNull()
    expect(host.getAttribute('title')).toBe('Existing title')
    expect(host.getAttribute('aria-label')).toBe('Existing label')
    expect(host.getAttribute('placeholder')).toBe('Existing placeholder')
    expect(host.hasAttribute('aria-describedby')).toBe(false)
    expect(tip.shadowRoot?.querySelector('style')?.textContent).toContain('prefers-color-scheme: dark')
  })

  it.each([null, '', 'existing-tip  second-tip '])('键盘焦点临时追加描述，并在Escape后恢复%s', original => {
    const { host, node } = sample('Issues', 'button')
    if (original !== null) host.setAttribute('aria-describedby', original)
    write(node, 'Issues', '议题')
    focus(host)
    expect(shownSource()).toBe('Issues')
    expect(host.getAttribute('aria-describedby')).toContain(tooltip()!.id)
    host.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    expect(tooltip()).toBeNull()
    expect(host.getAttribute('aria-describedby')).toBe(original)
  })

  it('按钮焦点可以读取子span的原文，reset恢复描述', () => {
    const { host } = sample('', 'button')
    const span = document.createElement('span')
    const node = document.createTextNode('Issues')
    span.append(node)
    host.append(span)
    write(node, 'Issues', '议题')
    focus(host)
    expect(shownSource()).toBe('Issues')
    expect(host.getAttribute('aria-describedby')).toBe(tooltip()!.id)
    display.reset()
    expect(host.hasAttribute('aria-describedby')).toBe(false)
    expect(tooltip()).toBeNull()
  })

  it('页面更新aria-describedby时只删除自己的描述标识', () => {
    const { host, node } = sample('Issues', 'button')
    write(node, 'Issues', '议题')
    focus(host)
    host.setAttribute('aria-describedby', `new-description ${tooltip()!.id}`)
    display.reset()
    expect(host.getAttribute('aria-describedby')).toBe('new-description')
  })

  it('指针在宿主内部或提示上移动时保持显示，离开后关闭', () => {
    vi.useFakeTimers()
    const { host, node } = sample('Issues')
    const child = document.createElement('span')
    host.append(child)
    write(node, 'Issues', '议题')
    hover(host)
    host.dispatchEvent(new MouseEvent('pointerout', { bubbles: true, relatedTarget: child }))
    expect(shownSource()).toBe('Issues')
    host.dispatchEvent(new MouseEvent('pointerout', { bubbles: true, relatedTarget: tooltip() }))
    expect(shownSource()).toBe('Issues')
    tooltip()!.dispatchEvent(new MouseEvent('pointerout', { bubbles: true, relatedTarget: document.body }))
    vi.advanceTimersByTime(180)
    expect(tooltip()).toBeNull()
  })

  it('指针可以穿过宿主和提示之间的间隙，进入提示后取消关闭', () => {
    vi.useFakeTimers()
    const { host, node } = sample('Issues')
    write(node, 'Issues', '议题')
    hover(host)
    host.dispatchEvent(new MouseEvent('pointerout', { bubbles: true, relatedTarget: document.body }))
    hover(document.body)
    vi.advanceTimersByTime(100)
    expect(shownSource()).toBe('Issues')
    hover(tooltip()!)
    vi.advanceTimersByTime(200)
    expect(shownSource()).toBe('Issues')
    tooltip()!.dispatchEvent(new MouseEvent('pointerout', { bubbles: true, relatedTarget: document.body }))
    vi.advanceTimersByTime(180)
    expect(tooltip()).toBeNull()
  })

  it('焦点进入同一宿主时取消尚未执行的指针关闭', () => {
    vi.useFakeTimers()
    const { host, node } = sample('Issues', 'button')
    write(node, 'Issues', '议题')
    hover(host)
    host.dispatchEvent(new MouseEvent('pointerout', { bubbles: true, relatedTarget: document.body }))
    focus(host)
    vi.advanceTimersByTime(200)
    expect(shownSource()).toBe('Issues')
    expect(host.getAttribute('aria-describedby')).toBe(tooltip()!.id)
  })

  it('焦点仍在宿主时，鼠标移开继续保留原文提示，失焦后清理', () => {
    vi.useFakeTimers()
    const { host, node } = sample('Issues', 'button')
    write(node, 'Issues', '议题')
    host.focus()
    const tooltipId = tooltip()!.id
    host.dispatchEvent(new MouseEvent('pointerout', { bubbles: true, relatedTarget: document.body }))
    hover(document.body)
    vi.advanceTimersByTime(220)
    expect(document.activeElement).toBe(host)
    expect(shownSource()).toBe('Issues')
    expect(host.getAttribute('aria-describedby')).toBe(tooltipId)
    host.blur()
    expect(tooltip()).toBeNull()
    expect(host.hasAttribute('aria-describedby')).toBe(false)
  })

  it.each(['focusout', 'blur', 'scroll'])('%s关闭提示并恢复焦点描述', event => {
    const { host, node } = sample('Issues', 'button')
    write(node, 'Issues', '议题')
    focus(host)
    host.dispatchEvent(new Event(event, { bubbles: true }))
    expect(tooltip()).toBeNull()
    expect(host.hasAttribute('aria-describedby')).toBe(false)
  })

  it('限制提示宽度并保持在视口内', () => {
    const { host, node } = sample('Issues')
    vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(200)
    vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(100)
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      return this.hasAttribute('data-gcn-bilingual-tooltip')
        ? ({ width: 160, height: 60 } as DOMRect)
        : ({ left: 180, top: 70, bottom: 90 } as DOMRect)
    })
    write(node, 'Issues', '议题')
    hover(host)
    expect(tooltip()!.style.maxWidth).toBe('184px')
    expect(tooltip()!.style.left).toBe('32px')
    expect(tooltip()!.style.top).toBe('8px')
  })
})

describe('页面动态变化和生命周期', () => {
  beforeEach(() => {
    style = 'hover'
  })

  it('尚未写入的登记不能显示原文', () => {
    const { host, node } = sample('Issues')
    display.format(node, 'Issues', '议题')
    hover(host)
    expect(tooltip()).toBeNull()
  })

  it('页面覆写后不能悬停显示旧原文', () => {
    const { host, node } = sample('Issues')
    write(node, 'Issues', '议题')
    node.data = 'Pull requests'
    hover(host)
    expect(tooltip()).toBeNull()
    write(node, 'Pull requests', '拉取请求')
    hover(host)
    expect(shownSource()).toBe('Pull requests')
  })

  it('提示可见时被覆写，立即撤销旧原文和描述', async () => {
    const { host, node } = sample('Issues', 'button')
    write(node, 'Issues', '议题')
    focus(host)
    node.data = 'Page changed this text'
    await settle()
    expect(tooltip()).toBeNull()
    expect(host.hasAttribute('aria-describedby')).toBe(false)
  })

  it.each([
    ['translate', 'no'],
    ['data-gcn-ignore', ''],
    ['contenteditable', 'true'],
    ['class', 'notranslate']
  ])('显示期间祖先被标记%s=%s时关闭原文', async (attribute, value) => {
    const { host, node } = sample('Issues', 'button')
    const ancestor = document.createElement('section')
    host.replaceWith(ancestor)
    ancestor.append(host)
    write(node, 'Issues', '议题')
    focus(host)
    expect(shownSource()).toBe('Issues')
    ancestor.setAttribute(attribute, value)
    await settle()
    expect(tooltip()).toBeNull()
    expect(host.hasAttribute('aria-describedby')).toBe(false)
    hover(host)
    expect(tooltip()).toBeNull()
  })

  it('宿主被删除时关闭提示', async () => {
    const { host, node } = sample('Issues')
    write(node, 'Issues', '议题')
    hover(host)
    host.remove()
    await settle()
    expect(tooltip()).toBeNull()
  })

  it('整句中的未翻译链接文字变化时，不继续展示含旧名字的原文', async () => {
    const { host, node } = sample('Opened by ')
    const link = document.createElement('a')
    link.textContent = 'octocat'
    host.append(link)
    write(node, 'Opened by ', '由 ', { host, hoverSource: 'Opened by octocat', forceHover: true })
    hover(host)
    expect(shownSource()).toBe('Opened by octocat')
    link.textContent = 'hubot'
    await settle()
    expect(tooltip()).toBeNull()
    hover(host)
    expect(tooltip()).toBeNull()
    write(node, 'Opened by ', '由 ', { host, hoverSource: 'Opened by hubot', forceHover: true })
    hover(host)
    expect(shownSource()).toBe('Opened by hubot')
  })

  it('实时整句原文在插槽改变后继续可查看，且不保留旧用户名', async () => {
    const { host, node } = sample('Opened by ')
    const link = document.createElement('a')
    link.textContent = 'octocat'
    host.append(link)
    const getHoverSource = (): string => records.peekText(node) + link.textContent
    write(node, 'Opened by ', '由 ', { host, getHoverSource, forceHover: true })
    hover(host)
    expect(shownSource()).toBe('Opened by octocat')
    link.textContent = 'hubot'
    await settle()
    expect(shownSource()).toBe('Opened by hubot')
    expect(shownSource()).not.toContain('octocat')
  })

  it('forget清除条目并关闭提示', () => {
    const { host, node } = sample('Issues')
    write(node, 'Issues', '议题')
    hover(host)
    display.forget(node)
    expect(tooltip()).toBeNull()
    hover(host)
    expect(tooltip()).toBeNull()
  })

  it('reset保留监听，重新登记后可以继续使用', () => {
    const { host, node } = sample('Issues')
    write(node, 'Issues', '议题')
    hover(host)
    display.reset()
    hover(host)
    expect(tooltip()).toBeNull()
    write(node, 'Issues', '议题')
    hover(host)
    expect(shownSource()).toBe('Issues')
  })

  it('detach清理提示和监听，重新attach后可启用', () => {
    const { host, node } = sample('Issues', 'button')
    write(node, 'Issues', '议题')
    focus(host)
    display.detach()
    expect(tooltip()).toBeNull()
    expect(host.hasAttribute('aria-describedby')).toBe(false)
    write(node, 'Issues', '议题')
    hover(host)
    expect(tooltip()).toBeNull()
    display.attach()
    display.attach()
    hover(host)
    expect(shownSource()).toBe('Issues')
  })
})
