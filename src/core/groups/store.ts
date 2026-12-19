/**
 * 分组的存储接口 GroupStore：界面（内容脚本的分组视图、设置页）只经它读写分组，不关心数据存在哪里。
 *
 * 后端：
 * - chrome-sync：chrome.storage.sync（见 sync-store.ts，阶段 1）；
 * - config-repo：配置仓库（默认公开）里的一个 JSON 文件，经 GitHub Contents API 读写，带 sha 做乐观并发
 *   （见 repo-store.ts、repo-sync.ts，阶段 2）；
 * - org-property（阶段 3，未实现）：组织自定义属性 folder（值为 "A/B/C" 路径，按存储库读写），只用于组织。
 * 各后端能力不同（如 org-property 没有空分组），由 capabilities 声明，界面据此隐藏不支持的操作。
 */
import {
  applyOps,
  buildExport,
  newGroupId,
  parseImport,
  rebuildOwner,
  sameGroups,
  type ExportFile,
  type GroupOp,
  type OwnerGroups,
  type RepoKey
} from './model'

/** 后端种类：chrome-sync（阶段 1）、config-repo（阶段 2，配置仓库）；org-property 留给阶段 3 */
export type GroupBackendKind = 'chrome-sync' | 'config-repo' | 'org-property'

export interface GroupStoreCapabilities {
  /** 支持嵌套分组 */
  readonly nesting: boolean
  /** 支持没有存储库的空分组 */
  readonly emptyGroups: boolean
  /** 支持导入、导出全部所有者 */
  readonly transfer: boolean
  /** 写入会离开本浏览器（写到 GitHub）：界面在写入前应提示 */
  readonly remote: boolean
}

export type GroupStoreErrorKind = 'validation' | 'conflict' | 'quota' | 'rate_limited' | 'storage'

/** 存储失败：kind 供界面区分（conflict 时撤销作废；rate_limited 可稍后重试） */
export class GroupStoreError extends Error {
  readonly kind: GroupStoreErrorKind
  constructor(kind: GroupStoreErrorKind, message: string) {
    super(message)
    this.name = 'GroupStoreError'
    this.kind = kind
  }
}

export interface GroupsUsage {
  readonly owners: number
  readonly groups: number
  readonly repositories: number
  /** 已用字节；后端不计量时为 undefined */
  readonly bytes?: number
  readonly quotaBytes?: number
}

export interface ImportSummary {
  readonly owners: number
  readonly groups: number
  readonly repositories: number
}

/** 变化通知：changed 为分组有变化的所有者（小写） */
export type GroupStoreListener = (changed: readonly string[]) => void

export interface GroupStore {
  readonly kind: GroupBackendKind
  readonly capabilities: GroupStoreCapabilities
  /** 读取所有者的分组（以后端为准；后端读取失败时用本地缓存，都没有时为空） */
  load(owner: string): Promise<OwnerGroups>
  /** 只读本地缓存（先显示用）；没有时为 null */
  peek(owner: string): Promise<OwnerGroups | null>
  /**
   * 整体写入所有者的分组（先经 rebuildOwner 校验）。给出 expect 时，后端当前值与之不同则拒绝（conflict），
   * 用于撤销：不覆盖其他标签页、其他设备期间的修改
   */
  save(owner: string, state: OwnerGroups, options?: { readonly expect?: OwnerGroups }): Promise<OwnerGroups>
  /** 按序执行操作（读取最新值后执行再写入），返回写入后的分组 */
  apply(owner: string, ops: readonly GroupOp[]): Promise<OwnerGroups>
  /** 把存储库移到分组（null 为未分组） */
  moveRepos(owner: string, repoIds: readonly RepoKey[], groupId: string | null): Promise<OwnerGroups>
  /** 新建分组（parent 为 null 时在顶层），返回新分组 ID 与写入后的分组 */
  createGroup(owner: string, name: string, parent?: string | null): Promise<{ readonly id: string; readonly state: OwnerGroups }>
  renameGroup(owner: string, id: string, name: string): Promise<OwnerGroups>
  /** 移动分组（连同其中的一切）；parent 为 null 时移到顶层 */
  moveGroup(owner: string, id: string, parent: string | null): Promise<OwnerGroups>
  /** 删除分组：其中的存储库与子分组上移一层 */
  deleteGroup(owner: string, id: string): Promise<OwnerGroups>
  /** 有分组的所有者（小写） */
  listOwners(): Promise<string[]>
  exportAll(now?: Date): Promise<ExportFile>
  /** 导入：文件中的所有者整体替换，其余所有者不变 */
  importAll(file: unknown): Promise<ImportSummary>
  /** 删除全部所有者的分组，返回删除的所有者数 */
  clearAll(): Promise<number>
  usage(): Promise<GroupsUsage>
  /** 订阅变化（本标签页、其他标签页、其他设备经同步的变化）；返回取消订阅 */
  subscribe(listener: GroupStoreListener): () => void
  /** 订阅需要提示用户的事（如配置仓库合并冲突，已以远端为准并备份本地）；后端没有时省略 */
  watchNotice?(listener: (text: string) => void): () => void
}

