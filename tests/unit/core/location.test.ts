// @vitest-environment-options { "url": "https://github.com/vuejs/core" }
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  createNavigationWatcher,
  DOCUMENT_NAVIGATION_ERROR_EVENTS,
  DOCUMENT_NAVIGATION_EVENTS,
  DOCUMENT_NAVIGATION_START_EVENTS,
  WINDOW_NAVIGATION_EVENTS,
  type NavigationHost
} from '../../../src/core/location'
import { settle } from './helpers'

const HOME = '/vuejs/core'
let stops: (() => void)[] = []

function watch(host: NavigationHost = window): { onChange: ReturnType<typeof vi.fn>; stop: () => void } {
  const onChange = vi.fn()
  const watcher = createNavigationWatcher(host, onChange)
  watcher.start()
  watcher.start()
  expect(watcher.running).toBe(true)
  stops.push(() => watcher.stop())
  return { onChange, stop: () => watcher.stop() }
}

afterEach(() => {
  for (const stop of stops) stop()
  stops = []
  document.body.innerHTML = ''
  history.replaceState(null, '', HOME)
})

describe('createNavigationWatcher', () => {
  it.each(DOCUMENT_NAVIGATION_EVENTS)('document 事件 %s 触发地址比较', type => {
    const { onChange } = watch()
    history.pushState(null, '', `/vuejs/core/${type.replace(':', '-')}`)
    document.dispatchEvent(new Event(type))
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith(location.href)
  })

  it.each(WINDOW_NAVIGATION_EVENTS)('window 事件 %s 触发地址比较', type => {
    const { onChange } = watch()
    history.pushState(null, '', `/vuejs/core/${type}`)
    window.dispatchEvent(new Event(type))
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('地址未变时不回调', () => {
    const { onChange } = watch()
    document.dispatchEvent(new Event('turbo:load'))
    window.dispatchEvent(new Event('popstate'))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('DOM 变动时比较地址（React 软导航不派发事件）', async () => {
    const { onChange } = watch()
    history.pushState(null, '', '/vuejs/core/pulls')
    document.body.append(document.createElement('div'))
    await settle()
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('Navigation API 的 currententrychange', () => {
    const navigation = new EventTarget()
    const host: NavigationHost & { navigation: EventTarget } = {
      document,
      location,
      MutationObserver,
      navigation,
      addEventListener: (type, listener, options) => window.addEventListener(type, listener, options),
      removeEventListener: (type, listener, options) => window.removeEventListener(type, listener, options)
    }
    const { onChange, stop } = watch(host)
    history.pushState(null, '', '/vuejs/core/actions')
    navigation.dispatchEvent(new Event('currententrychange'))
    expect(onChange).toHaveBeenCalledTimes(1)
    stop()
    history.pushState(null, '', '/vuejs/core/wiki')
    navigation.dispatchEvent(new Event('currententrychange'))
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('停止后不再回调', async () => {
    const { onChange, stop } = watch()
    stop()
    stop()
    history.pushState(null, '', '/vuejs/core/pulls')
    document.dispatchEvent(new Event('turbo:load'))
    document.body.append(document.createElement('div'))
    await settle()
    expect(onChange).not.toHaveBeenCalled()
  })

  it('同 URL 渲染也通知完成，停止后不再响应开始、完成或失败事件', () => {
    const onChange = vi.fn()
    const onStart = vi.fn()
    const onRender = vi.fn()
    const watcher = createNavigationWatcher(window, onChange, { onStart, onRender })
    watcher.start()
    stops.push(() => watcher.stop())
    document.dispatchEvent(new Event('soft-nav:start'))
    document.dispatchEvent(new Event('turbo:frame-render'))
    expect(onStart).toHaveBeenCalledTimes(1)
    expect(onRender).toHaveBeenCalledTimes(1)
    expect(onChange).not.toHaveBeenCalled()
    watcher.stop()
    for (const type of [...DOCUMENT_NAVIGATION_START_EVENTS, ...DOCUMENT_NAVIGATION_EVENTS, ...DOCUMENT_NAVIGATION_ERROR_EVENTS]) {
      document.dispatchEvent(new Event(type))
    }
    expect(onStart).toHaveBeenCalledTimes(1)
    expect(onRender).toHaveBeenCalledTimes(1)
  })

  it('Navigation API 后退先通知开始再比较地址，重复 popstate 与仅 hash 变化不再开始', async () => {
    const navigation = new EventTarget()
    const host: NavigationHost & { navigation: EventTarget } = {
      document,
      location,
      MutationObserver,
      navigation,
      addEventListener: (type, listener, options) => window.addEventListener(type, listener, options),
      removeEventListener: (type, listener, options) => window.removeEventListener(type, listener, options)
    }
    const calls: string[] = []
    const watcher = createNavigationWatcher(host, () => calls.push('change'), {
      onStart: () => calls.push('start'),
      onRender: () => calls.push('render')
    })
    watcher.start()
    stops.push(() => watcher.stop())
    const traverse = (): void => {
      const event = new Event('currententrychange')
      Object.defineProperty(event, 'navigationType', { value: 'traverse' })
      navigation.dispatchEvent(event)
    }
    history.pushState(null, '', '/vuejs/core/pulls')
    traverse()
    await settle()
    // currententrychange 先于 popstate，不能先解除挂起。
    expect(calls).toEqual(['start', 'change'])
    window.dispatchEvent(new Event('popstate'))
    expect(calls).toEqual(['start', 'change'])
    history.replaceState(null, '', '/vuejs/core/pulls#discussion')
    traverse()
    expect(calls).toEqual(['start', 'change', 'change'])
    await settle()
    expect(calls).toEqual(['start', 'change', 'change', 'render'])
  })

  it('无显式生命周期的 popstate 在本次事件分发后结束挂起，后续导航可以重新开始', async () => {
    const onStart = vi.fn()
    const onRender = vi.fn()
    const onChange = vi.fn()
    const watcher = createNavigationWatcher(window, onChange, { onStart, onRender })
    watcher.start()
    stops.push(() => watcher.stop())
    history.pushState(null, '', '/vuejs/core/pulls')
    window.dispatchEvent(new Event('popstate'))
    window.dispatchEvent(new Event('popstate'))
    expect(onStart).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onRender).not.toHaveBeenCalled()
    await settle()
    expect(onRender).toHaveBeenCalledTimes(1)
    history.pushState(null, '', HOME)
    window.dispatchEvent(new Event('popstate'))
    expect(onStart).toHaveBeenCalledTimes(2)
    await settle()
    expect(onRender).toHaveBeenCalledTimes(2)
  })

  it('popstate 捕获先挂起，页面同步开始的 Turbo 恢复访问继续等待实际渲染', async () => {
    const calls: string[] = []
    const restore = (): void => {
      calls.push('page')
      document.dispatchEvent(new Event('turbo:visit'))
    }
    // Turbo 已先监听 popstate；扩展仍需在其处理旧页面之前挂起。
    window.addEventListener('popstate', restore)
    stops.push(() => window.removeEventListener('popstate', restore))
    const watcher = createNavigationWatcher(window, () => calls.push('change'), {
      onStart: () => calls.push('start'),
      onRender: () => calls.push('render')
    })
    watcher.start()
    stops.push(() => watcher.stop())
    history.pushState(null, '', '/vuejs/core/pulls')
    window.dispatchEvent(new Event('popstate'))
    expect(calls).toEqual(['start', 'change', 'page'])
    await settle()
    expect(calls).toEqual(['start', 'change', 'page'])
    document.dispatchEvent(new Event('turbo:render'))
    expect(calls).toEqual(['start', 'change', 'page', 'render'])
  })

  it('停止再启动后不执行旧 popstate 的下一任务完成回调', async () => {
    const onRender = vi.fn()
    const watcher = createNavigationWatcher(window, vi.fn(), { onRender })
    watcher.start()
    stops.push(() => watcher.stop())
    history.pushState(null, '', '/vuejs/core/pulls')
    window.dispatchEvent(new Event('popstate'))
    watcher.stop()
    watcher.start()
    await settle()
    expect(onRender).not.toHaveBeenCalled()
  })

  it.each(['turbo:frame-render', 'turbo:frame-load', 'turbo:frame-missing', 'turbo:fetch-request-error', 'turbo:fetch-error'])(
    '后台 frame 的 %s 仅比较地址，不结束页面导航',
    type => {
      document.body.innerHTML = '<turbo-frame id="notifications"></turbo-frame>'
      const onChange = vi.fn()
      const onRender = vi.fn()
      const watcher = createNavigationWatcher(window, onChange, { onRender })
      watcher.start()
      stops.push(() => watcher.stop())
      document.dispatchEvent(new Event('soft-nav:start'))
      history.pushState(null, '', '/vuejs/core/pulls')
      document.querySelector('turbo-frame')!.dispatchEvent(new Event(type, { bubbles: true }))
      expect(onChange).toHaveBeenCalledTimes(1)
      expect(onRender).not.toHaveBeenCalled()
      document.dispatchEvent(new Event('soft-nav:success'))
      expect(onRender).toHaveBeenCalledTimes(1)
    }
  )

  it.each(['repo-content-turbo-frame', 'user-profile-frame'])('页面 frame %s 完成时结束导航', id => {
    const frame = document.createElement('turbo-frame')
    frame.id = id
    document.body.append(frame)
    const onRender = vi.fn()
    const watcher = createNavigationWatcher(window, vi.fn(), { onRender })
    watcher.start()
    stops.push(() => watcher.stop())
    document.dispatchEvent(new Event('soft-nav:start'))
    frame.dispatchEvent(new Event('turbo:frame-render', { bubbles: true }))
    expect(onRender).toHaveBeenCalledTimes(1)
  })

  it('未启动时 check 不回调', () => {
    const onChange = vi.fn()
    const watcher = createNavigationWatcher(window, onChange)
    history.pushState(null, '', '/vuejs/core/pulls')
    watcher.check()
    expect(onChange).not.toHaveBeenCalled()
    expect(watcher.running).toBe(false)
  })
})
