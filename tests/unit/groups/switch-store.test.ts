import type { GroupBackendKind } from '../../../src/core/groups/store'
import { createSwitchingStore } from '../../../src/core/groups/switch-store'
import { createSyncGroupStore } from '../../../src/core/groups/sync-store'
import { createRepoGroupStore } from '../../../src/core/groups/repo-store'
import { memoryStorage, sequentialIds } from './memory-storage'

describe('按设置切换后端的 GroupStore', () => {
  it('调用转给当前后端；切换时通知订阅者，之后只转发当前后端的变化', async () => {
    const mem = memoryStorage()
    const sync = createSyncGroupStore({ sync: mem.sync, local: mem.local, onChanged: mem.events, newId: sequentialIds() })
    const kicks: number[] = []
    const repo = createRepoGroupStore({
      local: mem.local,
      onChanged: mem.events,
      client: { kick: () => kicks.push(1), pull: () => undefined, clearAll: async () => 0 },
      newId: sequentialIds()
    })
    let current: GroupBackendKind = 'chrome-sync'
    let notify: ((kind: GroupBackendKind) => void) | undefined
    const store = createSwitchingStore({
      stores: { 'chrome-sync': sync, 'config-repo': repo },
      current: async () => current,
      watch: cb => {
        notify = cb
        return () => undefined
      }
    })
    const seen: string[][] = []
    store.subscribe(owners => seen.push([...owners]))
    await store.createGroup('octo', '同步')
    expect(store.kind).toBe('chrome-sync')
    expect((await sync.load('octo')).groups.map(g => g.name)).toEqual(['同步'])
    current = 'config-repo'
    notify?.('config-repo')
    expect(store.kind).toBe('config-repo')
    await new Promise(resolve => setTimeout(resolve, 0))
    expect(seen.at(-1)).toEqual(['octo'])
    seen.length = 0
    await store.createGroup('hubot', '仓库')
    expect(kicks).toHaveLength(1)
    expect(await repo.listOwners()).toEqual(['hubot'])
    expect(seen).toEqual([['hubot']])
    await sync.createGroup('octo', '另一个')
    expect(seen).toEqual([['hubot']])
  })
})
