/**
 * 存储库列表页上的分组视图：工具栏（分组 / 原始、新建分组、刷新、撤销）、分组树、拖放、菜单与对话框。
 * 移植自 hash7ff/github-repository-groups（MIT）的 src/content/content.ts（GroupedView），
 * 改为直接经 GroupStore 读写分组、经后台读取存储库列表，界面文字为中文。
 * 根节点与浮层都带不翻译标记（见 ui/h.ts 的 noTranslate），汉化引擎不处理
 */
import { UNGROUPED_KEY, type GroupSort, type GroupsPrefs, type ViewMode } from './config'
import { applyFilter, EMPTY_FILTER, isFiltering, parseFilterFromUrl, type GitHubFilter } from './filters'
import type { ReposResponse } from './messages'
import {
  checkGroupName,
  childrenOf,
  MAX_DEPTH,
  moveGroupProblem,
  newGroupId,
  pathTo,
  sameGroups,
  UNGROUPED_NAME,
  type GroupOp,
  type MoveProblem,
  type OwnerGroups
} from './model'
import { dashboardSummaries } from './dashboard'
import { HIDDEN_MARK, type PageAdapter, type PageContext } from './pages'
import type { PageKind, RepoError, RepoList } from './repos'
import { GroupStoreError, type GroupStore } from './store'
import { assignOps, findGroup, flattenGroups, groupOf, groupRepos, reposIn, type Grouped, type RepoSummary } from './tree'
import { closeAllDialogs } from './ui/dialog'
import {
  openAddRepositoriesDialog,
  openDeleteDialog,
  openDestinationDialog,
  openNewGroupDialog,
  openRenameDialog,
  plural,
  type Destination
} from './ui/dialogs'
import { relativeTime } from './ui/format'
import { h, noTranslate } from './ui/h'
import { registerIconFont } from './ui/icons'
import { addLayer } from './ui/layer'
import { closeAllMenus, openMenu, type MenuItem } from './ui/menu'
import {
  buildToolbar,
  DRAG_ATTR,
  DROP_ATTR,
  GROUP_DRAG_ATTR,
  renderError,
  renderFilterChips,
  renderGroups,
  renderLoading,
  setSegmentedMode,
  setUndoButton,
  type ViewActions
} from './ui/render'
import { ensureGroupsStyle } from './ui/styles'
import { Toaster, type ToastAction } from './ui/toast'

export const ROOT_ID = 'ghp-groups-root'
/** 列表读自页面时（/repos）：不筛选，分组内按页面顺序 */
const PAGE_ORDER: GitHubFilter = { ...EMPTY_FILTER, sort: 'page' }
/** GitHub 的搜索框每停顿一次就改地址：这么新的列表不为每次改动重新取 */
const RECHECK_AFTER_MS = 10_000
/** 自己的拖动类型：从别处拖进来的文件、链接不会被当成分组项 */
const DRAG_TYPE = 'application/x-ghp-group-item'
/** 拖动分组时窗口顶部的条：放到这里成为顶层分组 */
const TOP_KEY = '__top'

const PROBLEM_NOTE: Record<MoveProblem, string> = {
  current: '当前位置',
  self: '本分组',
  inside: '在其内部',
  'too-deep': '层级过深',
  'name-taken': '名称已占用'
}
const problemText = (p: MoveProblem, name: string): string =>
  p === 'too-deep'
    ? `不能移到这里：分组最多嵌套 ${MAX_DEPTH} 层。`
    : p === 'name-taken'
      ? `不能移到这里：那里已有名为「${name}」的分组。`
      : p === 'inside'
        ? '不能把分组移到它自己的子分组中。'
        : '不能把分组移到它自己中。'

type Dragging = { kind: 'repo'; id: number } | { kind: 'group'; id: string }
const elementOf = (t: EventTarget | null): Element | null => (t instanceof Element ? t : t instanceof Node ? t.parentElement : null)
interface Verdict {
  verdict: 'ok' | 'same' | 'bad'
  message: string
  side?: 'before' | 'after'
  apply?: () => Promise<void>
}
/** 最近一次修改：可撤销一次；撤销后保存撤销本身，再按即重做 */
interface UndoEntry {
  restore: OwnerGroups
  expect: OwnerGroups
  label: string
  redo: boolean
}
interface Done {
  label: string
  toast?: string
  undoInToast?: boolean
  flash?: string
}

type Phase =
  { kind: 'loading' } | { kind: 'error'; error: RepoError } | { kind: 'ready'; data: RepoList; state: OwnerGroups; grouped: Grouped }

