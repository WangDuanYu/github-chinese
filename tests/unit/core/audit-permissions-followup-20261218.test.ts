import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from './helpers'

const permissions = '<strong>members:</strong> read<br><strong>actions:</strong> write<br><strong>unknown:</strong> read'
const table = (key = 'permissions', value = permissions) =>
  '<table class="entry-details-table"><tbody><tr><th>' + key + '</th><td>' + value + '</td></tr></tbody></table>'

describe.each([
  { name: '简体', bundle: zhCN, members: '成员：', read: '读取', write: '写入' },
  { name: '繁体', bundle: zhTW, members: '成員：', read: '讀取', write: '寫入' }
])('审核权限详情的结构与还原（$name）', locale => {
  let engine: Translator | undefined
  function start(html: string, path = '/organizations/octo-org/settings/audit-log') {
    history.replaceState({}, '', path)
    document.body.innerHTML = html
    engine = createTranslator({ host: window, matcher: createMatcher(locale.bundle), translateTime: false })
    engine.start()
    return engine
  }
  afterEach(() => {
    engine?.stop()
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  it('异步展开权限保留原生节点，原地更新和字段复用均恢复最新原文', async () => {
    const t = start('<main></main>')
    $('main').innerHTML = table()
    const original = $('table').outerHTML
    const label = $('strong')
    const value = label.nextSibling as Text
    await settle()
    expect(label.textContent).toBe(locale.members)
    expect(value.data.trim()).toBe(locale.read)
    expect($('td').textContent).toContain('unknown: read')
    expect($('strong')).toBe(label)
    value.data = ' write'
    await settle()
    expect(value.data.trim()).toBe(locale.write)
    const key = $('th').firstChild as Text
    key.data = 'title'
    await settle()
    expect(label.textContent).toBe('members:')
    expect(value.data).toBe(' write')
    key.data = 'permissions'
    await settle()
    expect(label.textContent).toBe(locale.members)
    expect(value.data.trim()).toBe(locale.write)
    label.firstChild!.textContent = 'unknown:'
    await settle()
    expect(value.data).toBe(' write')
    t.stop()
    expect($('table').outerHTML).toBe(original.replace('members:</strong> read', 'unknown:</strong> write'))
  })

  it('JSON、代码、退出区域、其他字段、嵌套用户内容和其他页面保持原样', () => {
    const sources = [
      table('permissions', '{"members":"read","actions":"write"}'),
      table('permissions', '<code>' + permissions + '</code>'),
      table('permissions', '<span class="notranslate">' + permissions + '</span>'),
      table('permissions', '<strong class="notranslate">members:</strong> read'),
      table('permissions', '<strong>members:</strong><code>read</code>'),
      table('title'),
      table('unknown'),
      '<div class="markdown-body">' + table() + '</div>'
    ]
    for (const source of sources) {
      const original = document.createElement('div')
      original.innerHTML = source
      const expected = [...original.querySelectorAll('td')].map(x => x.innerHTML)
      const t = start(source)
      t.flush()
      expect([...document.querySelectorAll('td')].map(x => x.innerHTML)).toEqual(expected)
      t.stop()
    }
    const t = start(table(), '/organizations/octo-org/settings/profile')
    expect($('td').innerHTML).toBe(permissions)
    t.stop()
  })

  it('详情表移入用户正文后还原，移回原生区域后重译', async () => {
    const t = start('<main>' + table() + '</main><div class="markdown-body"></div>')
    const native = $('table')
    expect($('strong').textContent).toBe(locale.members)
    $('.markdown-body').append(native)
    await settle()
    expect($('td').innerHTML).toBe(permissions)
    $('main').append(native)
    await settle()
    expect($('strong').textContent).toBe(locale.members)
    t.stop()
    expect($('td').innerHTML).toBe(permissions)
  })

  it.each(['public', 'internal', 'public_and_internal'])('访问级别 %s 与同名标题分开处理', source => {
    const t = start('<main>' + table('access_level', source) + '</main><aside>' + table('title', source) + '</aside>')
    expect($('main td').textContent).not.toBe(source)
    expect($('aside td').textContent).toBe(source)
    t.stop()
    expect($('main td').textContent).toBe(source)
  })
})
