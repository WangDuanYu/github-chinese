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

  const call =
    <K extends keyof GroupStore>(name: K) =>
    async (...args: unknown[]): Promise<unknown> => {
      const store = await resolve()
      return (store[name] as (...a: unknown[]) => unknown)(...args)
    }

  const store: GroupStore = {
    get kind() {
      return pick(active).kind
    },
    get capabilities(): GroupStoreCapabilities {
      return pick(active).capabilities
    },
    load: call('load') as GroupStore['load'],
    peek: call('peek') as GroupStore['peek'],
    save: call('save') as GroupStore['save'],
    apply: call('apply') as GroupStore['apply'],
    moveRepos: call('moveRepos') as GroupStore['moveRepos'],
    createGroup: call('createGroup') as GroupStore['createGroup'],
    renameGroup: call('renameGroup') as GroupStore['renameGroup'],
    moveGroup: call('moveGroup') as GroupStore['moveGroup'],
    deleteGroup: call('deleteGroup') as GroupStore['deleteGroup'],
    listOwners: call('listOwners') as GroupStore['listOwners'],
    exportAll: call('exportAll') as GroupStore['exportAll'],
    importAll: call('importAll') as GroupStore['importAll'],
    clearAll: call('clearAll') as GroupStore['clearAll'],
    usage: call('usage') as GroupStore['usage'],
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
