/**
 * 新版仓库页（github.com/repos，「存储库仪表板」，2026-02 正式发布）：识别页面上的存储库列表并读出每一行。
 *
 * 这个页面是 React 渲染、类名带哈希、随搜索与侧栏切换整块重绘；写这段代码时没有登录状态下的真实 DOM 可参考
 * （页面需要登录，公开资料与其他扩展里也没有它的选择器），所以不依赖任何类名，按「结构」识别：
 *
 * 1. 只在 main（或 [role=main]）里找，跳过 nav / header / aside / 对话框 / 本扩展自己的节点；
 * 2. 存储库链接：站内、路径恰为 /<owner>/<name> 的 <a>（设置、复刻、星标等链接多一段路径，不算）；
 * 3. 行：链接最近的 li / [role=listitem] / [role=row] / tr / article / [data-testid*=row|item]；
 *    都没有时取「所有存储库链接的最近公共祖先」下包含该链接的那个子元素；
 * 4. 列表：各行共同的父元素；外框：从列表往上，直到遇到含搜索框（input / form / [role=search]）的祖先为止；
 *    外框里有分页导航时只取列表本身，分页仍可用。
 *
 * 任何一步失败都返回 null：调用方不挂载分组视图，页面保持原样。
 */
import type { RepoSummary } from './tree'

/** 页面上读到的一行存储库（只取显示需要的） */
export interface DashboardRepo {
  readonly fullName: string
  readonly owner: string
  readonly name: string
  readonly htmlUrl: string
  readonly description: string | null
  readonly language: string | null
  readonly stargazers: number
  readonly forks: number
  readonly private: boolean
  readonly fork: boolean
  readonly archived: boolean
}

export interface DashboardList {
  /** 分组视图插在它前面、分组模式下隐藏的元素 */
  readonly box: HTMLElement
  /** 各行共同的父元素 */
  readonly list: HTMLElement
  readonly rows: readonly { readonly row: HTMLElement; readonly link: HTMLAnchorElement; readonly fullName: string }[]
}

/** 本扩展自己的节点（分组视图、浮层）：不当成 GitHub 的列表 */
const OURS = '#ghp-groups-root, [data-gtf-layer], .gtf-root'
/** 不是列表所在的区域 */
const SKIP = 'nav, header, aside, footer, dialog, [role="dialog"], [role="navigation"], [role="banner"], [popover]'
/** 行容器的候选（按语义，不用类名） */
const ROW_SELECTOR = 'li, [role="listitem"], [role="row"], tr, article, [data-testid*="row" i], [data-testid*="list-item" i]'
/** 外框往上找时遇到这些就停：再往上就把搜索框、标题一起包进来了 */
const BOX_STOP = 'input, textarea, select, form, [role="search"], [role="searchbox"], [role="combobox"], h1'
const PAGINATION =
  'nav[aria-label*="pagination" i], [role="navigation"][aria-label*="pagination" i], .pagination, [data-testid*="pagination" i]'

/** 一级路径不是用户名的站内页面 */
const RESERVED_OWNERS = new Set([
  'about',
  'account',
  'apps',
  'codespaces',
  'collections',
  'contact',
  'copilot',
  'customer-stories',
  'dashboard',
  'enterprise',
  'enterprises',
  'explore',
  'features',
  'gist',
  'github-copilot',
  'issues',
  'login',
  'logout',
  'marketplace',
  'new',
  'notifications',
  'organizations',
  'orgs',
  'pricing',
  'pulls',
  'readme',
  'repos',
  'search',
  'security',
  'sessions',
  'settings',
  'signup',
  'site',
  'sponsors',
  'stars',
  'team',
  'topics',
  'trending',
  'users'
])
const OWNER_RE = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/
const NAME_RE = /^[A-Za-z0-9._-]{1,100}$/

/** 链接指向的存储库全名（owner/name）；不是存储库首页的链接时为 null */
export function repoFullNameOf(href: string | null, base = 'https://github.com/'): string | null {
  if (!href) return null
  let url: URL
  try {
    url = new URL(href, base)
  } catch {
    return null
  }
  if (url.hostname !== 'github.com') return null
  const m = /^\/([^/]+)\/([^/]+)\/?$/.exec(url.pathname)
  if (!m) return null
  let owner: string
  let name: string
  try {
    owner = decodeURIComponent(m[1] ?? '')
    name = decodeURIComponent(m[2] ?? '')
  } catch {
    return null
  }
  if (!OWNER_RE.test(owner) || RESERVED_OWNERS.has(owner.toLowerCase())) return null
  if (!NAME_RE.test(name) || name === '.' || name === '..') return null
  return `${owner}/${name}`
}

