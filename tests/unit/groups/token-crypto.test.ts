import { fakeBrowser } from 'wxt/testing/fake-browser'
import { handleRepoRequest } from '../../../src/core/groups/background'
import { getGroupsStorage, githubLoginItem, normalizeGithubLogin, rememberGithubLogin } from '../../../src/core/groups/config'
import { isRepoRequest } from '../../../src/core/groups/messages'
import { COMMIT_MESSAGE_TOKEN_DELETE, COMMIT_MESSAGE_TOKEN_SAVE, createRepoSyncEngine } from '../../../src/core/groups/repo-sync'
import type { StorageAreaLike } from '../../../src/core/groups/sync-store'
import {
  base64ToBytes,
  checkPassphrase,
  decryptToken,
  encryptToken,
  parseTokenFile,
  PASSPHRASE_MIN_LENGTH,
  PASSPHRASE_MIN_LENGTH_COMPLEX,
  serializeTokenFile,
  TOKEN_FILE_FORMAT,
  TOKEN_ITERATIONS,
  TokenCryptoError,
  tokenFilePath,
  tokenFingerprint,
  validateTokenFile,
  type EncryptedTokenFile
} from '../../../src/core/groups/token-crypto'
import { FakeGitHub } from './fake-github'

const TOKEN = `github_pat_${'s'.repeat(82)}`
const PASS = 'correct horse battery staple'
const REPO = 'octo/github-groups-config'
const SETTINGS = { repo: REPO, path: 'groups.json', branch: 'main' }

/** 不经口令规则直接加密（模拟旧版或别处写的文件），算法与 encryptToken 相同 */
async function encryptWithRawPassphrase(token: string, passphrase: string): Promise<EncryptedTokenFile> {
  const enc = new TextEncoder()
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const material = await crypto.subtle.importKey('raw', enc.encode(passphrase.normalize('NFC')), 'PBKDF2', false, ['deriveKey'])
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: TOKEN_ITERATIONS },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt']
  )
  const sealed = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: enc.encode(`${TOKEN_FILE_FORMAT}:v1`), tagLength: 128 },
    key,
    enc.encode(token)
  )
  const b64 = (bytes: Uint8Array): string => btoa(String.fromCharCode(...bytes))
  return {
    format: TOKEN_FILE_FORMAT,
    version: 1,
    kdf: 'PBKDF2-SHA256',
    iterations: TOKEN_ITERATIONS,
    cipher: 'AES-GCM-256',
    salt: b64(salt),
    iv: b64(iv),
    ciphertext: b64(new Uint8Array(sealed)),
    savedAt: '2026-11-28T00:00:00.000Z'
  }
}

async function rejection(promise: Promise<unknown>): Promise<TokenCryptoError> {
  try {
    await promise
  } catch (error) {
    expect(error).toBeInstanceOf(TokenCryptoError)
    return error as TokenCryptoError
  }
  throw new Error('expected a rejection')
}

