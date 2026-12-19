import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import type { LocaleBundle } from '../../../src/core/types'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from './helpers'

const PERSONAL = '/settings/security-log'
const MACHINE = '2 cores, 8 GB RAM, 32 GB storage'
const FIELDS = [
  ['@timestamp', '时间戳', '時間戳', '2026-12-01T14:00:00.000Z'],
  ['_document_id', '文档 ID', '文件 ID', 'document-123'],
  ['action', '操作', '操作', 'codespaces.stop'],
  ['actor', '参与者', '參與者', 'created'],
  ['actor_id', '参与者 ID', '參與者 ID', '001234'],
  ['created_at', '创建时间', '建立時間', '2026-12-01T14:00:00.000Z'],
  ['devcontainer_path', '开发容器路径', '開發容器路徑', '.devcontainer/devcontainer.json'],
  ['machine_type', '计算机类型', '電腦類型', MACHINE],
  ['name', '名称', '名稱', 'nil'],
  ['operation_type', '操作类型', '操作類型', 'access'],
  ['org', '组织', '組織', 'true'],
  ['owner', '所有者', '擁有者', 'access'],
  ['public_repo', '公共存储库', '公開儲存庫', 'true'],
  ['pull_request_id', '拉取请求 ID', '提取要求 ID', '12345'],
  ['repo', '存储库', '儲存庫', 'owner/repo'],
  ['repo_id', '存储库 ID', '儲存庫 ID', '001234'],
  ['request_access_security_header', '请求访问安全标头', '要求存取安全性標頭', 'false'],
  ['request_id', '请求 ID', '要求 ID', 'A1B2:3C4D:5E6F'],
  ['sandbox_id', '沙盒 ID', '沙箱 ID', '3fa85f64-5717-4562-b3fc-2c963f66afa6'],
  ['user', '用户', '使用者', 'nil'],
  ['user_agent', '用户代理', '使用者代理程式', 'GitHub/1.0 (created; access; true; nil)'],
  ['user_id', '用户 ID', '使用者 ID', '001234']
] as const

