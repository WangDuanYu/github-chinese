import { describe, expect, it, vi } from 'vitest'
import { applyOps, EXPORT_FORMAT, type GroupOp, type OwnerGroups } from '../../../src/core/groups/model'
import { GroupStoreError } from '../../../src/core/groups/store'
import { chunkKey, decodeOwner, encodeOwner, metaKey, ownerOfKey, SYNC_ITEM_BYTES, treeKey } from '../../../src/core/groups/sync-layout'
import { cacheKey, createSyncGroupStore, toStoreError } from '../../../src/core/groups/sync-store'
import { memoryStorage, QUOTA_BYTES_PER_ITEM, sequentialIds } from './memory-storage'

function storeWith() {
  const mem = memoryStorage()
  const store = createSyncGroupStore({ sync: mem.sync, local: mem.local, onChanged: mem.events, newId: sequentialIds() })
  return { ...mem, store }
}

/** n 个存储库全部归入一个分组 */
function bigState(n: number): OwnerGroups {
  const assign: Record<string, string> = {}
  for (let i = 1; i <= n; i++) assign[String(100_000_000 + i)] = 'aaaaaaaa'
  return { groups: [{ id: 'aaaaaaaa', name: 'All' }], assign }
}

describe('sync-layout', () => {
  it('编码、解码往返；嵌套另存一项', () => {
    const state: OwnerGroups = {
      groups: [
        { id: 'aaaaaaaa', name: '客户A' },
        { id: 'bbbbbbbb', name: '前端', parent: 'aaaaaaaa' }
      ],
      assign: { '1': 'aaaaaaaa', '2': 'bbbbbbbb' }
    }
    const encoded = encodeOwner('Octo', state)
    expect(encoded.ok).toBe(true)
    if (!encoded.ok) return
    expect(Object.keys(encoded.items).sort()).toEqual([chunkKey('octo', 0), metaKey('octo'), treeKey('octo')].sort())
    expect(decodeOwner('octo', encoded.items)).toEqual(state)
  })

  it('归属按每项配额分块，每块都不超过 8 KB', () => {
    const encoded = encodeOwner('octo', bigState(3000))
    expect(encoded.ok).toBe(true)
    if (!encoded.ok) return
    expect(encoded.chunks).toBeGreaterThan(5)
    const enc = new TextEncoder()
    for (const [k, v] of Object.entries(encoded.items))
      expect(enc.encode(k).length + enc.encode(JSON.stringify(v)).length).toBeLessThanOrEqual(SYNC_ITEM_BYTES)
    expect(Object.keys(decodeOwner('octo', encoded.items).assign)).toHaveLength(3000)
  })

  it('分块过多时报错，不写入', () => {
    const encoded = encodeOwner('octo', bigState(3000), 200)
    expect(encoded.ok).toBe(false)
  })

  it('解码容忍不完整数据：缺失的分块、未知分组', () => {
    const encoded = encodeOwner('octo', bigState(2000))
    if (!encoded.ok) throw new Error('encode')
    const partial = { ...encoded.items }
    delete partial[chunkKey('octo', 1)]
    const decoded = decodeOwner('octo', partial)
    expect(Object.keys(decoded.assign).length).toBeLessThan(2000)
    expect(decodeOwner('nobody', partial)).toEqual({ groups: [], assign: {} })
  })

  it('ownerOfKey', () => {
    expect(ownerOfKey(metaKey('Octo'))).toBe('octo')
    expect(ownerOfKey(chunkKey('my-org', 12))).toBe('my-org')
    expect(ownerOfKey(treeKey('x'))).toBe('x')
    expect(ownerOfKey('settings')).toBeUndefined()
  })
})

