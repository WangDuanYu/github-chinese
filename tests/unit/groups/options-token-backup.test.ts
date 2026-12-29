import { enableAutoUnmount, mount, type VueWrapper } from '@vue/test-utils'
import { fakeBrowser } from 'wxt/testing/fake-browser'
import { clearToasts } from '../../../src/components/toast'
import { handleRepoRequest } from '../../../src/core/groups/background'
import {
  getGroupsStorage,
  groupsTokenBackupItem,
  githubLoginItem,
  groupsTokenItem,
  readGroupsToken,
  setGroupsStorage
} from '../../../src/core/groups/config'
import type { RepoResponse } from '../../../src/core/groups/extension'
import type { RepoRequest } from '../../../src/core/groups/messages'
import { EXPORT_FORMAT } from '../../../src/core/groups/model'
import { createRepoGroupStore } from '../../../src/core/groups/repo-store'
import { createRepoSyncEngine } from '../../../src/core/groups/repo-sync'
import { createSyncGroupStore, type StorageAreaLike, type StorageChangeEvent } from '../../../src/core/groups/sync-store'
import { decryptToken, encryptToken, parseTokenFile, serializeTokenFile } from '../../../src/core/groups/token-crypto'
import { seedChineseUi, settle, shownToasts } from '../ui/helpers'
import { importSfc, required } from '../ui/sfc'
import { FakeGitHub } from './fake-github'
import { memoryStorage, sequentialIds } from './memory-storage'

const GroupsSection = await importSfc(() => import('../../../src/components/groups/GroupsSection.vue'))

enableAutoUnmount(afterEach)

const TOKEN = `github_pat_${'t'.repeat(82)}`
const OTHER = `github_pat_${'o'.repeat(82)}`
const PASS = 'purple elephant dances slowly'
const REPO = 'octo/github-groups-config'
const TOKEN_PATH = 'token.enc.json'

function harness() {
  const gh = new FakeGitHub()
  gh.addRepo(REPO, { writers: new Set([TOKEN, OTHER]) })
  gh.logins.set(TOKEN, 'octo')
  gh.logins.set(OTHER, 'octo')
  const local = fakeBrowser.storage.local as unknown as StorageAreaLike
  const onChanged = fakeBrowser.storage.onChanged as unknown as StorageChangeEvent
  // 与后台相同：令牌每次从 storage.local 读
  const engine = createRepoSyncEngine({
    local,
    fetch: gh.fetch,
    token: readGroupsToken,
    settings: getGroupsStorage,
    seenLogin: () => githubLoginItem.getValue()
  })
  const mem = memoryStorage()
  const syncStore = createSyncGroupStore({ sync: mem.sync, local: mem.local, onChanged: mem.events, newId: sequentialIds() })
  const repoStore = createRepoGroupStore({
    local,
    onChanged,
    client: { kick: () => engine.kick(), pull: () => void engine.pull(), clearAll: () => engine.clearAll() },
    newId: sequentialIds()
  })
  let sendRepo = <T>(request: RepoRequest): Promise<RepoResponse<T>> => handleRepoRequest(engine, request) as Promise<RepoResponse<T>>
  const requests: RepoRequest[] = []
  const spy = <T>(request: RepoRequest): Promise<RepoResponse<T>> => {
    requests.push(request)
    return sendRepo<T>(request)
  }
  return {
    gh,
    engine,
    syncStore,
    repoStore,
    requests,
    sendRepo: spy,
    replaceSend(fn: typeof sendRepo) {
      sendRepo = fn
    }
  }
}

async function render(h: ReturnType<typeof harness>): Promise<VueWrapper> {
  const wrapper = mount(required(GroupsSection), {
    attachTo: document.body,
    props: { groupStore: h.syncStore, syncStore: h.syncStore, repoStore: h.repoStore, sendRepo: h.sendRepo }
  })
  await settle()
  return wrapper
}

