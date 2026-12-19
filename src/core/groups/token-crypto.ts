/**
 * 令牌的加密备份（配置仓库中的 token.enc.json）：在新浏览器上只需输入口令即可取回分组用的令牌。
 *
 * - 口令 → 密钥：PBKDF2-SHA256（至少 600000 次迭代，16 字节随机盐）→ AES-GCM-256；
 * - 每次加密用新的 12 字节随机 IV；附加数据（AAD）绑定格式名与版本，防止拼接别的密文；
 * - 文件里只有盐、IV、密文（base64）与参数，没有令牌明文，也没有令牌的哈希；
 * - 口令不保存、不发给后台，只在设置页内存中用于这一次操作；
 * - 配置仓库通常是公开的：任何人都能下载这个文件离线猜口令，所以保存时口令须满足其一：至少 12 个字符；
 *   或至少 9 个字符且同时含大写字母、小写字母、数字、符号。界面上提示用长口令、短口令要随机。
 *   只在加密（保存）时检查，解密（解锁）不检查，按旧规则设的口令照样能解锁。
 * 全部用 WebCrypto（设置页与测试环境都有 crypto.subtle）
 */

export const TOKEN_FILE_NAME = 'token.enc.json'
export const TOKEN_FILE_FORMAT = 'github-plus-groups-token'
export const TOKEN_FILE_VERSION = 1
export const TOKEN_KDF = 'PBKDF2-SHA256'
export const TOKEN_CIPHER = 'AES-GCM-256'
/** OWASP 2023 对 PBKDF2-HMAC-SHA256 的建议值 */
export const TOKEN_ITERATIONS = 600_000
/** 读取别处写的文件时接受的迭代次数上限（防止恶意文件让设置页卡死） */
export const TOKEN_MAX_ITERATIONS = 10_000_000
export const PASSPHRASE_MIN_LENGTH = 12
/** 同时含大写字母、小写字母、数字、符号四类时允许的最短长度 */
export const PASSPHRASE_MIN_LENGTH_COMPLEX = 9
const SALT_BYTES = 16
const IV_BYTES = 12
const AAD = `${TOKEN_FILE_FORMAT}:v${TOKEN_FILE_VERSION}`
const NOTE =
  'Encrypted GitHub token for GitHub Plus repository groups (AES-GCM-256, key from PBKDF2-SHA256). Useless without the passphrase.'

export interface EncryptedTokenFile {
  readonly format: typeof TOKEN_FILE_FORMAT
  readonly version: typeof TOKEN_FILE_VERSION
  readonly kdf: typeof TOKEN_KDF
  readonly iterations: number
  readonly cipher: typeof TOKEN_CIPHER
  /** base64 */
  readonly salt: string
  /** base64 */
  readonly iv: string
  /** base64（密文 + 16 字节 GCM 标签） */
  readonly ciphertext: string
  readonly savedAt: string
}

export type TokenCryptoErrorKind = 'invalid_file' | 'wrong_passphrase' | 'weak_passphrase' | 'invalid_token'

export class TokenCryptoError extends Error {
  readonly kind: TokenCryptoErrorKind
  constructor(kind: TokenCryptoErrorKind, message: string) {
    super(message)
    this.name = 'TokenCryptoError'
    this.kind = kind
  }
}

/** 与分组文件同目录的 token.enc.json */
export function tokenFilePath(groupsPath: string): string {
  const slash = groupsPath.lastIndexOf('/')
  return slash < 0 ? TOKEN_FILE_NAME : `${groupsPath.slice(0, slash + 1)}${TOKEN_FILE_NAME}`
}

/** 口令长度按字符（码点）计；NFC 规范化，不同输入法、系统输入的同一口令得到同一密钥 */
export function normalizePassphrase(passphrase: string): string {
  return passphrase.normalize('NFC')
}

export function passphraseLength(passphrase: string): number {
  return [...normalizePassphrase(passphrase)].length
}

/** 字符类别：大写字母、小写字母、数字、符号（除字母、数字、空白以外的字符；汉字等无大小写的字母不算任何一类） */
export type PassphraseClass = 'upper' | 'lower' | 'digit' | 'symbol'
export const PASSPHRASE_CLASSES: readonly PassphraseClass[] = ['upper', 'lower', 'digit', 'symbol']

