import { describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import type { PageDictionary, PageKey } from '../../../src/core/types'
import dialogsCN from '../../../src/locales/zh-CN/common/dialogs'
import releasesCN from '../../../src/locales/zh-CN/releases'
import bannersCN from '../../../src/locales/zh-CN/repository/banners'
import headerCN from '../../../src/locales/zh-CN/repository/header'
import accountCN from '../../../src/locales/zh-CN/settings-account/account'
import appearanceCN from '../../../src/locales/zh-CN/settings-account/appearance'
import securityCN from '../../../src/locales/zh-CN/settings-account/security'
import sessionsCN from '../../../src/locales/zh-CN/settings-account/sessions'
import dialogsTW from '../../../src/locales/zh-TW/common/dialogs'
import releasesTW from '../../../src/locales/zh-TW/releases'
import bannersTW from '../../../src/locales/zh-TW/repository/banners'
import headerTW from '../../../src/locales/zh-TW/repository/header'
import accountTW from '../../../src/locales/zh-TW/settings-account/account'
import appearanceTW from '../../../src/locales/zh-TW/settings-account/appearance'
import securityTW from '../../../src/locales/zh-TW/settings-account/security'
import sessionsTW from '../../../src/locales/zh-TW/settings-account/sessions'

function translateWith(dictionary: PageDictionary, page: PageKey): (source: string) => string | undefined {
  const matcher = createMatcher([[page, dictionary]])
  return source => matcher.translate(source, [page])
}

// 旧语法仅用于短输入等价性校验；长输入只交给修复后的匹配器。
const MODIFIER = '(?:control|alt|option|command|shift|meta|Windows)'
const KEY =
  '(?:[a-z0-9]|f[1-9]|f1[0-2]|enter|escape|tab|backspace|delete|space|home|end|insert|page up|page down|' +
  '(?:up|down|left|right) arrow|caps lock|print screen|backtick|tilde|exclamation point|at|hash|dollar sign|' +
  'percent|caret|ampersand|asterisk|(?:left|right) (?:parenthesis|bracket|curly brace|angle bracket)|underscore|' +
  'dash|plus|equals|backslash|pipe|semicolon|colon|(?:single|double) quote|comma|period|forward slash|question mark)'
const CHORD = `(?:${MODIFIER} )*${KEY}`
const HINT_REFERENCE = new RegExp(`^(?:${CHORD}(?: then ${CHORD})+|(?:${MODIFIER} )+${KEY})$`)
const LOGIN = '[A-Za-z0-9][A-Za-z0-9-]*(?:\\[bot\\])?'
const CONTRIBUTORS_REFERENCE = new RegExp(`^${LOGIN}(?:, ${LOGIN})*, and (?:\\d+ other contributors?|${LOGIN})$`)
const NAMES_REFERENCE = /^Username @?([\w-]+) is not available\. ([\w-]+(?:, [\w-]+)*(?:,? or [\w-]+)?) are available\.$/
const COMBO = '(?:control|command|ctrl|cmd|alt|option|shift) \\+ (?:(?:control|command|ctrl|cmd|alt|option|shift) \\+ )*\\S'
const COMBO_REFERENCE = new RegExp(`^(?:${COMBO})(?: or (?:${COMBO}))? \\(default\\)$`)
const PASSWORD_PART =
  "(?:is too short \\(minimum is \\d+ characters\\)|is too long \\(maximum is \\d+ characters\\)|needs at least (?:1|one) (?:number|lowercase letter)|cannot include your login|is in a list of passwords commonly used on other websites|can['’]t be blank|is invalid)"
const PASSWORD_REFERENCE = new RegExp(`^Password ${PASSWORD_PART}(?:, ${PASSWORD_PART})*(?:,? and ${PASSWORD_PART})?\\.?$`)
const BROWSER =
  '(?:Chrome|Chromium|Firefox|Safari|Mobile Safari|Edge|Microsoft Edge|Opera|Brave|Vivaldi|Samsung Internet|Yandex|Electron|GitHub Desktop|GitHub Mobile)'
const OS = '(?:Windows|macOS|Mac OS X|OS X|Linux|Ubuntu|Fedora|Debian|Android|iOS|iPadOS|Chrome OS|ChromeOS)'
const VERSION = '(?: \\d+(?:[._]\\d+)*)?'
const DEVICE_REFERENCE = new RegExp(`^${BROWSER}${VERSION} on ${OS}${VERSION}$`)

describe.each([
  {
    name: '简体',
    dialogs: dialogsCN,
    releases: releasesCN,
    banners: bannersCN,
    header: headerCN,
    account: accountCN,
    appearance: appearanceCN,
    security: securityCN,
    sessions: sessionsCN,
    countLabel: '个贡献者',
    username: '用户名',
    unavailable: '不可用',
    available: '可用',
    defaultLabel: '默认',
    password: '密码',
    invalid: '无效',
    mobile: 'GitHub 移动版',
    forkResults: [
      'octo-org/hello-world 已禁用复刻',
      '无法复刻已锁定的 octo-org/hello-world',
      '无法复刻已被禁用的 octo-org/hello-world',
      '无法复刻已被 DMCA 下架的 octo-org/hello-world',
      '无法复刻当前不可用的 octo-org/hello-world',
      '无法复刻空存储库 octo-org/hello-world'
    ],
    syncResults: [
      '已成功从上游 octo-org/hello-world 获取并快进',
      '已成功从上游 octo-org/hello-world 获取并合并',
      '已成功放弃更改并将分支同步为与上游 octo-org/hello-world 一致'
    ]
  },
  {
    name: '繁体',
    dialogs: dialogsTW,
    releases: releasesTW,
    banners: bannersTW,
    header: headerTW,
    account: accountTW,
    appearance: appearanceTW,
    security: securityTW,
    sessions: sessionsTW,
    countLabel: '位貢獻者',
    username: '使用者名稱',
    unavailable: '無法使用',
    available: '可供使用',
    defaultLabel: '預設',
    password: '密碼',
    invalid: '無效',
    mobile: 'GitHub 行動版',
    forkResults: [
      '因 octo-org/hello-world 已停用分叉而無法分叉',
      '無法分叉已鎖定的 octo-org/hello-world',
      '無法分叉已停用的 octo-org/hello-world',
      '無法分叉已遭 DMCA 下架的 octo-org/hello-world',
      '無法分叉目前無法使用的 octo-org/hello-world',
      '無法分叉空儲存庫 octo-org/hello-world'
    ],
    syncResults: [
      '已成功從上游 octo-org/hello-world 擷取並快轉',
      '已成功從上游 octo-org/hello-world 擷取並合併',
      '已成功捨棄變更並將分支同步為與上游 octo-org/hello-world 一致'
    ]
  }
])('扫描报告中的词典模式安全回归（$name）', locale => {
  const hint = translateWith(locale.dialogs, 'common')
  const release = translateWith(locale.releases, 'releases')
  const account = translateWith(locale.account, 'settings')
  const appearance = translateWith(locale.appearance, 'settings')
  const password = translateWith(locale.security, 'settings')
  const device = translateWith(locale.sessions, 'settings')
  const banner = translateWith(locale.banners, 'repository')
  const header = translateWith(locale.header, 'repository')

  it('快捷键提示的正常和弦、多词按键、大小写与未知按键保持原语法', () => {
    for (const prefix of ['', 'control ', 'alt shift ', 'Windows meta command option ']) {
      for (const key of ['a', '0', 'f1', 'f12', 'enter', 'right angle bracket', 'page up', 'ampersand', 'f13', 'nothing', '']) {
        for (const suffix of ['', ' then g', ' then shift forward slash', ' then']) {
          const source = prefix + key + suffix
          expect(hint(source) !== undefined, source).toBe(HINT_REFERENCE.test(source))
          expect(hint(`(${source})`) !== undefined, `(${source})`).toBe(HINT_REFERENCE.test(source))
        }
      }
    }
    expect(hint('control shift right angle bracket')).toBe(locale.name === '简体' ? 'Ctrl+Shift+右尖括号' : 'Ctrl+Shift+右角括號')
    expect(hint('control k then shift forward slash')).toBe(locale.name === '简体' ? 'Ctrl+K 再按 Shift+斜杠' : 'Ctrl+K 再按 Shift+斜線')
  })

  it('贡献者列表逐项校验，机器人后缀和长列表不被截断', () => {
    const names = ['octocat', 'hubot[bot]', 'mona-lisa']
    for (const list of ['octocat', names.join(', '), 'octocat, ', 'octocat,, hubot', 'octocat and hubot', '_private', '__proto__']) {
      for (const ending of ['2 other contributors', '1 other contributor', 'hubot[bot]', 'bad name', '2 other contributors!']) {
        const source = `${list}, and ${ending}`
        expect(release(source) !== undefined, source).toBe(CONTRIBUTORS_REFERENCE.test(source))
      }
    }
    expect(release('octocat, hubot[bot], and 2 other contributors')).toBe(`octocat、hubot[bot] 和另外 2 ${locale.countLabel}`)
    expect(release('octocat, hubot[bot], and mona-lisa')).toBe('octocat、hubot[bot] 和 mona-lisa')
    const list = Array.from({ length: 300 }, (_, index) => `user-${index}`)
    expect(release(`${list.join(', ')}, and hubot`)).toBe(`${list.join('、')} 和 hubot`)
  })

  it('用户名建议只接受末尾的or连接词，不接收错序列表或任意文本', () => {
    for (const list of [
      'mona',
      'mona-1, mona-2',
      'mona-1 or mona-2',
      'mona-1, or mona-2',
      'mona-1, mona-2, or mona-3',
      'a or b or c',
      'a and b',
      'a, b or c, d',
      'a,, or b',
      '',
      'a, '
    ]) {
      const source = `Username octocat is not available. ${list} are available.`
      expect(account(source) !== undefined, source).toBe(NAMES_REFERENCE.test(source))
    }
    expect(account('Username octocat is not available. mona-1, mona-2, or mona-3 are available.')).toBe(
      `${locale.username} octocat ${locale.unavailable}。mona-1、mona-2 或 mona-3 ${locale.available}。`
    )
  })

  it('默认组合键保留原文，修饰键顺序和数量保持兼容，错序和多余选项被拒绝', () => {
    for (const combo of [
      'control + k',
      'ctrl + shift + k',
      'command + option + x',
      'shift + shift + 0',
      'k',
      'control + zz',
      'unknown + k',
      'control + '
    ]) {
      for (const other of ['', ' or command + option + k', ' or nothing', ' or control + x or control + y']) {
        const source = `${combo}${other} (default)`
        expect(appearance(source) !== undefined, source).toBe(COMBO_REFERENCE.test(source))
      }
    }
    expect(appearance('control + k or command + option + k (default)')).toBe(
      `control + k 或 command + option + k（${locale.defaultLabel}）`
    )
  })

  it('密码校验逐项验证受控错误，保持逗号、and、句点的原有语法', () => {
    const parts = ['is invalid', "can't be blank", 'needs at least one number', 'is too short (minimum is 8 characters)']
    for (const first of [...parts, 'is too weak', '']) {
      for (const rest of [
        '',
        ', is invalid',
        ' and is invalid',
        ', and is invalid',
        ', is invalid, and cannot include your login',
        ' and is invalid, cannot include your login',
        ' and is invalid and is invalid',
        ', '
      ]) {
        for (const dot of ['', '.']) {
          const source = `Password ${first}${rest}${dot}`
          expect(password(source) !== undefined, source).toBe(PASSWORD_REFERENCE.test(source))
        }
      }
    }
    expect(password('Password is invalid and is invalid.')).toBe(`${locale.password}${locale.invalid}且${locale.invalid}。`)
  })

  it('会话版本逐段验证，点和下划线混合版本保持兼容，不接受空段', () => {
    for (const browserVersion of ['', ' 128', ' 128.0_1', ' 1..2', ' 1_', ' .1', ' x']) {
      for (const osVersion of ['', ' 10', ' 10_15_7', ' 1.__2', ' 1.', ' _1', ' x']) {
        const source = `Firefox${browserVersion} on Mac OS X${osVersion}`
        expect(device(source) !== undefined, source).toBe(DEVICE_REFERENCE.test(source))
      }
    }
    expect(device('GitHub Mobile 1.2 on iOS 17_1')).toBe(`iOS 17_1 上的 ${locale.mobile} 1.2`)
  })

  it('显式分派保留全部复刻阻止原因与同步结果，不执行未知对象键', () => {
    const reasons = [
      'has forking disabled',
      'is locked',
      'is disabled',
      'is unavailable due to a DMCA takedown',
      'is currently unavailable',
      'is empty'
    ]
    reasons.forEach((reason, index) => expect(header(`Cannot fork because octo-org/hello-world ${reason}`)).toBe(locale.forkResults[index]))
    const actions = ['fetched and fast-forwarded from', 'fetched and merged from', 'discarded changes and synchronized branch to match']
    actions.forEach((action, index) => {
      expect(banner(`Successfully ${action} upstream octo-org/hello-world`)).toBe(locale.syncResults[index])
      expect(banner(`Successfully ${action} upstream octo-org/hello-world.`)).toBe(locale.syncResults[index] + '。')
    })
    for (const key of ['constructor', '__proto__', 'toString', 'valueOf']) {
      expect(header(`Cannot fork because octo-org/hello-world ${key}`)).toBeUndefined()
      expect(banner(`Successfully ${key} upstream octo-org/hello-world`)).toBeUndefined()
    }
  })

  it('长失配输入在线性时间内拒绝，正常长列表和修饰键链仍然可译', () => {
    const start = performance.now()
    const repeats = 8000
    expect(hint('control '.repeat(repeats) + 'notakey')).toBeUndefined()
    expect(hint('g then '.repeat(repeats) + 'notakey')).toBeUndefined()
    expect(release('hubot, '.repeat(repeats) + 'bad name, and 2 other contributors')).toBeUndefined()
    expect(account('Username octocat is not available. ' + 'hubot, '.repeat(repeats) + 'bad name are available.')).toBeUndefined()
    expect(appearance('control + '.repeat(repeats) + 'zz (default)')).toBeUndefined()
    expect(password('Password ' + 'is invalid, '.repeat(repeats) + 'not invalid.')).toBeUndefined()
    expect(device('Chrome ' + '123.'.repeat(repeats) + 'x on Windows 10')).toBeUndefined()
    expect(hint('control '.repeat(repeats) + 'k')).toBe('Ctrl+'.repeat(repeats) + 'K')
    expect(appearance('control + '.repeat(repeats) + 'k (default)')).toBe('control + '.repeat(repeats) + `k（${locale.defaultLabel}）`)
    expect(performance.now() - start).toBeLessThan(4000)
  })
})