/** 页面的主区域 */
export function mainRegion(doc: Document): HTMLElement | null {
  return doc.querySelector<HTMLElement>('main') ?? doc.querySelector<HTMLElement>('[role="main"]')
}

function repoLinks(scope: HTMLElement): { link: HTMLAnchorElement; fullName: string }[] {
  const out: { link: HTMLAnchorElement; fullName: string }[] = []
  const seen = new Set<string>()
  for (const link of scope.querySelectorAll<HTMLAnchorElement>('a[href]')) {
    if (link.closest(OURS) !== null) continue
    const skip = link.closest(SKIP)
    if (skip !== null && scope.contains(skip) && skip !== scope) continue
    const fullName = repoFullNameOf(link.getAttribute('href'))
    if (fullName === null) continue
    // 一行里可能有几个指向同一存储库的链接（头像、名称）：取第一个
    const key = fullName.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    out.push({ link, fullName })
  }
  return out
}

function lowestCommonAncestor(nodes: readonly Element[]): Element | null {
  const first = nodes[0]
  if (!first) return null
  let candidate: Element | null = first.parentElement
  while (candidate !== null && !nodes.every(n => candidate!.contains(n))) candidate = candidate.parentElement
  return candidate
}

/** 祖先 ancestor 的、包含 node 的直接子元素 */
function childOfContaining(ancestor: Element, node: Element): HTMLElement | null {
  let cur: Element | null = node
  while (cur !== null && cur.parentElement !== ancestor) cur = cur.parentElement
  return cur instanceof HTMLElement ? cur : null
}

/** 只有一个存储库时找行：往上走，直到父元素含搜索框、工具栏或别的东西为止 */
function singleRow(link: HTMLElement, scope: HTMLElement): HTMLElement | null {
  let row: HTMLElement = link
  for (let i = 0; i < 6; i++) {
    const parent = row.parentElement
    if (!parent || parent === scope || !scope.contains(parent)) break
    if (parent.querySelector(`${BOX_STOP}, [aria-pressed], [role="toolbar"], [aria-haspopup]`) !== null) break
    row = parent
  }
  return row === link ? null : row
}

/** 读出页面上的存储库列表；不是可识别的列表（尚未渲染、没有结果、DOM 变了）时为 null */
export function findDashboardList(doc: Document): DashboardList | null {
  const scope = mainRegion(doc)
  if (!scope) return null
  const links = repoLinks(scope)
  if (links.length === 0) return null

  // 3. 行：先按语义容器，各行须互不包含且各含一个存储库
  let rows: { row: HTMLElement; link: HTMLAnchorElement; fullName: string }[] = []
  const semantic = links.map(l => ({ ...l, row: l.link.closest<HTMLElement>(ROW_SELECTOR) }))
  const semanticOk =
    semantic.every(r => r.row !== null && scope.contains(r.row) && r.row !== scope) &&
    new Set(semantic.map(r => r.row)).size === semantic.length &&
    (semantic.length < 2 || new Set(semantic.map(r => r.row!.parentElement)).size === 1)
  if (semanticOk) {
    rows = semantic.map(r => ({ row: r.row!, link: r.link, fullName: r.fullName }))
  } else if (links.length >= 2) {
    const lca = lowestCommonAncestor(links.map(l => l.link))
    if (!lca || !scope.contains(lca)) return null
    for (const l of links) {
      const row = childOfContaining(lca, l.link)
      if (!row) return null
      rows.push({ row, link: l.link, fullName: l.fullName })
    }
    if (new Set(rows.map(r => r.row)).size !== rows.length) return null
  } else {
    const only = links[0]!
    const row = only.link.closest<HTMLElement>(ROW_SELECTOR) ?? singleRow(only.link, scope)
    if (!row) return null
    rows = [{ row, link: only.link, fullName: only.fullName }]
  }

  // 4. 列表与外框
  const list = rows[0]!.row.parentElement
  if (!list || !scope.contains(list) || list === scope) return null
  let box: HTMLElement = list
  for (let i = 0; i < 5; i++) {
    const parent: HTMLElement | null = box.parentElement
    if (!parent || parent === scope || !scope.contains(parent)) break
    if (parent.querySelector(BOX_STOP) !== null || parent.querySelector(SKIP) !== null) break
    box = parent
  }
  if (box !== list && box.querySelector(PAGINATION) !== null && !list.contains(box.querySelector(PAGINATION))) box = list
  return { box, list, rows }
}

