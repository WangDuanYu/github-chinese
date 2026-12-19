// @vitest-environment node
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { expect, it } from 'vitest'

it('重叠的路径通配符在独立进程时限内完成，不阻塞页面', { timeout: 15_000 }, () => {
  const source = `
    const { fakeBrowser } = await import('wxt/testing/fake-browser')
    globalThis.chrome = fakeBrowser
    const { matchesPathPattern } = await import(${JSON.stringify(new URL('../../../src/shared/settings.ts', import.meta.url).href)})
    for (const wildcard of ['*', '**']) {
      const pattern = '/' + (wildcard + 'a').repeat(12) + wildcard + 'b'
      if (matchesPathPattern('/' + 'a'.repeat(80), [pattern])) throw new Error('Unexpected match')
      if (!matchesPathPattern('/' + 'a'.repeat(80) + 'b', [pattern])) throw new Error('Expected match')
    }
    process.stdout.write('matched safely')
  `
  const result = spawnSync(process.execPath, ['--import', 'tsx', '--input-type=module', '-e', source], {
    cwd: fileURLToPath(new URL('../../../', import.meta.url)),
    encoding: 'utf8',
    timeout: 10_000
  })
  expect(result.error, result.stderr).toBeUndefined()
  expect(result.status, result.stderr).toBe(0)
  expect(result.stdout).toBe('matched safely')
})