/** 等到条件成立（PBKDF2 用真实的 WebCrypto，要几十到几百毫秒；检查文件有 300 毫秒防抖） */
async function until(wrapper: VueWrapper, check: () => boolean, timeout = 8000): Promise<void> {
  const start = Date.now()
  while (!check()) {
    if (Date.now() - start > timeout) throw new Error(`timed out; text: ${wrapper.text()}`)
    await new Promise(resolve => setTimeout(resolve, 20))
    await settle()
  }
}

const status = (w: VueWrapper): string => w.find('[data-test="groups-token-backup-status"]').text()
const has = (w: VueWrapper, test: string): boolean => w.find(`[data-test="${test}"]`).exists()
const input = (w: VueWrapper, test: string) => w.get<HTMLInputElement>(`input[data-test="${test}"]`)

async function useRepo(): Promise<void> {
  await setGroupsStorage({ backend: 'config-repo', repo: REPO, path: 'groups.json', branch: 'main' })
}

describe.skipIf(!GroupsSection)('设置页「分组」：令牌的加密备份', () => {
  beforeEach(async () => {
    fakeBrowser.reset()
    await seedChineseUi()
  })
  afterEach(() => clearToasts())

  it('浏览器同步时不显示；选配置仓库后显示公开仓库的口令警告', async () => {
    const h = harness()
    await groupsTokenItem.setValue(TOKEN)
    const wrapper = await render(h)
    expect(has(wrapper, 'groups-token-backup')).toBe(false)
    await useRepo()
    await until(wrapper, () => has(wrapper, 'groups-token-backup') && status(wrapper).includes('还没有'))
    const warn = wrapper.get('[data-test="groups-token-backup-warn"]').text()
    expect(warn).toContain('公开')
    expect(warn).toContain('离线猜口令')
    expect(warn).toContain('至少 12 个字符')
    expect(warn).toContain('至少 9 个字符且同时含大写字母、小写字母、数字、符号')
    expect(warn).toContain('Abc12345!')
    expect(status(wrapper)).toBe('配置仓库中还没有加密令牌')
  })

  it('加密保存：口令输两次，太短、不一致时提示；成功后仓库中只有密文，可用同一口令解开', async () => {
    const h = harness()
    await groupsTokenItem.setValue(TOKEN)
    await useRepo()
    const wrapper = await render(h)
    await until(wrapper, () => status(wrapper).includes('还没有'))
    const save = wrapper.get('[data-test="groups-token-backup-save"]')
    expect(save.text()).toBe('加密保存令牌到配置仓库')
    await save.trigger('click')
    await settle()
    expect(has(wrapper, 'groups-token-backup-form')).toBe(true)

    await input(wrapper, 'groups-token-pass1').setValue('Kx7#mQ2!')
    await input(wrapper, 'groups-token-pass2').setValue('Kx7#mQ2!')
    await wrapper.get('[data-test="groups-token-backup-confirm"]').trigger('click')
    await settle()
    expect(wrapper.get('[data-test="groups-token-backup-error"]').text()).toBe(
      '口令太短：至少 12 个字符，或至少 9 个字符且同时含大写字母、小写字母、数字、符号'
    )

    await input(wrapper, 'groups-token-pass1').setValue('too short')
    await input(wrapper, 'groups-token-pass2').setValue('too short')
    await wrapper.get('[data-test="groups-token-backup-confirm"]').trigger('click')
    await settle()
    expect(wrapper.get('[data-test="groups-token-backup-error"]').text()).toBe(
      '少于 12 个字符的口令须同时含大写字母、小写字母、数字、符号，还缺：大写字母、数字、符号'
    )

    await input(wrapper, 'groups-token-pass1').setValue(PASS)
    await input(wrapper, 'groups-token-pass2').setValue(`${PASS}x`)
    await wrapper.get('[data-test="groups-token-backup-confirm"]').trigger('click')
    await settle()
    expect(wrapper.get('[data-test="groups-token-backup-error"]').text()).toBe('两次输入的口令不一致')
    expect(h.gh.puts()).toHaveLength(0)

    await input(wrapper, 'groups-token-pass2').setValue(PASS)
    await wrapper.get('[data-test="groups-token-backup-confirm"]').trigger('click')
    await until(wrapper, () => status(wrapper).startsWith('配置仓库中已有加密令牌'))
    expect(has(wrapper, 'groups-token-backup-form')).toBe(false)
    expect(shownToasts()).toContainEqual({ tone: 'success', key: 'groupsTokenBackupSaved' })

    const remote = h.gh.getFile(REPO, TOKEN_PATH)
    expect(remote).toBeDefined()
    expect(remote!.text).not.toContain(TOKEN)
    expect(await decryptToken(parseTokenFile(remote!.text), PASS)).toBe(TOKEN)
    expect(h.gh.commits.at(-1)?.message).toBe('groups: 保存加密令牌')
    // groups.json 不动；口令从未出现在发往后台的消息与远端请求里
    expect(h.gh.getFile(REPO)).toBeUndefined()
    expect(JSON.stringify(h.requests)).not.toContain(PASS)
    expect(JSON.stringify(h.gh.calls.map(c => c.body ?? null))).not.toContain(PASS)
    // 本机只记指纹
    const record = await groupsTokenBackupItem.getValue()
    expect(record?.sha).toBe(remote!.sha)
    expect(JSON.stringify(record)).not.toContain(TOKEN)
  })

  it('本机令牌换了：提示仓库中的加密令牌已过期', async () => {
    const h = harness()
    await groupsTokenItem.setValue(TOKEN)
    await useRepo()
    const wrapper = await render(h)
    await until(wrapper, () => status(wrapper).includes('还没有'))
    await wrapper.get('[data-test="groups-token-backup-save"]').trigger('click')
    await settle()
    await input(wrapper, 'groups-token-pass1').setValue(PASS)
    await input(wrapper, 'groups-token-pass2').setValue(PASS)
    await wrapper.get('[data-test="groups-token-backup-confirm"]').trigger('click')
    await until(wrapper, () => status(wrapper).startsWith('配置仓库中已有'))
    expect(has(wrapper, 'groups-token-backup-outdated')).toBe(false)

    await groupsTokenItem.setValue(OTHER)
    await until(wrapper, () => has(wrapper, 'groups-token-backup-outdated'))
    expect(wrapper.get('[data-test="groups-token-backup-outdated"]').text()).toContain('还是旧的')
  })

  it('用口令解锁：本机没有令牌、仓库中有加密令牌时显示；口令不对时提示，正确时存到本机', async () => {
    const h = harness()
    h.gh.setFile(REPO, serializeTokenFile(await encryptToken(TOKEN, PASS)), TOKEN_PATH)
    await useRepo()
    const wrapper = await render(h)
    await until(wrapper, () => has(wrapper, 'groups-token-unlock-input'))
    expect(wrapper.text()).toContain('用口令解锁令牌')
    // 匿名读取公开仓库
    expect(h.gh.calls.every(c => !c.headers.Authorization)).toBe(true)
    expect(wrapper.get('[data-test="groups-token-backup-save"]').attributes('disabled')).toBeDefined()

    await input(wrapper, 'groups-token-unlock-input').setValue('wrong passphrase here')
    await wrapper.get('[data-test="groups-token-unlock"]').trigger('click')
    await until(wrapper, () => has(wrapper, 'groups-token-backup-error'))
    expect(wrapper.get('[data-test="groups-token-backup-error"]').text()).toContain('口令不对')
    expect(await groupsTokenItem.getValue()).toBe('')
    // 口令输入框已清空
    expect(input(wrapper, 'groups-token-unlock-input').element.value).toBe('')

    await input(wrapper, 'groups-token-unlock-input').setValue(PASS)
    await input(wrapper, 'groups-token-unlock-input').trigger('keydown', { key: 'Enter' })
    await until(wrapper, () => !has(wrapper, 'groups-token-unlock-input'))
    expect(await groupsTokenItem.getValue()).toBe(TOKEN)
    // 输入框在令牌写入后就隐藏，成功提示还要等备份记录写完。
    await vi.waitFor(() => expect(shownToasts()).toContainEqual({ tone: 'success', key: 'groupsTokenUnlocked' }))
    expect(wrapper.get('[data-test="groups-token-status"]').text()).toBe('已保存，只存在本机')
    expect(input(wrapper, 'groups-token').element.value).toBe(TOKEN)
    // 解锁后有了令牌：可写，能重新保存、删除
    await until(wrapper, () => wrapper.get('[data-test="groups-token-backup-delete"]').attributes('disabled') === undefined)
    expect(has(wrapper, 'groups-token-backup-outdated')).toBe(false)
  })

  it('仓库中的文件无效：提示，不显示解锁', async () => {
    const h = harness()
    h.gh.setFile(REPO, '{"token": "nope"}', TOKEN_PATH)
    await useRepo()
    const wrapper = await render(h)
    await until(wrapper, () => status(wrapper).includes('不是有效的加密令牌文件'))
    expect(has(wrapper, 'groups-token-unlock-input')).toBe(false)
  })

  it('没有令牌也没填仓库：没打开过 github.com 时提示去打开（不是错误）；识别到登录名后用 <登录名>/github-groups-config，可直接解锁', async () => {
    const h = harness()
    h.gh.setFile(REPO, serializeTokenFile(await encryptToken(TOKEN, PASS)), TOKEN_PATH)
    await setGroupsStorage({ backend: 'config-repo', repo: '', path: 'groups.json', branch: 'main' })
    const wrapper = await render(h)
    await until(wrapper, () => status(wrapper).includes('先在这个浏览器里打开一次 github.com'))
    const statusClasses = wrapper.get('[data-test="groups-token-backup-status"]').classes()
    expect(statusClasses).not.toContain('hint-danger')
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
    const open = wrapper.get('a[data-test="groups-open-github"]')
    expect(open.attributes('href')).toBe('https://github.com/')
    expect(open.attributes('target')).toBe('_blank')
    expect(has(wrapper, 'groups-token-unlock-input')).toBe(false)

    // content script 在 github.com 上记下了登录名：设置页跟着更新
    await githubLoginItem.setValue('octo')
    await until(wrapper, () => has(wrapper, 'groups-token-unlock-input'))
    expect(has(wrapper, 'groups-login-need')).toBe(false)
    expect(wrapper.get('[data-test="groups-login-seen"]').text()).toContain(REPO)
    expect(input(wrapper, 'groups-repo').attributes('placeholder')).toBe(REPO)
    expect(h.gh.calls.every(c => !c.headers.Authorization)).toBe(true)
    await input(wrapper, 'groups-token-unlock-input').setValue(PASS)
    await wrapper.get('[data-test="groups-token-unlock"]').trigger('click')
    await until(wrapper, () => !has(wrapper, 'groups-token-unlock-input'))
    expect(await groupsTokenItem.getValue()).toBe(TOKEN)
  })

  it('删除仓库中的加密令牌：确认后删除，提交信息「groups: 删除加密令牌」', async () => {
    const h = harness()
    await groupsTokenItem.setValue(TOKEN)
    h.gh.setFile(REPO, serializeTokenFile(await encryptToken(TOKEN, PASS)), TOKEN_PATH)
    await useRepo()
    const wrapper = await render(h)
    await until(wrapper, () => status(wrapper).startsWith('配置仓库中已有'))
    await wrapper.get('[data-test="groups-token-backup-delete"]').trigger('click')
    await settle()
    // 第二个确认框是删除加密令牌的
    const dialogs = wrapper.findAll('[data-test="confirm"]')
    expect(dialogs[1]!.text()).toContain('删除配置仓库中的加密令牌')
    await wrapper.findAll('[data-test="confirm-ok"]')[1]!.trigger('click')
    await until(wrapper, () => status(wrapper) === '配置仓库中还没有加密令牌')
    expect(h.gh.getFile(REPO, TOKEN_PATH)).toBeUndefined()
    expect(h.gh.commits.at(-1)?.message).toBe('groups: 删除加密令牌')
    expect(await groupsTokenItem.getValue()).toBe(TOKEN)
    expect(has(wrapper, 'groups-token-backup-delete')).toBe(false)
  })

  it('令牌没有写入权限：保存不可用并提示', async () => {
    const h = harness()
    const reader = `github_pat_${'q'.repeat(82)}`
    h.gh.logins.set(reader, 'octo')
    await groupsTokenItem.setValue(reader)
    await useRepo()
    const wrapper = await render(h)
    await until(wrapper, () => status(wrapper).includes('还没有'))
    expect(has(wrapper, 'groups-token-backup-nowrite')).toBe(true)
    expect(wrapper.get('[data-test="groups-token-backup-save"]').attributes('disabled')).toBeDefined()
  })
})