describe('令牌加密：口令与文件', () => {
  let file: EncryptedTokenFile
  beforeAll(async () => {
    file = await encryptToken(TOKEN, PASS, { now: new Date(Date.UTC(2026, 10, 28)) })
  })

  it('往返：同一口令解出同一令牌（经序列化、解析）', async () => {
    expect(await decryptToken(parseTokenFile(serializeTokenFile(file)), PASS)).toBe(TOKEN)
  })

  it('口令不对：wrong_passphrase', async () => {
    expect((await rejection(decryptToken(file, `${PASS}!`))).kind).toBe('wrong_passphrase')
  })

  it('密文、IV、盐被改动：解不开（GCM 认证）', async () => {
    const bytes = base64ToBytes(file.ciphertext)
    bytes[0] = (bytes[0] ?? 0) ^ 1
    const tampered = { ...file, ciphertext: btoa(String.fromCharCode(...bytes)) }
    expect((await rejection(decryptToken(tampered, PASS))).kind).toBe('wrong_passphrase')
  })

  it('文件格式：参数、base64 字段长度，没有令牌明文', () => {
    const text = serializeTokenFile(file)
    const json = JSON.parse(text) as Record<string, unknown>
    expect(json).toMatchObject({ format: TOKEN_FILE_FORMAT, version: 1, kdf: 'PBKDF2-SHA256', cipher: 'AES-GCM-256' })
    expect(json.iterations).toBeGreaterThanOrEqual(600_000)
    expect(json.iterations).toBe(TOKEN_ITERATIONS)
    expect(base64ToBytes(json.salt as string)).toHaveLength(16)
    expect(base64ToBytes(json.iv as string)).toHaveLength(12)
    // 明文长度 + 16 字节 GCM 标签
    expect(base64ToBytes(json.ciphertext as string)).toHaveLength(TOKEN.length + 16)
    expect(Object.keys(json)).toEqual(['format', 'version', 'note', 'kdf', 'iterations', 'cipher', 'salt', 'iv', 'ciphertext', 'savedAt'])
    expect(text).not.toContain(TOKEN)
    expect(text).not.toContain('sssssss')
    expect(text.endsWith('}\n')).toBe(true)
  })

  it('每次加密用新的盐与 IV', async () => {
    const other = await encryptToken(TOKEN, PASS)
    expect(other.salt).not.toBe(file.salt)
    expect(other.iv).not.toBe(file.iv)
    expect(other.ciphertext).not.toBe(file.ciphertext)
  })

  it('口令满足其一即可：至少 12 个字符；或至少 9 个字符且同时含大写、小写、数字、符号（按字符计）', async () => {
    expect(PASSPHRASE_MIN_LENGTH).toBe(12)
    expect(PASSPHRASE_MIN_LENGTH_COMPLEX).toBe(9)
    // ① 12 个字符起，类别不限
    expect(checkPassphrase('a'.repeat(12))).toBeNull()
    expect(checkPassphrase('一二三四五六七八九十一二')).toBeNull()
    // ② 9–11 个字符：四类齐全才行
    expect(checkPassphrase('Kx7#mQ2!v')).toBeNull()
    expect(checkPassphrase('Kx7 mQ2vP!x')).toBeNull()
    expect(checkPassphrase('Kx7mQ2vPa')).toEqual({ kind: 'too_simple', missing: ['symbol'] })
    expect(checkPassphrase('abcdefgh1')).toEqual({ kind: 'too_simple', missing: ['upper', 'symbol'] })
    expect(checkPassphrase('a'.repeat(11))).toEqual({ kind: 'too_simple', missing: ['upper', 'digit', 'symbol'] })
    // 空格不算符号；全角符号、标点算
    expect(checkPassphrase('Kx7 mQ2vPa')).toEqual({ kind: 'too_simple', missing: ['symbol'] })
    expect(checkPassphrase('Kx7。mQ2vPa')).toBeNull()
    // 少于 9 个字符：四类齐全也不行
    expect(checkPassphrase('Kx7#mQ2!')).toEqual({ kind: 'too_short' })
    // 汉字不分大小写，按字符计：8 个汉字不够
    expect(checkPassphrase('一二三四五六七八')).toEqual({ kind: 'too_short' })
    expect((await rejection(encryptToken(TOKEN, 'short'))).kind).toBe('weak_passphrase')
    expect((await rejection(encryptToken(TOKEN, 'Kx7mQ2vPa'))).kind).toBe('weak_passphrase')
    // 9 位四类齐全的口令可以加密，也能解开
    expect(await decryptToken(await encryptToken(TOKEN, 'Kx7#mQ2!v'), 'Kx7#mQ2!v')).toBe(TOKEN)
  })

  it('解锁不检查口令规则：按别的规则加密的文件，短口令照样能解开', async () => {
    const file = await encryptWithRawPassphrase(TOKEN, 'short')
    expect(await decryptToken(file, 'short')).toBe(TOKEN)
  })

  it('口令按 NFC 规范化：组合字符与预组字符同一口令', async () => {
    const composed = 'café café café'
    const decomposed = composed.normalize('NFD')
    const enc = await encryptToken(TOKEN, composed)
    expect(await decryptToken(enc, decomposed)).toBe(TOKEN)
  })

  it('无效文件：JSON 错误、格式、版本、算法、迭代次数过低、base64 不对都拒绝', () => {
    const bad = (value: unknown): string => {
      try {
        validateTokenFile(value)
      } catch (error) {
        return (error as TokenCryptoError).kind
      }
      return 'ok'
    }
    expect(() => parseTokenFile('{oops')).toThrow(TokenCryptoError)
    expect(bad(null)).toBe('invalid_file')
    expect(bad([])).toBe('invalid_file')
    expect(bad({ ...file, format: 'x' })).toBe('invalid_file')
    expect(bad({ ...file, version: 2 })).toBe('invalid_file')
    expect(bad({ ...file, kdf: 'scrypt' })).toBe('invalid_file')
    expect(bad({ ...file, cipher: 'AES-CBC' })).toBe('invalid_file')
    expect(bad({ ...file, iterations: 1000 })).toBe('invalid_file')
    expect(bad({ ...file, iterations: 600_000.5 })).toBe('invalid_file')
    expect(bad({ ...file, iterations: 1e9 })).toBe('invalid_file')
    expect(bad({ ...file, iv: 'not base64!' })).toBe('invalid_file')
    expect(bad({ ...file, iv: btoa('x'.repeat(16)) })).toBe('invalid_file')
    expect(bad({ ...file, salt: btoa('x') })).toBe('invalid_file')
    expect(bad({ ...file, ciphertext: btoa('x') })).toBe('invalid_file')
    expect(bad(file)).toBe('ok')
  })

  it('文件路径：与分组文件同目录', () => {
    expect(tokenFilePath('groups.json')).toBe('token.enc.json')
    expect(tokenFilePath('config/groups.json')).toBe('config/token.enc.json')
  })

  it('指纹：同一令牌相同，不同令牌不同，不含令牌', async () => {
    const a = await tokenFingerprint(TOKEN)
    expect(a).toMatch(/^[0-9a-f]{64}$/)
    expect(await tokenFingerprint(TOKEN)).toBe(a)
    expect(await tokenFingerprint(`${TOKEN}x`)).not.toBe(a)
  })
})