export interface GroupedViewDeps {
  readonly store: GroupStore
  readonly fetchRepos: (owner: string, kind: PageKind, force: boolean) => Promise<ReposResponse>
  readonly groupSort: () => GroupSort
  readonly prefs: () => GroupsPrefs
  readonly setPrefs: (patch: Partial<GroupsPrefs>) => void
  readonly openSettings: (target?: 'sort') => void
  /** 分组视图显示与否（模式、数据就绪）变化时回调：内容脚本据此暂停自动加载 */
  readonly onModeChange?: () => void
  readonly now?: () => number
}

const storeErrorText = (e: unknown): string => (e instanceof Error ? e.message : String(e))

export class GroupedView {
  readonly root: HTMLElement
  private readonly body: HTMLElement
  private readonly status: HTMLElement
  private readonly seg: HTMLElement
  private readonly undoBtn: HTMLButtonElement
  private readonly chips: HTMLElement
  private urlFilter: GitHubFilter = EMPTY_FILTER
  private toaster: Toaster | null = null
  private loadSeq = 0
  private phase: Phase = { kind: 'loading' }
  private disposed = false
  readonly ctx: PageContext
  readonly adapter: PageAdapter
  private anchor: HTMLElement
  private readonly actions: ViewActions
  private dragging: Dragging | null = null
  private dropTarget: HTMLElement | null = null
  private dropVerdict: Verdict | null = null
  private dropBar: HTMLElement | null = null
  private undoEntry: UndoEntry | null = null
  private renderDeferred = false
  private saving: Promise<void> = Promise.resolve()
  url: string
  private pendingFlash: string | null = null
  shown = false
  private readonly deps: GroupedViewDeps
  /** 列表从页面读取时（/repos）：登录帐户自己的存储库（API，按小写全名），用来取数字 ID；读不到时为 null */
  private known: Map<string, RepoSummary> | null = null

  constructor(ctx: PageContext, adapter: PageAdapter, anchor: HTMLElement, deps: GroupedViewDeps, href: string = location.href) {
    this.ctx = ctx
    this.adapter = adapter
    this.anchor = anchor
    this.deps = deps
    this.url = href
    this.actions = {
      toggleGroup: key => this.toggleGroup(key),
      setMode: mode => this.setMode(mode),
      refresh: () => void this.load(true),
      retry: () => void this.load(true),
      openSettings: deps.openSettings,
      newGroup: () => this.openNewGroup(null),
      undo: () => this.undo(),
      groupMenu: (groupId, a) => this.openGroupMenu(groupId, a),
      repoMenu: (repoId, a) => this.openRepoMenu(repoId, a)
    }
    const { toolbar, status, seg, undo } = buildToolbar(this.actions)
    this.status = status
    this.seg = seg
    this.undoBtn = undo
    this.urlFilter = this.filterFor(href)
    this.chips = h('div', { className: 'gtf-chips', hidden: true })
    this.body = h('div', { className: 'gtf-body' })
    this.root = noTranslate(h('div', { id: ROOT_ID, className: 'gtf-root', dataset: { ghpUrl: href } }, toolbar, this.chips, this.body))
    renderFilterChips(this.chips, this.urlFilter, href)
    this.setupDragAndDrop()
  }

  /** 列表从页面读取（GitHub 已按搜索、侧栏筛好）时不再按地址筛选 */
  private get fromPage(): boolean {
    return typeof this.adapter.readRepos === 'function'
  }

  private filterFor(href: string): GitHubFilter {
    return this.fromPage ? PAGE_ORDER : parseFilterFromUrl(href)
  }

  /** 经 API 读取列表时用的种类（/repos 读登录帐户自己的存储库） */
  private get apiKind(): PageKind {
    return this.ctx.kind === 'dashboard' ? 'user' : this.ctx.kind
  }

  private now(): number {
    return (this.deps.now ?? Date.now)()
  }

  private get prefs(): GroupsPrefs {
    return this.deps.prefs()
  }

  /** 是否以分组视图取代了 GitHub 的列表（数据就绪且为分组模式） */
  get replacingList(): boolean {
    return this.shown && !this.disposed && this.prefs.viewMode === 'grouped'
  }

  async init(): Promise<void> {
    if (this.disposed) return
    ensureGroupsStyle(document)
    registerIconFont()
    document.addEventListener('keydown', this.onKeyDown)
    this.shown = true
    this.attach(this.adapter.anchor(document) ?? this.anchor)
    await this.load(false)
  }

  isListOf(ctx: PageContext, adapter: PageAdapter): boolean {
    return this.adapter === adapter && this.ctx.kind === ctx.kind && this.ctx.owner.toLowerCase() === ctx.owner.toLowerCase()
  }

  refreshGroupSort(): void {
    closeAllMenus()
    this.endDrag()
    this.renderBody()
  }

  /** GitHub 的筛选改了地址：按新筛选重绘，保留已读取的列表、撤销与提示 */
  followUrl(href: string): void {
    this.url = href
    this.urlFilter = this.filterFor(href)
    this.root.dataset.ghpUrl = href
    renderFilterChips(this.chips, this.urlFilter, href)
    closeAllMenus()
    this.renderBody()
    if (this.phase.kind === 'error') void this.load(false)
    else if (this.phase.kind === 'ready') this.refreshQuietly()
  }

