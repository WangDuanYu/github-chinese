// @vitest-environment-options { "url": "https://github.com/octo-org/hello-world/new/main" }
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createEditorConfirmLocaleSource, installEditorConfirmBridge } from '../../../src/core/editor-confirm'
import type { PageLocale } from '../../../src/shared/locale'

const MESSAGE = 'You have unsaved changes. Do you want to discard them?'
const CN = '有未保存的更改。是否放弃？'
const TW = '有未儲存的變更。要捨棄嗎？'
let language: PageLocale = 'zh-CN'
let active = true
let originalDescriptor: PropertyDescriptor | undefined
const stops: (() => void)[] = []
const native = vi.fn((_message?: unknown): boolean => false)

function source() {
  const result = createEditorConfirmLocaleSource(window, () => (active ? language : undefined))
  stops.push(result.stop)
  return result
}

function bridge() {
  const stop = installEditorConfirmBridge(window)
  stops.push(stop)
  return stop
}

beforeEach(() => {
  originalDescriptor = Object.getOwnPropertyDescriptor(window, 'confirm')
  Object.defineProperty(window, 'confirm', { configurable: true, enumerable: true, writable: true, value: native })
  native.mockReset().mockReturnValue(false)
})

afterEach(() => {
  for (const stop of stops.splice(0).reverse()) stop()
  if (originalDescriptor) Object.defineProperty(window, 'confirm', originalDescriptor)
  else Reflect.deleteProperty(window, 'confirm')
  history.replaceState({}, '', '/octo-org/hello-world/new/main')
  language = 'zh-CN'
  active = true
})

describe('文件编辑器原生确认桥接', () => {
  it('精确翻译丢弃更改提示，保留原生 this、参数数量和取消返回值', () => {
    source()
    bridge()
    expect(window.confirm(MESSAGE)).toBe(false)
    expect(native).toHaveBeenCalledExactlyOnceWith(CN)
    expect(native.mock.contexts[0]).toBe(window)
  })

  it('每次同步读取简繁和启停状态，不需 DOM 变动或刷新事件', () => {
    const locale = source()
    bridge()
    window.confirm(MESSAGE)
    language = 'zh-TW'
    window.confirm(MESSAGE)
    active = false
    window.confirm(MESSAGE)
    active = true
    window.confirm(MESSAGE)
    locale.stop()
    locale.stop()
    window.confirm(MESSAGE)
    expect(native.mock.calls.map(call => call[0])).toEqual([CN, TW, MESSAGE, TW, MESSAGE])
  })

  it('主世界先安装、设置尚未加载或隔离世界重建期间透传原文', () => {
    bridge()
    window.confirm(MESSAGE)
    source().stop()
    window.confirm(MESSAGE)
    source()
    window.confirm(MESSAGE)
    expect(native.mock.calls.map(call => call[0])).toEqual([MESSAGE, MESSAGE, CN])
  })

  it.each([
    '/octo-org/hello-world/new/feature/branch?filename=.github/workflows/codeql.yml',
    '/octo-org/hello-world/edit/main/.github/workflows/codeql.yml',
    '/octo-org/hello-world/edit/feature%2Fbranch/README.md'
  ])('软导航当前路径 %s 属于仓库文件编辑器', path => {
    source()
    bridge()
    history.replaceState({}, '', path)
    window.confirm(MESSAGE)
    expect(native).toHaveBeenLastCalledWith(CN)
  })

  it.each([
    '/new',
    '/octo-org/hello-world',
    '/octo-org/hello-world/issues/new',
    '/octo-org/hello-world/settings',
    '/octo-org/hello-world/new',
    '/octo-org/hello-world/edit',
    '/octo-org/hello-world/blob/main/new/README.md',
    '/orgs/octo-org/projects/new'
  ])('路径 %s 的相同确认提示保持原文', path => {
    source()
    bridge()
    history.replaceState({}, '', path)
    window.confirm(MESSAGE)
    expect(native).toHaveBeenLastCalledWith(MESSAGE)
  })

  it('其他匹配站点即使路径相同也不接管确认提示', () => {
    source()
    const foreign = {
      confirm: native,
      location: new URL('https://gist.github.com/octo-org/hello-world/new/main'),
      dispatchEvent: window.dispatchEvent.bind(window)
    } as unknown as Window
    const stop = installEditorConfirmBridge(foreign)
    try {
      foreign.confirm(MESSAGE)
      expect(native).toHaveBeenLastCalledWith(MESSAGE)
    } finally {
      stop()
    }
  })

  it('其他提示、空参数和非字符串不转换，不改额外参数或显式 this', () => {
    source()
    bridge()
    const raw = window.confirm as (...args: unknown[]) => boolean
    const opaque = {
      toString: vi.fn(() => {
        throw new Error('must not coerce')
      })
    }
    const receiver = { kind: 'caller' }
    raw()
    raw(undefined)
    raw(opaque)
    raw(MESSAGE + ' ')
    raw('Delete this file?')
    raw.call(receiver, MESSAGE, 42)
    expect(native.mock.calls).toEqual([[], [undefined], [opaque], [MESSAGE + ' '], ['Delete this file?'], [CN, 42]])
    expect(native.mock.contexts.at(-1)).toBe(receiver)
    expect(opaque.toString).not.toHaveBeenCalled()
  })

  it('完整保留原生确认的接受返回值及异常', () => {
    source()
    bridge()
    native.mockReturnValueOnce(true)
    expect(window.confirm(MESSAGE)).toBe(true)
    const failure = new Error('native confirm failure')
    native.mockImplementationOnce(() => {
      throw failure
    })
    expect(() => window.confirm(MESSAGE)).toThrow(failure)
  })

  it('重复安装先卸载旧桥接，旧实例卸载不会移除新实例，最终恢复完整描述符', () => {
    source()
    const descriptor = Object.getOwnPropertyDescriptor(window, 'confirm')
    const first = bridge()
    const firstWrapper = window.confirm
    const second = bridge()
    expect(window.confirm).not.toBe(firstWrapper)
    first()
    window.confirm(MESSAGE)
    expect(native).toHaveBeenCalledExactlyOnceWith(CN)
    second()
    second()
    expect(Object.getOwnPropertyDescriptor(window, 'confirm')).toEqual(descriptor)
  })

  it('卸载不覆盖页面后来安装的其他确认包装', () => {
    source()
    const stop = bridge()
    const previous = window.confirm
    const later = vi.fn(function (this: Window, ...args: Parameters<Window['confirm']>) {
      return previous.apply(this, args)
    })
    window.confirm = later
    stop()
    expect(window.confirm).toBe(later)
    window.confirm(MESSAGE)
    expect(native).toHaveBeenCalledExactlyOnceWith(MESSAGE)
  })

  it('不注册 beforeunload，不接管浏览器离开页面提示', () => {
    const add = vi.spyOn(window, 'addEventListener')
    try {
      source()
      bridge()
      expect(add.mock.calls.some(call => call[0] === 'beforeunload')).toBe(false)
    } finally {
      add.mockRestore()
    }
  })
})
