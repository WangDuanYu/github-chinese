import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import type { LocaleBundle } from '../../../src/core/types'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from './helpers'

const AUDIT_LOG = '/organizations/example-org/settings/audit-log'

function row(key: string, value: string, id: string): string {
  return '<tr id="' + id + '"><th class="entry-details-th">' + key + '</th><td class="entry-details-td">' + value + '</td></tr>'
}

function table(rows: string): string {
  return '<table class="entry-details-table"><tbody>' + rows + '</tbody></table>'
}

let translator: Translator | undefined
let originalHref: string

beforeEach(() => {
  originalHref = location.href
})

afterEach(() => {
  translator?.stop()
  translator = undefined
  document.body.replaceChildren()
  history.replaceState(null, '', originalHref)
})

function start(bundle: LocaleBundle): Translator {
  history.replaceState(null, '', AUDIT_LOG)
  translator = createTranslator({ host: window, matcher: createMatcher(bundle) })
  translator.start()
  return translator
}

describe.each([
  { name: '简体', bundle: zhCN, none: '无', enabled: '已启用', disabled: '已禁用' },
  { name: '繁体', bundle: zhTW, none: '無', enabled: '已啟用', disabled: '已停用' }
] as const)('审核日志详情表布尔与空值自动匹配（$name）', locale => {
  it('任意字段的 true/false/none/nil 都按值译出，停用后还原', () => {
    document.body.innerHTML = table(
      row('custom_property', 'true', 'yes') +
        row('actor', 'false', 'no') +
        row('new_value', 'none', 'none') +
        row('old_value', 'nil', 'nil') +
        row('unknown_field', 'true', 'unknown') +
        row('owner', '<em>nil</em>', 'placeholder') +
        row('name', '<span>false</span>', 'spanned')
    )
    const original = document.body.innerHTML
    const t = start(locale.bundle)
    expect($('#yes td').textContent).toBe('是')
    expect($('#no td').textContent).toBe('否')
    expect($('#none td').textContent).toBe(locale.none)
    expect($('#nil td').textContent).toBe(locale.none)
    expect($('#unknown td').textContent).toBe('是')
    expect($('#placeholder em').textContent).toBe(locale.none)
    expect($('#spanned span').textContent).toBe('否')
    t.stop()
    expect(document.body.innerHTML).toBe(original)
  })

  it('链接、JSON 与混合文本中的同名片段保持原文', () => {
    document.body.innerHTML = table(
      row('repo', '<a href="/owner/true">true</a>', 'link') +
        row('custom_json', '{&quot;enabled&quot;:true,&quot;value&quot;:&quot;nil&quot;}', 'json') +
        row('user_agent', 'GitHub/1.0 (created; true; nil)', 'mixed') +
        row('unknown_field', 'enabled', 'word')
    )
    const original = document.body.innerHTML
    const t = start(locale.bundle)
    expect($('#link a').textContent).toBe('true')
    expect($('#link a').getAttribute('href')).toBe('/owner/true')
    expect($('#json td').textContent).toBe('{"enabled":true,"value":"nil"}')
    expect($('#mixed td').textContent).toBe('GitHub/1.0 (created; true; nil)')
    expect($('#word td').textContent).toBe(locale.enabled)
    t.stop()
    expect(document.body.innerHTML).toBe(original)
  })

  it('动态插入的单元格与值更新后继续按值匹配', async () => {
    document.body.innerHTML = '<main id="log"></main>'
    const t = start(locale.bundle)
    $('#log').innerHTML = table(row('random_field', 'true', 'value'))
    await settle()
    expect($('#value td').textContent).toBe('是')
    const node = $('#value td').firstChild as Text
    node.data = 'nil'
    await settle()
    expect($('#value td').firstChild).toBe(node)
    expect(node.data).toBe(locale.none)
    t.stop()
    expect(node.data).toBe('nil')
  })

  it('任意字段的 enabled/disabled 都按值译出，停用后还原', () => {
    document.body.innerHTML = table(
      row('custom_property', 'enabled', 'on') +
        row('actor', 'disabled', 'off') +
        row('unknown_field', 'enabled', 'unknown-on') +
        row('new_value', '<span>disabled</span>', 'spanned-off')
    )
    const original = document.body.innerHTML
    const t = start(locale.bundle)
    expect($('#on td').textContent).toBe(locale.enabled)
    expect($('#off td').textContent).toBe(locale.disabled)
    expect($('#unknown-on td').textContent).toBe(locale.enabled)
    expect($('#spanned-off td').textContent).toBe(locale.disabled)
    t.stop()
    expect(document.body.innerHTML).toBe(original)
  })
})
