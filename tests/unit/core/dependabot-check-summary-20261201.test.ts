import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const REPO = '/octo-org/hello-world'
const RUN = REPO + '/runs/123'
const PULL = REPO + '/pull/7/checks?check_run_id=123'
const JOB = REPO + '/actions/runs/42/job/123'
const TITLE = 'Dependabot config file validation'
const SUCCESS = 'All changes look good'
const DETAILS = 'View more details on Dependabot'
const DESTINY = "Deserializing your pull request's destiny..."
const TRAVERSING = 'Traversing the commit graph...'

const LOCALES = [
  {
    name: '简体',
    bundle: zhCN,
    alternate: zhTW,
    title: 'Dependabot 配置文件验证',
    success: '所有更改看起来都没问题',
    details: '在 Dependabot 上查看更多详细信息',
    destiny: '正在解码你的拉取请求的命运...',
    traversing: '正在遍历提交图...',
    alternateTitle: 'Dependabot 設定檔驗證',
    alternateSuccess: '所有變更看起來都沒問題'
  },
  {
    name: '繁体',
    bundle: zhTW,
    alternate: zhCN,
    title: 'Dependabot 設定檔驗證',
    success: '所有變更看起來都沒問題',
    details: '在 Dependabot 上查看更多詳細資料',
    destiny: '正在解碼你的拉取請求的命運...',
    traversing: '正在走訪提交圖...',
    alternateTitle: 'Dependabot 配置文件验证',
    alternateSuccess: '所有更改看起来都没问题'
  }
] as const

/** GitHub 检查运行原生摘要；运行标识、仓库和链接参数使用中性测试值。 */
function summary(): string {
  return `<section class="js-selected-check-run" aria-label="Check run summary"><div>
    <div id="check_run_123" class="js-socket-channel js-updatable-content">
      <div class="f5 tmp-mx-4 tmp-mb-4 tmp-py-3 border-bottom"><span class="text-bold" id="job-name">Dependabot / .github/dependabot.yml</span></div>
      <div class="markdown-body f5 tmp-mb-4 tmp-mx-4" id="summary">
        <h2 class="f3" id="title">${TITLE}</h2>
        <div class="ml-0"><p dir="auto" id="success">${SUCCESS}</p></div>
      </div>
      <div class="tmp-mx-4 tmp-mb-4" id="details-container"><a id="details" href="https://dependabot-api.githubapp.com" target="_blank" rel="noopener noreferrer"><svg aria-hidden="true"><path d="M1 1h2"></path></svg>${DETAILS}</a></div>
    </div>
  </div></section>`
}

function nodesWithin(root: Node): Node[] {
  const nodes = [root]
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ALL)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) nodes.push(node)
  return nodes
}

