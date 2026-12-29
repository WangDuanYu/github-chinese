/**
 * 分组视图的渲染：由状态构造 DOM，文字一律用 textContent（见 h.ts），界面文字直接用中文。
 * 移植自 hash7ff/github-repository-groups（MIT）的 src/content/ui/view.ts
 */
import { UNGROUPED_KEY, type ViewMode } from '../config'
import { urlWithout, type GitHubFilter } from '../filters'
import { UNGROUPED_NAME } from '../model'
import type { RepoError } from '../repos'
import { reposIn, type Grouped, type RepoGroup, type RepoSummary } from '../tree'
import { relativeTime, shortCount } from './format'
import { clear, h } from './h'
import { icon } from './icons'
import { languageColor } from './language-colors'

export interface ViewActions {
  toggleGroup(key: string): void
  setMode(mode: ViewMode): void
  refresh(): void
  retry(): void
  openSettings(target?: 'sort'): void
  /** 新建顶层分组；子分组从分组的「⋯」菜单新建 */
  newGroup(): void
  undo(): void
  groupMenu(groupId: string, anchor: HTMLElement): void
  repoMenu(repoId: number, anchor: HTMLElement): void
}

/** 拖放处理（见 view.ts）查找的属性 */
export const DROP_ATTR = 'data-gtf-drop'
export const DRAG_ATTR = 'data-gtf-repo-id'
export const GROUP_DRAG_ATTR = 'data-gtf-group-id'

function grip(what: string): HTMLElement {
  const el = h('span', { className: 'gtf-grip', title: `拖动以移动 ${what}` }, icon('grip'))
  el.draggable = true
  el.setAttribute('aria-hidden', 'true') // 「⋯」菜单提供同样的移动，键盘可用
  return el
}

function moreButton(label: string, onOpen: (anchor: HTMLElement) => void): HTMLButtonElement {
  const btn: HTMLButtonElement = h(
    'button',
    { className: 'gtf-more-btn', type: 'button', title: label, ariaLabel: label, onClick: () => onOpen(btn) },
    icon('more')
  )
  btn.setAttribute('aria-haspopup', 'menu')
  btn.setAttribute('aria-expanded', 'false')
  return btn
}

export function describeError(error: Pick<RepoError, 'message'>): string {
  return error.message
}

export interface Toolbar {
  toolbar: HTMLElement
  status: HTMLElement
  seg: HTMLElement
  undo: HTMLButtonElement
  newGroup: HTMLButtonElement
}

export function buildToolbar(actions: ViewActions): Toolbar {
  const seg = h(
    'div',
    { className: 'gtf-segmented', ariaLabel: '视图' },
    h(
      'button',
      { className: 'gtf-seg-btn', type: 'button', dataset: { mode: 'grouped' }, onClick: () => actions.setMode('grouped') },
      '分组'
    ),
    h(
      'button',
      { className: 'gtf-seg-btn', type: 'button', dataset: { mode: 'original' }, onClick: () => actions.setMode('original') },
      '原始'
    )
  )
  seg.setAttribute('role', 'group')
  const status = h('span', { className: 'gtf-toolbar-status' })
  const undo = h('button', { className: 'gtf-btn gtf-btn-with-icon', type: 'button', disabled: true, onClick: () => actions.undo() })
  setUndoButton(undo, null)
  const newGroup = h(
    'button',
    { className: 'gtf-btn gtf-btn-with-icon', type: 'button', onClick: () => actions.newGroup() },
    icon('plus'),
    '新建分组'
  )
  const toolbar = h(
    'div',
    { className: 'gtf-toolbar' },
    seg,
    newGroup,
    h('button', { className: 'gtf-btn', type: 'button', title: '打开分组排序设置', onClick: () => actions.openSettings('sort') }, '分组排序'),
    h(
      'button',
      { className: 'gtf-btn gtf-btn-with-icon', type: 'button', title: '从 GitHub 重新读取存储库', onClick: () => actions.refresh() },
      icon('refresh'),
      '刷新'
    ),
    undo,
    status
  )
  return { toolbar, status, seg, undo, newGroup }
}

/** 一级撤销：最近一次修改；撤销后变为重做 */
export function setUndoButton(btn: HTMLButtonElement, last: { label: string; redo: boolean } | null): void {
  clear(btn)
  btn.append(icon(last?.redo ? 'redo' : 'undo'), last?.redo ? '重做' : '撤销')
  btn.disabled = last === null
  btn.title = last === null ? '没有可撤销的修改' : `${last.redo ? '重做' : '撤销'}：${last.label}（Ctrl+Z）`
}