describe.skipIf(!GroupsSection)('设置页「分组」：迁移询问不会让表单一直灰着', () => {
  beforeEach(async () => {
    fakeBrowser.reset()
    await seedChineseUi()
  })
  afterEach(() => clearToasts())

  async function startAsk(h: ReturnType<typeof harness>): Promise<VueWrapper> {
    await groupsTokenItem.setValue(TOKEN)
    await h.syncStore.createGroup('me', '本机')
    h.gh.setFile(
      REPO,
      JSON.stringify({ format: EXPORT_FORMAT, version: 2, owners: { octo: { groups: [{ id: 'remote01', name: 'R' }], assign: {} } } })
    )
    const wrapper = await render(h)
    await wrapper.get('[data-test="groups-backend"]').trigger('click')
    await wrapper.findAll('[data-test="groups-storage"] [role="option"]')[1]!.trigger('click')
    await settle()
    await wrapper.get('input[data-test="groups-repo"]').setValue(REPO)
    await settle()
    await wrapper.get('[data-test="groups-switch"]').trigger('click')
    await until(wrapper, () => has(wrapper, 'groups-migrate-ask'))
    expect(wrapper.get('[data-test="groups-switch"]').attributes('disabled')).toBeDefined()
    return wrapper
  }

  it('按 Escape 收起询问：当作取消，表单恢复可用', async () => {
    const h = harness()
    const wrapper = await startAsk(h)
    await wrapper.get('[data-test="groups-migrate-ask"]').trigger('keydown', { key: 'Escape' })
    await until(wrapper, () => !has(wrapper, 'groups-migrate-ask'))
    await until(wrapper, () => wrapper.get('[data-test="groups-switch"]').attributes('disabled') === undefined)
    expect(input(wrapper, 'groups-repo').attributes('disabled')).toBeUndefined()
    expect((await getGroupsStorage()).backend).toBe('chrome-sync')
    expect(h.gh.puts()).toHaveLength(0)
  })

  it('回答后写入出错：询问收起，表单恢复可用，提示错误', async () => {
    const h = harness()
    const wrapper = await startAsk(h)
    h.replaceSend(() => Promise.reject(new Error('后台崩溃')))
    await wrapper.get('[data-test="groups-migrate-merge"]').trigger('click')
    await until(wrapper, () => wrapper.get('[data-test="groups-switch"]').attributes('disabled') === undefined)
    expect(has(wrapper, 'groups-migrate-ask')).toBe(false)
    expect(shownToasts()).toContainEqual({ tone: 'danger', key: 'groupsMigrateFailed', params: { message: '后台崩溃' } })
    expect((await getGroupsStorage()).backend).toBe('chrome-sync')
  })

  it('询问时卸载（切走标签页）：挂起的迁移结束，不切换', async () => {
    const h = harness()
    const wrapper = await startAsk(h)
    wrapper.unmount()
    await new Promise(resolve => setTimeout(resolve, 50))
    expect((await getGroupsStorage()).backend).toBe('chrome-sync')
    expect(h.gh.puts()).toHaveLength(0)
  })

  it('设置步骤：① 建仓库 ② 建令牌 ③ 测试并切换 ④ 加密备份；完成的打勾折叠，全部完成后整体折叠，仓库设置在「高级」里', async () => {
    const h = harness()
    const wrapper = await render(h)
    expect(has(wrapper, 'groups-setup')).toBe(false)
    expect(has(wrapper, 'groups-advanced')).toBe(true)
    // 浏览器同步时令牌框在「高级」里
    expect(wrapper.get('[data-test="groups-advanced"]').find('[data-test="groups-token"]').exists()).toBe(true)

    await wrapper.get('[data-test="groups-backend"]').trigger('click')
    await settle()
    await wrapper.findAll('[data-test="groups-storage"] [role="option"]')[1]!.trigger('click')
    await settle()
    const setup = () => wrapper.get<HTMLDetailsElement>('[data-test="groups-setup"]')
    const step = (key: string) => wrapper.get(`[data-test="groups-step-${key}"]`)
    const open = (key: string) => step(key).get<HTMLDetailsElement>('details').element.open
    const done = (key: string) => step(key).classes().includes('step-done')
    expect(setup().element.open).toBe(true)
    expect(wrapper.findAll('[data-test^="groups-step-"]').map(item => item.attributes('data-test'))).toEqual([
      'groups-step-repo',
      'groups-step-token',
      'groups-step-switch',
      'groups-step-backup'
    ])
    expect(open('repo')).toBe(true)
    // 两个快捷按钮：预填好的 GitHub 页面
    const repoLink = wrapper.get('a[data-test="groups-new-repo"]')
    expect(repoLink.text()).toBe('新建配置仓库')
    expect(repoLink.attributes('target')).toBe('_blank')
    const repoUrl = new URL(repoLink.attributes('href') ?? '')
    expect(`${repoUrl.origin}${repoUrl.pathname}`).toBe('https://github.com/new')
    expect(repoUrl.searchParams.get('name')).toBe('github-groups-config')
    expect(repoUrl.searchParams.get('visibility')).toBe('public')
    const tokenUrl = new URL(wrapper.get('a[data-test="groups-new-token"]').attributes('href') ?? '')
    expect(tokenUrl.pathname).toBe('/settings/personal-access-tokens/new')
    expect(tokenUrl.searchParams.get('contents')).toBe('write')
    // 仓库设置在「高级」里；填了仓库后两个链接跟着变
    await input(wrapper, 'groups-repo').setValue(REPO)
    await settle()
    expect(wrapper.get('[data-test="groups-advanced"]').find('[data-test="groups-repo"]').exists()).toBe(true)
    expect(new URL(wrapper.get('a[data-test="groups-new-repo"]').attributes('href') ?? '').searchParams.get('owner')).toBe('octo')
    expect(new URL(wrapper.get('a[data-test="groups-new-token"]').attributes('href') ?? '').searchParams.get('target_name')).toBe('octo')

    // ② 粘贴令牌（令牌框在步骤 ② 里）
    expect(step('token').find('[data-test="groups-token"]').exists()).toBe(true)
    await input(wrapper, 'groups-token').setValue(TOKEN)
    await input(wrapper, 'groups-token').trigger('change')
    await until(wrapper, () => done('token'))

    // ③ 测试并切换
    await wrapper.get('[data-test="groups-repo-test"]').trigger('click')
    await until(wrapper, () => done('repo'))
    await wrapper.get('[data-test="groups-switch"]').trigger('click')
    await until(wrapper, () => done('switch'))
    expect(has(wrapper, 'groups-sync-status')).toBe(true)
    expect(done('backup')).toBe(false)
    expect(setup().element.open).toBe(true)

    // ④ 加密备份令牌 → 全部完成：标题变为「已完成」
    await until(wrapper, () => status(wrapper).includes('还没有'))
    await wrapper.get('[data-test="groups-token-backup-save"]').trigger('click')
    await settle()
    await input(wrapper, 'groups-token-pass1').setValue(PASS)
    await input(wrapper, 'groups-token-pass2').setValue(PASS)
    await wrapper.get('[data-test="groups-token-backup-confirm"]').trigger('click')
    await until(wrapper, () => done('backup'))
    expect(wrapper.get('.setup-title').text()).toContain('设置步骤（已完成）')
    expect(setup().element.open).toBe(false)
  })
})