describe.each(LOCALES)('Dependabot 固定检查摘要与 PR 加载状态（$name）', locale => {
  const matcher = createMatcher(locale.bundle)
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
    history.replaceState({}, '', '/')
  })

  function start(route = RUN): void {
    history.replaceState({}, '', route)
    translator = createTranslator({ matcher, host: window, resolvePages: () => detectPages(new URL(location.href)) })
    translator.start()
  }

  function expectOriginal(): void {
    expect(document.getElementById('title')?.textContent).toBe(TITLE)
    expect(document.getElementById('success')?.textContent).toBe(SUCCESS)
  }

  function expectTranslated(): void {
    expect(document.getElementById('title')?.textContent).toBe(locale.title)
    expect(document.getElementById('success')?.textContent).toBe(locale.success)
  }

  it.each([RUN, PULL, JOB])('%s 的真实成功摘要和外链译出，保留全部节点、作业名与地址并可恢复', route => {
    document.body.innerHTML = summary()
    const nodes = nodesWithin(document.body)
    const link = document.getElementById('details')!
    start(route)
    expectTranslated()
    expect(link.textContent).toBe(locale.details)
    expect(link.getAttribute('href')).toBe('https://dependabot-api.githubapp.com')
    expect(document.getElementById('job-name')?.textContent).toBe('Dependabot / .github/dependabot.yml')
    expect(nodesWithin(document.body)).toEqual(nodes)
    translator!.stop()
    expectOriginal()
    expect(link.textContent).toBe(DETAILS)
    expect(nodesWithin(document.body)).toEqual(nodes)
  })

  it('成功摘要和官方外链分批插入时，在签名完整后译出', () => {
    document.body.innerHTML = summary()
    const container = document.getElementById('details-container')!
    container.remove()
    start()
    expectOriginal()
    document.getElementById('check_run_123')!.append(container)
    translator!.flush()
    expectTranslated()
    expect(document.getElementById('details')?.textContent).toBe(locale.details)
  })

  it('标题和说明文本逐步补全时，最后一段完成后重新检查整个签名', () => {
    document.body.innerHTML = summary()
    document.getElementById('title')!.textContent = ''
    document.getElementById('success')!.textContent = ''
    start()
    document.getElementById('title')!.append(TITLE)
    translator!.flush()
    expect(document.getElementById('title')?.textContent).toBe(TITLE)
    document.getElementById('success')!.append(SUCCESS)
    translator!.flush()
    expectTranslated()
  })

  it.each([
    'https://dependabot-api.githubapp.com.example.com',
    'http://dependabot-api.githubapp.com',
    'https://dependabot-api.githubapp.com/?q=custom',
    'https://example.com',
    'javascript:void(0)'
  ])('外链 %s 不构成官方检查签名，摘要保持原文', href => {
    document.body.innerHTML = summary()
    document.getElementById('details')!.setAttribute('href', href)
    start()
    expectOriginal()
    expect(document.getElementById('details')?.getAttribute('href')).toBe(href)
  })

  it('外链失效时恢复已译摘要，恢复官方外链后重新翻译', () => {
    document.body.innerHTML = summary()
    start()
    expectTranslated()
    const link = document.getElementById('details')!
    link.setAttribute('href', 'https://example.com')
    translator!.flush()
    expectOriginal()
    link.setAttribute('href', 'https://dependabot-api.githubapp.com/')
    translator!.flush()
    expectTranslated()
  })

  it.each(['title', 'success'])('React 将 %s 复用于自定义输出时恢复另一段原文，再恢复固定文案可重译', id => {
    document.body.innerHTML = summary()
    start()
    expectTranslated()
    const element = document.getElementById(id)!
    element.firstChild!.textContent = 'Custom check output'
    translator!.flush()
    expect(element.textContent).toBe('Custom check output')
    expect(document.getElementById(id === 'title' ? 'success' : 'title')?.textContent).toBe(id === 'title' ? SUCCESS : TITLE)
    element.firstChild!.textContent = id === 'title' ? TITLE : SUCCESS
    translator!.flush()
    expectTranslated()
  })

  it.each([
    REPO + '/runs/456',
    REPO + '/runs/0',
    REPO + '/pull/7/checks?check_run_id=456',
    REPO + '/pull/7/checks?check_run_id=123&check_run_id=123',
    REPO + '/actions/runs/42/job/456',
    REPO + '/issues/7',
    REPO + '/blob/main/sample.md'
  ])('路径 %s 不对应当前检查，固定文案也不重新进入 Markdown', route => {
    document.body.innerHTML = summary()
    start(route)
    expectOriginal()
  })

  it.each(['markdown-body', 'comment-body', 'notranslate'])('完整签名位于用户或保护容器 %s 时也不翻译', className => {
    document.body.innerHTML = `<div class="${className}">${summary()}</div>`
    start()
    expectOriginal()
    expect(document.getElementById('details')?.textContent).toBe(DETAILS)
  })

  it('完整检查块移入用户 Markdown 后恢复，移回原生位置后重译', () => {
    document.body.innerHTML = '<main id="native">' + summary() + '</main><div class="markdown-body" id="user"></div>'
    const section = document.querySelector('section')!
    const nodes = nodesWithin(section)
    start()
    expectTranslated()
    document.getElementById('user')!.append(section)
    translator!.flush()
    expectOriginal()
    expect(document.getElementById('details')?.textContent).toBe(DETAILS)
    document.getElementById('native')!.append(section)
    translator!.flush()
    expectTranslated()
    expect(nodesWithin(section)).toEqual(nodes)
  })

  it('失去原生检查容器语义时恢复，恢复容器语义后重译', () => {
    document.body.innerHTML = summary()
    const section = document.querySelector('section')!
    start()
    expectTranslated()
    section.classList.remove('js-selected-check-run')
    translator!.flush()
    expectOriginal()
    section.classList.add('js-selected-check-run')
    translator!.flush()
    expectTranslated()
  })

  it('同一摘要增添任意用户内容时不当作固定检查成功输出', () => {
    document.body.innerHTML = summary()
    document.getElementById('summary')!.append(document.createElement('p'))
    start()
    expectOriginal()
  })

  it('双语展示和简繁切换沿用原始签名，不反复叠加原文', () => {
    document.body.innerHTML = summary()
    start()
    translator!.setFeatures({ bilingual: true, bilingualStyle: 'brackets' })
    expect(document.getElementById('title')?.textContent).toContain(locale.title)
    expect(document.getElementById('title')?.textContent).toContain(TITLE)
    translator!.setFeatures({ bilingual: false })
    expectTranslated()
    translator!.setMatcher(createMatcher(locale.alternate))
    expect(document.getElementById('title')?.textContent).toBe(locale.alternateTitle)
    expect(document.getElementById('success')?.textContent).toBe(locale.alternateSuccess)
    translator!.stop()
    expectOriginal()
  })

  it('固定验证标题在仓库状态摘要中可译出，同形用户正文不翻译', () => {
    document.body.innerHTML = `<main><span id="native-title">${TITLE}</span><div class="markdown-body"><span id="user-title">${TITLE}</span></div></main>`
    start(REPO)
    expect(document.getElementById('native-title')?.textContent).toBe(locale.title)
    expect(document.getElementById('user-title')?.textContent).toBe(TITLE)
  })

  it('两条趣味 PR 加载状态译出，评论、代码和未知状态保持原文', () => {
    document.body.innerHTML = `<main><p id="destiny">${DESTINY}</p><p id="traversing">${TRAVERSING}</p><p id="unknown">Traversing custom content...</p><div class="markdown-body"><p id="comment">${DESTINY}</p></div><pre id="code">${TRAVERSING}</pre></main>`
    start(REPO + '/pull/7')
    expect(document.getElementById('destiny')?.textContent).toBe(locale.destiny)
    expect(document.getElementById('traversing')?.textContent).toBe(locale.traversing)
    expect(document.getElementById('unknown')?.textContent).toBe('Traversing custom content...')
    expect(document.getElementById('comment')?.textContent).toBe(DESTINY)
    expect(document.getElementById('code')?.textContent).toBe(TRAVERSING)
    expect(matcher.translate('Traversing the commit graph…', ['pulls'])).toBe(locale.traversing.replace('...', '…'))
  })

  it.each(
    ["'", '’'].flatMap(quote =>
      [
        ['.', '。'],
        ['...', '...'],
        ['…', '…']
      ].map(([ending, translatedEnding]) => ({
        source: `Deserializing your pull request${quote}s destiny${ending}`,
        translatedEnding: translatedEnding!
      }))
    )
  )('加载状态 $source 兼容标点并保护评论原文', ({ source, translatedEnding }) => {
    document.body.innerHTML = `<main><p id="destiny">${source}</p><div class="markdown-body"><p id="markdown-comment">${source}</p></div><div class="comment-body"><p id="comment">${source}</p></div></main>`
    start(REPO + '/pull/7')
    const translated = locale.destiny.replace(/\.\.\.$/, translatedEnding)
    expect(document.getElementById('destiny')?.textContent).toBe(translated)
    expect(matcher.translate(source, ['pulls'])).toBe(translated)
    expect(document.getElementById('markdown-comment')?.textContent).toBe(source)
    expect(document.getElementById('comment')?.textContent).toBe(source)
    translator!.stop()
    expect(document.getElementById('destiny')?.textContent).toBe(source)
  })
})