/** 列出正在生效的 GitHub 筛选（语言、类型、排序），每个都可经 GitHub 自己的地址去掉 */
export function renderFilterChips(host: HTMLElement, filter: GitHubFilter, href: string): void {
  clear(host)
  const chips: [string, keyof GitHubFilter][] = []
  if (filter.language !== '') chips.push([`语言：${filter.language}`, 'language'])
  if (filter.type !== '') chips.push([`类型：${filter.type}`, 'type'])
  if (filter.sort !== '' && filter.sort !== 'page') chips.push([`排序：${filter.sort}`, 'sort'])
  host.hidden = chips.length === 0
  if (chips.length === 0) return
  host.append(h('span', { className: 'gtf-muted' }, '来自 GitHub 的筛选：'))
  for (const [label, key] of chips) {
    host.append(
      h(
        'a',
        { className: 'gtf-chip', href: urlWithout(href, key), title: '去掉这项筛选' },
        label,
        h('span', { className: 'gtf-chip-x' }, '×')
      )
    )
  }
}

export function setSegmentedMode(seg: HTMLElement, mode: ViewMode): void {
  for (const btn of seg.querySelectorAll<HTMLButtonElement>('.gtf-seg-btn')) {
    btn.setAttribute('aria-pressed', btn.dataset.mode === mode ? 'true' : 'false')
  }
}

function languageDot(language: string): HTMLElement {
  const dot = h('span', { className: 'gtf-lang-dot' })
  dot.style.backgroundColor = languageColor(language) ?? 'var(--fgColor-muted)'
  return dot
}

// GitHub 自己的 Octicons（MIT）：计数与 GitHub 列表一致
const STAR_PATH =
  'M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Zm0 2.445L6.615 5.5a.75.75 0 0 1-.564.41l-3.097.45 2.24 2.184a.75.75 0 0 1 .216.664l-.528 3.084 2.769-1.456a.75.75 0 0 1 .698 0l2.77 1.456-.53-3.084a.75.75 0 0 1 .216-.664l2.24-2.183-3.096-.45a.75.75 0 0 1-.564-.41L8 2.694Z'
const FORK_PATH =
  'M5 5.372v.878c0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75v-.878a2.25 2.25 0 1 1 1.5 0v.878a2.25 2.25 0 0 1-2.25 2.25h-1.5v2.128a2.251 2.251 0 1 1-1.5 0V8.5h-1.5A2.25 2.25 0 0 1 3.5 6.25v-.878a2.25 2.25 0 1 1 1.5 0ZM5 3.25a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Zm6.75.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm-3 8.75a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Z'

function octicon(path: string): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  svg.setAttribute('viewBox', '0 0 16 16')
  svg.setAttribute('width', '16')
  svg.setAttribute('height', '16')
  svg.setAttribute('aria-hidden', 'true')
  svg.classList.add('gtf-octicon')
  const p = document.createElementNS(ns, 'path')
  p.setAttribute('d', path)
  svg.append(p)
  return svg
}

function stat(repo: RepoSummary, count: number, path: string, page: string, noun: string): HTMLElement | null {
  if (!(count > 0)) return null
  return h(
    'a',
    { className: 'gtf-repo-stat', href: `${repo.htmlUrl}/${page}`, ariaLabel: `${count} 个${noun}` },
    octicon(path),
    shortCount(count)
  )
}

function labels(repo: RepoSummary): HTMLElement[] {
  const out = [h('span', { className: 'gtf-label' }, repo.private ? '私有' : '公开')]
  if (repo.archived) out.push(h('span', { className: 'gtf-label gtf-label-attention' }, '已存档'))
  if (repo.fork) out.push(h('span', { className: 'gtf-label' }, '复刻'))
  return out
}

export function repoRow(repo: RepoSummary, actions?: ViewActions): HTMLElement {
  const updated = relativeTime(repo.pushedAt ?? repo.updatedAt)
  const more = actions ? moreButton(`${repo.name} 的操作`, anchor => actions.repoMenu(repo.id, anchor)) : null
  const row = h(
    'li',
    { className: 'gtf-repo', dataset: { repo: repo.name } },
    actions ? grip(repo.name) : null,
    h(
      'div',
      { className: 'gtf-repo-main' },
      h('div', { className: 'gtf-repo-title' }, h('a', { className: 'gtf-repo-name', href: repo.htmlUrl }, repo.name), ...labels(repo)),
      repo.description ? h('p', { className: 'gtf-repo-desc' }, repo.description) : null,
      h(
        'div',
        { className: 'gtf-repo-meta' },
        repo.language ? h('span', { className: 'gtf-repo-lang' }, languageDot(repo.language), repo.language) : null,
        stat(repo, repo.stargazers, STAR_PATH, 'stargazers', '星标'),
        stat(repo, repo.forks, FORK_PATH, 'forks', '复刻'),
        updated ? h('span', {}, `更新于${updated}`) : null
      )
    ),
    more ? h('div', { className: 'gtf-repo-actions' }, more) : null
  )
  if (actions) row.setAttribute(DRAG_ATTR, String(repo.id))
  return row
}

