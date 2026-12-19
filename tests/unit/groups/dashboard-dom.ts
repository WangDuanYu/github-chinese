/**
 * 新版仓库页 github.com/repos 的 DOM（与 tests/e2e/fixtures/groups-repos.html 同一结构，按截图仿造）：单元测试用。
 * 类名随意（真实页面的类名带哈希），识别逻辑不能依赖它们
 */
export interface FakeRow {
  owner: string
  name: string
  desc?: string
  lang?: string
  icon?: 'repo' | 'locked' | 'forked'
  admin?: boolean
  forks?: number
  stars?: number
}

export const SCREENSHOT_ROWS: FakeRow[] = [
  { owner: 'octocat', name: 'alpha-console', lang: 'TypeScript', icon: 'locked' },
  { owner: 'octocat', name: 'mail-tools', lang: 'Go', icon: 'locked' },
  { owner: 'octocat', name: 'api-gateway', desc: 'API 网关', lang: 'Go' },
  { owner: 'octocat', name: 'GoTools', desc: '私有工具集', lang: 'Python', icon: 'locked' },
  { owner: 'octocat', name: 'chat-bot', desc: '客服机器人', lang: 'JavaScript', icon: 'locked' },
  { owner: 'octocat', name: 'WinMulti', lang: 'C#', icon: 'locked' },
  { owner: 'octocat', name: 'DeskBox', desc: '一款免费开源的 Windows 桌面管理器。', lang: 'C#', icon: 'forked', forks: 523 },
  {
    owner: 'other-dev',
    name: 'agent-hub',
    desc: '将所有个人 AI 代理集成到一个原生工作区中。',
    lang: 'TypeScript',
    admin: false,
    forks: 20,
    stars: 196
  },
  { owner: 'octocat', name: 'web-console', desc: 'Web 控制台', lang: 'Python', icon: 'locked' },
  {
    owner: 'octocat',
    name: 'agent-hub',
    desc: '将所有个人 AI 代理集成到一个原生工作区中。',
    lang: 'TypeScript',
    icon: 'forked',
    forks: 20
  },
  { owner: 'octocat', name: 'chat-bot-releases', desc: '飞鸽多店接收安装包与自动更新清单' },
  { owner: 'octocat', name: 'github-groups-config', desc: '分组配置' }
]

const svg = (name: string): string =>
  `<svg class="octicon octicon-${name}" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4 4h8v8H4z"></path></svg>`

export function rowHtml(r: FakeRow, tag = 'li'): string {
  const full = `${r.owner}/${r.name}`
  return (
    `<${tag} class="x8h">${svg(r.icon === 'locked' ? 'repo-locked' : r.icon === 'forked' ? 'repo-forked' : 'repo')}` +
    `<div class="x9i"><a href="/${full}" data-hovercard-type="repository">${full}</a>` +
    (r.desc ? `<span class="x0j">${r.desc}</span>` : '') +
    '</div>' +
    (r.lang ? `<span><span class="xak" style="background-color: #3178c6"></span><span>${r.lang}</span></span>` : '') +
    (r.admin === false ? '' : `<a href="/${full}/settings" aria-label="Repository settings">${svg('gear')}</a>`) +
    `<a href="/${full}/forks">${svg('repo-forked')}${r.forks ?? 0}</a>` +
    `<a href="/${full}/stargazers">${svg('star')}${r.stars ?? 0}</a>` +
    `</${tag}>`
  )
}

/** 外框（计数、排序、密度切换）+ 列表 */
export function boxHtml(rows: readonly FakeRow[], options: { rowTag?: 'li' | 'div'; pagination?: boolean } = {}): string {
  const tag = options.rowTag ?? 'li'
  const listTag = tag === 'li' ? 'ul' : 'div'
  return (
    '<div class="x5e" data-fx="box">' +
    `<div class="x6f"><h2>${rows.length} repositories</h2><div><button type="button" aria-haspopup="true">Relevance</button>` +
    '<span role="group" aria-label="View"><button type="button" aria-pressed="true">▤</button><button type="button" aria-pressed="false">☰</button></span></div></div>' +
    `<${listTag} class="x7g" data-fx="list">${rows.map(r => rowHtml(r, tag)).join('')}</${listTag}>` +
    (options.pagination ? '<nav aria-label="Pagination"><a href="/repos?page=2">Next</a></nav>' : '') +
    '</div>'
  )
}

/** 整页：左侧栏、标题、搜索框、结果区（data-fx=results）、提示 */
export function dashboardHtml(rows: readonly FakeRow[], options: { rowTag?: 'li' | 'div'; pagination?: boolean } = {}): string {
  return (
    '<header><nav><a href="/octocat/pinned-in-header">pinned</a></nav></header>' +
    '<div class="x1a"><div class="x2b" data-fx="sidebar">' +
    '<a href="/repos?q=contributor%3A%40me">My contributions</a><a href="/repos?q=owner%3A%40me">My repositories</a>' +
    '<a href="/repos?q=owner%3A%40me+fork%3Aonly">My forks</a><a href="/repos?q=admin%3A%40me">Admin access</a></div>' +
    '<main><div data-fx="page">' +
    '<div class="x3c"><h1>My contributions</h1><a href="/new">New repository</a></div>' +
    '<form role="search" data-fx="search"><input type="text" name="q" value="contributor:@me"><button type="submit">Search</button></form>' +
    `<div data-fx="results">${rows.length > 0 ? boxHtml(rows, options) : '<h3>No repositories matched your search.</h3>'}</div>` +
    "<p><strong>ProTip!</strong> Don't forget you can create saved views.</p>" +
    '</div></main></div>'
  )
}

export function renderDashboard(rows: readonly FakeRow[] = SCREENSHOT_ROWS, login: string | null = 'octocat', options = {}): void {
  document.head.innerHTML = login === null ? '' : `<meta name="user-login" content="${login}">`
  document.body.innerHTML = dashboardHtml(rows, options)
}

/** 像 React 那样重绘结果区（整块换新元素） */
export function rerenderResults(rows: readonly FakeRow[], options = {}): void {
  const results = document.querySelector<HTMLElement>('[data-fx="results"]')!
  results.innerHTML = rows.length > 0 ? boxHtml(rows, options) : '<h3>No repositories matched your search.</h3>'
}