/**
 * 读写原语：后端只需实现这几项，GroupStore 的各操作由 createGroupStore 统一按此实现
 * （规则全部走 model.ts 的 applyOps，各后端行为一致）
 */
export interface GroupBackend {
  readonly kind: GroupBackendKind
  readonly capabilities: GroupStoreCapabilities
  read(owner: string): Promise<OwnerGroups>
  peek(owner: string): Promise<OwnerGroups | null>
  write(owner: string, state: OwnerGroups): Promise<void>
  readAll(): Promise<Record<string, OwnerGroups>>
  clearAll(): Promise<number>
  usage(): Promise<GroupsUsage>
  subscribe(listener: GroupStoreListener): () => void
}

/** 由读写原语组成完整的 GroupStore。写入按调用顺序串行，同一页面连续拖放不会互相覆盖 */
export function createGroupStore(backend: GroupBackend, deps: { readonly newId?: () => string } = {}): GroupStore {
  const newId = deps.newId ?? (() => newGroupId())
  let chain: Promise<unknown> = Promise.resolve()
  const serialized = <T>(fn: () => Promise<T>): Promise<T> => {
    const run = chain.then(fn)
    chain = run.catch(() => undefined)
    return run
  }

  const apply = (owner: string, ops: readonly GroupOp[]): Promise<OwnerGroups> =>
    serialized(async () => {
      const applied = applyOps(await backend.read(owner), ops)
      if (!applied.ok) throw new GroupStoreError('validation', applied.error)
      await backend.write(owner, applied.state)
      return applied.state
    })

  return {
    kind: backend.kind,
    capabilities: backend.capabilities,
    load: owner => backend.read(owner),
    peek: owner => backend.peek(owner),
    save(owner, raw, options = {}) {
      const state = rebuildOwner(raw)
      if (!state.ok) return Promise.reject(new GroupStoreError('validation', state.error))
      const expect = options.expect
      return serialized(async () => {
        if (expect && !sameGroups(await backend.read(owner), expect)) {
          throw new GroupStoreError('conflict', '分组已在其他标签页或其他设备上修改，无法撤销。')
        }
        await backend.write(owner, state.state)
        return state.state
      })
    },
    apply,
    moveRepos: (owner, repoIds, groupId) => apply(owner, [{ op: 'assign', repoIds: [...repoIds], groupId }]),
    async createGroup(owner, name, parent = null) {
      const id = newId()
      const state = await apply(owner, [{ op: 'create', id, name, parent }])
      return { id, state }
    },
    renameGroup: (owner, id, name) => apply(owner, [{ op: 'rename', id, name }]),
    moveGroup: (owner, id, parent) => apply(owner, [{ op: 'move', id, parent }]),
    deleteGroup: (owner, id) => apply(owner, [{ op: 'delete', id }]),
    listOwners: async () => Object.keys(await backend.readAll()).sort(),
    exportAll: async (now = new Date()) => buildExport(await backend.readAll(), now),
    importAll(file) {
      const parsed = parseImport(file)
      if (!parsed.ok) return Promise.reject(new GroupStoreError('validation', parsed.error))
      return serialized(async () => {
        let groups = 0
        let repositories = 0
        for (const [owner, state] of Object.entries(parsed.owners)) {
          await backend.write(owner, state)
          groups += state.groups.length
          repositories += Object.keys(state.assign).length
        }
        return { owners: Object.keys(parsed.owners).length, groups, repositories }
      })
    },
    clearAll: () => serialized(() => backend.clearAll()),
    usage: () => backend.usage(),
    subscribe: listener => backend.subscribe(listener)
  }
}