  /** 在后台比对：列表不再新鲜时重新读取；分组在别处改过时换上新的 */
  refreshQuietly(): void {
    const seq = this.loadSeq
    if (this.fromPage) this.syncFromPage()
    else if (this.phase.kind === 'ready' && this.now() - this.phase.data.fetchedAt > RECHECK_AFTER_MS) void this.recheck(seq)
    this.saving = this.saving
      .then(async () => {
        const state = await this.deps.store.load(this.ctx.owner)
        if (this.disposed || seq !== this.loadSeq || this.phase.kind !== 'ready' || sameGroups(state, this.phase.state)) return
        this.phase = { ...this.phase, state, grouped: groupRepos(this.phase.data.repos, state) }
        this.undoEntry = null // 它描述的分组已不是存储中的了
        this.render()
      })
      .catch(() => undefined)
  }

  /** 把根节点放到 GitHub 列表之前并应用当前模式；每次渲染都可调用 */
  attach(anchor: HTMLElement): void {
    if (anchor !== this.anchor && this.anchor.hasAttribute(HIDDEN_MARK)) {
      // React 换了列表元素：旧的若还在页面上，不留着隐藏
      this.anchor.hidden = false
      this.anchor.removeAttribute(HIDDEN_MARK)
    }
    this.anchor = anchor
    if (!this.shown) return
    if (anchor.previousElementSibling !== this.root) anchor.before(this.root)
    this.applyMode()
  }

  /** 列表暂时不在页面上（React 重绘中、没有结果）：先摘下根节点，保留数据与撤销；列表回来时 attach 再挂上 */
  detach(): void {
    if (this.disposed) return
    this.endDrag()
    this.root.remove()
    // 外框若还在（里面换成了「加载中」「没有结果」），让 GitHub 自己的提示露出来
    if (this.anchor.hasAttribute(HIDDEN_MARK)) this.unhideAnchor()
  }

  /** 页面上的列表变了（搜索、侧栏切换、翻页）：按页面重读，保留分组、撤销与提示 */
  syncFromPage(): void {
    if (!this.fromPage || this.disposed || this.phase.kind !== 'ready') return
    const repos = this.pageRepos()
    if (repos === null || JSON.stringify(repos) === JSON.stringify(this.phase.data.repos)) return
    this.phase = { ...this.phase, data: { ...this.phase.data, repos, fetchedAt: this.now() }, grouped: groupRepos(repos, this.phase.state) }
    this.render()
  }

  private pageRepos(): RepoSummary[] | null {
    const rows = this.adapter.readRepos?.(document) ?? null
    return rows === null ? null : dashboardSummaries(rows, this.known)
  }

  /** 登录帐户自己的存储库（取数字 ID，与个人主页共用归属）；读取失败时沿用上次的，没有就按全名 */
  private async loadKnown(force: boolean): Promise<void> {
    const list = await this.deps.fetchRepos(this.ctx.owner, 'user', force).catch(() => null)
    if (list?.ok) this.known = new Map(list.data.repos.map(r => [r.fullName.toLowerCase(), r]))
  }

  /** 恢复 GitHub 的列表，去掉本视图的一切（导航离开、重新挂载） */
  dispose(): void {
    if (this.disposed) return
    this.disposed = true
    this.loadSeq++
    this.endDrag()
    this.unhideAnchor()
    this.adapter.restore(document)
    closeAllDialogs()
    closeAllMenus()
    this.toaster?.remove()
    document.removeEventListener('keydown', this.onKeyDown)
    this.root.remove()
    this.deps.onModeChange?.()
  }

  private async load(force: boolean): Promise<void> {
    const seq = ++this.loadSeq
    this.phase = { kind: 'loading' }
    this.render()
    await this.saving
    const loadState = (): Promise<OwnerGroups> =>
      this.deps.store.load(this.ctx.owner).catch(async () => (await this.deps.store.peek(this.ctx.owner)) ?? { groups: [], assign: {} })
    if (this.fromPage) {
      // /repos：列表就是页面上的各行；API 只用来给自己的存储库取数字 ID，失败不影响显示
      const [, state] = await Promise.all([this.loadKnown(force), loadState()])
      if (this.disposed || seq !== this.loadSeq) return
      const repos = this.pageRepos() ?? []
      const data: RepoList = {
        owner: this.ctx.owner,
        repos,
        fetchedAt: this.now(),
        fromCache: false,
        authenticated: true,
        login: this.ctx.owner
      }
      this.phase = { kind: 'ready', data, state, grouped: groupRepos(repos, state) }
      this.render()
      return
    }
    // 先用本地缓存的分组：同步区读取慢时也能尽快显示
    const [list, state] = await Promise.all([
      this.deps
        .fetchRepos(this.ctx.owner, this.apiKind, force)
        .catch((error: unknown): ReposResponse => ({ ok: false, error: { kind: 'other', status: 0, message: storeErrorText(error) } })),
      loadState()
    ])
    if (this.disposed || seq !== this.loadSeq) return
    this.phase = list.ok
      ? { kind: 'ready', data: list.data, state, grouped: groupRepos(list.data.repos, state) }
      : { kind: 'error', error: list.error }
    this.render()
    if (this.phase.kind === 'ready' && this.phase.data.fromCache && this.now() - this.phase.data.fetchedAt > RECHECK_AFTER_MS)
      void this.recheck(seq)
  }