function groupHead(
  key: string,
  name: string,
  count: number,
  collapsed: boolean,
  actions: ViewActions,
  group: RepoGroup | null
): HTMLElement {
  const toggle = h(
    'button',
    { className: 'gtf-group-header', type: 'button', onClick: () => actions.toggleGroup(key) },
    h('span', { className: 'gtf-caret' }, icon(collapsed ? 'collapsed' : 'expanded')),
    h('span', { className: 'gtf-group-name' }, name),
    h('span', { className: 'gtf-count' }, String(count))
  )
  toggle.setAttribute('aria-expanded', collapsed ? 'false' : 'true')
  const head = h(
    'div',
    { className: 'gtf-group-head' },
    group ? grip(name) : null,
    toggle,
    group ? moreButton(`${name} 的操作`, anchor => actions.groupMenu(group.id, anchor)) : null
  )
  if (group) head.setAttribute(GROUP_DRAG_ATTR, group.id)
  return head
}

/** 一个分组及其内容：先子分组，后自己的存储库。顶层分组是带边框的盒子，子分组是盒子里缩进的一段 */
function groupNode(g: RepoGroup, isCollapsed: (key: string) => boolean, actions: ViewActions): HTMLElement {
  const collapsed = isCollapsed(g.id)
  const total = reposIn(g).length
  const content = h('div', { className: 'gtf-group-body', hidden: collapsed })
  for (const child of g.children) content.append(groupNode(child, isCollapsed, actions))
  if (g.repos.length > 0) content.append(h('ul', { className: 'gtf-repos' }, ...g.repos.map(r => repoRow(r, actions))))
  else if (g.children.length === 0)
    content.append(h('p', { className: 'gtf-group-empty' }, '空分组。把存储库拖到这里，或在存储库的「⋯ → 移动到」中选择。'))
  const el = h(
    'section',
    { className: g.depth === 1 ? 'gtf-group' : 'gtf-subgroup', dataset: { key: g.id } },
    groupHead(g.id, g.name, total, collapsed, actions, g),
    content
  )
  el.style.setProperty('--gtf-indent', `${(g.depth - 1) * 20}px`)
  el.setAttribute(DROP_ATTR, g.id)
  return el
}

export function renderGroups(
  body: HTMLElement,
  grouped: Grouped,
  collapsed: Readonly<Record<string, boolean>>,
  searching: boolean,
  actions: ViewActions
): void {
  clear(body)
  const isCollapsed = (key: string): boolean => !searching && collapsed[key] === true
  const total = grouped.groups.reduce((n, g) => n + reposIn(g).length, 0) + grouped.ungrouped.length
  if (total === 0 && (searching || grouped.groups.length === 0)) {
    body.append(h('p', { className: 'gtf-empty' }, searching ? '没有符合搜索条件的存储库。' : '没有找到存储库。'))
    return
  }
  for (const g of grouped.groups) body.append(groupNode(g, isCollapsed, actions))
  if (grouped.ungrouped.length > 0) {
    const off = isCollapsed(UNGROUPED_KEY)
    const el = h(
      'section',
      { className: 'gtf-group gtf-ungrouped', dataset: { key: UNGROUPED_KEY } },
      groupHead(UNGROUPED_KEY, UNGROUPED_NAME, grouped.ungrouped.length, off, actions, null),
      h(
        'div',
        { className: 'gtf-group-body', hidden: off },
        h('ul', { className: 'gtf-repos' }, ...grouped.ungrouped.map(r => repoRow(r, actions)))
      )
    )
    el.style.setProperty('--gtf-indent', '0px')
    el.setAttribute(DROP_ATTR, UNGROUPED_KEY)
    body.append(el)
  }
}

export function renderError(body: HTMLElement, error: Pick<RepoError, 'kind' | 'message'>, actions: ViewActions): void {
  clear(body)
  const needsToken =
    error.kind === 'unauthorized' || error.kind === 'forbidden' || error.kind === 'rate_limited' || error.kind === 'not_found'
  body.append(
    h(
      'div',
      { className: 'gtf-error-panel' },
      h('p', { className: 'gtf-error' }, '读取存储库分组失败。', describeError(error)),
      h(
        'div',
        { className: 'gtf-actions' },
        h('button', { className: 'gtf-btn', type: 'button', onClick: () => actions.retry() }, '重试'),
        h('button', { className: 'gtf-btn', type: 'button', onClick: () => actions.setMode('original') }, '显示 GitHub 原始列表'),
        needsToken ? h('button', { className: 'gtf-btn', type: 'button', onClick: () => actions.openSettings() }, '打开分组设置') : null
      )
    )
  )
}

export function renderLoading(body: HTMLElement): void {
  clear(body)
  body.append(h('p', { className: 'gtf-loading' }, '正在读取存储库…'))
}