// ---- 一行的内容 ----

/** 1.2k、1,234、523 → 数字；读不出时为 0 */
export function parseCount(text: string | null | undefined): number {
  const m = /(\d[\d,]*(?:\.\d+)?)\s*([kKmM万千]?)/.exec(text ?? '')
  if (!m) return 0
  const n = Number((m[1] ?? '').replace(/,/g, ''))
  if (!Number.isFinite(n)) return 0
  const unit = (m[2] ?? '').toLowerCase()
  const factor = unit === 'k' || unit === '千' ? 1_000 : unit === 'm' ? 1_000_000 : unit === '万' ? 10_000 : 1
  return Math.round(n * factor)
}

const PRIVATE_LABELS = new Set(['private', 'internal', '私有', '私人', '内部', '內部'])
const ARCHIVED_LABELS = new Set(['archived', 'public archive', 'private archive', '已存档', '已归档', '已封存', '已封存檔'])
const FORK_LABELS = new Set(['fork', '复刻', '分叉', '派生', '複刻'])
const OTHER_LABELS = new Set(['public', '公开', '公共', '公開', 'template', '模板', 'mirror', '镜像', '鏡像'])

function svgClass(el: Element): string {
  return (el.getAttribute('class') ?? '') + ' ' + (el.getAttribute('data-icon') ?? '') + ' ' + (el.getAttribute('aria-label') ?? '')
}

/** 某个统计链接（/stargazers、/forks）或带 aria-label 的元素里的数字 */
function statOf(row: HTMLElement, fullName: string, pages: readonly string[], words: RegExp): number {
  for (const a of row.querySelectorAll<HTMLAnchorElement>('a[href]')) {
    let path = ''
    try {
      path = new URL(a.getAttribute('href') ?? '', 'https://github.com/').pathname.toLowerCase()
    } catch {
      continue
    }
    if (pages.some(p => path === `/${fullName.toLowerCase()}/${p}`)) return parseCount(a.textContent)
  }
  for (const el of row.querySelectorAll<HTMLElement>('[aria-label], [title]')) {
    const label = el.getAttribute('aria-label') ?? el.getAttribute('title') ?? ''
    if (words.test(label) && /\d/.test(label)) return parseCount(label)
  }
  return 0
}

function languageOf(row: HTMLElement): { text: string | null; el: Element | null } {
  const byProp = row.querySelector('[itemprop="programmingLanguage"]')
  if (byProp?.textContent?.trim()) return { text: byProp.textContent.trim(), el: byProp }
  for (const el of row.querySelectorAll<HTMLElement>('[aria-label], [title]')) {
    const label = el.getAttribute('aria-label') ?? el.getAttribute('title') ?? ''
    const m = /^(?:language|语言|語言)[:：]?\s*(.+)$/i.exec(label.trim())
    if (m?.[1]) return { text: m[1].trim(), el }
  }
  // 颜色圆点（行内样式的背景色）后面的文字
  const dot = row.querySelector<HTMLElement>('[style*="background"]')
  const holder = dot?.parentElement
  if (dot && holder && holder !== row) {
    const text = holder.textContent?.trim()
    if (text && text.length <= 40 && !/^\d/.test(text)) return { text, el: holder }
  }
  return { text: null, el: null }
}

/** el 在 row 之内（不含 row 本身及以上）有匹配 selector 的祖先 */
function inRow(row: HTMLElement, el: Element, selector: string): boolean {
  const hit = el.closest(selector)
  return hit !== null && hit !== row && row.contains(hit)
}