  /** 刚显示的是后台的短期缓存：在后台再取一次，有变化就换上 */
  private async recheck(seq: number): Promise<void> {
    if (this.fromPage) return
    const list = await this.deps.fetchRepos(this.ctx.owner, this.apiKind, true).catch(() => null)
    if (this.disposed || seq !== this.loadSeq || this.phase.kind !== 'ready' || !list?.ok) return
    const changed = JSON.stringify(list.data.repos) !== JSON.stringify(this.phase.data.repos)
    this.phase = { ...this.phase, data: list.data, grouped: changed ? groupRepos(list.data.repos, this.phase.state) : this.phase.grouped }
    if (changed) this.render()
    else this.renderStatus()
  }

  // ---- 分组修改：经 GroupStore 存在本浏览器，不写 GitHub ----

  /** 分组的位置（客户 A / 前端），用于标题与提示 */
  private pathOf(id: string | null): string {
    if (this.phase.kind !== 'ready' || id === null) return ''
    return pathTo(this.phase.state.groups, id)
      .map(g => g.name)
      .join(' / ')
  }

  /** 后端需要提示用户的事（如配置仓库合并冲突），留到手动关闭 */
  notify(message: string): void {
    this.toast('error', message)
  }

  private toast(kind: 'ok' | 'error', message: string, action?: ToastAction): void {
    ;(this.toaster ??= new Toaster()).show(kind, message, action)
  }

  private openRepoMenu(repoId: number, anchor: HTMLElement): void {
    if (this.phase.kind !== 'ready') return
    const repo = this.phase.data.repos.find(r => r.id === repoId)
    if (!repo) return
    const items: MenuItem[] = [{ label: '移动到…', onSelect: () => this.openMove(repo) }]
    openMenu(anchor, items)
  }

  private openMove(repo: RepoSummary): void {
    if (this.phase.kind !== 'ready') return
    const { state, grouped } = this.phase
    const current = groupOf(repo, state)
    const items: Destination[] = flattenGroups(grouped.groups).map(g => ({
      id: g.id,
      label: g.name,
      depth: g.depth,
      note: g.id === current ? '当前位置' : String(reposIn(g).length),
      disabled: g.id === current
    }))
    items.push({
      id: null,
      label: UNGROUPED_NAME,
      depth: 1,
      note: current === null ? '当前位置' : '不在分组中',
      disabled: current === null
    })
    openDestinationDialog(`把 ${repo.name} 移动到…`, items, groupId => void this.moveRepoTo(repo, groupId))
  }

  /** 移动不弹提示：目标分组闪一下，工具栏的撤销可撤回 */
  private async moveRepoTo(repo: RepoSummary, groupId: string | null): Promise<void> {
    if (this.phase.kind !== 'ready') return
    const where = groupId === null ? UNGROUPED_NAME : this.pathOf(groupId)
    await this.applyOps(state => (groupOf(repo, state) === groupId ? null : assignOps([repo], groupId, state)), {
      label: `把 ${repo.name} 移到 ${where}`,
      flash: groupId ?? UNGROUPED_KEY
    })
  }

  private async moveGroupTo(groupId: string, parent: string | null): Promise<void> {
    if (this.phase.kind !== 'ready') return
    const name = this.phase.state.groups.find(g => g.id === groupId)?.name ?? '该分组'
    const where = parent === null ? '顶层' : this.pathOf(parent)
    await this.applyOps(
      state => (moveGroupProblem(state.groups, groupId, parent) === 'current' ? null : [{ op: 'move', id: groupId, parent }]),
      {
        label: `把 ${name} 移到 ${where}`,
        flash: groupId
      }
    )
  }

  private openNewGroup(parentId: string | null): void {
    if (this.phase.kind !== 'ready') return
    const { state } = this.phase
    if (parentId !== null && !state.groups.some(g => g.id === parentId)) return
    openNewGroupDialog({
      parentName: parentId === null ? null : this.pathOf(parentId),
      siblings: childrenOf(state.groups, parentId),
      onCreate: async name => {
        const id = newGroupId()
        await this.applyOps(
          [{ op: 'create', id, name, parent: parentId }],
          { label: `新建 ${name}`, toast: `已新建分组「${name}」。` },
          true
        )
        this.revealGroup(id)
      }
    })
  }

