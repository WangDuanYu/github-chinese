import { expect, FIXTURE_URL, offlineTest as test, waitForSimulation } from './fixtures'

interface GraphProbe {
  readonly frames: string[][]
  readonly measured: string[]
  draw(): void
}

declare global {
  interface Window {
    __networkGraphProbe: GraphProbe
  }
}

test('主世界网络 canvas 随简繁、时间开关、排除路径与软导航重绘，并保留同名用户', async ({ page, extension }) => {
  await extension.setSettings({ language: 'zh-CN', updateCheck: false })
  await page.goto(FIXTURE_URL.repo)
  await waitForSimulation(page)
  await page.evaluate(() => {
    history.pushState({}, '', '/octo-org/hello-world/network')
    const element = document.createElement('network-graph')
    const canvas = document.createElement('canvas')
    canvas.width = 720
    canvas.height = 160
    element.append(canvas)
    const ctx = canvas.getContext('2d')!
    const fill = ctx.fillText.bind(ctx)
    const measure = ctx.measureText.bind(ctx)
    let frame: string[] = []
    const probe: GraphProbe = { frames: [], measured: [], draw: () => chrome.draw() }
    window.__networkGraphProbe = probe
    ctx.fillText = (text, x, y, maxWidth) => {
      frame.push(text)
      if (maxWidth === undefined) fill(text, x, y)
      else fill(text, x, y, maxWidth)
    }
    ctx.measureText = text => {
      probe.measured.push(text)
      return measure(text)
    }
    const chrome = {
      ctx,
      headerHeight: 30,
      months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      drawTimeline(context: CanvasRenderingContext2D) {
        this.months.forEach((month, index) => {
          const width = context.measureText(month).width
          context.fillText(month, 100 + index * 50 - width / 2, 19)
        })
      },
      drawUsers(context: CanvasRenderingContext2D) {
        context.fillText('Owners', 40, 18, 96)
        context.fillText('Jan', 40, 80, 96)
        context.fillText('Owners', 40, this.headerHeight / 2 + 3)
      },
      draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        frame = []
        this.drawTimeline(ctx)
        this.drawUsers(ctx)
        probe.frames.push(frame)
      }
    }
    const network = {
      chrome: undefined as typeof chrome | undefined,
      init() {
        this.chrome = chrome
        chrome.draw()
      }
    }
    Object.assign(element, { network })
    document.querySelector('main')!.replaceChildren(element)
    // 仿真实际 metadata 异步到达，页面 init 中初次绘制。
    setTimeout(() => network.init(), 30)
    document.dispatchEvent(new Event('soft-nav:success', { bubbles: true }))
  })
  const last = (): Promise<string[]> => page.evaluate(() => window.__networkGraphProbe.frames.at(-1) ?? [])
  await expect.poll(last).toEqual([...Array.from({ length: 12 }, (_, i) => `${i + 1}月`), 'Owners', 'Jan', '所有者'])
  expect(await page.evaluate(() => window.__networkGraphProbe.measured)).toContain('11月')
  const translatedPixels = await page.locator('network-graph canvas').evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL())
  await extension.setSettings({ language: 'zh-TW', updateCheck: false })
  await expect.poll(async () => (await last()).at(-1)).toBe('擁有者')
  await extension.setSettings({ language: 'zh-TW', translateTime: false, updateCheck: false })
  await expect.poll(async () => (await last())[0]).toBe('Jan')
  await extension.setSettings({ language: 'zh-CN', excludedPaths: ['/octo-org/hello-world/network'], updateCheck: false })
  await expect.poll(async () => (await last()).at(-1)).toBe('Owners')
  const originalPixels = await page.locator('network-graph canvas').evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL())
  expect(originalPixels).not.toBe(translatedPixels)
  await extension.setSettings({ language: 'zh-CN', updateCheck: false })
  await expect.poll(async () => (await last()).at(-1)).toBe('所有者')
  await extension.setSettings({ language: 'zh-CN', translation: false, updateCheck: false })
  await expect.poll(async () => (await last()).at(-1)).toBe('Owners')
  await page.evaluate(() => window.__networkGraphProbe.draw())
  expect((await last()).slice(-3)).toEqual(['Owners', 'Jan', 'Owners'])
})
