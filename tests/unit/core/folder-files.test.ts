import { describe, expect, it, vi } from 'vitest'
import {
  createByteBudget,
  encodePath,
  fetchFile,
  FolderError,
  listFolder,
  MAX_DIRECTORIES,
  MAX_FILES,
  MAX_TOTAL_BYTES,
  parseTreeData,
  runPool,
  treePage,
  type FetchLike
} from '../../../src/core/folder-files'

const ORIGIN = 'https://github.com'
const OID = 'a'.repeat(40)

interface Item {
  readonly path: string
  readonly contentType: string
}

function tree(path: string, items: readonly Item[], totalCount = items.length): unknown {
  return { payload: { codeViewTreeRoute: { path, refInfo: { currentOid: OID }, tree: { items, totalCount } } } }
}

const file = (path: string): Item => ({ path, contentType: 'file' })
const directory = (path: string): Item => ({ path, contentType: 'directory' })

function json(value: unknown, status = 200): Response {
  return new Response(JSON.stringify(value), { status, headers: { 'content-type': 'application/json' } })
}

/** 假请求：按地址应答目录数据；没有配置的地址应答 404 */
function fakeTrees(trees: Readonly<Record<string, unknown>>): FetchLike & { mock: { calls: [string, RequestInit][] } } {
  return vi.fn(async (url: string) => (url in trees ? json(trees[url]) : new Response('', { status: 404 }))) as never
}

async function reason(task: Promise<unknown>): Promise<string | undefined> {
  try {
    await task
    return undefined
  } catch (error) {
    return error instanceof FolderError ? error.reason : String(error)
  }
}

describe('treePage', () => {
  it('目录页：所有者、存储库（解码）', () => {
    expect(treePage('/vuejs/core/tree/main')).toEqual({ owner: 'vuejs', repo: 'core' })
    expect(treePage('/vuejs/core/tree/main/packages/runtime-core')).toEqual({ owner: 'vuejs', repo: 'core' })
    expect(treePage('/octocat/hello%20world/tree/v1.0')).toEqual({ owner: 'octocat', repo: 'hello world' })
  })

  it.each(['/vuejs/core', '/vuejs/core/tree/', '/vuejs/core/blob/main/README.md', '/vuejs/tree/main', '/'])('%s → 不是目录页', pathname => {
    expect(treePage(pathname)).toBeUndefined()
  })
})

describe('encodePath', () => {
  it('每一段分别编码，保留 /', () => {
    expect(encodePath('docs/a b/c#d?.md')).toBe('docs/a%20b/c%23d%3F.md')
    expect(encodePath('中文/文件.txt')).toBe(`${encodeURIComponent('中文')}/${encodeURIComponent('文件.txt')}`)
  })
})

describe('parseTreeData', () => {
  it('路径去掉首尾的 /；没有总数时按条目数', () => {
    expect(parseTreeData(tree('/packages/', [file('packages/a.ts')]))).toEqual({
      path: 'packages',
      oid: OID,
      items: [{ path: 'packages/a.ts', contentType: 'file' }],
      totalCount: 1
    })
    const data = { payload: { codeViewTreeRoute: { path: '', refInfo: { currentOid: OID }, tree: { items: [] } } } }
    expect(parseTreeData(data)?.totalCount).toBe(0)
  })

  it.each([
    ['不是对象', null],
    ['没有 payload', {}],
    ['提交不是 SHA', { payload: { codeViewTreeRoute: { path: '', refInfo: { currentOid: 'main' }, tree: { items: [] } } } }],
    ['条目不是数组', { payload: { codeViewTreeRoute: { path: '', refInfo: { currentOid: OID }, tree: { items: {} } } } }],
    ['条目缺字段', tree('', [{ path: 'a' } as Item])],
    ['路径不是字符串', { payload: { codeViewTreeRoute: { path: 1, refInfo: { currentOid: OID }, tree: { items: [] } } } }]
  ])('%s → undefined', (_name, value) => {
    expect(parseTreeData(value)).toBeUndefined()
  })
})

