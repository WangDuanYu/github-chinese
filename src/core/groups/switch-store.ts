/**
 * 按设置在两个后端之间切换的 GroupStore：界面拿到的始终是同一个对象，每次调用转给当前选中的后端。
 * 切换后端时通知订阅者（全部所有者都可能变了）
 */
import type { GroupBackendKind, GroupStore, GroupStoreCapabilities, GroupStoreListener } from './store'

export interface SwitchingStoreDeps {
  readonly stores: Readonly<Partial<Record<GroupBackendKind, GroupStore>>> & { readonly 'chrome-sync': GroupStore }
  /** 当前选中的后端 */
  readonly current: () => Promise<GroupBackendKind>
  /** 设置变化时回调新的后端；返回取消监听 */
  readonly watch?: (callback: (kind: GroupBackendKind) => void) => () => void
}

export function createSwitchingStore(deps: SwitchingStoreDeps): GroupStore {
  let active: GroupBackendKind = 'chrome-sync'
  let resolved: Promise<GroupBackendKind> | null = null
  const listeners = new Set<GroupStoreListener>()
  const pick = (kind: GroupBackendKind): GroupStore => deps.stores[kind] ?? deps.stores['chrome-sync']

  const resolve = async (): Promise<GroupStore> => {
    resolved ??= deps.current().then(
      kind => (active = kind),
      () => active
    )
    return pick(await resolved)
  }

  deps.watch?.(kind => {
    if (kind === active && resolved !== null) return
    active = kind
    resolved = Promise.resolve(kind)
    void Promise.all(Object.values(deps.stores).map(store => store?.listOwners().catch(() => [] as string[])))
      .then(lists => [...new Set(lists.flat().filter((x): x is string => typeof x === 'string'))].sort())
      .then(owners => {
        for (const listener of listeners) listener(owners)
      })
  })

  const forward = (kind: GroupBackendKind) => (changed: readonly string[]) => {
    if (kind !== active) return
    for (const listener of listeners) listener(changed)
  }

  /**
   * 把调用转给当前后端。每个方法显式传入调用闭包（如 s => s.load(owner)），
   * 不用方法名从对象上动态取函数——既保留类型，也避免动态方法调用的告警。
   */
  const withStore = async <T>(invoke: (store: GroupStore) => Promise<T>): Promise<T> => invoke(await resolve())

  const store: GroupStore = {
    get kind() {
      return pick(active).kind
    },
    get capabilities(): GroupStoreCapabilities {
      return pick(active).capabilities
    },
    load: owner => withStore(s => s.load(owner)),
    peek: owner => withStore(s => s.peek(owner)),
    save: (owner, state, options) => withStore(s => s.save(owner, state, options)),
    apply: (owner, ops) => withStore(s => s.apply(owner, ops)),
    moveRepos: (owner, repoIds, groupId) => withStore(s => s.moveRepos(owner, repoIds, groupId)),
    createGroup: (owner, name, parent) => withStore(s => s.createGroup(owner, name, parent)),
    renameGroup: (owner, id, name) => withStore(s => s.renameGroup(owner, id, name)),
    moveGroup: (owner, id, parent) => withStore(s => s.moveGroup(owner, id, parent)),
    deleteGroup: (owner, id) => withStore(s => s.deleteGroup(owner, id)),
    listOwners: () => withStore(s => s.listOwners()),
    exportAll: now => withStore(s => s.exportAll(now)),
    importAll: file => withStore(s => s.importAll(file)),
    clearAll: () => withStore(s => s.clearAll()),
    usage: () => withStore(s => s.usage()),
    subscribe(listener) {
      if (listeners.size === 0) {
        for (const [kind, inner] of Object.entries(deps.stores)) {
          if (inner) unsubscribers.push(inner.subscribe(forward(kind as GroupBackendKind)))
        }
      }
      listeners.add(listener)
      void resolve()
      return () => {
        listeners.delete(listener)
        if (listeners.size === 0) for (const off of unsubscribers.splice(0)) off()
      }
    },
    watchNotice(listener) {
      const offs = Object.entries(deps.stores).map(([kind, inner]) =>
        inner?.watchNotice ? inner.watchNotice(text => kind === active && listener(text)) : () => undefined
      )
      return () => offs.forEach(off => off())
    }
  }
  const unsubscribers: (() => void)[] = []
  return store
}