  private openMoveGroup(groupId: string): void {
    if (this.phase.kind !== 'ready') return
    const { state, grouped } = this.phase
    const group = state.groups.find(g => g.id === groupId)
    if (!group) return
    const item = (id: string | null, label: string, depth: number): Destination => {
      const problem = moveGroupProblem(state.groups, groupId, id)
      return problem === null ? { id, label, depth } : { id, label, depth, note: PROBLEM_NOTE[problem], disabled: true }
    }
    const items = [item(null, '顶层', 1), ...flattenGroups(grouped.groups).map(g => item(g.id, g.name, g.depth + 1))]
    openDestinationDialog(`把 ${group.name} 移动到…`, items, target => void this.moveGroupTo(groupId, target))
  }

  private reorderGroup(id: string, target: string, side: 'before' | 'after'): Promise<void> {
    return this.applyOps([{ op: 'reorder', id, target, side }], { label: '调整分组顺序', flash: id })
  }

  private openGroupMenu(groupId: string, anchor: HTMLElement): void {
    if (this.phase.kind !== 'ready') return
    const { data, state, grouped } = this.phase
    const group = findGroup(grouped.groups, groupId)
    const def = state.groups.find(g => g.id === groupId)
    if (!group || !def) return
    const parentId = def.parent ?? null
    const full = group.depth >= MAX_DEPTH
    const orderItems: MenuItem[] = []
    if (this.deps.groupSort() === 'custom') {
      const siblings = childrenOf(state.groups, parentId)
      const index = siblings.indexOf(def)
      const prev = siblings[index - 1]
      const next = siblings[index + 1]
      if (prev) orderItems.push({ label: '上移', onSelect: () => void this.reorderGroup(groupId, prev.id, 'before') })
      if (next) orderItems.push({ label: '下移', onSelect: () => void this.reorderGroup(groupId, next.id, 'after') })
    }
    openMenu(anchor, [
      { label: '新建子分组', disabled: full, note: full ? `最多 ${MAX_DEPTH} 层` : undefined, onSelect: () => this.openNewGroup(groupId) },
      { label: '移动到…', onSelect: () => this.openMoveGroup(groupId) },
      ...orderItems,
      {
        label: '添加存储库…',
        onSelect: () =>
          openAddRepositoriesDialog({
            groupName: group.name,
            repos: data.repos,
            memberIds: new Set(group.repos.map(r => r.id)),
            onAdd: ids =>
              this.applyOps(
                state =>
                  assignOps(
                    data.repos.filter(r => ids.includes(r.id)),
                    groupId,
                    state
                  ),
                { label: `把 ${plural(ids.length)}移入 ${group.name}`, flash: groupId },
                true
              )
          })
      },
      {
        label: '重命名…',
        onSelect: () =>
          openRenameDialog({
            name: group.name,
            id: groupId,
            count: group.repos.length,
            subgroups: group.children.length,
            groups: childrenOf(state.groups, parentId),
            onRename: async newName => {
              const check = checkGroupName(newName, childrenOf(state.groups, parentId), groupId)
              if (!check.ok) throw new Error(check.error)
              if (check.existing) {
                const target = check.existing.id
                await this.applyOps(
                  [{ op: 'merge', id: groupId, into: target }],
                  {
                    label: `把 ${group.name} 合并到 ${check.existing.name}`,
                    toast: `已把「${group.name}」合并到「${check.existing.name}」。`,
                    undoInToast: true,
                    flash: target
                  },
                  true
                )
              } else {
                await this.applyOps(
                  [{ op: 'rename', id: groupId, name: check.name }],
                  { label: `把 ${group.name} 重命名为 ${check.name}`, toast: `已重命名为「${check.name}」。`, flash: groupId },
                  true
                )
              }
            }
          })
      },
      'separator',
      {
        label: '删除…',
        danger: true,
        onSelect: () =>
          openDeleteDialog({
            name: group.name,
            count: group.repos.length,
            subgroups: group.children.length,
            parentName: parentId === null ? null : this.pathOf(parentId),
            onDelete: () =>
              this.applyOps(
                [{ op: 'delete', id: groupId }],
                { label: `删除 ${group.name}`, toast: `已删除分组「${group.name}」。`, undoInToast: true },
                true
              )
          })
      }
    ])
  }

