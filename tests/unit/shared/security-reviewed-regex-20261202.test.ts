// @vitest-environment node
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const ROOT = fileURLToPath(new URL('../../../', import.meta.url))

/** 正则若回归为灾难回溯，父测试进程仍能在时限后结束子进程。 */
function isolatedCheck(body: string): void {
  const source = `
    const { fakeBrowser } = await import('wxt/testing/fake-browser')
    globalThis.chrome = fakeBrowser
    ${body}
    process.stdout.write('reviewed regex verified')
  `
  const result = spawnSync(process.execPath, ['--import', 'tsx', '--input-type=module', '-e', source], {
    cwd: ROOT,
    encoding: 'utf8',
    timeout: 10_000
  })
  expect(result.error, result.stderr).toBeUndefined()
  expect(result.status, result.stderr).toBe(0)
  expect(result.stdout).toBe('reviewed regex verified')
}

describe('已审核的固定正则长输入边界', { timeout: 15_000 }, () => {
  it('企业版主机名的点与标签互斥，长匹配与长失配输入均可完成', () => {
    isolatedCheck(`
      const { normalizeEnterpriseHost } = await import(${JSON.stringify(new URL('../../../src/shared/enterprise.ts', import.meta.url).href)})
      for (const size of [2_000, 8_000, 32_000, 100_000]) {
        const host = 'a.'.repeat(size) + 'a'
        if (normalizeEnterpriseHost(host) !== host) throw new Error('Valid host was rejected')
        if (normalizeEnterpriseHost(host + '!') !== undefined) throw new Error('Invalid host was accepted')
      }
    `)
  })

  it('Markdown分隔线的标记与空格互斥，两处调用的长匹配与长失配输入均可完成', () => {
    isolatedCheck(`
      const { parseMarkdown } = await import(${JSON.stringify(new URL('../../../src/shared/release-notes.ts', import.meta.url).href)})
      for (const size of [2_000, 8_000, 32_000, 100_000]) {
        // 连续三个标记开头，避免失配文本被解析成嵌套列表，单独覆盖分隔线判断。
        const line = '---' + ' -'.repeat(size)
        if (parseMarkdown(line).length !== 0) throw new Error('Horizontal rule was not recognized')
        const separated = parseMarkdown(['before', line, 'after'].join(String.fromCharCode(10)))
        if (separated.length !== 2 || separated.some(block => block.type !== 'paragraph')) {
          throw new Error('Horizontal rule did not end the preceding paragraph')
        }
        for (const text of [line + 'x', ['before', line + 'x'].join(String.fromCharCode(10))]) {
          const blocks = parseMarkdown(text)
          if (blocks.length !== 1 || blocks[0].type !== 'paragraph') throw new Error('Invalid rule was accepted')
        }
      }
    `)
  })
})