describe('runPool', () => {
  it('同时进行的不超过上限，全部处理', async () => {
    let running = 0
    let peak = 0
    const done: number[] = []
    await runPool([1, 2, 3, 4, 5], 2, async item => {
      running += 1
      peak = Math.max(peak, running)
      await new Promise(resolve => setTimeout(resolve, 1))
      running -= 1
      done.push(item)
    })
    expect(peak).toBe(2)
    expect(done.sort()).toEqual([1, 2, 3, 4, 5])
  })

  it('任一失败时拒绝；空列表直接完成', async () => {
    await expect(runPool([1, 2], 4, async item => (item === 2 ? Promise.reject(new Error('失败')) : undefined))).rejects.toThrow('失败')
    await expect(runPool([], 4, async () => undefined)).resolves.toBeUndefined()
  })
})

describe('listFolder', () => {
  const ROOT = `${ORIGIN}/vuejs/core/tree/main/packages`
  const SUB = `${ORIGIN}/vuejs/core/tree/${OID}/`

  it('逐级列出全部文件（按路径排序），子目录按提交 SHA 请求；子模块、指向目录的符号链接跳过', async () => {
    const fetcher = fakeTrees({
      [ROOT]: tree('packages', [
        file('packages/z.ts'),
        directory('packages/sub dir'),
        { path: 'packages/vendor', contentType: 'submodule' },
        { path: 'packages/link', contentType: 'symlink_file' },
        { path: 'packages/linked-dir', contentType: 'symlink_directory' }
      ]),
      [`${SUB}packages/sub%20dir`]: tree('packages/sub dir', [file('packages/sub dir/a.ts'), directory('packages/sub dir/deep')]),
      [`${SUB}packages/sub%20dir/deep`]: tree('packages/sub dir/deep', [file('packages/sub dir/deep/b.ts')])
    })
    const result = await listFolder(ORIGIN, '/vuejs/core/tree/main/packages', fetcher, new AbortController().signal)
    expect(result.info).toEqual({ owner: 'vuejs', repo: 'core', path: 'packages', oid: OID })
    expect(result.files).toEqual(['packages/link', 'packages/sub dir/a.ts', 'packages/sub dir/deep/b.ts', 'packages/z.ts'])
    expect(fetcher.mock.calls[0]![1]).toMatchObject({ credentials: 'same-origin', headers: { Accept: 'application/json' } })
  })

  it('某级目录只给出部分条目：文件过多', async () => {
    const fetcher = fakeTrees({ [ROOT]: tree('packages', [file('packages/a.ts')], 2000) })
    expect(await reason(listFolder(ORIGIN, '/vuejs/core/tree/main/packages', fetcher, new AbortController().signal))).toBe('tooMany')
  })

  it('文件数、目录数超出上限：文件过多', async () => {
    const files = Array.from({ length: MAX_FILES + 1 }, (_, index) => file(`packages/${index}.ts`))
    expect(
      await reason(
        listFolder(ORIGIN, '/vuejs/core/tree/main/packages', fakeTrees({ [ROOT]: tree('packages', files) }), new AbortController().signal)
      )
    ).toBe('tooMany')
    const directories = Array.from({ length: MAX_DIRECTORIES }, (_, index) => directory(`packages/${index}`))
    expect(
      await reason(
        listFolder(
          ORIGIN,
          '/vuejs/core/tree/main/packages',
          fakeTrees({ [ROOT]: tree('packages', directories) }),
          new AbortController().signal
        )
      )
    ).toBe('tooMany')
  })

  it('没有文件：空文件夹', async () => {
    const fetcher = fakeTrees({ [ROOT]: tree('packages', [{ path: 'packages/vendor', contentType: 'submodule' }]) })
    expect(await reason(listFolder(ORIGIN, '/vuejs/core/tree/main/packages', fetcher, new AbortController().signal))).toBe('empty')
  })

  it('应答失败、数据不合法、不是目录页：失败', async () => {
    const signal = new AbortController().signal
    expect(await reason(listFolder(ORIGIN, '/vuejs/core/tree/main/packages', fakeTrees({}), signal))).toBe('failed')
    expect(await reason(listFolder(ORIGIN, '/vuejs/core/tree/main/packages', fakeTrees({ [ROOT]: { payload: {} } }), signal))).toBe(
      'failed'
    )
    const html: FetchLike = async () => new Response('<html></html>', { status: 200 })
    expect(await reason(listFolder(ORIGIN, '/vuejs/core/tree/main/packages', html, signal))).toBe('failed')
    expect(await reason(listFolder(ORIGIN, '/vuejs/core/blob/main/README.md', fakeTrees({}), signal))).toBe('failed')
  })

  it('取消：不再请求子目录', async () => {
    const controller = new AbortController()
    const fetcher = vi.fn(async (url: string) => {
      if (url === ROOT) {
        controller.abort()
        return json(tree('packages', [directory('packages/sub')]))
      }
      return json(tree('packages/sub', [file('packages/sub/a.ts')]))
    })
    await expect(listFolder(ORIGIN, '/vuejs/core/tree/main/packages', fetcher, controller.signal)).rejects.toThrow()
    expect(fetcher).toHaveBeenCalledOnce()
  })
})

