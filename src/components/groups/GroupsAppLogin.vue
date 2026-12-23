<template>
  <div class="app-login" data-test="groups-app-login">
    <!-- 已登录：状态与操作 -->
    <template v-if="record">
      <p class="hint" role="status" data-test="groups-app-status">
        {{ record.login ? t('groupsAppSignedInAs', { login: record.login }) : t('groupsAppSignedIn') }}
      </p>
      <p v-if="record.installations === 0" class="hint hint-warn" data-test="groups-app-not-installed">{{ t('groupsAppNotInstalled') }}</p>
      <p v-else class="hint">{{ record.clientId === defaultClientId ? t('groupsAppReposHint') : t('groupsAppOwnReposHint') }}</p>
      <div class="row">
        <UiButton
          size="sm"
          variant="primary"
          :href="appInstallUrl(record.appSlug ?? (record.clientId === defaultClientId ? defaultSlug : null))"
          target="_blank"
          rel="noopener noreferrer"
          data-test="groups-app-install"
        >
          {{ t('groupsAppInstall') }}
        </UiButton>
        <UiButton size="sm" data-test="groups-app-signout" @click="signOut">{{ t('groupsAppSignOut') }}</UiButton>
      </div>
    </template>

    <!-- 等待在 GitHub 上确认设备码 -->
    <template v-else-if="phase.kind === 'waiting'">
      <p class="hint">{{ t('groupsAppEnterCode') }}</p>
      <p class="code mono" data-test="groups-app-code">{{ phase.code.userCode }}</p>
      <div class="row">
        <UiButton size="sm" variant="primary" data-test="groups-app-open" @click="openVerification">
          {{ t('groupsAppCopyOpen') }}
        </UiButton>
        <UiButton size="sm" data-test="groups-app-cancel" @click="cancel">{{ t('cancel') }}</UiButton>
      </div>
      <p class="hint" role="status" data-test="groups-app-waiting">{{ t('groupsAppWaiting') }}</p>
    </template>

    <!-- 未登录：登录按钮 + 自建应用 -->
    <template v-else>
      <div class="row">
        <UiButton
          size="sm"
          variant="primary"
          :disabled="phase.kind === 'requesting' || !loaded || !clientId"
          data-test="groups-app-signin"
          @click="start"
        >
          {{ phase.kind === 'requesting' ? t('groupsAppRequesting') : t('groupsAppSignIn') }}
        </UiButton>
      </div>
      <!-- 没有 clientId 时由下方输入框的状态提示引导，避免同一句话显示两次 -->
      <p v-if="clientId" class="hint">{{ t('groupsAppHint') }}</p>
      <p v-if="phase.kind === 'error'" class="hint" role="status" data-test="groups-app-error">{{ phase.message }}</p>

      <details class="fold" :open="!clientId || undefined" data-test="groups-app-own">
        <summary class="fold-title">{{ t('groupsAppOwnTitle') }}</summary>
        <div class="fold-body">
          <ol class="steps">
            <li>
              <a
                class="link"
                :href="
                  newAppUrl(seenLogin ? t('groupsAppName', { login: seenLogin }) : t('groupsAppDefaultName'), t('groupsAppDescription'))
                "
                target="_blank"
                rel="noopener noreferrer"
                data-test="groups-app-new"
              >
                {{ t('groupsAppOwnStep1') }}
              </a>
            </li>
            <li>
              <strong>{{ t('groupsAppOwnStep2') }}</strong>
            </li>
            <li>{{ t('groupsAppOwnStep3') }}</li>
            <li>{{ t('groupsAppOwnStep4') }}</li>
          </ol>
          <label class="field">
            <span class="field-label">{{ t('groupsAppClientId') }}</span>
            <UiInput
              class="client-id"
              mono
              :model-value="clientDraft"
              placeholder="Iv23li…"
              :aria-invalid="clientInvalid ? 'true' : undefined"
              autocomplete="off"
              spellcheck="false"
              data-test="groups-app-client-id"
              @update:model-value="clientDraft = $event"
              @change="commitClientId"
            />
          </label>
          <p class="hint" :class="{ 'hint-warn': clientInvalid }" role="status" data-test="groups-app-client-status">
            {{
              clientInvalid
                ? t('groupsAppClientIdInvalid')
                : customClientId
                  ? t('groupsAppClientIdOwn')
                  : defaultClientId
                    ? t('groupsAppClientIdDefault')
                    : t('groupsAppNeedClientId')
            }}
          </p>
        </div>
      </details>
    </template>
  </div>