function escape(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

function row(key: string, value: string, id = 'field', nativeClasses = true): string {
  return (
    '<tr id="' +
    id +
    '"><th' +
    (nativeClasses ? ' class="entry-details-th"' : '') +
    '>' +
    escape(key) +
    '</th><td' +
    (nativeClasses ? ' class="entry-details-td"' : '') +
    '>' +
    value +
    '</td></tr>'
  )
}

function table(rows: string): string {
  return '<table class="entry-details-table"><tbody>' + rows + '</tbody></table>'
}

function nodesWithin(root: Node): Node[] {
  return [...root.childNodes].flatMap(node => [node, ...nodesWithin(node)])
}

let translator: Translator | undefined
let originalHref: string
let originalTitle: string

beforeEach(() => {
  originalHref = location.href
  originalTitle = document.title
})

afterEach(() => {
  translator?.stop()
  translator = undefined
  document.body.replaceChildren()
  document.title = originalTitle
  history.replaceState(null, '', originalHref)
})

function start(bundle: LocaleBundle, path = PERSONAL): Translator {
  history.replaceState(null, '', path)
  translator = createTranslator({ host: window, matcher: createMatcher(bundle) })
  translator.start()
  return translator
}

describe.each([
  { name: '简体', bundle: zhCN, column: 1, access: '访问', none: '无', machine: '2 核心、8 GB 内存、32 GB 存储空间' },
  { name: '繁体', bundle: zhTW, column: 2, access: '存取', none: '無', machine: '2 核心、8 GB 記憶體、32 GB 儲存空間' }
] as const)('原生安全日志详情表（$name）', locale => {
  function valueFor(key: string, source: string): string {
    if (key === 'operation_type') return locale.access
    if (key === 'public_repo') return '是'
    if (key === 'machine_type') return locale.machine
    if (source === 'true') return '是'
    if (source === 'false') return '否'
    if (source === 'nil' || source === 'none') return locale.none
    return source
  }

  it.each(FIELDS)('%s 字段名称译出，布尔与空值按值匹配且不重建节点', (key, cn, tw, source) => {
    document.body.innerHTML = table(row(key, escape(source)))
    const original = document.body.innerHTML
    const nodes = nodesWithin(document.body)
    const t = start(locale.bundle)
    expect($('#field th').textContent).toBe(locale.column === 1 ? cn : tw)
    expect($('#field td').textContent).toBe(valueFor(key, source))
    expect(nodesWithin(document.body)).toEqual(nodes)
    t.stop()
    expect(document.body.innerHTML).toBe(original)
    expect(nodesWithin(document.body)).toEqual(nodes)
  })

  it('兼容无专属类名的 th/td，布尔空值按值匹配且用户原始数据保持逐字一致', () => {
    const values = ['true', 'false', 'access', 'created', 'nil']
    document.body.innerHTML = table(
      row('operation_type', 'access', 'operation', false) +
        row('public_repo', 'false', 'public', false) +
        row('unknown_field', 'created', 'unknown', false) +
        values.map((value, index) => row('actor', value, 'actor-' + index, false)).join('') +
        row('name', 'nil', 'literal-nil', false) +
        row('action', 'created', 'action-code', false) +
        row('user', 'access', 'user', false) +
        row('repo', '<a href="/true/access">true/access</a>', 'repo', false) +
        row('request_id', 'created', 'id', false) +
        row('custom_json', '{&quot;created&quot;:true,&quot;access&quot;:&quot;nil&quot;}', 'json', false)
    )
    const originals = new Map([...document.querySelectorAll('tr')].map(item => [item.id, item.querySelector('td')!.innerHTML]))
    const original = document.body.innerHTML
    const link = $('#repo a')
    const t = start(locale.bundle)
    expect($('#operation th').textContent).toBe(locale.column === 1 ? '操作类型' : '操作類型')
    expect($('#operation td').textContent).toBe(locale.access)
    expect($('#public td').textContent).toBe('否')
    expect($('#unknown th').textContent).toBe('unknown_field')
    const expected = (id: string, value: string): string => {
      if (id === 'operation') return locale.access
      if (value === 'true') return '是'
      if (value === 'false') return '否'
      if (value === 'nil' || value === 'none') return locale.none
      return value
    }
    for (const [id, value] of originals) {
      if (id === 'repo' || id === 'json') {
        expect($('#' + id + ' td').innerHTML, id).toBe(value)
        continue
      }
      expect($('#' + id + ' td').innerHTML, id).toBe(expected(id, value))
    }
    expect($('#repo a')).toBe(link)
    expect(link.getAttribute('href')).toBe('/true/access')
    t.stop()
    expect(document.body.innerHTML).toBe(original)
  })

  it('原生 em nil、字面 nil 与 span 包裹的 nil 均译出', () => {
    document.body.innerHTML = table(
      row('devcontainer_path', '<em>nil</em>', 'placeholder') +
        row('actor', 'nil', 'actor-nil') +
        row('name', '<span>nil</span>', 'name-nil')
    )
    const original = document.body.innerHTML
    const em = $('#placeholder em')
    const t = start(locale.bundle)
    expect(em.textContent).toBe(locale.none)
    expect($('#placeholder em')).toBe(em)
    expect($('#actor-nil td').textContent).toBe(locale.none)
    expect($('#name-nil span').textContent).toBe(locale.none)
    t.stop()
    expect(document.body.innerHTML).toBe(original)
  })

  it.each([
    '/settings/security-log?query=action%3Acodespaces.stop',
    '/organizations/example-org/settings/audit-log',
    '/orgs/example-org/audit-log'
  ])('原生日志路径 %s 的表格可译出', path => {
    document.body.innerHTML = table(row('operation_type', 'access'))
    const t = start(locale.bundle, path)
    expect($('#field th').textContent).toBe(locale.column === 1 ? '操作类型' : '操作類型')
    expect($('#field td').textContent).toBe(locale.access)
    t.stop()
    expect($('#field th').textContent).toBe('operation_type')
    expect($('#field td').textContent).toBe('access')
  })

  it.each(['/settings/profile', '/organizations/example-org/settings/profile', '/orgs/example-org/audit-log/event_settings'])(
    '非原生日志路径 %s 不处理同名表格',
    path => {
      document.body.innerHTML = table(row('operation_type', 'access'))
      const original = document.body.innerHTML
      start(locale.bundle, path)
      expect(document.body.innerHTML).toBe(original)
    }
  )

  it('不处理没有原生表格类名的同名键值', () => {
    document.body.innerHTML = '<table><tbody>' + row('operation_type', 'access') + '</tbody></table>'
    start(locale.bundle)
    expect($('#field th').textContent).toBe('operation_type')
    // 原生详情 handler 不能把普通表格中的原始 access 当作枚举改写。
    expect($('#field td').textContent).toBe('access')
  })

  it('异步展开表格、直接修改 Text 和替换行后持续翻译，停用还原最新原文', async () => {
    document.body.innerHTML = '<main id="log"></main>'
    const t = start(locale.bundle)
    $('#log').innerHTML = table(row('public_repo', 'true'))
    await settle()
    expect($('#field td').textContent).toBe('是')
    const cell = $('#field td')
    const text = cell.firstChild as Text
    text.data = 'false'
    await settle()
    expect(cell.firstChild).toBe(text)
    expect(cell.textContent).toBe('否')
    const machine = document.createElement('tr')
    machine.id = 'machine'
    machine.innerHTML = '<th class="entry-details-th">machine_type</th><td class="entry-details-td">' + escape(MACHINE) + '</td>'
    $('tbody').append(machine)
    await settle()
    expect($('#machine td').textContent).toBe(locale.machine)
    const replacement = document.createElement('tr')
    replacement.id = 'field'
    replacement.innerHTML = '<th class="entry-details-th">operation_type</th><td class="entry-details-td">access</td>'
    $('#field').replaceWith(replacement)
    await settle()
    expect($('#field td').textContent).toBe(locale.access)
    t.stop()
    expect($('#field th').textContent).toBe('operation_type')
    expect($('#field td').textContent).toBe('access')
    expect($('#machine th').textContent).toBe('machine_type')
    expect($('#machine td').textContent).toBe(MACHINE)
  })

  it('operation_type 变成 actor 时恢复原始 access，保留新字段含义及随后用户值', async () => {
    document.body.innerHTML = table(row('operation_type', 'access'))
    const t = start(locale.bundle)
    expect($('#field td').textContent).toBe(locale.access)
    const header = $('#field th').firstChild as Text
    header.data = 'actor'
    await settle()
    expect($('#field th').textContent).toBe(locale.column === 1 ? '参与者' : '參與者')
    expect($('#field td').textContent).toBe('access')
    ;($('#field td').firstChild as Text).data = 'created'
    await settle()
    expect($('#field td').textContent).toBe('created')
    t.stop()
    expect($('#field th').textContent).toBe('actor')
    expect($('#field td').textContent).toBe('created')
  })

  it.each(['markdown', 'code', 'translate-no'] as const)('移动到 %s 保护区域后立即还原，移回原生日志后可重译', async kind => {
    const opening =
      kind === 'markdown'
        ? '<div class="markdown-body" id="protected">'
        : kind === 'code'
          ? '<pre><code id="protected">'
          : '<div translate="no" id="protected">'
    const closing = kind === 'code' ? '</code></pre>' : '</div>'
    document.body.innerHTML = '<main id="log">' + table(row('operation_type', 'access')) + '</main>' + opening + closing
    const details = $('table')
    const original = details.outerHTML
    const nodes = nodesWithin(details)
    const t = start(locale.bundle)
    expect($('#field td').textContent).toBe(locale.access)
    $('#protected').append(details)
    await settle()
    expect(details.outerHTML).toBe(original)
    expect(nodesWithin(details)).toEqual(nodes)
    $('#log').append(details)
    await settle()
    expect($('#field td').textContent).toBe(locale.access)
    t.stop()
    expect(details.outerHTML).toBe(original)
  })

  it('初始处于 Markdown、代码和显式退出区域时原始详情表不被改写', () => {
    const details = table(row('operation_type', 'access'))
    document.body.innerHTML =
      '<div class="markdown-body">' + details + '</div><pre><code id="code"></code></pre><div translate="no">' + details + '</div>'
    $('#code').innerHTML = details
    const original = document.body.innerHTML
    start(locale.bundle)
    expect(document.body.innerHTML).toBe(original)
  })

  it('同批将已翻译行在两张原生表间移动时，flush 完成即保持中文', () => {
    document.body.innerHTML =
      '<section id="table-a">' +
      table(row('operation_type', 'access', 'moving') + row('actor', 'access', 'actor')) +
      '</section><section id="table-b">' +
      table(row('public_repo', 'false', 'public')) +
      '</section>'
    const moving = $('#moving')
    const nodes = nodesWithin(moving)
    const t = start(locale.bundle)
    expect($('#moving td').textContent).toBe(locale.access)
    $('#table-b tbody').append(moving)
    t.flush()
    // 不等待下一批 MutationObserver 回调掩盖表 A 清理表 B 写入的短暂回退。
    expect($('#moving th').textContent).toBe(locale.column === 1 ? '操作类型' : '操作類型')
    expect($('#moving td').textContent).toBe(locale.access)
    expect($('#actor td').textContent).toBe('access')
    expect($('#public td').textContent).toBe('否')
    expect(nodesWithin(moving)).toEqual(nodes)
    $('#table-a tbody').append(moving)
    t.flush()
    expect($('#moving td').textContent).toBe(locale.access)
    t.stop()
    expect($('#moving th').textContent).toBe('operation_type')
    expect($('#moving td').textContent).toBe('access')
    expect($('#actor td').textContent).toBe('access')
    expect($('#public th').textContent).toBe('public_repo')
    expect($('#public td').textContent).toBe('false')
  })

  it.each(['inline', 'brackets', 'hover'] as const)('双语 %s 开关及停用可还原字段，actor 原始名称保持不变', style => {
    document.body.innerHTML = table(
      row('operation_type', 'access', 'operation') +
        row('actor', 'access', 'actor-access') +
        row('actor', 'created', 'actor-created') +
        row('name', 'nil', 'literal-name')
    )
    const original = document.body.innerHTML
    const nodes = nodesWithin(document.body)
    const t = start(locale.bundle)
    const header = locale.column === 1 ? '操作类型' : '操作類型'
    const expected = (source: string, translated: string): string =>
      style === 'inline' ? source + ' ' + translated : style === 'brackets' ? translated + '（' + source + '）' : translated
    const assertBilingual = (): void => {
      expect($('#operation th').textContent).toBe(expected('operation_type', header))
      expect($('#operation td').textContent).toBe(expected('access', locale.access))
      expect($('#actor-access td').textContent).toBe('access')
      expect($('#actor-created td').textContent).toBe('created')
      expect($('#literal-name td').textContent).toBe(expected('nil', locale.none))
    }
    t.setFeatures({ bilingual: true, bilingualStyle: style })
    assertBilingual()
    if (style === 'hover') {
      $('#operation td').dispatchEvent(new Event('pointerover', { bubbles: true }))
      expect(document.querySelector('[data-gcn-bilingual-tooltip]')?.shadowRoot?.querySelector('[role="tooltip"]')?.textContent).toContain(
        'access'
      )
    }
    t.setFeatures({ bilingual: false })
    expect($('#operation th').textContent).toBe(header)
    expect($('#operation td').textContent).toBe(locale.access)
    expect(document.querySelector('[data-gcn-bilingual-tooltip]')).toBeNull()
    t.setFeatures({ bilingual: true })
    assertBilingual()
    t.stop()
    expect(document.body.innerHTML).toBe(original)
    expect(nodesWithin(document.body)).toEqual(nodes)
  })

  it('原生详情表移出 DOM 后 stop 仍将保留的表引用还原为全部原始字段和值', () => {
    document.body.innerHTML = table(
      FIELDS.map(([key, , , value], i) => row(key, escape(value), 'field-' + i)).join('') + row('owner', '<em>nil</em>', 'nil')
    )
    const details = $('table')
    const original = details.outerHTML
    const nodes = nodesWithin(details)
    const t = start(locale.bundle)
    expect(details.querySelector('#field-9 td')!.textContent).toBe(locale.access)
    expect(details.querySelector('#nil em')!.textContent).toBe(locale.none)
    details.remove()
    expect(details.isConnected).toBe(false)
    t.stop()
    expect(details.outerHTML).toBe(original)
    expect(nodesWithin(details)).toEqual(nodes)
  })

  it('语言切换基于字段原文重译，用户值和节点保持不变，stop 还原全部键值', () => {
    document.body.innerHTML = table(
      FIELDS.map(([key, , , value], i) => row(key, escape(value), 'field-' + i)).join('') + row('owner', '<em>nil</em>', 'nil')
    )
    const original = document.body.innerHTML
    const nodes = nodesWithin(document.body)
    const t = start(locale.bundle)
    t.setLocale(createMatcher(zhTW), 'zh-TW')
    FIELDS.forEach(([key, , tw, source], i) => {
      expect($('#field-' + i + ' th').textContent).toBe(tw)
      expect($('#field-' + i + ' td').textContent).toBe(
        key === 'operation_type'
          ? '存取'
          : key === 'public_repo' || source === 'true'
            ? '是'
            : source === 'false'
              ? '否'
              : source === 'nil'
                ? '無'
                : key === 'machine_type'
                  ? '2 核心、8 GB 記憶體、32 GB 儲存空間'
                  : source
      )
    })
    expect($('#nil em').textContent).toBe('無')
    t.setLocale(createMatcher(zhCN), 'zh-CN')
    FIELDS.forEach(([key, cn, , source], i) => {
      expect($('#field-' + i + ' th').textContent).toBe(cn)
      expect($('#field-' + i + ' td').textContent).toBe(
        key === 'operation_type'
          ? '访问'
          : key === 'public_repo' || source === 'true'
            ? '是'
            : source === 'false'
              ? '否'
              : source === 'nil'
                ? '无'
                : key === 'machine_type'
                  ? '2 核心、8 GB 内存、32 GB 存储空间'
                  : source
      )
    })
    expect($('#nil em').textContent).toBe('无')
    expect(nodesWithin(document.body)).toEqual(nodes)
    t.stop()
    expect(document.body.innerHTML).toBe(original)
  })
})