  /** 展开上级、滚动到分组并闪一下（新建后） */
  private revealGroup(id: string): void {
    if (this.phase.kind !== 'ready' || this.disposed) return
    const collapsed = { ...this.prefs.collapsed }
    const closed = pathTo(this.phase.state.groups, id)
      .slice(0, -1)
      .filter(g => collapsed[g.id] === true)
    for (const g of closed) delete collapsed[g.id]
    if (closed.length > 0) {
      this.deps.setPrefs({ collapsed })
      this.renderBody()
    }
    const el = this.flashGroup(id)
    el?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' })
  }

  private flashGroup(key: string): HTMLElement | null {
    if (this.renderDeferred) {
      this.pendingFlash = key
      return null
    }
    const el = this.body.querySelector<HTMLElement>(`[data-key="${CSS.escape(key)}"]`)
    if (!el) return null
    el.classList.remove('gtf-just-added')
    void el.offsetWidth
    el.classList.add('gtf-just-added')
    window.setTimeout(() => el.classList.remove('gtf-just-added'), 2000)
    return el
  }

  // ---- 拖放：用手柄拖动存储库或分组到分组上（或顶部的条上） ----
  private setupDragAndDrop(): void {
    this.body.addEventListener('dragstart', e => this.onDragStart(e))
    this.listenForDrops(this.body)
    this.body.addEventListener('dragend', () => this.endDrag())
  }

  private listenForDrops(el: HTMLElement): void {
    el.addEventListener('dragenter', e => this.onDragOver(e))
    el.addEventListener('dragover', e => this.onDragOver(e))
    el.addEventListener('drop', e => this.onDrop(e))
    el.addEventListener('dragleave', e => {
      const now = e.relatedTarget instanceof Node ? e.relatedTarget : document.elementFromPoint(e.clientX, e.clientY)
      const inside = now instanceof Node && (this.body.contains(now) || this.dropBar?.contains(now) === true)
      if (!inside) this.setDropTarget(null)
    })
  }

  private onDragStart(e: DragEvent): void {
    const gripEl = elementOf(e.target)?.closest('.gtf-grip')
    if (!gripEl || !e.dataTransfer || this.phase.kind !== 'ready') return
    const row = gripEl.closest<HTMLElement>(`[${DRAG_ATTR}]`)
    const head = gripEl.closest<HTMLElement>(`[${GROUP_DRAG_ATTR}]`)
    let source: HTMLElement
    if (row) {
      this.dragging = { kind: 'repo', id: Number(row.getAttribute(DRAG_ATTR)) }
      source = row
      e.dataTransfer.setDragImage(row, 12, 12)
    } else if (head) {
      this.dragging = { kind: 'group', id: head.getAttribute(GROUP_DRAG_ATTR) ?? '' }
      source = head.parentElement ?? head
      e.dataTransfer.setDragImage(head, 12, 12)
    } else {
      return
    }
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData(DRAG_TYPE, '1')
    source.classList.add('gtf-dragging')
    closeAllMenus()
    this.showDropBar(this.dragging.kind)
  }

  private showDropBar(kind: Dragging['kind']): void {
    const bar = h(
      'div',
      { className: 'gtf-drop-bar' },
      kind === 'group' ? '放到这里，成为顶层分组' : `放到这里，移出所在分组（${UNGROUPED_NAME}）`
    )
    bar.setAttribute(DROP_ATTR, kind === 'group' ? TOP_KEY : UNGROUPED_KEY)
    this.listenForDrops(bar)
    addLayer(bar)
    this.dropBar = bar
  }

  /** 放到 target 上会怎样 */
  judge(target: HTMLElement): Verdict {
    const key = target.getAttribute(DROP_ATTR)
    const d = this.dragging
    if (this.phase.kind !== 'ready' || d === null || key === null) return { verdict: 'same', message: '' }
    const { data, state } = this.phase
    if (d.kind === 'repo') {
      const repo = data.repos.find(r => r.id === d.id)
      const groupId = key === UNGROUPED_KEY ? null : key
      if (!repo || groupOf(repo, state) === groupId) return { verdict: 'same', message: '' }
      return {
        verdict: 'ok',
        message: `把 ${repo.name} 移到 ${groupId === null ? UNGROUPED_NAME : this.pathOf(groupId)}`,
        apply: () => this.moveRepoTo(repo, groupId)
      }
    }
    const group = state.groups.find(g => g.id === d.id)
    if (!group) return { verdict: 'same', message: '' }
    if (key === UNGROUPED_KEY) return { verdict: 'bad', message: `分组不能放进${UNGROUPED_NAME}。要成为顶层分组，请放到顶部的条上。` }
    // 自定义模式拖到同级分组时占据目标位置，改层级仍可用「移动到…」。
    if (this.deps.groupSort() === 'custom' && key !== TOP_KEY && key !== group.id) {
      const targetGroup = state.groups.find(g => g.id === key)
      if (targetGroup && targetGroup.parent === group.parent) {
        const side = state.groups.indexOf(group) < state.groups.indexOf(targetGroup) ? 'after' : 'before'
        return {
          verdict: 'ok',
          side,
          message: `把 ${group.name} 移到 ${targetGroup.name} ${side === 'before' ? '之前' : '之后'}`,
          apply: () => this.reorderGroup(group.id, key, side)
        }
      }
    }
    const parent = key === TOP_KEY ? null : key
    const problem = moveGroupProblem(state.groups, group.id, parent)
    if (problem === 'current' || problem === 'self') return { verdict: 'same', message: '' }
    if (problem !== null) return { verdict: 'bad', message: problemText(problem, group.name) }
    return {
      verdict: 'ok',
      message: `把 ${group.name} 移到 ${parent === null ? '顶层' : this.pathOf(parent)}`,
      apply: () => this.moveGroupTo(group.id, parent)
    }
  }