describe('后台：配置仓库中的加密令牌文件', () => {
  function setup(token = TOKEN) {
    fakeBrowser.reset()
    const gh = new FakeGitHub()
    gh.addRepo(REPO, { writers: new Set([TOKEN]) })
    gh.logins.set(TOKEN, 'octo')
    const engine = createRepoSyncEngine({
      local: fakeBrowser.storage.local as unknown as StorageAreaLike,
      fetch: gh.fetch,
      token: async () => token,
      settings: getGroupsStorage
    })
    return { gh, engine }
  }

  it('写入：新建 token.enc.json，提交信息「groups: 保存加密令牌」；再次写入带 sha 覆盖；groups.json 不动', async () => {
    const { gh, engine } = setup()
    const text = serializeTokenFile(await encryptToken(TOKEN, PASS))
    const first = await engine.writeTokenFile(SETTINGS, text)
    expect(first.ok).toBe(true)
    expect(gh.getFile(REPO, 'token.enc.json')?.text).toBe(text)
    expect(gh.commits.at(-1)?.message).toBe(COMMIT_MESSAGE_TOKEN_SAVE)
    const again = serializeTokenFile(await encryptToken(TOKEN, PASS))
    const second = await engine.writeTokenFile(SETTINGS, again)
    expect(second.ok && second.data.sha).toBe(gh.getFile(REPO, 'token.enc.json')?.sha)
    expect(gh.getFile(REPO)).toBeUndefined()
    // 远端从来没收到过令牌明文（Authorization 头除外）
    for (const call of gh.calls) expect(JSON.stringify(call.body ?? {})).not.toContain(TOKEN)
  })

  it('读取：公开仓库匿名可读；读出密文与 sha，只读', async () => {
    const { gh } = setup()
    const text = serializeTokenFile(await encryptToken(TOKEN, PASS))
    gh.setFile(REPO, text, 'token.enc.json')
    // 同一个 FakeGitHub，换一个不带令牌的引擎
    const engine = createRepoSyncEngine({
      local: fakeBrowser.storage.local as unknown as StorageAreaLike,
      fetch: gh.fetch,
      token: async () => '',
      settings: getGroupsStorage
    })
    const result = await engine.readTokenFile(SETTINGS)
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.data).toMatchObject({ repo: REPO, path: 'token.enc.json', exists: true, text, readOnly: true, canWrite: false })
    expect(gh.calls.every(c => !c.headers.Authorization)).toBe(true)
  })

  it('读取：没有令牌、仓库栏留空时用页面上看到的登录名（<登录名>/github-groups-config）；没看到过时报 no_repo', async () => {
    const { gh } = setup()
    const text = serializeTokenFile(await encryptToken(TOKEN, PASS))
    gh.setFile(REPO, text, 'token.enc.json')
    const anonymous = (seenLogin?: () => Promise<string>) =>
      createRepoSyncEngine({
        local: fakeBrowser.storage.local as unknown as StorageAreaLike,
        fetch: gh.fetch,
        token: async () => '',
        settings: getGroupsStorage,
        ...(seenLogin ? { seenLogin } : {})
      })
    const seen = await anonymous(async () => 'octo').readTokenFile({ ...SETTINGS, repo: '' })
    expect(seen.ok && seen.data).toMatchObject({ repo: REPO, exists: true, text })
    const unknown = await anonymous(async () => '').readTokenFile({ ...SETTINGS, repo: '' })
    expect(!unknown.ok && unknown.error.kind).toBe('no_repo')
    const none = await anonymous().readTokenFile({ ...SETTINGS, repo: '' })
    expect(!none.ok && none.error.kind).toBe('no_repo')
    const bad = await anonymous(async () => 'not a login').readTokenFile({ ...SETTINGS, repo: '' })
    expect(!bad.ok && bad.error.kind).toBe('no_repo')
  })

  it('页面登录名：只记合法登录名，未登录（null）不清除上次的', async () => {
    await rememberGithubLogin('octo')
    expect(await githubLoginItem.getValue()).toBe('octo')
    await rememberGithubLogin(null)
    await rememberGithubLogin('bad name')
    expect(await githubLoginItem.getValue()).toBe('octo')
    await rememberGithubLogin(' hubot ')
    expect(await githubLoginItem.getValue()).toBe('hubot')
    expect(normalizeGithubLogin('-x')).toBe('')
  })

  it('读取：文件不存在；有令牌时报告可写', async () => {
    const { engine } = setup()
    const result = await engine.readTokenFile({ ...SETTINGS, path: 'cfg/groups.json' })
    expect(result.ok && result.data).toMatchObject({ exists: false, text: null, sha: null, canWrite: true, path: 'cfg/token.enc.json' })
  })

  it('拒绝：无效文件、含令牌明文、没有令牌、无写权限、路径与分组文件相同', async () => {
    const { engine } = setup()
    const invalid = await engine.writeTokenFile(SETTINGS, '{"token":"x"}')
    expect(!invalid.ok && invalid.error.kind).toBe('validation')
    const good = JSON.parse(serializeTokenFile(await encryptToken(TOKEN, PASS))) as Record<string, unknown>
    const leaking = await engine.writeTokenFile(SETTINGS, JSON.stringify({ ...good, savedAt: TOKEN }))
    expect(!leaking.ok && leaking.error.kind).toBe('validation')
    const same = await engine.writeTokenFile({ ...SETTINGS, path: 'token.enc.json' }, JSON.stringify(good))
    expect(!same.ok && same.error.message).toContain('token.enc.json')

    const anon = setup('').engine
    const noToken = await anon.writeTokenFile(SETTINGS, JSON.stringify(good))
    expect(!noToken.ok && noToken.error.kind).toBe('no_token')

    const other = `github_pat_${'r'.repeat(82)}`
    const ro = setup(other)
    ro.gh.logins.set(other, 'octo')
    const forbidden = await ro.engine.writeTokenFile(SETTINGS, JSON.stringify(good))
    expect(!forbidden.ok && forbidden.error.kind).toBe('forbidden')
  })

  it('删除：提交信息「groups: 删除加密令牌」；不存在时也成功', async () => {
    const { gh, engine } = setup()
    gh.setFile(REPO, serializeTokenFile(await encryptToken(TOKEN, PASS)), 'token.enc.json')
    const result = await engine.deleteTokenFile(SETTINGS)
    expect(result.ok).toBe(true)
    expect(gh.getFile(REPO, 'token.enc.json')).toBeUndefined()
    expect(gh.commits.at(-1)?.message).toBe(COMMIT_MESSAGE_TOKEN_DELETE)
    const again = await engine.deleteTokenFile(SETTINGS)
    expect(again.ok).toBe(true)
    expect(gh.calls.filter(c => c.method === 'DELETE')).toHaveLength(1)
  })

  it('消息：校验动作与参数；后台按设置写法转换', async () => {
    expect(isRepoRequest({ type: 'ghp:groups-repo', action: 'token-read', settings: SETTINGS })).toBe(true)
    expect(isRepoRequest({ type: 'ghp:groups-repo', action: 'token-write', settings: SETTINGS })).toBe(false)
    expect(isRepoRequest({ type: 'ghp:groups-repo', action: 'token-write', settings: SETTINGS, text: 'x'.repeat(20000) })).toBe(false)
    const { engine } = setup()
    const bad = await handleRepoRequest(engine, {
      type: 'ghp:groups-repo',
      action: 'token-read',
      settings: { ...SETTINGS, branch: 'a..b' }
    })
    expect(bad.ok).toBe(false)
    const ok = await handleRepoRequest(engine, {
      type: 'ghp:groups-repo',
      action: 'token-read',
      settings: { ...SETTINGS, repo: `https://github.com/${REPO}` }
    })
    expect(ok.ok).toBe(true)
  })
})