describe('fetchFile', () => {
  const URL = `${ORIGIN}/vuejs/core/raw/${OID}/README.md`

  it('取回内容；请求带上取消信号与给定的选项', async () => {
    const fetcher = vi.fn(async () => new Response('Sample text'))
    const controller = new AbortController()
    const data = await fetchFile(fetcher, URL, { credentials: 'omit' }, controller.signal)
    expect(new TextDecoder().decode(data)).toBe('Sample text')
    expect(fetcher).toHaveBeenCalledWith(URL, { credentials: 'omit', signal: controller.signal })
  })

  it('应答失败、网络出错时重试一次；仍失败时为失败', async () => {
    const flaky = vi.fn<FetchLike>().mockRejectedValueOnce(new TypeError('Failed to fetch')).mockResolvedValueOnce(new Response('ok'))
    expect(new TextDecoder().decode(await fetchFile(flaky, URL, {}, new AbortController().signal))).toBe('ok')
    const broken = vi.fn(async () => new Response('', { status: 500 }))
    expect(await reason(fetchFile(broken, URL, {}, new AbortController().signal))).toBe('failed')
    expect(broken).toHaveBeenCalledTimes(2)
  })

  it('已取消：以 AbortError 拒绝，不再请求', async () => {
    const controller = new AbortController()
    controller.abort()
    const fetcher = vi.fn<FetchLike>()
    await expect(fetchFile(fetcher, URL, {}, controller.signal)).rejects.toMatchObject({ name: 'AbortError' })
    expect(fetcher).not.toHaveBeenCalled()
  })

  it('读取响应流时受总字节预算限制，不等待完整响应后才判断', async () => {
    const budget = createByteBudget(5)
    let arrayBufferCalled = false
    const fetcher: FetchLike = async () =>
      ({
        ok: true,
        headers: new Headers(),
        body: new ReadableStream<Uint8Array>({
          start(controller) {
            controller.enqueue(new Uint8Array([1, 2, 3]))
            controller.enqueue(new Uint8Array([4, 5, 6]))
            controller.close()
          }
        }),
        arrayBuffer: async () => {
          arrayBufferCalled = true
          return new Uint8Array([1, 2, 3, 4, 5, 6]).buffer
        }
      }) as Response
    await expect(fetchFile(fetcher, URL, {}, new AbortController().signal, budget)).rejects.toMatchObject({ reason: 'tooLarge' })
    expect(arrayBufferCalled).toBe(false)
    expect(budget.used).toBe(0)
  })

  it('并发读取共享预算，部分响应超限时释放未完成响应已预留的字节', async () => {
    const budget = createByteBudget(5)
    const stream = (values: number[]): ReadableStream<Uint8Array> =>
      new ReadableStream({
        start(controller) {
          controller.enqueue(new Uint8Array(values))
          controller.close()
        }
      })
    let index = 0
    const fetcher: FetchLike = async () =>
      ({ ok: true, headers: new Headers(), body: stream(index++ === 0 ? [1, 2, 3] : [4, 5, 6]) }) as Response
    const results = await Promise.allSettled([
      fetchFile(fetcher, URL, {}, new AbortController().signal, budget),
      fetchFile(fetcher, URL, {}, new AbortController().signal, budget)
    ])
    expect(results.filter(result => result.status === 'fulfilled')).toHaveLength(1)
    expect(results.filter(result => result.status === 'rejected')).toHaveLength(1)
    expect(budget.used).toBe(3)
  })

  it('带 Content-Length 且超过剩余预算时在读取前拒绝', async () => {
    const budget = createByteBudget(5)
    budget.reserve(4)
    const fetcher: FetchLike = async () =>
      ({
        ok: true,
        headers: new Headers({ 'content-length': '2' }),
        body: new ReadableStream<Uint8Array>({ start: controller => controller.close() })
      }) as Response
    await expect(fetchFile(fetcher, URL, {}, new AbortController().signal, budget)).rejects.toMatchObject({ reason: 'tooLarge' })
    expect(budget.used).toBe(4)
  })

  it('超过声明上限时取消响应正文，不重试', async () => {
    const cancel = vi.fn()
    const budget = createByteBudget(5)
    const fetcher = vi.fn<FetchLike>(
      async () =>
        ({
          ok: true,
          headers: new Headers({ 'content-length': '6' }),
          body: new ReadableStream<Uint8Array>({ cancel })
        }) as Response
    )
    await expect(fetchFile(fetcher, URL, {}, new AbortController().signal, budget)).rejects.toMatchObject({ reason: 'tooLarge' })
    expect(cancel).toHaveBeenCalledOnce()
    expect(fetcher).toHaveBeenCalledOnce()
    expect(budget.used).toBe(0)
  })

  it('未传共享预算时仍应用默认总大小上限', async () => {
    const cancel = vi.fn()
    const fetcher: FetchLike = async () =>
      ({
        ok: true,
        headers: new Headers({ 'content-length': String(MAX_TOTAL_BYTES + 1) }),
        body: new ReadableStream<Uint8Array>({ cancel })
      }) as Response
    await expect(fetchFile(fetcher, URL, {}, new AbortController().signal)).rejects.toMatchObject({ reason: 'tooLarge' })
    expect(cancel).toHaveBeenCalledOnce()
  })

  it.each([undefined, '1', 'invalid', '-1', '1.5'])('Content-Length=%s 不能绕过逐块预算', async declared => {
    const budget = createByteBudget(5)
    const cancel = vi.fn()
    let chunks = 0
    const fetcher = vi.fn<FetchLike>(
      async () =>
        ({
          ok: true,
          headers: new Headers(declared === undefined ? {} : { 'content-length': declared }),
          body: new ReadableStream<Uint8Array>({
            pull(controller) {
              chunks += 1
              controller.enqueue(new Uint8Array([1, 2, 3]))
            },
            cancel
          })
        }) as Response
    )
    await expect(fetchFile(fetcher, URL, {}, new AbortController().signal, budget)).rejects.toMatchObject({ reason: 'tooLarge' })
    expect(cancel).toHaveBeenCalledOnce()
    expect(fetcher).toHaveBeenCalledOnce()
    expect(chunks).toBeLessThanOrEqual(3)
    expect(budget.used).toBe(0)
  })

  it('读取正好用完预算的文件时保留字节，不把已完成文件计数释放', async () => {
    const budget = createByteBudget(5)
    const fetcher: FetchLike = async () =>
      ({
        ok: true,
        headers: new Headers({ 'content-length': '1' }),
        body: new ReadableStream<Uint8Array>({
          start(controller) {
            controller.enqueue(new Uint8Array([1, 2]))
            controller.enqueue(new Uint8Array([3, 4, 5]))
            controller.close()
          }
        })
      }) as Response
    expect(await fetchFile(fetcher, URL, {}, new AbortController().signal, budget)).toEqual(new Uint8Array([1, 2, 3, 4, 5]))
    expect(budget.used).toBe(5)
  })

  it('取消等待中的读取时立即关闭流并释放预算，不把取消误认为成功', async () => {
    const controller = new AbortController()
    const budget = createByteBudget(5)
    const cancel = vi.fn()
    const fetcher = vi.fn<FetchLike>(
      async () =>
        ({
          ok: true,
          headers: new Headers(),
          body: new ReadableStream<Uint8Array>({
            start(stream) {
              stream.enqueue(new Uint8Array([1, 2, 3]))
            },
            cancel
          })
        }) as Response
    )
    const pending = fetchFile(fetcher, URL, {}, controller.signal, budget)
    const rejected = expect(pending).rejects.toMatchObject({ name: 'AbortError' })
    await vi.waitFor(() => expect(budget.used).toBe(3))
    controller.abort()
    await rejected
    expect(cancel).toHaveBeenCalledOnce()
    expect(budget.used).toBe(0)
    expect(fetcher).toHaveBeenCalledOnce()
  })

  it('响应流出错后释放已读预算，再重试取回文件', async () => {
    const budget = createByteBudget(5)
    let reads = 0
    const fetcher = vi
      .fn<FetchLike>()
      .mockResolvedValueOnce({
        ok: true,
        headers: new Headers(),
        body: new ReadableStream<Uint8Array>({
          pull(controller) {
            if (reads++ === 0) controller.enqueue(new Uint8Array([1, 2, 3]))
            else controller.error(new TypeError('连接中断'))
          }
        })
      } as Response)
      .mockResolvedValueOnce(new Response('ok'))
    expect(new TextDecoder().decode(await fetchFile(fetcher, URL, {}, new AbortController().signal, budget))).toBe('ok')
    expect(budget.used).toBe(2)
    expect(fetcher).toHaveBeenCalledTimes(2)
  })

  it('失败响应在重试前取消正文', async () => {
    const cancel = vi.fn()
    const fetcher = vi
      .fn<FetchLike>()
      .mockResolvedValueOnce({ ok: false, body: new ReadableStream<Uint8Array>({ cancel }) } as Response)
      .mockResolvedValueOnce(new Response('ok'))
    expect(new TextDecoder().decode(await fetchFile(fetcher, URL, {}, new AbortController().signal))).toBe('ok')
    expect(cancel).toHaveBeenCalledOnce()
    expect(fetcher).toHaveBeenCalledTimes(2)
  })

  it.each(['声明超限', '读取超限', '失败响应', '读取中取消'] as const)('%s 不等待底层取消完成', async scenario => {
    const budget = createByteBudget(5)
    const controller = new AbortController()
    const cancel = vi.fn(() => new Promise<void>(() => undefined))
    const fetcher = vi.fn<FetchLike>().mockResolvedValueOnce({
      ok: scenario !== '失败响应',
      headers: new Headers(scenario === '声明超限' ? { 'content-length': '6' } : {}),
      body: new ReadableStream<Uint8Array>({
        start(stream) {
          if (scenario === '读取超限') stream.enqueue(new Uint8Array(6))
          if (scenario === '读取中取消') stream.enqueue(new Uint8Array(3))
        },
        cancel
      })
    } as Response)
    fetcher.mockResolvedValueOnce(new Response('ok'))
    const pending = fetchFile(fetcher, URL, {}, controller.signal, budget)
    if (scenario === '读取中取消') {
      const rejected = expect(pending).rejects.toMatchObject({ name: 'AbortError' })
      await vi.waitFor(() => expect(budget.used).toBe(3))
      controller.abort()
      await rejected
    } else if (scenario === '失败响应') {
      expect(new TextDecoder().decode(await pending)).toBe('ok')
    } else {
      await expect(pending).rejects.toMatchObject({ reason: 'tooLarge' })
    }
    expect(cancel).toHaveBeenCalledOnce()
    expect(budget.used).toBe(scenario === '失败响应' ? 2 : 0)
  })

  it('取回空响应前已取消，不能作为空文件成功返回', async () => {
    const controller = new AbortController()
    const fetcher = vi.fn<FetchLike>(async () => {
      controller.abort()
      return { ok: true, headers: new Headers(), body: null } as Response
    })
    await expect(fetchFile(fetcher, URL, {}, controller.signal)).rejects.toMatchObject({ name: 'AbortError' })
    expect(fetcher).toHaveBeenCalledOnce()
  })
})
