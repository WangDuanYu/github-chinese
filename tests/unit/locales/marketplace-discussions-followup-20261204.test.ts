import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const listingError =
  'Could not create a Marketplace listing: Slug has already been taken, Name has already been taken, Name is unavailable. The listing name cannot be the same as an existing GitHub account unless it is your own user or organization name.'

const element = (id: string): HTMLElement => document.getElementById(id)!

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    publishHeading: '将你的操作发布到 GitHub 市场',
    publish: '发布操作',
    more: '加载更多 GitHub 操作...',
    loading: '正在加载更多操作...',
    error: '无法创建市场上架项：短名称已被占用，名称已被占用，名称不可用。上架项名称不能与你本人或你的组织以外的现有 GitHub 帐户同名。',
    first: '发起了此讨论（在 lanedirt/OGameX 中的第一个讨论）',
    count: '在此存储库发起了 1 个讨论',
    period: '过去一天内在此存储库发起了 1,234 个讨论',
    all: '所有讨论',
    optional: '2 个可选检查失败',
    mixed: '1 个必需检查失败、1 个失败',
    changed: '12 个必需检查失败、23 个可选检查失败'
  },
  {
    name: '繁体',
    bundle: zhTW,
    publishHeading: '將你的操作發佈到 GitHub 市場',
    publish: '發佈操作',
    more: '載入更多 GitHub 操作...',
    loading: '正在載入更多操作...',
    error:
      '無法建立市集上架項目：短名稱已被使用，名稱已被使用，名稱無法使用。上架項目名稱不能與你本人或你的組織以外的現有 GitHub 帳戶同名。',
    first: '發起了此討論（在 lanedirt/OGameX 中的第一個討論）',
    count: '在此儲存庫發起了 1 個討論',
    period: '過去一天內在此儲存庫發起了 1,234 個討論',
    all: '所有討論',
    optional: '2 項選用檢查失敗',
    mixed: '1 項必要檢查失敗、1 項失敗',
    changed: '12 項必要檢查失敗、23 項選用檢查失敗'
  }
])('市场、讨论和检查限定状态补漏（$name）', locale => {
  let translator: Translator | undefined
  const matcher = createMatcher(locale.bundle)

  function start(html: string, path: string) {
    history.replaceState({}, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ matcher, host: window, translateTime: false })
    translator.start()
    return translator
  }

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  it('发布操作入口和分页加载状态可译，按钮切换加载文字后重新翻译并可恢复', () => {
    const t = start(
      '<h2 id=heading>Publish your Action to GitHub Marketplace</h2><button id=publish>Publish action</button>' +
        '<button id=more>Load more GitHub Actions...</button><pre id=code>Publish action</pre>',
      '/marketplace/new'
    )
    const button = element('more')
    expect(element('heading').textContent).toBe(locale.publishHeading)
    expect(element('publish').textContent).toBe(locale.publish)
    expect(button.textContent).toBe(locale.more)
    button.firstChild!.textContent = 'Loading more Actions...'
    t.flush()
    expect(button.textContent).toBe(locale.loading)
    expect(element('more')).toBe(button)
    expect(element('code').textContent).toBe('Publish action')
    t.stop()
    expect(button.textContent).toBe('Loading more Actions...')
  })

  it('市场创建名称冲突的组合错误完整翻译，不匹配任意服务端错误', () => {
    const t = start('<div class=flash-error role=alert id=error></div>', '/marketplace')
    element('error').textContent = listingError
    t.flush()
    expect(element('error').textContent).toBe(locale.error)
    expect(matcher.translate(listingError + ' Another error.', ['common', 'marketplace'])).toBeUndefined()
    t.stop()
    expect(element('error').textContent).toBe(listingError)
  })

  it('讨论悬停卡片的首次说明和累计数量可译，仓库与数字保留，简介不译', () => {
    const t = start(
      '<div class=js-hovercard-content aria-label="User Hovercard">' +
        '<span id=first>Started this discussion (their first in lanedirt/OGameX)</span>' +
        '<span id=count>Started 1 discussion in this repository</span>' +
        '<div class=markdown-body-short id=bio>Started 1 discussion in this repository</div></div>',
      '/lanedirt/OGameX/discussions/527'
    )
    expect(element('first').textContent).toBe(locale.first)
    expect(element('count').textContent).toBe(locale.count)
    element('count').firstChild!.textContent = 'Started 1,234 discussions in this repository in the past day'
    t.flush()
    expect(element('count').textContent).toBe(locale.period)
    expect(element('bio').textContent).toBe('Started 1 discussion in this repository')
    t.stop()
    expect(element('first').textContent).toBe('Started this discussion (their first in lanedirt/OGameX)')
    expect(element('count').textContent).toBe('Started 1,234 discussions in this repository in the past day')
  })

  it('讨论列表入口可译，讨论正文不译', () => {
    start(
      '<a id=all href=/lanedirt/OGameX/discussions>All discussions</a><div class=markdown-body id=body>All discussions</div>',
      '/lanedirt/OGameX/discussions'
    )
    expect(element('all').textContent).toBe(locale.all)
    expect(element('body').textContent).toBe('All discussions')
  })

  it('检查汇总翻译必需和可选限定词，动态数字不写死，PR正文及引用原样保留', () => {
    const t = start(
      '<button id=optional>2 optional failing checks</button><span id=mixed>1 required failing, 1 failing</span>' +
        '<div class=markdown-body id=body><p>1 required failing, 1 failing</p><blockquote>2 optional failing checks</blockquote></div>',
      '/microsoft/vscode/pull/351887'
    )
    expect(element('optional').textContent).toBe(locale.optional)
    expect(element('mixed').textContent).toBe(locale.mixed)
    element('mixed').firstChild!.textContent = '12 required failing, 23 optional failing checks'
    t.flush()
    expect(element('mixed').textContent).toBe(locale.changed)
    expect(element('body').textContent).toBe('1 required failing, 1 failing2 optional failing checks')
    t.stop()
    expect(element('mixed').textContent).toBe('12 required failing, 23 optional failing checks')
  })
})
