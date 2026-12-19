// @vitest-environment-options { "url": "https://github.com/setube/ogame-vue-ts/network" }
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createNetworkGraphLocaleSource, installNetworkGraphBridge } from '../../../src/core/network-graph'
import type { PageLocale } from '../../../src/shared/locale'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
let language: PageLocale = 'zh-CN'
let active = true
let translateTime = true
const stops: (() => void)[] = []

function source() {
  const result = createNetworkGraphLocaleSource(window, () => (active ? { locale: language, translateTime } : undefined))
  stops.push(result.stop)
  return result
}

function graph(ready = true) {
  const element = document.createElement('network-graph')
  element.innerHTML = '<canvas></canvas>'
  const writes: { text: string; x: number; y: number; maxWidth?: number }[] = []
  const widths: string[] = []
  // 使用真实页面的调用形状：月份由 months 取值并测量，用户名带 maxWidth，表头固定坐标。
  const ctx = {
    fillText: vi.fn((text: string, x: number, y: number, maxWidth?: number) => {
      writes.push({ text, x, y, maxWidth })
    }),
    measureText: vi.fn((text: string) => {
      widths.push(text)
      return { width: text.length * 6 }
    })
  } as unknown as CanvasRenderingContext2D
  const chrome = {
    ctx,
    headerHeight: 30,
    months: [...MONTHS],
    drawTimeline(context: CanvasRenderingContext2D) {
      for (const month of this.months) {
        const width = context.measureText(month).width
        context.fillText(month, 150 - width / 2, 19)
      }
    },
    drawUsers(context: CanvasRenderingContext2D) {
      context.fillText('Owners', 40, 18, 96)
      context.fillText('Jan', 40, 80, 96)
      context.fillText('Owners', 40, this.headerHeight / 2 + 3)
    },
    draw() {
      this.drawTimeline(ctx)
      this.drawUsers(ctx)
    }
  }
  const network = {
    chrome: ready ? chrome : undefined,
    init() {
      this.chrome = chrome
      chrome.draw()
    }
  }
  Object.assign(element, { network })
  document.body.append(element)
  return { element, network, chrome, ctx, writes, widths, labels: () => writes.slice(-15).map(item => item.text) }
}

afterEach(() => {
  for (const stop of stops.splice(0).reverse()) stop()
  document.body.replaceChildren()
  history.replaceState({}, '', '/setube/ogame-vue-ts/network')
  language = 'zh-CN'
  active = true
  translateTime = true
})

describe('network graph canvas bridge', () => {
  it('覆盖全部月份、测量译文，只改表头，调用后恢复月份与 canvas 方法', () => {
    source()
    const g = graph()
    const originalFill = g.ctx.fillText
    const months = g.chrome.months
    stops.push(installNetworkGraphBridge(window))
    expect(g.labels()).toEqual([...MONTHS.map((_, i) => `${i + 1}月`), 'Owners', 'Jan', '所有者'])
    expect(g.widths).toEqual(MONTHS.map((_, i) => `${i + 1}月`))
    expect(g.chrome.months).toBe(months)
    expect(g.ctx.fillText).toBe(originalFill)
  })

  it('初始元数据异步完成时，同一任务中重绘译文', () => {
    source()
    const g = graph(false)
    stops.push(installNetworkGraphBridge(window))
    expect(g.writes).toHaveLength(0)
    g.network.init()
    expect(g.labels().at(-1)).toBe('所有者')
    expect(g.labels()[0]).toBe('1月')
  })

  it('无需刷新页面即可切换简繁、关闭时间汉化、停用并还原', () => {
    const s = source()
    const g = graph()
    stops.push(installNetworkGraphBridge(window))
    language = 'zh-TW'
    s.refresh()
    expect(g.labels().at(-1)).toBe('擁有者')
    translateTime = false
    s.refresh()
    expect(g.labels()).toEqual([...MONTHS, 'Owners', 'Jan', '擁有者'])
    active = false
    s.refresh()
    expect(g.labels()).toEqual([...MONTHS, 'Owners', 'Jan', 'Owners'])
    active = true
    s.refresh()
    expect(g.labels().at(-1)).toBe('擁有者')
    s.stop()
    expect(g.labels().at(-1)).toBe('Owners')
  })

  it('限制在仓库 network 页，其他 canvas 和分支、提交文字保持原样', () => {
    const s = source()
    const g = graph()
    stops.push(installNetworkGraphBridge(window))
    g.ctx.fillText('Owners', 40, 18)
    g.ctx.fillText('Nov', 0, 0)
    expect(g.writes.slice(-2).map(x => x.text)).toEqual(['Owners', 'Nov'])
    history.replaceState({}, '', '/setube/ogame-vue-ts/issues')
    s.refresh()
    expect(g.labels()).toEqual([...MONTHS, 'Owners', 'Jan', 'Owners'])
  })

  it('软导航插入或重建图表实例后继续翻译，移除旧图时恢复它的方法', async () => {
    source()
    stops.push(installNetworkGraphBridge(window))
    const g = graph()
    const original = g.chrome.drawUsers
    await new Promise(resolve => setTimeout(resolve, 0))
    expect(g.labels().at(-1)).toBe('所有者')
    expect(g.chrome.drawUsers).not.toBe(original)
    g.element.remove()
    const next = graph()
    await new Promise(resolve => setTimeout(resolve, 0))
    expect(g.chrome.drawUsers).toBe(original)
    expect(next.labels().at(-1)).toBe('所有者')
  })

  it('重复安装先还原，卸载还原原方法与画布内容', () => {
    source()
    const g = graph()
    const original = g.chrome.drawUsers
    const originalInit = g.network.init
    const stop = installNetworkGraphBridge(window)
    const second = installNetworkGraphBridge(window)
    stops.push(second)
    stop()
    expect(g.labels().at(-1)).toBe('所有者')
    // 旧卸载函数不可卸载新包装器。
    g.chrome.draw()
    expect(g.labels().at(-1)).toBe('所有者')
    second()
    expect(g.chrome.drawUsers).toBe(original)
    expect(g.network.init).toBe(originalInit)
    expect(g.labels().at(-1)).toBe('Owners')
  })

  it('绘图抛错时仍还原月份和 fillText', () => {
    source()
    const g = graph()
    const originalFill = g.ctx.fillText
    const months = g.chrome.months
    stops.push(installNetworkGraphBridge(window))
    vi.mocked(g.ctx.fillText).mockImplementationOnce(() => {
      throw new Error('draw failed')
    })
    expect(() => g.chrome.drawTimeline(g.ctx)).toThrow('draw failed')
    expect(g.chrome.months).toBe(months)
    expect(g.ctx.fillText).toBe(originalFill)
    vi.mocked(g.ctx.fillText).mockImplementationOnce(() => {
      throw new Error('draw users failed')
    })
    expect(() => g.chrome.drawUsers(g.ctx)).toThrow('draw users failed')
    expect(g.ctx.fillText).toBe(originalFill)
  })

  it('扩展主动重绘失败不打断安装、设置变更或卸载', () => {
    const s = source()
    const g = graph()
    const original = g.chrome.drawUsers
    g.chrome.draw = () => {
      throw new Error('graph not ready')
    }
    const stop = installNetworkGraphBridge(window)
    expect(g.chrome.drawUsers).not.toBe(original)
    expect(() => s.refresh()).not.toThrow()
    expect(() => stop()).not.toThrow()
    expect(g.chrome.drawUsers).toBe(original)
  })
})