describe('GroupStore（chrome.storage.sync 后端）', () => {
  it('新建、移动、重命名、删除，读回一致；本地缓存同步更新', async () => {
    const { store, local } = storeWith()
    const { id: client } = await store.createGroup('Octo', '客户A')
    const { id: web } = await store.createGroup('octo', 'Web', client)
    await store.moveRepos('octo', [11, 12], web)
    await store.renameGroup('octo', client, '客户 A')
    const state = await store.load('OCTO')
    expect(state.groups).toEqual([
      { id: client, name: '客户 A' },
      { id: web, name: 'Web', parent: client }
    ])
    expect(state.assign).toEqual({ '11': web, '12': web })
    expect(await store.peek('octo')).toEqual(state)
    expect(local.data.has(cacheKey('octo'))).toBe(true)

    await store.moveGroup('octo', web, null)
    await store.deleteGroup('octo', client)
    expect((await store.load('octo')).groups).toEqual([{ id: web, name: 'Web' }])
  })

  it('无效操作抛出 validation，不写入', async () => {
    const { store, sync } = storeWith()
    await store.createGroup('octo', 'A')
    const writes = sync.writes
    await expect(store.createGroup('octo', 'a')).rejects.toMatchObject({ kind: 'validation' })
    await expect(store.moveRepos('octo', [1], 'zzzzzzzz')).rejects.toBeInstanceOf(GroupStoreError)
    expect(sync.writes).toBe(writes)
  })

  it('大量存储库：写入遵守每项配额；缩小后删除多余分块', async () => {
    const { store, sync } = storeWith()
    await store.save('octo', bigState(3000))
    expect(sync.maxItemBytes()).toBeLessThanOrEqual(QUOTA_BYTES_PER_ITEM)
    const many = [...sync.data.keys()].filter(k => k.includes('assign')).length
    expect(many).toBeGreaterThan(5)
    expect(Object.keys((await store.load('octo')).assign)).toHaveLength(3000)

    await store.save('octo', bigState(10))
    expect([...sync.data.keys()].filter(k => k.includes('assign'))).toEqual([chunkKey('octo', 0)])
    // 清空后不留任何键
    await store.save('octo', { groups: [], assign: {} })
    expect([...sync.data.keys()].filter(k => k.startsWith('ghp.grp.'))).toEqual([])
  })

  it('去掉嵌套后删除嵌套项', async () => {
    const { store, sync } = storeWith()
    const { id: a } = await store.createGroup('octo', 'A')
    const { id: b } = await store.createGroup('octo', 'B', a)
    expect(sync.data.has(treeKey('octo'))).toBe(true)
    await store.moveGroup('octo', b, null)
    expect(sync.data.has(treeKey('octo'))).toBe(false)
  })

  it('同步区读取失败时用本地缓存', async () => {
    const { store, sync } = storeWith()
    await store.createGroup('octo', 'A')
    sync.failGet = true
    expect((await store.load('octo')).groups.map(g => g.name)).toEqual(['A'])
    expect((await store.load('other')).groups).toEqual([])
  })

  it('同步区配额错误转换为 quota / rate_limited', () => {
    expect(toStoreError(new Error('QUOTA_BYTES quota exceeded')).kind).toBe('quota')
    expect(toStoreError(new Error('This request exceeds the MAX_WRITE_OPERATIONS_PER_MINUTE quota.')).kind).toBe('rate_limited')
    expect(toStoreError(new Error('boom')).kind).toBe('storage')
  })

  it('总配额用尽时抛出 quota', async () => {
    const { store } = storeWith()
    // 每个所有者约 3000 条归属（约 60 KB），两个就超过 100 KB
    await store.save('one', bigState(3000))
    await expect(store.save('two', bigState(3000))).rejects.toMatchObject({ kind: 'quota' })
  })

  it('撤销：expect 与当前值不同则 conflict', async () => {
    const { store } = storeWith()
    const { state: before } = await store.createGroup('octo', 'A')
    const after = await store.createGroup('octo', 'B')
    // 正常撤销
    await expect(store.save('octo', before, { expect: after.state })).resolves.toEqual(before)
    // 期间在别处改过：拒绝
    await store.createGroup('octo', 'C')
    await expect(store.save('octo', after.state, { expect: before })).rejects.toMatchObject({ kind: 'conflict' })
  })

  it('并发修改依次执行，不丢失', async () => {
    const { store } = storeWith()
    const { id } = await store.createGroup('octo', 'A')
    await Promise.all(Array.from({ length: 20 }, (_, i) => store.moveRepos('octo', [i + 1], id)))
    expect(Object.keys((await store.load('octo')).assign)).toHaveLength(20)
  })

  it('apply 与 applyOps 结果相同', async () => {
    const { store } = storeWith()
    const ops: GroupOp[] = [
      { op: 'create', id: 'aaaaaaaa', name: 'A' },
      { op: 'create', id: 'bbbbbbbb', name: 'B', parent: 'aaaaaaaa' },
      { op: 'assign', repoIds: [1, 2, 3], groupId: 'bbbbbbbb' },
      { op: 'merge', id: 'bbbbbbbb', into: 'aaaaaaaa' }
    ]
    const expected = applyOps({ groups: [], assign: {} }, ops)
    expect(await store.apply('octo', ops)).toEqual(expected.ok ? expected.state : null)
  })

  it('导出、导入往返；导入只替换文件中的所有者', async () => {
    const src = storeWith()
    await src.store.createGroup('octo', 'A')
    await src.store.createGroup('my-org', 'B')
    const file = await src.store.exportAll(new Date('2026-01-02T00:00:00Z'))
    expect(file).toMatchObject({ format: EXPORT_FORMAT, version: 2, exportedAt: '2026-01-02T00:00:00.000Z' })
    expect(Object.keys(file.owners).sort()).toEqual(['my-org', 'octo'])

    const dst = storeWith()
    await dst.store.createGroup('keep', 'K')
    await dst.store.createGroup('octo', 'Old')
    expect(await dst.store.importAll(JSON.parse(JSON.stringify(file)))).toEqual({ owners: 2, groups: 2, repositories: 0 })
    expect((await dst.store.load('octo')).groups.map(g => g.name)).toEqual(['A'])
    expect((await dst.store.load('keep')).groups.map(g => g.name)).toEqual(['K'])
    expect(await dst.store.listOwners()).toEqual(['keep', 'my-org', 'octo'])
    await expect(dst.store.importAll({ format: 'nope' })).rejects.toMatchObject({ kind: 'validation' })
  })

  it('用量与全部删除（不动其他数据）', async () => {
    const { store, sync, local } = storeWith()
    await sync.set({ settings: { enabled: true } })
    const { id } = await store.createGroup('octo', 'A')
    await store.moveRepos('octo', [1, 2], id)
    const usage = await store.usage()
    expect(usage).toMatchObject({ owners: 1, groups: 1, repositories: 2, quotaBytes: 102_400 })
    expect(usage.bytes).toBeGreaterThan(0)
    expect(await store.clearAll()).toBe(1)
    expect([...sync.data.keys()]).toEqual(['settings'])
    expect([...local.data.keys()]).toEqual([])
  })

  it('subscribe：只通知分组键所属的所有者；取消后不再通知', async () => {
    const { store, sync, events } = storeWith()
    const listener = vi.fn()
    const off = store.subscribe(listener)
    await store.createGroup('Octo', 'A')
    expect(listener).toHaveBeenLastCalledWith(['octo'])
    listener.mockClear()
    await sync.set({ settings: {} })
    expect(listener).not.toHaveBeenCalled()
    off()
    expect(events.size).toBe(0)
  })
})
