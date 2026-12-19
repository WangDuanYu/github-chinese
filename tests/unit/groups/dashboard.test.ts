import { afterEach, describe, expect, it } from 'vitest'
import {
  dashboardSummaries,
  findDashboardList,
  parseCount,
  readDashboardRepos,
  repoFullNameOf,
  syntheticRepoId
} from '../../../src/core/groups/dashboard'
import { dashboardAdapter, detectDashboardPage, isDashboardUrl, pickAdapter, HIDDEN_MARK } from '../../../src/core/groups/pages'
import { boxHtml, dashboardHtml, renderDashboard, rerenderResults, SCREENSHOT_ROWS } from './dashboard-dom'
import { repo } from './fixtures'

afterEach(() => {
  document.head.innerHTML = ''
  document.body.innerHTML = ''
})

describe('新版仓库页：地址与登录帐户', () => {
  it('认 /repos、/repos?q=…、/repos/views/…；不认别的', () => {
    expect(isDashboardUrl('https://github.com/repos')).toBe(true)
    expect(isDashboardUrl('https://github.com/repos?q=contributor%3A%40me')).toBe(true)
    expect(isDashboardUrl('https://github.com/repos/views/123')).toBe(true)
    expect(isDashboardUrl('https://github.com/repos/')).toBe(true)
    expect(isDashboardUrl('https://github.com/repository')).toBe(false)
    expect(isDashboardUrl('https://github.com/octo/repos')).toBe(false)
    expect(isDashboardUrl('https://gist.github.com/repos')).toBe(false)
    expect(isDashboardUrl('not a url')).toBe(false)
  })

  it('分组存在登录帐户名下；没登录、没有 doc 时不处理', () => {
    renderDashboard()
    expect(detectDashboardPage('https://github.com/repos', document)).toEqual({ owner: 'octocat', kind: 'dashboard' })
    expect(detectDashboardPage('https://github.com/repos')).toBeNull()
    expect(pickAdapter('https://github.com/repos?q=x', document)?.adapter).toBe(dashboardAdapter)
    // 其他页面仍由原来的适配器处理
    expect(pickAdapter('https://github.com/octocat?tab=repositories', document)?.ctx).toEqual({ owner: 'octocat', kind: 'user' })
    renderDashboard(SCREENSHOT_ROWS, null)
    expect(detectDashboardPage('https://github.com/repos', document)).toBeNull()
    expect(pickAdapter('https://github.com/repos', document)).toBeNull()
  })
})

describe('repoFullNameOf：只认存储库首页的链接', () => {
  it.each([
    ['/octocat/DeskBox', 'octocat/DeskBox'],
    ['/octocat/DeskBox/', 'octocat/DeskBox'],
    ['https://github.com/other-dev/agent-hub', 'other-dev/agent-hub'],
    ['/octocat/my.repo_1-x?tab=readme', 'octocat/my.repo_1-x'],
    ['/octocat/DeskBox/settings', null],
    ['/octocat/DeskBox/stargazers', null],
    ['/octocat', null],
    ['/repos?q=owner%3A%40me', null],
    ['/orgs/octo/repositories', null],
    ['/settings/profile', null],
    ['/topics/go', null],
    ['https://gist.github.com/a/b', null],
    ['/-bad/name', null],
    ['/octocat/..', null],
    [null, null]
  ])('%s → %s', (href, expected) => {
    expect(repoFullNameOf(href)).toBe(expected)
  })
})

describe('findDashboardList：按结构识别列表（不用类名）', () => {
  it('截图结构：12 行；外框是结果区（含计数、排序、密度切换），不含搜索框与侧栏', () => {
    renderDashboard()
    const found = findDashboardList(document)!
    expect(found).not.toBeNull()
    expect(found.rows.map(r => r.fullName)).toEqual(SCREENSHOT_ROWS.map(r => `${r.owner}/${r.name}`))
    expect(found.list.dataset.fx).toBe('list')
    expect(found.box.dataset.fx).toBe('results')
    expect(found.box.querySelector('input')).toBeNull()
    expect(found.box.contains(document.querySelector('[data-fx="sidebar"]'))).toBe(false)
    expect(found.rows.every(r => r.row.tagName === 'LI')).toBe(true)
  })

  it('行不是 li（div 套 div）：按所有存储库链接的最近公共祖先分行', () => {
    renderDashboard(SCREENSHOT_ROWS, 'octocat', { rowTag: 'div' })
    const found = findDashboardList(document)!
    expect(found.rows).toHaveLength(12)
    expect(found.rows.every(r => r.row.parentElement === found.list)).toBe(true)
    expect(found.list.dataset.fx).toBe('list')
    expect(found.rows[7]!.row.textContent).toContain('other-dev/agent-hub')
  })

  it('只有一个存储库也能识别', () => {
    renderDashboard([SCREENSHOT_ROWS[6]!])
    const found = findDashboardList(document)!
    expect(found.rows.map(r => r.fullName)).toEqual(['octocat/DeskBox'])
    expect(found.box.dataset.fx).toBe('results')
  })

  it('外框里有分页导航：只取列表，分页仍可用', () => {
    renderDashboard(SCREENSHOT_ROWS, 'octocat', { pagination: true })
    const found = findDashboardList(document)!
    expect(found.box).toBe(found.list)
  })

  it('没有结果、加载中、没有 main：为 null', () => {
    renderDashboard([])
    expect(findDashboardList(document)).toBeNull()
    document.body.innerHTML = '<main><div aria-busy="true">Loading…</div></main>'
    expect(findDashboardList(document)).toBeNull()
    document.body.innerHTML = `<div>${boxHtml(SCREENSHOT_ROWS)}</div>`
    expect(findDashboardList(document)).toBeNull()
  })

  it('跳过分组视图自己的节点与 nav、对话框里的链接', () => {
    renderDashboard()
    document
      .querySelector('main')!
      .insertAdjacentHTML(
        'afterbegin',
        '<div id="ghp-groups-root"><ul><li><a href="/x/ours">x/ours</a></li></ul></div><nav><a href="/x/nav">x/nav</a></nav><dialog><a href="/x/dialog">d</a></dialog>'
      )
    const found = findDashboardList(document)!
    expect(found.rows.map(r => r.fullName)).not.toContain('x/ours')
    expect(found.rows).toHaveLength(12)
  })

  it('列表被分组视图隐藏（hidden）时照样读', () => {
    renderDashboard()
    const box = findDashboardList(document)!.box
    box.hidden = true
    expect(findDashboardList(document)?.rows).toHaveLength(12)
    expect(readDashboardRepos(document)).toHaveLength(12)
  })
})

