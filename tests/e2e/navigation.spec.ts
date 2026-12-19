import { expect, FIXTURE_URL, offlineTest as test, repoTab } from './fixtures'

test('地址先变、DOM 后换时，前进与后退均保留旧屏译文，新内容首帧已汉化', async ({ page, extension }) => {
  await extension.setSettings({ language: 'zh-CN', updateCheck: false })
  await page.goto(FIXTURE_URL.repo)
  await expect(repoTab(page, 'issues')).toHaveText('议题')
  await page.evaluate(() => {
    const panel = document.createElement('section')
    panel.id = 'navigation-probe'
    panel.innerHTML = '<button id="navigation-label">Find file</button>'
    document.querySelector('main')!.prepend(panel)
  })
  await expect(page.locator('#navigation-label')).toHaveText('查找文件')

  const result = await page.evaluate(async target => {
    const panel = document.querySelector('#navigation-probe')!
    const nextFrame = (): Promise<void> => new Promise(resolve => requestAnimationFrame(() => resolve()))
    const frames = async (): Promise<string[]> => {
      const labels: string[] = []
      for (let i = 0; i < 4; i++) {
        await nextFrame()
        labels.push(document.querySelector('#navigation-label')!.textContent!)
      }
      return labels
    }
    const replacePanel = (text: string): void => {
      const label = document.createElement('button')
      label.id = 'navigation-label'
      label.textContent = text
      const userContent = document.createElement('div')
      userContent.className = 'markdown-body'
      userContent.textContent = 'Issues and Pull requests are welcome.'
      panel.replaceChildren(label, userContent)
    }

    // GitHub 帧导航先更新历史，再等待样式表和动画帧才替换内容。
    document.dispatchEvent(new Event('soft-nav:start'))
    history.pushState(null, '', target)
    document.dispatchEvent(new Event('turbo:before-frame-render'))
    // 等待期间按钮追加加载标记，会触发对旧译文相邻文字的局部重扫。
    document.querySelector('#navigation-label')!.append(document.createElement('i'))
    const backgroundFrame = document.createElement('turbo-frame')
    backgroundFrame.id = 'notifications'
    panel.append(backgroundFrame)
    backgroundFrame.dispatchEvent(new Event('turbo:frame-render', { bubbles: true }))
    const forwardWaiting = await frames()
    replacePanel('Issue filters')
    await nextFrame()
    const forwardFirstFrame = document.querySelector('#navigation-label')!.textContent
    document.dispatchEvent(new Event('turbo:frame-render'))
    document.dispatchEvent(new Event('soft-nav:success'))

    // 后退的 URL 更新早于 popstate/Turbo 恢复；旧议题页此时仍可见。
    const popped = new Promise<void>(resolve =>
      window.addEventListener(
        'popstate',
        () => {
          // Turbo 在 popstate 中同步发起恢复访问，稍后才渲染快照。
          document.dispatchEvent(new Event('turbo:visit'))
          resolve()
        },
        { once: true }
      )
    )
    history.back()
    await popped
    const backwardWaiting = await frames()
    replacePanel('Find file')
    await nextFrame()
    const backwardFirstFrame = document.querySelector('#navigation-label')!.textContent
    document.dispatchEvent(new Event('turbo:render'))
    document.dispatchEvent(new Event('turbo:load'))
    return { forwardWaiting, forwardFirstFrame, backwardWaiting, backwardFirstFrame }
  }, FIXTURE_URL.issues)

  expect(result.forwardWaiting).toEqual(Array(4).fill('查找文件'))
  expect(result.forwardFirstFrame).toBe('议题筛选器')
  expect(result.backwardWaiting).toEqual(Array(4).fill('议题筛选器'))
  expect(result.backwardFirstFrame).toBe('查找文件')
  await expect(page.locator('#navigation-probe .markdown-body')).toHaveText('Issues and Pull requests are welcome.')
  await extension.setSettings({ translation: false })
  await expect(page.locator('#navigation-label')).toHaveText('Find file')
})