</template>

<script setup lang="ts">
  import { computed, onBeforeUnmount, ref, shallowRef } from 'vue'
  import {
    AppAuthError,
    appInstallUrl,
    effectiveClientId,
    fetchInstallations,
    GROUPS_APP_CLIENT_ID,
    GROUPS_APP_SLUG,
    groupsAppAuthItem,
    groupsAppClientIdItem,
    newAppUrl,
    normalizeClientId,
    pollDeviceToken,
    readAppAuthRecord,
    requestDeviceCode,
    toAppAuthRecord,
    type AppAuthRecord,
    type AuthFetch,
    type DeviceCode
  } from '../../core/groups/app-auth'
  import { githubLoginItem, normalizeGithubLogin, rememberGithubLogin } from '../../core/groups/config'
  import UiButton from '../ui/UiButton.vue'
  import UiInput from '../ui/UiInput.vue'
  import { useI18n } from '../ui-preferences'

  /**
   * 「用 GitHub 登录」：设备码登录。设置页掌握轮询节奏（后台不必常驻），拿到令牌后存 local:groupsAppAuth；
   * 之后只有后台在用前刷新。与精细令牌并存，登录优先
   */
  const props = defineProps<{
    /** 测试用：替换网络请求与计时 */
    fetch?: AuthFetch
    openTab?: (url: string) => void
  }>()

  const emit = defineEmits<{ 'signed-in': [] }>()
  const { t } = useI18n()
  const defaultClientId = GROUPS_APP_CLIENT_ID
  const defaultSlug = GROUPS_APP_SLUG
  const doFetch: AuthFetch = props.fetch ?? ((url, init) => fetch(url, init))

  type Phase = { kind: 'idle' } | { kind: 'requesting' } | { kind: 'waiting'; code: DeviceCode } | { kind: 'error'; message: string }

  const phase = shallowRef<Phase>({ kind: 'idle' })
  const record = shallowRef<AppAuthRecord | null>(null)
  const loaded = ref(false)
  /** 自己填的 client id（同步存储）与输入框 */
  const customClientId = ref('')
  const clientDraft = ref('')
  const clientInvalid = computed(() => clientDraft.value.trim() !== '' && normalizeClientId(clientDraft.value) === null)
  const clientId = computed(() => effectiveClientId(customClientId.value))
  const seenLogin = ref('')
  void groupsAppClientIdItem.getValue().then(
    value => {
      customClientId.value = normalizeClientId(value) ?? ''
      clientDraft.value = customClientId.value
    },
    () => undefined
  )
  const unwatchClient = groupsAppClientIdItem.watch(value => {
    customClientId.value = normalizeClientId(value) ?? ''
    clientDraft.value = customClientId.value
  })
  void githubLoginItem.getValue().then(
    value => (seenLogin.value = normalizeGithubLogin(value)),
    () => undefined
  )

  async function commitClientId(): Promise<void> {
    const text = clientDraft.value.trim()
    if (text === '') {
      customClientId.value = ''
      await groupsAppClientIdItem.setValue('')
      return
    }
    const value = normalizeClientId(text)
    if (value === null) return
    customClientId.value = value
    await groupsAppClientIdItem.setValue(value)
  }

  let seq = 0
  let timer: ReturnType<typeof setTimeout> | undefined

  void groupsAppAuthItem
    .getValue()
    .then(
      value => (record.value = readAppAuthRecord(value)),
      () => undefined
    )
    .finally(() => (loaded.value = true))
  const unwatch = groupsAppAuthItem.watch(value => (record.value = readAppAuthRecord(value)))

  onBeforeUnmount(() => {
    seq++
    clearTimeout(timer)
    unwatch()
    unwatchClient()
  })

  function messageOf(error: unknown): string {
    if (error instanceof AppAuthError) return error.message
    return error instanceof Error ? error.message : String(error)
  }

  async function start(): Promise<void> {
    const mine = ++seq
    clearTimeout(timer)
    phase.value = { kind: 'requesting' }
    try {
      const id = clientId.value
      const code = await requestDeviceCode(doFetch, id)
      if (mine !== seq) return
      phase.value = { kind: 'waiting', code }
      schedule(mine, id, code, code.interval, Date.now() + code.expiresIn * 1000)
    } catch (error) {
      if (mine === seq) phase.value = { kind: 'error', message: messageOf(error) }
    }
  }

  function schedule(mine: number, id: string, code: DeviceCode, interval: number, deadline: number): void {
    timer = setTimeout(() => void poll(mine, id, code, interval, deadline), interval * 1000)
  }

  async function poll(mine: number, id: string, code: DeviceCode, interval: number, deadline: number): Promise<void> {
    if (mine !== seq) return
    if (Date.now() > deadline) {
      phase.value = { kind: 'error', message: t('groupsAppExpired') }
      return
    }
    try {
      const result = await pollDeviceToken(doFetch, code.deviceCode, interval, id)
      if (mine !== seq) return
      if (result.kind === 'pending') return schedule(mine, id, code, result.interval, deadline)
      if (result.kind === 'error') {
        phase.value = { kind: 'error', message: result.message }
        return
      }
      const [login, installs] = await Promise.all([whoami(result.grant.accessToken), fetchInstallations(doFetch, result.grant.accessToken)])
      if (mine !== seq) return
      if (login) await rememberGithubLogin(login).catch(() => undefined)
      await groupsAppAuthItem.setValue(
        toAppAuthRecord(result.grant, Date.now(), {
          login,
          clientId: id,
          appSlug: installs?.slug ?? null,
          installations: installs?.count ?? null
        })
      )
      record.value = readAppAuthRecord(await groupsAppAuthItem.getValue())
      phase.value = { kind: 'idle' }
      emit('signed-in')
    } catch (error) {
      if (mine !== seq) return
      // 网络临时出错：继续等（不超过验证码的有效期）
      if (error instanceof AppAuthError && error.code === 'network') return schedule(mine, id, code, interval, deadline)
      phase.value = { kind: 'error', message: messageOf(error) }
    }
  }

  async function whoami(token: string): Promise<string | null> {
    try {
      const res = await doFetch('https://api.github.com/user', {
        method: 'GET',
        headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`, 'X-GitHub-Api-Version': '2022-11-28' }
      })
      if (!res.ok) return null
      const login = ((await res.json()) as { login?: unknown } | null)?.login
      return typeof login === 'string' ? login : null
    } catch {
      return null
    }
  }

  function openVerification(): void {
    if (phase.value.kind !== 'waiting') return
    const { userCode, verificationUri } = phase.value.code
    void navigator.clipboard?.writeText(userCode).catch(() => undefined)
    if (props.openTab) props.openTab(verificationUri)
    else window.open(verificationUri, '_blank', 'noopener')
  }

  function cancel(): void {
    seq++
    clearTimeout(timer)
    phase.value = { kind: 'idle' }
  }

  async function signOut(): Promise<void> {
    cancel()
    await groupsAppAuthItem.setValue(null)
  }
</script>

<style scoped>
  .app-login {
    display: grid;
    gap: 12px;
  }

  .row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }

  .hint {
    margin: 0;
    font-size: 12px;
    line-height: 1.5;
    color: var(--gcn-fg-muted);
  }

  .hint-warn {
    color: var(--gcn-attention-fg);
  }

  /* 登录区内的次级说明用分隔线区分，避免重复嵌套卡片边框。 */
  .fold {
    border-top: 1px solid var(--gcn-border-muted);
  }

  .fold-title {
    padding: 12px 0;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
  }

  .fold-title:hover {
    background: var(--gcn-invisible-hover-bg);
  }

  .fold-title:focus-visible {
    outline: 2px solid var(--gcn-focus);
    outline-offset: -2px;
  }

  .fold[open] > .fold-title {
    padding-bottom: 8px;
  }

  .fold-body {
    display: grid;
    gap: 12px;
    padding: 4px 0 0;
  }

  .steps {
    display: grid;
    gap: 6px;
    margin: 0;
    padding-left: 20px;
    font-size: 13px;
    line-height: 1.5;
    color: var(--gcn-fg-muted);
  }

  .field {
    display: grid;
    gap: 6px;
    min-width: 0;
  }

  .field-label {
    font-size: 12px;
    color: var(--gcn-fg-muted);
  }

  .client-id {
    max-width: 360px;
  }

  .link {
    color: var(--gcn-accent);
    text-decoration: none;
  }

  .link:hover {
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }

  .code {
    margin: 0;
    font-size: 22px;
    font-weight: 600;
    letter-spacing: 0.15em;
  }

  .mono {
    font-family: var(--gcn-font-mono);
  }
</style>