/** 口令含有的字符类别（按 NFC 规范化后的口令） */
export function passphraseClasses(passphrase: string): Set<PassphraseClass> {
  const text = normalizePassphrase(passphrase)
  const found = new Set<PassphraseClass>()
  if (/\p{Lu}/u.test(text)) found.add('upper')
  if (/\p{Ll}/u.test(text)) found.add('lower')
  if (/\p{Nd}/u.test(text)) found.add('digit')
  if (/[^\p{L}\p{N}\p{White_Space}]/u.test(text)) found.add('symbol')
  return found
}

/** 口令不合规时的原因：too_short（少于 9 个字符），too_simple（9–11 个字符但缺某些类别，missing 为缺的类别） */
export type PassphraseProblem =
  { readonly kind: 'too_short' } | { readonly kind: 'too_simple'; readonly missing: readonly PassphraseClass[] }

/**
 * 保存时的口令规则，满足其一即可：① 至少 12 个字符；② 至少 9 个字符且同时含大写字母、小写字母、数字、符号。
 * 合规时为 null。只用于加密，解密不检查
 */
export function checkPassphrase(passphrase: string): PassphraseProblem | null {
  const length = passphraseLength(passphrase)
  if (length >= PASSPHRASE_MIN_LENGTH) return null
  if (length < PASSPHRASE_MIN_LENGTH_COMPLEX) return { kind: 'too_short' }
  const found = passphraseClasses(passphrase)
  const missing = PASSPHRASE_CLASSES.filter(item => !found.has(item))
  return missing.length === 0 ? null : { kind: 'too_simple', missing }
}

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(binary)
}

export function base64ToBytes(data: string): Uint8Array<ArrayBuffer> {
  const binary = atob(data)
  const bytes = new Uint8Array(new ArrayBuffer(binary.length))
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

const BASE64_RE = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/

function subtle(): SubtleCrypto {
  const s = globalThis.crypto?.subtle
  if (!s) throw new Error('WebCrypto is not available')
  return s
}

function encodeUtf8(text: string): Uint8Array<ArrayBuffer> {
  const encoded = new TextEncoder().encode(text)
  const bytes = new Uint8Array(new ArrayBuffer(encoded.length))
  bytes.set(encoded)
  return bytes
}

function randomBytes(length: number): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(new ArrayBuffer(length))
  globalThis.crypto.getRandomValues(bytes)
  return bytes
}

async function deriveKey(passphrase: string, salt: Uint8Array<ArrayBuffer>, iterations: number): Promise<CryptoKey> {
  const material = await subtle().importKey('raw', encodeUtf8(normalizePassphrase(passphrase)), 'PBKDF2', false, ['deriveKey'])
  return subtle().deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, material, { name: 'AES-GCM', length: 256 }, false, [
    'encrypt',
    'decrypt'
  ])
}

export interface EncryptOptions {
  /** 测试用：其他迭代次数（仍须 ≥ TOKEN_ITERATIONS） */
  readonly iterations?: number
  readonly now?: Date
}

/** 加密令牌。口令不合规（见 checkPassphrase）时抛 weak_passphrase */
export async function encryptToken(token: string, passphrase: string, options: EncryptOptions = {}): Promise<EncryptedTokenFile> {
  if (checkPassphrase(passphrase)) {
    throw new TokenCryptoError(
      'weak_passphrase',
      `口令须至少 ${PASSPHRASE_MIN_LENGTH} 个字符，或至少 ${PASSPHRASE_MIN_LENGTH_COMPLEX} 个字符且同时含大写字母、小写字母、数字、符号。`
    )
  }
  if (token === '') throw new TokenCryptoError('invalid_token', '没有要加密的令牌。')
  const iterations = options.iterations ?? TOKEN_ITERATIONS
  if (!Number.isInteger(iterations) || iterations < TOKEN_ITERATIONS || iterations > TOKEN_MAX_ITERATIONS) {
    throw new TokenCryptoError('invalid_file', '迭代次数不在允许的范围内。')
  }
  const salt = randomBytes(SALT_BYTES)
  const iv = randomBytes(IV_BYTES)
  const key = await deriveKey(passphrase, salt, iterations)
  const sealed = await subtle().encrypt({ name: 'AES-GCM', iv, additionalData: encodeUtf8(AAD), tagLength: 128 }, key, encodeUtf8(token))
  return {
    format: TOKEN_FILE_FORMAT,
    version: TOKEN_FILE_VERSION,
    kdf: TOKEN_KDF,
    iterations,
    cipher: TOKEN_CIPHER,
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(sealed)),
    savedAt: (options.now ?? new Date()).toISOString()
  }
}