  /** 测试用：模拟开始拖动 */
  startDragForTest(dragging: Dragging): void {
    this.dragging = dragging
  }

  private onDragOver(e: DragEvent): void {
    if (this.dragging === null) return
    const target = elementOf(e.target)?.closest<HTMLElement>(`[${DROP_ATTR}]`) ?? null
    if (!target) {
      this.setDropTarget(null)
      return
    }
    e.preventDefault()
    const v = this.setDropTarget(target)
    if (e.dataTransfer) e.dataTransfer.dropEffect = v?.verdict === 'ok' ? 'move' : 'none'
  }

  private onDrop(e: DragEvent): void {
    if (this.dragging === null) return
    e.preventDefault()
    const target = this.dropTarget ?? elementOf(e.target)?.closest<HTMLElement>(`[${DROP_ATTR}]`) ?? null
    if (target) void this.dropOn(target)
    else this.endDrag()
  }

  /** 放到 target 上：结束拖动，可以移动时移动 */
  async dropOn(target: HTMLElement): Promise<Verdict> {
    const v = this.judge(target)
    this.endDrag()
    if (v.verdict === 'ok') await v.apply?.()
    return v
  }

  private setDropTarget(target: HTMLElement | null): Verdict | null {
    if (target === this.dropTarget) return this.dropVerdict
    this.dropTarget?.classList.remove('gtf-drop-target', 'gtf-drop-invalid', 'gtf-drop-before', 'gtf-drop-after')
    this.dropTarget = target
    this.dropVerdict = null
    if (!target) {
      this.toaster?.hideHint()
      return null
    }
    const v = (this.dropVerdict = this.judge(target))
    if (v.verdict === 'ok') target.classList.add(v.side ? `gtf-drop-${v.side}` : 'gtf-drop-target')
    if (v.verdict === 'bad') target.classList.add('gtf-drop-invalid')
    if (v.verdict === 'same') this.toaster?.hideHint()
    else (this.toaster ??= new Toaster()).hint(v.verdict === 'ok' ? 'ok' : 'bad', v.message)
    return v
  }

  private endDrag(): void {
    if (this.dragging === null) return
    this.dragging = null
    this.setDropTarget(null)
    this.toaster?.hideHint()
    this.dropBar?.remove()
    this.dropBar = null
    for (const el of this.body.querySelectorAll('.gtf-dragging')) el.classList.remove('gtf-dragging')
    if (this.renderDeferred) {
      this.renderDeferred = false
      if (!this.disposed) this.renderBody()
    }
    const flash = this.pendingFlash
    this.pendingFlash = null
    if (flash !== null && !this.disposed) this.flashGroup(flash)
  }

  // ---- 保存与撤销 ----
  /** 修改依次保存：上一次还在保存时的拖放不会丢 */
  private applyOps(ops: GroupOp[] | ((state: OwnerGroups) => GroupOp[] | null), done: Done, rethrow = false): Promise<void> {
    const run = this.saving.then(() => this.sendOps(ops, done, rethrow))
    this.saving = run.catch(() => undefined)
    return run
  }

  private async sendOps(build: GroupOp[] | ((state: OwnerGroups) => GroupOp[] | null), done: Done, rethrow: boolean): Promise<void> {
    if (this.disposed) return
    const report = (message: string): void => {
      if (rethrow) throw new Error(message)
      this.toast('error', message)
    }
    if (this.phase.kind !== 'ready') return report('列表正在重新读取，请稍后再试。')
    const ops = typeof build === 'function' ? build(this.phase.state) : build
    if (ops === null || ops.length === 0) return
    const before = this.phase.state
    let saved: OwnerGroups
    try {
      saved = await this.deps.store.apply(this.ctx.owner, ops)
    } catch (e) {
      return report(storeErrorText(e))
    }
    if (this.disposed) return
    const entry: UndoEntry = { restore: before, expect: saved, label: done.label, redo: false }
    this.undoEntry = entry
    if (this.phase.kind !== 'ready') return
    this.phase = { ...this.phase, state: saved, grouped: groupRepos(this.phase.data.repos, saved) }
    this.render()
    if (done.flash) this.flashGroup(done.flash)
    if (done.toast) this.toast('ok', done.toast, done.undoInToast ? { label: '撤销', run: () => this.undo(entry) } : undefined)
    else this.toaster?.retireAction()
  }

