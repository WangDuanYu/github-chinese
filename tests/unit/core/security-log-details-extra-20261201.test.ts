import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import type { LocaleBundle } from '../../../src/core/types'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from './helpers'

const PERSONAL = '/settings/security-log'
const FIELDS = [
  ['requested_permissions', '请求的权限', '要求的權限', ''],
  ['revoked_permissions', '撤销的权限', '撤銷的權限', ''],
  ['token_scopes', '令牌范围', '權杖範圍', 'read:org,read:user,user:email'],
  ['uuid', '唯一标识符', '唯一識別碼', '00000000-1111-4222-8333-444444444444'],
  ['status', '状态', '狀態', 'success'],
  ['target_amount', '目标金额', '目標金額', '0'],
  ['target_type', '目标类型', '目標類型', 'Repo'],
  ['alert_enabled', '警报已启用', '警示已啟用', 'true'],
  ['budget_limit_type', '预算限制类型', '預算限制類型', 'PreventFurtherUsage'],
  ['old_expires_at', '原过期时间', '原到期時間', '0'],
  ['org_id', '组织 ID', '組織 ID', '001234'],
  ['customer_id', '客户 ID', '客戶 ID', ''],
  ['expires_at', '过期时间', '到期時間', 'nil'],
  ['pricing_target_id', '计费目标 ID', '計費目標 ID', 'actions'],
  ['pricing_target_type', '计费目标类型', '計費目標類型', 'ProductPricing'],
  ['origin_repository', '源存储库', '來源儲存庫', 'owner/example-repo'],
  ['hashed_token', '令牌哈希值', '權杖雜湊值', 'test-hash+value='],
  ['integration', '集成', '整合', 'GitHub Codespaces'],
  ['token_id', '令牌 ID', '權杖 ID', '0001234567'],
  ['target_id', '目标 ID', '目標 ID', 'R_kgDOExample'],
  ['oauth_application_name', 'OAuth 应用名称', 'OAuth 應用程式名稱', 'GitHub Support']
] as const

const ENUMS = [
  ['status', 'success', '成功', '成功'],
  ['alert_enabled', 'true', '是', '是'],
  ['alert_enabled', 'false', '否', '否'],
  ['target_type', 'Repo', '存储库', '儲存庫'],
  ['target_type', 'CustomerResource', '客户资源', '客戶資源'],
  ['budget_limit_type', 'PreventFurtherUsage', '阻止继续使用', '阻止繼續使用'],
  ['pricing_target_type', 'ProductPricing', '产品计费', '產品計費'],
  ['pricing_target_type', 'BundlePricing', '组合计费', '組合計費']
] as const