/** 解密；口令不对（或密文被改动）时抛 wrong_passphrase */
export async function decryptToken(file: EncryptedTokenFile, passphrase: string): Promise<string> {
  const checked = validateTokenFile(file)
  const key = await deriveKey(passphrase, base64ToBytes(checked.salt), checked.iterations)
  let plain: ArrayBuffer
  try {
    plain = await subtle().decrypt(
      { name: 'AES-GCM', iv: base64ToBytes(checked.iv), additionalData: encodeUtf8(AAD), tagLength: 128 },
      key,
      base64ToBytes(checked.ciphertext)
    )
  } catch {
    throw new TokenCryptoError('wrong_passphrase', '口令不对，或加密文件已被改动。')
  }
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(plain)
  } catch {
    throw new TokenCryptoError('invalid_file', '解密出的内容不是文本。')
  }
}

/** 写入仓库的文件内容：2 空格缩进，末尾换行；带一句英文说明，方便在 GitHub 上看到时知道它是什么 */
export function serializeTokenFile(file: EncryptedTokenFile): string {
  const ordered = {
    format: file.format,
    version: file.version,
    note: NOTE,
    kdf: file.kdf,
    iterations: file.iterations,
    cipher: file.cipher,
    salt: file.salt,
    iv: file.iv,
    ciphertext: file.ciphertext,
    savedAt: file.savedAt
  }
  return `${JSON.stringify(ordered, null, 2)}\n`
}

/** 校验结构与参数；不符时抛 invalid_file */
export function validateTokenFile(value: unknown): EncryptedTokenFile {
  const bad = (why: string): never => {
    throw new TokenCryptoError('invalid_file', `加密令牌文件无效：${why}。`)
  }
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return bad('不是 JSON 对象')
  const v = value as Record<string, unknown>
  if (v.format !== TOKEN_FILE_FORMAT) bad('format 不对')
  if (v.version !== TOKEN_FILE_VERSION) bad('不支持的版本')
  if (v.kdf !== TOKEN_KDF) bad('不支持的密钥派生算法')
  if (v.cipher !== undefined && v.cipher !== TOKEN_CIPHER) bad('不支持的加密算法')
  const iterations = v.iterations
  if (
    typeof iterations !== 'number' ||
    !Number.isInteger(iterations) ||
    iterations < TOKEN_ITERATIONS ||
    iterations > TOKEN_MAX_ITERATIONS
  ) {
    bad(`迭代次数须在 ${TOKEN_ITERATIONS}–${TOKEN_MAX_ITERATIONS} 之间`)
  }
  const field = (name: 'salt' | 'iv' | 'ciphertext', min: number, max: number): string => {
    const text = v[name]
    if (typeof text !== 'string' || !BASE64_RE.test(text)) return bad(`${name} 不是 base64`)
    const length = base64ToBytes(text).length
    if (length < min || length > max) bad(`${name} 长度不对`)
    return text
  }
  const salt = field('salt', SALT_BYTES, 64)
  const iv = field('iv', IV_BYTES, IV_BYTES)
  // 至少 1 字节明文 + 16 字节标签；令牌最长几百字节
  const ciphertext = field('ciphertext', 17, 4096)
  const savedAt = typeof v.savedAt === 'string' ? v.savedAt : ''
  return {
    format: TOKEN_FILE_FORMAT,
    version: TOKEN_FILE_VERSION,
    kdf: TOKEN_KDF,
    iterations: iterations as number,
    cipher: TOKEN_CIPHER,
    salt,
    iv,
    ciphertext,
    savedAt
  }
}

/** 解析仓库中的文件文本；JSON 错误、结构不符时抛 invalid_file */
export function parseTokenFile(text: string): EncryptedTokenFile {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    throw new TokenCryptoError('invalid_file', '加密令牌文件不是有效的 JSON。')
  }
  return validateTokenFile(raw)
}

/** 令牌的指纹（SHA-256 十六进制），只存在本机，用来判断仓库中的加密副本是否还是当前令牌 */
export async function tokenFingerprint(token: string): Promise<string> {
  const digest = await subtle().digest('SHA-256', encodeUtf8(`${AAD}:fingerprint:${token}`))
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('')
}