/** 读出一行（findDashboardList 给出的 row 与名称链接） */
export function readDashboardRow(row: HTMLElement, link: HTMLAnchorElement, fullName: string): DashboardRepo {
  const [owner = '', name = ''] = fullName.split('/')
  const lang = languageOf(row)
  const labels: string[] = []
  const texts: string[] = []
  const walker = row.ownerDocument.createTreeWalker(row, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
    const parent = node.parentElement
    if (!parent) continue
    const text = (node.textContent ?? '').replace(/\s+/g, ' ').trim()
    if (!text) continue
    if (link.contains(parent) || (lang.el !== null && lang.el.contains(parent))) continue
    // 链接、按钮里的文字（统计数字、语言链接等）不算描述；分组模式下整个列表带 hidden，只看行内的
    if (inRow(row, parent, 'svg, script, style, template, [aria-hidden="true"], [hidden]')) continue
    if (inRow(row, parent, 'a, button')) {
      labels.push(text.toLowerCase())
      continue
    }
    const lower = text.toLowerCase()
    if (PRIVATE_LABELS.has(lower) || ARCHIVED_LABELS.has(lower) || FORK_LABELS.has(lower) || OTHER_LABELS.has(lower)) {
      labels.push(lower)
      continue
    }
    if (/^[\d.,]+\s*[kKmM万千]?$/.test(text)) continue
    if (/^[·•|]$/.test(text)) continue
    texts.push(text)
  }
  const icons = [...row.querySelectorAll('svg')].map(svgClass).join(' ').toLowerCase()
  const isPrivate = labels.some(l => PRIVATE_LABELS.has(l)) || /\block\b|repo-locked|octicon-lock/.test(icons)
  const isArchived = labels.some(l => ARCHIVED_LABELS.has(l)) || /octicon-archive|\barchive\b/.test(icons)
  const description = texts.join(' ').trim()
  return {
    fullName,
    owner,
    name,
    htmlUrl: `https://github.com/${fullName}`,
    description: description === '' ? null : description,
    language: lang.text,
    stargazers: statOf(row, fullName, ['stargazers'], /star|星标|星標|星/i),
    forks: statOf(row, fullName, ['forks', 'network/members'], /fork|复刻|複刻|分叉/i),
    private: isPrivate,
    // 统计里的复刻数图标也是 repo-forked：只看名称前的图标
    fork: forkIconBeforeName(row, link, labels),
    archived: isArchived
  }
}

/** 复刻标记：标签文字，或名称链接之前（行首）的图标是 repo-forked */
function forkIconBeforeName(row: HTMLElement, link: HTMLAnchorElement, labels: readonly string[]): boolean {
  if (labels.some(l => FORK_LABELS.has(l))) return true
  for (const svg of row.querySelectorAll('svg')) {
    const before = (svg.compareDocumentPosition(link) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0 && !link.contains(svg)
    const inLink = link.contains(svg)
    if ((before || inLink) && /repo-forked/.test(svgClass(svg).toLowerCase())) return true
  }
  return false
}

/** 页面上的全部存储库（按页面顺序）；不是可识别的列表时为 null */
export function readDashboardRepos(doc: Document): DashboardRepo[] | null {
  const found = findDashboardList(doc)
  if (!found) return null
  return found.rows.map(r => readDashboardRow(r.row, r.link, r.fullName))
}

/** 全名 → 稳定的负数 ID（只用于本页内区分各行，不写入存储） */
export function syntheticRepoId(fullName: string): number {
  let h = 0x811c9dc5
  for (const ch of fullName.toLowerCase()) {
    h ^= ch.codePointAt(0) ?? 0
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return -((h % 0x7fffffff) + 1)
}

/**
 * 页面上的行 → 渲染用的摘要。known 为登录帐户自己的存储库（API 读到的，按小写全名）：读到的用它（带数字 ID，
 * 与个人主页的分组共用归属）；其余用页面上的内容、负数 ID（分组按全名归属）。显示名为全名（本页混合多个所有者）
 */
export function dashboardSummaries(rows: readonly DashboardRepo[], known?: ReadonlyMap<string, RepoSummary> | null): RepoSummary[] {
  const used = new Set<number>()
  const out: RepoSummary[] = []
  for (const r of rows) {
    const api = known?.get(r.fullName.toLowerCase())
    if (api && !used.has(api.id)) {
      used.add(api.id)
      out.push({ ...api, name: api.fullName, pageOrder: out.length })
      continue
    }
    let id = syntheticRepoId(r.fullName)
    while (used.has(id)) id--
    used.add(id)
    out.push({
      id,
      name: r.fullName,
      fullName: r.fullName,
      owner: r.owner,
      private: r.private,
      description: r.description,
      language: r.language,
      pushedAt: null,
      updatedAt: '',
      htmlUrl: r.htmlUrl,
      archived: r.archived,
      fork: r.fork,
      mirror: false,
      template: false,
      stargazers: r.stargazers,
      forks: r.forks,
      pageOrder: out.length
    })
  }
  return out
}
