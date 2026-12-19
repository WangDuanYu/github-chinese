import type { StorageAreaLike, StorageChange, StorageChangeEvent } from '../../../src/core/groups/sync-store'

/** 与 chrome.storage.sync 相同的配额（每项、合计字节） */
export const QUOTA_BYTES_PER_ITEM = 8192
export const QUOTA_BYTES = 102_400

const bytes = (s: string): number => new TextEncoder().encode(s).length

type Listener = (changes: Record<string, StorageChange>, areaName: string) => void

/** 内存里的存储区：按 Chrome 的规则检查配额（超出时抛出与 Chrome 相同字样的错误），并派发 onChanged */
export class MemoryArea implements StorageAreaLike {
  readonly data = new Map<string, string>()
  writes = 0
  failGet = false
  constructor(
    readonly name: string,
    private readonly events: MemoryEvents,
    private readonly quota?: { readonly item: number; readonly total: number }
  ) {}

  async get(keys: string | string[] | null): Promise<Record<string, unknown>> {
    if (this.failGet) throw new Error('storage unavailable')
    const list = keys === null ? [...this.data.keys()] : typeof keys === 'string' ? [keys] : keys
    const out: Record<string, unknown> = {}
    for (const key of list) {
      const value = this.data.get(key)
      if (value !== undefined) out[key] = JSON.parse(value)
    }
    return out
  }

  async set(items: Record<string, unknown>): Promise<void> {
    const next = new Map(this.data)
    for (const [key, value] of Object.entries(items)) {
      const json = JSON.stringify(value)
      if (this.quota && bytes(key) + bytes(json) > this.quota.item) throw new Error('QUOTA_BYTES_PER_ITEM quota exceeded')
      next.set(key, json)
    }
    if (this.quota) {
      const total = [...next].reduce((n, [k, v]) => n + bytes(k) + bytes(v), 0)
      if (total > this.quota.total) throw new Error('QUOTA_BYTES quota exceeded')
    }
    const changes: Record<string, StorageChange> = {}
    for (const [key, value] of Object.entries(items)) changes[key] = { newValue: value }
    this.data.clear()
    for (const [k, v] of next) this.data.set(k, v)
    this.writes++
    this.events.emit(changes, this.name)
  }

  async remove(keys: string | string[]): Promise<void> {
    const changes: Record<string, StorageChange> = {}
    for (const key of typeof keys === 'string' ? [keys] : keys) {
      if (this.data.delete(key)) changes[key] = { newValue: undefined }
    }
    this.writes++
    if (Object.keys(changes).length > 0) this.events.emit(changes, this.name)
  }

  async getBytesInUse(keys: string | string[] | null): Promise<number> {
    const list = keys === null ? [...this.data.keys()] : typeof keys === 'string' ? [keys] : keys
    return list.reduce((n, key) => n + (this.data.has(key) ? bytes(key) + bytes(this.data.get(key)!) : 0), 0)
  }

  /** 每项的最大字节数（检查分块） */
  maxItemBytes(): number {
    return Math.max(0, ...[...this.data].map(([k, v]) => bytes(k) + bytes(v)))
  }
}

export class MemoryEvents implements StorageChangeEvent {
  private readonly listeners = new Set<Listener>()
  addListener(callback: Listener): void {
    this.listeners.add(callback)
  }
  removeListener(callback: Listener): void {
    this.listeners.delete(callback)
  }
  emit(changes: Record<string, StorageChange>, area: string): void {
    for (const l of this.listeners) l(changes, area)
  }
  get size(): number {
    return this.listeners.size
  }
}

export function memoryStorage(): { sync: MemoryArea; local: MemoryArea; events: MemoryEvents } {
  const events = new MemoryEvents()
  return {
    events,
    sync: new MemoryArea('sync', events, { item: QUOTA_BYTES_PER_ITEM, total: QUOTA_BYTES }),
    local: new MemoryArea('local', events)
  }
}

/** 顺序的分组 ID：g0000001、g0000002… */
export function sequentialIds(): () => string {
  let n = 0
  return () => `g${String(++n).padStart(7, '0')}`
}