describe.skipIf(!GroupsSection)('设置页「分组」：「我之前设置过」新浏览器恢复', () => {
  beforeEach(async () => {
    fakeBrowser.reset()
    await seedChineseUi()
  })
  afterEach(() => clearToasts())

  const encrypted = async (): Promise<string> => serializeTokenFile(await encryptToken(TOKEN, PASS))
  const msg = (w: VueWrapper): string => w.get('[data-test="groups-restore-msg"]').text()

  async function openRestore(wrapper: VueWrapper): Promise<void> {
    await until(wrapper, () => has(wrapper, 'groups-restore-open'))
    const button = wrapper.get('[data-test="groups-restore-open"]')
    expect(button.text()).toBe('我之前设置过')
    await button.trigger('click')
    await settle()
  }

  it('浏览器同步、没有令牌：显示按钮；填用户名 + 口令 → 解锁并切到 <用户名>/github-groups-config，无红字', async () => {
    const h = harness()
    h.gh.setFile(REPO, await encrypted(), TOKEN_PATH)
    h.gh.setFile(
      REPO,
      JSON.stringify({ format: EXPORT_FORMAT, version: 2, owners: { octo: { groups: [{ id: 'remote01', name: 'R' }], assign: {} } } })
    )
    const wrapper = await render(h)
    await openRestore(wrapper)
    expect(wrapper.text()).toContain('在这个浏览器恢复分组')

    // 口令不对：普通文字提示，令牌不变
    await input(wrapper, 'groups-restore-who').setValue('octo')
    await settle()
    expect(wrapper.get('[data-test="groups-restore-target"]').text()).toContain(REPO)
    await input(wrapper, 'groups-restore-pass').setValue('wrong passphrase here')
    await wrapper.get('[data-test="groups-restore-go"]').trigger('click')
    await until(wrapper, () => has(wrapper, 'groups-restore-msg') && msg(wrapper).includes('口令不对'))
    expect(wrapper.get('[data-test="groups-restore-msg"]').classes()).not.toContain('hint-danger')
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
    expect(await groupsTokenItem.getValue()).toBe('')
    expect(input(wrapper, 'groups-restore-pass').element.value).toBe('')

    await input(wrapper, 'groups-restore-pass').setValue(PASS)
    await input(wrapper, 'groups-restore-pass').trigger('keydown', { key: 'Enter' })
    await until(wrapper, () => !has(wrapper, 'groups-restore'))
    expect(await groupsTokenItem.getValue()).toBe(TOKEN)
    const storage = await getGroupsStorage()
    expect(storage.backend).toBe('config-repo')
    expect(storage.repo).toBe(REPO)
    expect(shownToasts()).toContainEqual({ tone: 'success', key: 'groupsRestoreDone', params: { repo: REPO } })
    // 远端的分组保留（本机没有分组，不询问）
    expect(Object.keys((await h.repoStore.exportAll()).owners)).toContain('octo')
    expect(has(wrapper, 'groups-sync-status')).toBe(true)
  })

  it('用户名留空：用页面上识别到的登录名；仓库栏保持留空', async () => {
    const h = harness()
    h.gh.setFile(REPO, await encrypted(), TOKEN_PATH)
    await githubLoginItem.setValue('octo')
    const wrapper = await render(h)
    await openRestore(wrapper)
    expect(input(wrapper, 'groups-restore-who').attributes('placeholder')).toBe('octo')
    expect(wrapper.get('[data-test="groups-restore-target"]').text()).toContain(REPO)
    await input(wrapper, 'groups-restore-pass').setValue(PASS)
    await wrapper.get('[data-test="groups-restore-go"]').trigger('click')
    await until(wrapper, () => !has(wrapper, 'groups-restore'))
    const storage = await getGroupsStorage()
    expect(storage.backend).toBe('config-repo')
    expect(storage.repo).toBe('')
    expect(await groupsTokenItem.getValue()).toBe(TOKEN)
  })

  it('没识别到登录名又没填、仓库里没有加密令牌、写法不对：都是普通文字提示', async () => {
    const h = harness()
    const wrapper = await render(h)
    await openRestore(wrapper)
    await input(wrapper, 'groups-restore-pass').setValue(PASS)
    await wrapper.get('[data-test="groups-restore-go"]').trigger('click')
    await settle()
    expect(msg(wrapper)).toContain('请填 GitHub 用户名')

    await input(wrapper, 'groups-restore-who').setValue('bad name!')
    await input(wrapper, 'groups-restore-pass').setValue(PASS)
    await wrapper.get('[data-test="groups-restore-go"]').trigger('click')
    await settle()
    expect(msg(wrapper)).toContain('写法不对')

    await input(wrapper, 'groups-restore-who').setValue(REPO)
    await input(wrapper, 'groups-restore-pass').setValue(PASS)
    await wrapper.get('[data-test="groups-restore-go"]').trigger('click')
    await until(wrapper, () => msg(wrapper).includes('没有加密令牌'))
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
    expect((await getGroupsStorage()).backend).toBe('chrome-sync')
  })

  it('本机已有分组：解锁后询问合并或覆盖；合并后两边的分组都在', async () => {
    const h = harness()
    h.gh.setFile(REPO, await encrypted(), TOKEN_PATH)
    h.gh.setFile(
      REPO,
      JSON.stringify({ format: EXPORT_FORMAT, version: 2, owners: { octo: { groups: [{ id: 'remote01', name: 'R' }], assign: {} } } })
    )
    await h.syncStore.createGroup('me', '本机')
    const wrapper = await render(h)
    await openRestore(wrapper)
    await input(wrapper, 'groups-restore-who').setValue(REPO)
    await input(wrapper, 'groups-restore-pass').setValue(PASS)
    await wrapper.get('[data-test="groups-restore-go"]').trigger('click')
    await until(wrapper, () => has(wrapper, 'groups-migrate-ask'))
    expect(wrapper.findAll('[data-test="groups-migrate-ask"]')).toHaveLength(1)
    expect(wrapper.get('[data-test="groups-restore"]').find('[data-test="groups-migrate-ask"]').exists()).toBe(true)
    await wrapper.get('[data-test="groups-migrate-merge"]').trigger('click')
    await until(wrapper, () => !has(wrapper, 'groups-restore'))
    expect((await getGroupsStorage()).repo).toBe(REPO)
    const owners = Object.keys((await h.repoStore.exportAll()).owners)
    expect(owners).toEqual(expect.arrayContaining(['octo', 'me']))
  })

  it('本机已有令牌：不显示恢复入口', async () => {
    const h = harness()
    await groupsTokenItem.setValue(TOKEN)
    const wrapper = await render(h)
    await settle()
    expect(has(wrapper, 'groups-restore')).toBe(false)
  })
})