  /** 一级撤销：写回修改前的分组；存储中的分组已在别处改过时拒绝 */
  undo(only?: UndoEntry): Promise<void> {
    if (this.undoEntry === null || this.phase.kind !== 'ready') return Promise.resolve()
    const run = this.saving.then(async () => {
      const entry = this.undoEntry
      if (this.disposed || this.phase.kind !== 'ready' || entry === null || (only !== undefined && entry !== only)) return
      let saved: OwnerGroups
      try {
        saved = await this.deps.store.save(this.ctx.owner, entry.restore, { expect: entry.expect })
      } catch (e) {
        if (this.disposed || this.phase.kind !== 'ready') return
        if (e instanceof GroupStoreError && (e.kind === 'conflict' || e.kind === 'validation')) this.undoEntry = null
        this.render()
        this.toast('error', storeErrorText(e))
        return
      }
      if (this.disposed || this.phase.kind !== 'ready') return
      this.undoEntry = { restore: entry.expect, expect: saved, label: entry.label, redo: !entry.redo }
      this.phase = { ...this.phase, state: saved, grouped: groupRepos(this.phase.data.repos, saved) }
      this.render()
      this.toast('ok', `${entry.redo ? '已重做' : '已撤销'}：${entry.label}。`)
    })
    this.saving = run.catch(() => undefined)
    return run
  }

  /** Ctrl+Z（⌘Z）：分组视图显示时撤销最近一次修改；输入中、对话框打开时不处理 */
  private readonly onKeyDown = (e: KeyboardEvent): void => {
    if (e.repeat || !(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || e.key.toLowerCase() !== 'z' || this.undoEntry === null) return
    if (this.prefs.viewMode !== 'grouped' || this.phase.kind !== 'ready') return
    const t = e.composedPath()[0] ?? e.target
    if (t instanceof HTMLElement && (t.isContentEditable || t.closest('input, textarea, select, [contenteditable]') !== null)) return
    if (document.querySelector('dialog[open]') !== null) return
    e.preventDefault()
    void this.undo()
  }

  private toggleGroup(key: string): void {
    const collapsed = { ...this.prefs.collapsed }
    if (collapsed[key] === true) delete collapsed[key]
    else collapsed[key] = true
    this.deps.setPrefs({ collapsed })
    this.renderBody()
  }

  private setMode(mode: ViewMode): void {
    this.deps.setPrefs({ viewMode: mode })
    this.applyMode()
    this.deps.onModeChange?.()
  }

  /** 分组模式只在有数据时隐藏 GitHub 的列表；读取中、出错时原列表照常显示 */
  applyMode(): void {
    const grouped = this.prefs.viewMode === 'grouped'
    setSegmentedMode(this.seg, this.prefs.viewMode)
    this.body.hidden = !grouped
    this.chips.hidden = !grouped || this.chips.childElementCount === 0
    const hide = grouped && this.phase.kind === 'ready'
    if (hide) {
      this.anchor.hidden = true
      this.anchor.setAttribute(HIDDEN_MARK, '')
    } else {
      this.unhideAnchor()
      this.adapter.restore(document)
    }
  }

  private unhideAnchor(): void {
    this.anchor.hidden = false
    this.anchor.removeAttribute(HIDDEN_MARK)
  }

  private render(): void {
    this.renderStatus()
    this.renderBody()
    this.applyMode()
  }

  private renderStatus(): void {
    setUndoButton(this.undoBtn, this.undoEntry)
    const p = this.phase
    if (p.kind === 'loading') this.status.textContent = '正在读取存储库…'
    else if (p.kind === 'ready') {
      const scope = p.data.authenticated ? '' : ' · 未设置令牌，只含公开存储库'
      this.status.textContent = `${p.data.repos.length} 个存储库 · ${p.state.groups.length} 个分组 · ${relativeTime(new Date(p.data.fetchedAt).toISOString(), this.now())}更新${scope}`
    } else this.status.textContent = ''
  }

  private renderBody(): void {
    if (this.dragging !== null) {
      this.renderDeferred = true
      return
    }
    const p = this.phase
    if (p.kind === 'loading') return renderLoading(this.body)
    if (p.kind === 'error') return renderError(this.body, p.error, this.actions)
    const visible = applyFilter(p.grouped, this.urlFilter, this.deps.groupSort())
    renderGroups(this.body, visible, this.prefs.collapsed, isFiltering(this.urlFilter), this.actions)
  }

  /** 测试用：当前阶段 */
  get phaseKind(): Phase['kind'] {
    return this.phase.kind
  }
}