describe('readDashboardRepos：读出每一行', () => {
  it('全名、描述、语言、复刻数、星标数、私有与复刻标记', () => {
    renderDashboard()
    const repos = readDashboardRepos(document)!
    const byName = new Map(repos.map(r => [r.fullName, r]))
    expect(byName.get('octocat/alpha-console')).toMatchObject({
      owner: 'octocat',
      name: 'alpha-console',
      htmlUrl: 'https://github.com/octocat/alpha-console',
      description: null,
      language: 'TypeScript',
      private: true,
      fork: false,
      archived: false
    })
    expect(byName.get('octocat/api-gateway')).toMatchObject({ description: 'API 网关', language: 'Go', private: false })
    // 复刻数的图标也是 repo-forked：只有名称前的图标算复刻
    expect(byName.get('octocat/DeskBox')).toMatchObject({ fork: true, forks: 523, stargazers: 0, language: 'C#' })
    expect(byName.get('other-dev/agent-hub')).toMatchObject({ fork: false, forks: 20, stargazers: 196, private: false })
    expect(byName.get('octocat/chat-bot-releases')).toMatchObject({ language: null, description: '飞鸽多店接收安装包与自动更新清单' })
  })

  it('标签文字（Private、Archived）与 itemprop 语言', () => {
    document.head.innerHTML = '<meta name="user-login" content="octocat">'
    document.body.innerHTML =
      '<main><form role="search"><input></form><div><ul>' +
      '<li><a href="/o/a">o/a</a><span>Private</span><span>Archived</span><p>desc a</p><span itemprop="programmingLanguage">Rust</span><span aria-label="1.2k stars">1.2k</span></li>' +
      '<li><a href="/o/b">o/b</a><span>Public</span><span>Fork</span></li>' +
      '</ul></div></main>'
    const [a, b] = readDashboardRepos(document)!
    expect(a).toMatchObject({ private: true, archived: true, description: 'desc a', language: 'Rust', stargazers: 1200 })
    expect(b).toMatchObject({ private: false, fork: true, description: null })
  })

  it('parseCount', () => {
    expect(parseCount('523')).toBe(523)
    expect(parseCount('1,234')).toBe(1234)
    expect(parseCount('1.2k')).toBe(1200)
    expect(parseCount('3.4m')).toBe(3_400_000)
    expect(parseCount('1.5万')).toBe(15_000)
    expect(parseCount('')).toBe(0)
    expect(parseCount(null)).toBe(0)
  })
})

describe('dashboardSummaries：自己的存储库用 API 的数字 ID，其余按全名', () => {
  it('known 里有的用 API 数据（显示名为全名），其余为负数 ID', () => {
    renderDashboard()
    const rows = readDashboardRepos(document)!
    const known = new Map([['octocat/deskbox', repo(207, 'DeskBox', { fullName: 'octocat/DeskBox', owner: 'octocat', language: 'C#' })]])
    const list = dashboardSummaries(rows, known)
    expect(list).toHaveLength(12)
    const desk = list.find(r => r.fullName === 'octocat/DeskBox')!
    expect(desk.id).toBe(207)
    expect(desk.name).toBe('octocat/DeskBox')
    const other = list.find(r => r.fullName === 'other-dev/agent-hub')!
    expect(other.id).toBeLessThan(0)
    expect(other.name).toBe('other-dev/agent-hub')
    expect(new Set(list.map(r => r.id)).size).toBe(12)
    // 同一全名的负数 ID 稳定（重绘后拖放、菜单仍指向同一行）
    expect(dashboardSummaries(rows, null).find(r => r.fullName === 'other-dev/agent-hub')!.id).toBe(syntheticRepoId('other-dev/agent-hub'))
  })
})

describe('dashboardAdapter', () => {
  it('anchor 为外框；restore 只恢复带标记的元素', () => {
    renderDashboard()
    const box = dashboardAdapter.anchor(document)!
    expect(box.dataset.fx).toBe('results')
    box.hidden = true
    box.setAttribute(HIDDEN_MARK, '')
    const other = document.createElement('div')
    other.hidden = true
    document.body.append(other)
    dashboardAdapter.restore(document)
    expect(box.hidden).toBe(false)
    expect(box.hasAttribute(HIDDEN_MARK)).toBe(false)
    expect(other.hidden).toBe(true)
  })

  it('重绘后 anchor 跟着新的列表', () => {
    renderDashboard()
    rerenderResults(SCREENSHOT_ROWS.slice(0, 2))
    expect(readDashboardRepos(document)?.map(r => r.fullName)).toEqual(['octocat/alpha-console', 'octocat/mail-tools'])
    expect(dashboardHtml([])).toContain('No repositories matched')
  })
})