function escape(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

function row(key: string, value: string, id = 'field'): string {
  return '<tr id="' + id + '"><th class="entry-details-th">' + escape(key) + '</th><td class="entry-details-td">' + value + '</td></tr>'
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
  { name: '简体', bundle: zhCN, column: 1, none: '无', actor: '参与者' },
  { name: '繁体', bundle: zhTW, column: 2, none: '無', actor: '參與者' }
] as const)('安全日志补充详情字段（$name）', locale => {
  function expectedValue(key: string, source: string): string {
    const found = ENUMS.find(([field, value]) => field === key && value === source)
    if (found) return locale.column === 1 ? found[2] : found[3]
    if (source === 'true') return '是'
    if (source === 'false') return '否'
    if (source === 'nil' || source === 'none') return locale.none
    return source
  }

  it.each(FIELDS)('%s 字段名译出，值按字段含义处理，停用恢复原文和节点', (key, cn, tw, source) => {
    document.body.innerHTML = table(row(key, escape(source)))
    const original = document.body.innerHTML
    const nodes = nodesWithin(document.body)
    const t = start(locale.bundle)
    expect($('#field th').textContent).toBe(locale.column === 1 ? cn : tw)
    expect($('#field td').textContent).toBe(expectedValue(key, source))
    expect(nodesWithin(document.body)).toEqual(nodes)
    t.stop()
    expect(document.body.innerHTML).toBe(original)
    expect(nodesWithin(document.body)).toEqual(nodes)
  })

  it.each(ENUMS)('%s=%s 按字段译出，actor/name 的同名布尔值按值匹配', (key, source, cn, tw) => {
    document.body.innerHTML = table(row(key, source) + row('actor', source, 'actor') + row('name', source, 'name'))
    const original = document.body.innerHTML
    const t = start(locale.bundle)
    const expected = source === 'true' ? '是' : source === 'false' ? '否' : source
    expect($('#field td').textContent).toBe(locale.column === 1 ? cn : tw)
    expect($('#actor td').textContent).toBe(expected)
    expect($('#name td').textContent).toBe(expected)
    t.stop()
    expect(document.body.innerHTML).toBe(original)
  })

  it('权限、定价 ID、应用名和非枚举数据不进入通用词典，布尔空值按值匹配', () => {
    const fields = [
      ['requested_permissions', '{"contents":"read","metadata":"read"}'],
      ['revoked_permissions', '{"actions":"write"}'],
      ['token_scopes', 'read:org,read:user,user:email'],
      ['token_scopes', 'user:email'],
      ['pricing_target_id', 'actions'],
      ['pricing_target_id', 'premium_requests'],
      ['integration', 'GitHub Codespaces'],
      ['integration', 'Copilot Chat App'],
      ['integration', 'Copilot SWE Agent'],
      ['oauth_application_name', 'GitHub Support'],
      ['oauth_application_name', 'Greasy Fork'],
      ['oauth_application_name', 'success'],
      ['hashed_token', 'nil'],
      ['token_id', '0001234567'],
      ['old_expires_at', '0'],
      ['target_amount', '0'],
      ['customer_id', '']
    ] as const
    document.body.innerHTML = table(fields.map(([key, value], index) => row(key, escape(value), 'field-' + index)).join(''))
    const original = document.body.innerHTML
    const t = start(locale.bundle)
    fields.forEach(([, value], index) =>
      expect($('#field-' + index + ' td').textContent).toBe(value === 'nil' ? locale.none : value)
    )
    t.stop()
    expect(document.body.innerHTML).toBe(original)
  })

  it('未知状态及将已知枚举放在其他类型字段时保留原值', () => {
    const fields = [
      ['status', 'CUSTOM_STATUS'],
      ['status', 'Repo'],
      ['alert_enabled', 'success'],
      ['target_type', 'ProductPricing'],
      ['budget_limit_type', 'BundlePricing'],
      ['pricing_target_type', 'CustomerResource']
    ] as const
    document.body.innerHTML = table(fields.map(([key, value], index) => row(key, value, 'field-' + index)).join(''))
    const original = document.body.innerHTML
    const t = start(locale.bundle)
    fields.forEach(([, value], index) => expect($('#field-' + index + ' td').textContent).toBe(value))
    t.stop()
    expect(document.body.innerHTML).toBe(original)
  })

  it('原生 nil 占位符、字面 nil 与空字段、零值分别处理', () => {
    document.body.innerHTML = table(
      row('expires_at', '<em>nil</em>', 'expiry') +
        row('hashed_token', '<em>nil</em>', 'hash') +
        row('hashed_token', 'nil', 'literal') +
        row('requested_permissions', '', 'requested') +
        row('revoked_permissions', '', 'revoked') +
        row('customer_id', '', 'customer') +
        row('old_expires_at', '0', 'old-expiry') +
        row('target_amount', '0', 'amount')
    )
    const original = document.body.innerHTML
    const t = start(locale.bundle)
    expect($('#expiry em').textContent).toBe(locale.none)
    expect($('#hash em').textContent).toBe(locale.none)
    expect($('#literal td').textContent).toBe(locale.none)
    for (const id of ['requested', 'revoked', 'customer']) expect($('#' + id + ' td').childNodes.length).toBe(0)
    expect($('#old-expiry td').textContent).toBe('0')
    expect($('#amount td').textContent).toBe('0')
    t.stop()
    expect(document.body.innerHTML).toBe(original)
  })

  it('令牌哈希和源存储库链接文本、href、节点和监听器保持原样', () => {
    const hash = 'test-hash+value='
    const query = '/settings/security-log?q=hashed_token%3A%22test-hash%2Bvalue%3D%22'
    document.body.innerHTML = table(
      row('hashed_token', '<a href="' + query + '">' + hash + '</a>', 'hash') +
        row('origin_repository', '<a href="/owner/example-repo">owner/example-repo</a>', 'repo')
    )
    const original = document.body.innerHTML
    const nodes = nodesWithin(document.body)
    const links = [...document.querySelectorAll('a')]
    let count = 0
    links[0]!.addEventListener('example', () => count++)
    const t = start(locale.bundle)
    expect($('#hash a').textContent).toBe(hash)
    expect($('#hash a').getAttribute('href')).toBe(query)
    expect($('#repo a').textContent).toBe('owner/example-repo')
    expect($('#repo a').getAttribute('href')).toBe('/owner/example-repo')
    expect([...document.querySelectorAll('a')]).toEqual(links)
    expect(nodesWithin(document.body)).toEqual(nodes)
    links[0]!.dispatchEvent(new Event('example'))
    expect(count).toBe(1)
    t.stop()
    expect(document.body.innerHTML).toBe(original)
  })

  it('异步插入与 Text 更新使用新字段白名单，停用还原最新原文', async () => {
    document.body.innerHTML = '<main id="log"></main>'
    const t = start(locale.bundle)
    $('#log').innerHTML = table(row('alert_enabled', 'true'))
    await settle()
    expect($('#field th').textContent).toBe(locale.column === 1 ? '警报已启用' : '警示已啟用')
    expect($('#field td').textContent).toBe('是')
    const value = $('#field td').firstChild as Text
    value.data = 'false'
    await settle()
    expect($('#field td').firstChild).toBe(value)
    expect(value.data).toBe('否')
    const extra = document.createElement('tr')
    extra.id = 'status'
    extra.innerHTML = '<th class="entry-details-th">status</th><td class="entry-details-td">success</td>'
    $('tbody').append(extra)
    await settle()
    expect($('#status th').textContent).toBe(locale.column === 1 ? '状态' : '狀態')
    expect($('#status td').textContent).toBe('成功')
    t.stop()
    expect($('#field th').textContent).toBe('alert_enabled')
    expect(value.data).toBe('false')
    expect($('#status th').textContent).toBe('status')
    expect($('#status td').textContent).toBe('success')
  })

  it.each(ENUMS)('%s 字段与 actor 复用时按新字段重判 %s', async (key, source, cn, tw) => {
    document.body.innerHTML = table(row(key, source))
    const t = start(locale.bundle)
    expect($('#field td').textContent).toBe(locale.column === 1 ? cn : tw)
    const header = $('#field th').firstChild as Text
    header.data = 'actor'
    await settle()
    expect($('#field th').textContent).toBe(locale.actor)
    expect($('#field td').textContent).toBe(source === 'true' ? '是' : source === 'false' ? '否' : source)
    header.data = key
    await settle()
    expect($('#field td').textContent).toBe(locale.column === 1 ? cn : tw)
    t.stop()
    expect($('#field th').textContent).toBe(key)
    expect($('#field td').textContent).toBe(source)
  })

  it('语言切换从原始字段和枚举重译，不影响权限标识与应用名称', () => {
    document.body.innerHTML = table(FIELDS.map(([key, , , source], index) => row(key, escape(source), 'field-' + index)).join(''))
    const original = document.body.innerHTML
    const nodes = nodesWithin(document.body)
    const t = start(locale.bundle)
    for (const [bundle, language, column] of [
      [zhTW, 'zh-TW', 2],
      [zhCN, 'zh-CN', 1]
    ] as const) {
      t.setLocale(createMatcher(bundle), language)
      FIELDS.forEach(([key, cn, tw, source], index) => {
        const found = ENUMS.find(([field, value]) => field === key && value === source)
        const universal =
          source === 'true'
            ? '是'
            : source === 'nil'
              ? column === 1
                ? '无'
                : '無'
              : source
        expect($('#field-' + index + ' th').textContent).toBe(column === 1 ? cn : tw)
        expect($('#field-' + index + ' td').textContent).toBe(found ? found[column + 1] : universal)
      })
      expect(nodesWithin(document.body)).toEqual(nodes)
    }
    t.stop()
    expect(document.body.innerHTML).toBe(original)
  })

  it('非日志设置页面不放行同名详情字段', () => {
    document.body.innerHTML = table(row('status', 'success') + row('alert_enabled', 'true', 'alert'))
    const original = document.body.innerHTML
    start(locale.bundle, '/settings/profile')
    expect(document.body.innerHTML).toBe(original)
  })

  it('作者 Markdown 中的同名表格和已翻译后移入 Markdown 的表格均保留原文', async () => {
    const details = table(row('status', 'success') + row('alert_enabled', 'true', 'alert'))
    document.body.innerHTML = '<main id="log">' + details + '</main><div class="markdown-body" id="markdown">' + details + '</div>'
    const protectedOriginal = $('#markdown').innerHTML
    const native = $('#log table')
    const nativeOriginal = native.outerHTML
    const t = start(locale.bundle)
    expect($('#log #field td').textContent).toBe('成功')
    expect($('#markdown').innerHTML).toBe(protectedOriginal)
    $('#markdown').append(native)
    await settle()
    expect(native.outerHTML).toBe(nativeOriginal)
    t.stop()
    expect(native.outerHTML).toBe(nativeOriginal)
  })
})
