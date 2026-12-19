import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { defineFakeRelativeTime, FakeRelativeTime, settleTime } from './time-element'

defineFakeRelativeTime()
let translator: Translator | undefined
const date = '<relative-time datetime="2026-10-26T02:03:00Z">on Oct 26, 2026</relative-time>'
const visible = (root: Element): string =>
  [...root.childNodes]
    .map(node => {
      if (node instanceof FakeRelativeTime) return node.renderedText
      return node.nodeType === 1 ? visible(node as Element) : node.nodeType === 3 ? node.textContent : ''
    })
    .join('')
async function start(html: string, route = '/octo/repo/issues/26') {
  history.replaceState({}, '', route)
  document.body.innerHTML = html
  translator = createTranslator({ host: window, matcher: createMatcher(zhCN) })
  translator.start()
  await settleTime()
  translator.flush()
  return translator
}
afterEach(() => {
  translator?.stop()
  translator = undefined
  document.body.replaceChildren()
})

describe('时间置于动作之前', () => {
  it('议题时间线保留标签、关闭原因、时间链接和后面的提交卡片', async () => {
    const t = await start(`<div id="add"><div>octo</div>added <div>ui</div> <a>${date}</a></div>
      <div id="close"><div>octo</div>closed this <!-- -->as <a data-testid="state-reason-link" href="#done">completed</a><a href="#time">${date}</a></div>
      <div id="commit"><div>octo</div> added a commit that references this issue <a>${date}</a><div>abcd</div></div>`)
    const close = document.querySelector('#close')!
    const links = [...close.querySelectorAll('a')]
    expect(visible(document.querySelector('#add')!)).toBe('octo 将 ui 于 3天前添加到此议题')
    expect(visible(close)).toBe('octo 以“已完成”为由，于 3天前关闭了此议题')
    expect(visible(document.querySelector('#commit')!)).toBe('octo 于 3天前添加了一个引用此议题的提交abcd')
    t.setLocale(createMatcher(zhTW), 'zh-TW')
    await settleTime()
    expect(visible(close)).toBe('octo 以「完成」為由，於 3 天前關閉了此議題')
    t.stop()
    await settleTime()
    expect(visible(close)).toBe('octoclosed this as completed3 days ago')
    expect([...close.querySelectorAll('a')]).toEqual(links)
  })

  it('拆成多个 span 的最后编辑者和作者原名不当作普通动作', async () => {
    const t = await start(
      `<span id="attribution"><span>Last edited</span> by <span class="actorLogin__Is_dTI">dependabot[bot]</span> ${date}</span>
      <div id="actor"><span class="actorLogin__Is_dTI">updated</span> ${date}</div>`,
      '/octo/repo/pull/62'
    )
    const line = document.querySelector('#attribution')!
    expect(visible(line)).toBe('由 dependabot[bot] 最后于 3天前编辑')
    const actor = document.querySelector('#actor')!
    expect(visible(actor)).toBe('updated 3天前')
    t.setLocale(createMatcher(zhTW), 'zh-TW')
    await settleTime()
    expect(visible(actor)).toBe('updated 3 天前')
    t.stop()
    await settleTime()
    expect(visible(line)).toBe('Last edited by dependabot[bot] 3 days ago')
  })

  it.each(['updated', 'opened', 'Edit'])('保留同名作者 %s，只翻译相邻的动作和时间', async login => {
    const t = await start(
      `<div id="line"><span class="author-name actorLogin__sample">${login}</span> <span>opened </span>${date}</div>`,
      '/octo/repo/pull/62'
    )
    const line = document.querySelector('#line')!
    expect(visible(line)).toBe(`${login} 于 3天前打开`)
    t.setLocale(createMatcher(zhTW), 'zh-TW')
    await settleTime()
    expect(visible(line)).toBe(`${login} 於 3 天前建立`)
    t.stop()
    await settleTime()
    expect(visible(line)).toBe(`${login} opened 3 days ago`)
  })

  it('真实议题头部的独立 span 与时间链接，保持节点身份及点击行为', async () => {
    const t = await start(`<div id="line"><span>opened </span><a href="#issue-123">${date}</a></div>`)
    const line = document.querySelector('#line')!
    const nodes = [...line.childNodes]
    const time = line.querySelector('relative-time') as FakeRelativeTime
    expect(visible(line)).toBe('于 3天前打开')
    expect([...line.childNodes]).toEqual(nodes)
    expect(line.querySelector('a')!.getAttribute('href')).toBe('#issue-123')
    time.setAttribute('datetime', '2026-10-28T02:03:00Z')
    await settleTime()
    t.flush()
    expect(visible(line)).toBe('于 昨天打开')
    time.tick()
    expect(visible(line)).toBe('于 昨天打开')
    t.stop()
    await settleTime()
    expect(visible(line)).toBe('opened yesterday')
  })

  it.each([
    ['authored', '于 3天前编写'],
    ['committed', '于 3天前提交'],
    ['commented', '于 3天前评论'],
    ['released this', '于 3天前发布'],
    ['tagged this', '于 3天前打标签'],
    ['deployed', '于 3天前部署'],
    ['Updated', '于 3天前更新'],
    ['• subscribed', '• 于 3天前订阅'],
    ['· First unlocked', '· 首次于 3天前解锁'],
    ['· Updated', '· 于 3天前更新'],
    ['Last used', '最后于 3天前使用'],
    ['was closed', '于 3天前关闭'],
    ['previously approved', '先前于 3天前批准'],
    ['Last edited', '最后于 3天前编辑']
  ])('%s 保留作者链接，动作放在日期后面', async (action, expected) => {
    await start(`<div id="line"><a href="/octocat">octocat</a> ${action} ${date}</div>`)
    expect(visible(document.querySelector('#line')!)).toBe(`octocat ${expected}`)
  })

  it('拉取请求和提交列表只处理日期附近的动作，保留作者筛选、检查按钮和分隔符', async () => {
    await start(
      `<div id="pull"><span aria-hidden="true">·</span><span>by </span><a>dependabot[bot]</a><span> was merged </span>${date}</div>
      <div id="commit"><div><a>octocat</a></div><span>committed</span>${date}<div>·</div><div><button>8 / 8</button></div></div>
      <span id="issue"> · <span>by </span><button><span>Filter by author </span>hubot</button> <span>was closed</span> ${date}</span>
      <div id="release"><img><a>octocat</a> released this ${date} </div>`,
      '/octo/repo/pulls'
    )
    expect(visible(document.querySelector('#pull')!)).toBe('·由 dependabot[bot] 于 3天前合并')
    expect(visible(document.querySelector('#commit')!)).toBe('octocat于 3天前提交·8 / 8')
    expect(visible(document.querySelector('#issue')!)).toMatch(/hubot 于 3天前关闭$/)
    expect(visible(document.querySelector('#release')!).trim()).toBe('octocat 于 3天前发布')
  })

  it('多个相邻动作保持各自时间，替换成普通词条或移除时间后不遗留旧文字', async () => {
    const t = await start(`<div id="line"><span>opened </span>${date} · <span>Updated </span>${date}</div>`)
    const line = document.querySelector('#line')!
    expect(visible(line)).toBe('于 3天前打开 · 于 3天前更新')
    line.querySelector('span')!.firstChild!.textContent = 'Cancel '
    line.querySelectorAll('relative-time')[1]!.remove()
    t.flush()
    expect(visible(line)).toBe('取消 3天前 · 更新时间 ')
  })

  it('后备日期无效或内容为空时不丢动词，补齐有效日期后再重排', async () => {
    const t = await start(`<div id="line">Updated <local-time datetime="2026-10-26T02:03:00Z">Warning</local-time></div>`)
    const line = document.querySelector('#line')!
    const time = line.querySelector('local-time')!
    expect(visible(line)).toBe('更新时间 Warning')
    time.textContent = ''
    t.flush()
    expect(visible(line)).toBe('更新时间 ')
    time.textContent = 'Oct 26, 2026'
    t.flush()
    expect(visible(line)).toBe('于 2026年10月26日更新')
    time.textContent = 'Warning'
    t.flush()
    expect(visible(line)).toBe('更新时间 Warning')
  })

  it('切换繁体与双语、设置自定义格式后仍不重复动作', async () => {
    const t = await start(`<div id="line"><span>opened </span><a>${date}</a></div>`)
    const line = document.querySelector('#line')!
    t.setLocale(createMatcher(zhTW), 'zh-TW')
    await settleTime()
    t.flush()
    expect(visible(line)).toBe('於 3 天前建立')
    t.setFeatures({ bilingual: true, bilingualStyle: 'inline', timeFormat: 'YYYY-MM-DD' })
    expect(visible(line)).toBe('於 2026-10-26建立')
    t.setFeatures({ timeFormat: '' })
    expect(visible(line)).toBe('於 3 天前建立')
  })

  it('React 改写动作、替换时间节点、移入用户正文后重算并清理后缀', async () => {
    const t = await start(`<div id="line"><span>opened </span><a>${date}</a></div><div id="body" class="markdown-body"></div>`)
    const line = document.querySelector('#line')!
    line.querySelector('span')!.firstChild!.textContent = 'Updated '
    t.flush()
    expect(visible(line)).toBe('于 3天前更新')
    const oldTime = line.querySelector('relative-time') as FakeRelativeTime
    line.querySelector('a')!.innerHTML = date
    await settleTime()
    t.flush()
    expect(visible(line)).toBe('于 3天前更新')
    expect(oldTime.renderedText).not.toContain('更新')
    document.querySelector('#body')!.append(line)
    t.flush()
    await settleTime()
    expect(visible(line)).toBe('Updated 3 days ago')
  })

  it('普通链接、日期表头、时长和用户正文不按时间句改写', async () => {
    await start(`<div id="link">Added <a>Security</a></div>
      <div id="duration">Started <relative-time format="duration">5m</relative-time></div>
      <div id="body" class="markdown-body"><span>opened </span>${date}</div>
      <div id="plain">${date}</div>`)
    expect(visible(document.querySelector('#link')!)).not.toMatch(/^于/)
    expect(visible(document.querySelector('#duration')!)).not.toMatch(/^于/)
    expect(visible(document.querySelector('#body')!)).toMatch(/^opened /)
    expect(visible(document.querySelector('#plain')!)).toBe('3天前')
  })

  it('关闭并恢复时间本地化时不遗留动作后缀', async () => {
    const t = await start(`<div id="line"><span>opened </span><a>${date}</a></div>`)
    t.setFeatures({ translateTime: false })
    await settleTime()
    expect(visible(document.querySelector('#line')!)).toBe('打开于 3 days ago')
    t.setFeatures({ translateTime: true })
    await settleTime()
    expect(visible(document.querySelector('#line')!)).toBe('于 3天前打开')
  })

  it('原生时间升级前的后备日期同样重排，并完整还原', async () => {
    const t = await start('<div id="line">Updated <local-time datetime="2026-10-26T02:03:00Z">on Oct 26, 2026</local-time></div>')
    expect(visible(document.querySelector('#line')!)).toBe('于 2026年10月26日更新')
    t.stop()
    expect(visible(document.querySelector('#line')!)).toBe('Updated on Oct 26, 2026')
  })
})
