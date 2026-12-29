<template>
  <div class="section groups-section" data-test="groups-section">
    <ul class="switches">
      <li>
        <UiSwitch
          :label="t('groupsEnable')"
          :checked="config.enabled"
          :disabled="!ready"
          data-test="groups-enabled"
          @change="saveConfig({ enabled: $event })"
        />
      </li>
      <li>
        <UiSwitch
          :label="t('groupsOrgs')"
          :checked="config.orgs"
          :disabled="!ready || !config.enabled"
          data-test="groups-orgs"
          @change="saveConfig({ orgs: $event })"
        />
      </li>
      <li>
        <UiSwitch
          :label="t('groupsOthers')"
          :checked="config.others"
          :disabled="!ready || !config.enabled"
          data-test="groups-others"
          @change="saveConfig({ others: $event })"
        />
      </li>
    </ul>

    <div class="storage-heading">
      <h2 id="groups-sort-title" class="subsection-title">{{ t('groupsSort') }}</h2>
      <UiSelect
        id="groups-sort"
        :model-value="config.groupSort"
        :options="sortOptions"
        :disabled="!ready || !config.enabled"
        aria-labelledby="groups-sort-title"
        data-test="groups-sort"
        @update:model-value="saveConfig({ groupSort: $event as GroupsConfig['groupSort'] })"
      />
    </div>

    <section class="subsection" aria-labelledby="groups-storage-title" data-test="groups-storage">
      <div class="storage-heading">
        <h2 id="groups-storage-title" class="subsection-title">{{ t('groupsStorage') }}</h2>
        <div class="row storage-controls">
          <UiSelect
            :model-value="backendDraft"
            :options="backendOptions"
            :disabled="!storageReady || busy"
            aria-labelledby="groups-storage-title"
            data-test="groups-backend"
            @update:model-value="backendDraft = $event as GroupsBackendChoice"
          />
          <UiButton
            v-if="switchLabel && backendDraft !== 'config-repo'"
            size="sm"
            variant="primary"
            :disabled="busy"
            data-test="groups-switch"
            @click="migrate"
          >
            {{ t(switchLabel) }}
          </UiButton>
        </div>
      </div>
      <div class="storage-usage">
        <p class="usage" data-test="groups-usage">{{ usageText }}</p>
        <p v-if="quotaText" class="usage" data-test="groups-quota">{{ quotaText }}</p>
      </div>
      <!-- 新浏览器恢复：本机没有令牌时最显眼；填用户名或仓库 → 口令解锁 → 切到配置仓库 -->
      <div v-if="restoreVisible" class="restore" data-test="groups-restore">
        <GroupsAppLogin v-if="!restoreOpen" />
        <UiButton v-if="!restoreOpen" class="restore-open" :disabled="busy" data-test="groups-restore-open" @click="openRestore">
          {{ t('groupsRestoreOpen') }}
        </UiButton>
        <template v-else>
          <h3 class="sync-title">{{ t('groupsRestoreTitle') }}</h3>
          <p class="hint">{{ t('groupsRestoreHint') }}</p>
          <div class="pass-fields">
            <label class="field">
              <span class="field-label">{{ t('groupsRestoreWho') }}</span>
              <UiInput
                v-model="restoreWho"
                mono
                :placeholder="seenLogin || t('groupsRestoreWhoPlaceholder')"
                :disabled="restoreBusy"
                spellcheck="false"
                autocomplete="off"
                data-test="groups-restore-who"
                @update:model-value="restoreMsg = ''"
              />
            </label>
            <label class="field">
              <span class="field-label">{{ t('groupsPassphrase') }}</span>
              <UiInput
                v-model="restorePass"
                type="password"
                :disabled="restoreBusy"
                autocomplete="off"
                spellcheck="false"
                data-test="groups-restore-pass"
                @update:model-value="restoreMsg = ''"
                @keydown.enter="restore"
              />
            </label>
          </div>
          <p v-if="restoreTarget" class="hint" data-test="groups-restore-target">
            {{ t('groupsRestoreTarget', { repo: restoreTarget }) }}
          </p>
          <div class="row">
            <UiButton
              size="sm"
              variant="primary"
              :disabled="restoreBusy || busy || restorePass === ''"
              data-test="groups-restore-go"
              @click="restore"
            >
              {{ restoreBusy ? t('groupsTokenUnlocking') : t('groupsRestoreGo') }}
            </UiButton>
            <UiButton size="sm" :disabled="restoreBusy" data-test="groups-restore-cancel" @click="closeRestore">
              {{ t('cancel') }}
            </UiButton>
          </div>
          <p v-if="restoreMsg" class="hint" role="status" data-test="groups-restore-msg">{{ restoreMsg }}</p>
          <div v-if="asking" class="ask" role="group" data-test="groups-migrate-ask" @keydown.esc="answer(null)">
            <p class="ask-text">{{ askText }}</p>
            <div class="row">
              <UiButton size="sm" variant="primary" data-test="groups-migrate-merge" @click="answer('merge')">
                {{ t('groupsMigrateMerge') }}
              </UiButton>
              <UiButton size="sm" variant="danger" data-test="groups-migrate-overwrite" @click="answer('overwrite')">
                {{ t('groupsMigrateOverwrite') }}
              </UiButton>
              <UiButton size="sm" data-test="groups-migrate-cancel" @click="answer(null)">{{ t('cancel') }}</UiButton>
            </div>
            <p class="hint">{{ t('groupsMigrateExplain') }}</p>
          </div>
        </template>
      </div>

      <!-- 简洁状态：已在用配置仓库时 -->
      <div v-if="storage.backend === 'config-repo'" class="sync" data-test="groups-sync-status">
        <h3 class="sync-title">
          {{ t('groupsSyncStatus') }}
          <span v-if="status.repo" class="mono">· {{ status.repo }}</span>
        </h3>
        <p class="hint" data-test="groups-sync-last">
          {{ status.lastSyncAt ? t('groupsSyncLast', { time: timeText(status.lastSyncAt) }) : t('groupsSyncNever') }}
          ·
          <span data-test="groups-sync-pending">{{ t('groupsSyncPending', { count: status.pending }) }}</span>
        </p>
        <p v-if="status.readOnly" class="hint hint-warn" data-test="groups-sync-readonly">{{ t('groupsSyncReadOnly') }}</p>
        <!-- 还不知道帐户（no_repo）不当错误显示：设置步骤里有「先打开一次 github.com」的提示 -->
        <p v-if="status.error && status.error.kind !== 'no_repo'" class="hint hint-danger" role="alert" data-test="groups-sync-error">
          {{ status.error.message }}
        </p>
        <p v-if="status.nextRetryAt" class="hint" data-test="groups-sync-retry">
          {{ t('groupsSyncRetry', { time: timeText(status.nextRetryAt), attempts: status.attempts }) }}
        </p>
        <p v-if="status.notice" class="hint hint-warn" data-test="groups-sync-notice">{{ status.notice }}</p>
        <div class="row">
          <UiButton size="sm" :disabled="busy" data-test="groups-sync-now" @click="syncNow">{{ t('groupsSyncNow') }}</UiButton>
        </div>
      </div>

      <!-- 设置步骤：选了配置仓库时；全部完成后折叠 -->
      <details v-if="backendDraft === 'config-repo'" class="setup" :open="!setupDone" data-test="groups-setup">
        <summary class="setup-title">
          <span v-if="setupDone" class="check" :aria-label="t('groupsStepDone')">✓</span>
          {{ setupDone ? t('groupsSetupDone') : t('groupsSetup') }}
        </summary>
        <div class="setup-body">
          <!-- 仓库栏留空时的帐户：识别到的登录名，或提示先打开一次 github.com（不是错误） -->
          <p v-if="repoDraft.trim() === '' && seenLogin" class="hint" data-test="groups-login-seen">
            {{ t('groupsLoginSeen', { repo: repoPlaceholder }) }}
          </p>
          <div v-else-if="repoDraft.trim() === '' && !saved" class="row login-need" data-test="groups-login-need">
            <span class="hint">{{ t('groupsNeedGithubPage') }}</span>
            <UiButton size="sm" href="https://github.com/" target="_blank" rel="noopener noreferrer" data-test="groups-open-github">
              {{ t('groupsOpenGithub') }}
            </UiButton>
          </div>
          <ol class="steps">
            <li
              v-for="step in steps"
              :key="step.key"
              class="step"
              :class="{ 'step-done': step.done }"
              :data-test="`groups-step-${step.key}`"
            >
              <details :open="!step.done && step.key === currentStep">
                <summary class="step-title">
                  <span class="step-mark" :aria-label="step.done ? t('groupsStepDone') : undefined">{{ step.done ? '✓' : step.n }}</span>
                  {{ t(step.title) }}
                </summary>
                <div class="step-body">
                  <template v-if="step.key === 'repo'">
                    <p class="hint">{{ t('groupsStepRepoHint') }}</p>
                    <p class="hint hint-warn" data-test="groups-repo-public">{{ t('groupsRepoPublicNote') }}</p>
                    <div class="row">
                      <UiButton
                        size="sm"
                        variant="primary"
                        :href="repoUrl"
                        target="_blank"
                        rel="noopener noreferrer"
                        data-test="groups-new-repo"
                      >
                        {{ t('groupsStepRepoButton') }}
                      </UiButton>
                    </div>
                  </template>

                  <template v-else-if="step.key === 'token'">
                    <!-- 恢复卡片已显示登录块时不重复渲染 -->
                    <GroupsAppLogin v-if="!restoreVisible || restoreOpen" />
                    <h4 class="or-title">{{ t('groupsAppOrToken') }}</h4>
                    <p class="hint">{{ t('groupsStepTokenHint') }}</p>
                    <div class="row">
                      <UiButton
                        size="sm"
                        variant="primary"
                        :href="tokenUrl"
                        target="_blank"
                        rel="noopener noreferrer"
                        data-test="groups-new-token"
                      >
                        {{ t('groupsStepTokenButton') }}
                      </UiButton>
                    </div>
                    <GroupsTokenField
                      :draft="draft"
                      :saved="saved !== ''"
                      :invalid="invalid"
                      :ready="tokenReady"
                      @input="onInput"
                      @commit="commit"
                      @clear="storeToken('')"
                    />
                    <template v-if="encUnlockable && draftSettings">
                      <label class="field">
                        <span class="field-label">{{ t('groupsTokenUnlock') }}</span>
                        <span class="hint">{{ t('groupsTokenUnlockHint') }}</span>
                      </label>
                      <div class="token">
                        <UiInput
                          v-model="unlockPass"
                          class="token-input"
                          type="password"
                          :placeholder="t('groupsPassphrase')"
                          :aria-label="t('groupsPassphrase')"
                          :disabled="encBusy"
                          autocomplete="off"
                          spellcheck="false"
                          data-test="groups-token-unlock-input"
                          @keydown.enter="unlock"
                        />
                        <UiButton
                          variant="primary"
                          :disabled="encBusy || unlockPass === ''"
                          data-test="groups-token-unlock"
                          @click="unlock"
                        >
                          {{ encBusy ? t('groupsTokenUnlocking') : t('groupsTokenUnlockButton') }}
                        </UiButton>
                      </div>
                      <p v-if="encError" class="hint hint-danger" role="alert" data-test="groups-token-backup-error">{{ encError }}</p>
                    </template>
                  </template>

                  <template v-else-if="step.key === 'switch'">
                    <p v-if="!draftSettings" class="hint hint-danger" role="alert" data-test="groups-repo-invalid">
                      {{ t('groupsRepoInvalid') }}
                    </p>
                    <div class="row">
                      <UiButton size="sm" :disabled="busy || !draftSettings" data-test="groups-repo-test" @click="testConnection">
                        {{ t('groupsRepoTest') }}
                      </UiButton>
                      <UiButton
                        v-if="switchLabel"
                        size="sm"
                        variant="primary"
                        :disabled="busy || !draftSettings"
                        data-test="groups-switch"
                        @click="migrate"
                      >
                        {{ t(switchLabel) }}
                      </UiButton>
                    </div>
                    <p
                      v-if="testText"
                      class="hint"
                      :class="{ 'hint-danger': testFailed }"
                      role="status"
                      data-test="groups-repo-test-result"
                    >
                      {{ testText }}
                    </p>
                    <div v-if="asking && !restoreOpen" class="ask" role="group" data-test="groups-migrate-ask" @keydown.esc="answer(null)">
                      <p class="ask-text">{{ askText }}</p>
                      <div class="row">
                        <UiButton size="sm" variant="primary" data-test="groups-migrate-merge" @click="answer('merge')">
                          {{ t('groupsMigrateMerge') }}
                        </UiButton>
                        <UiButton size="sm" variant="danger" data-test="groups-migrate-overwrite" @click="answer('overwrite')">
                          {{ t('groupsMigrateOverwrite') }}
                        </UiButton>
                        <UiButton size="sm" data-test="groups-migrate-cancel" @click="answer(null)">{{ t('cancel') }}</UiButton>
                      </div>
                      <p class="hint">{{ t('groupsMigrateExplain') }}</p>
                    </div>
                  </template>

                  <p v-else-if="appSignedIn && !saved" class="hint" data-test="groups-token-backup-app">{{ t('groupsAppNoBackup') }}</p>
                  <div v-else-if="draftSettings" class="backup" data-test="groups-token-backup">
                    <p class="hint">{{ t('groupsTokenBackupHint', { path: encPath }) }}</p>
                    <p class="hint hint-warn" data-test="groups-token-backup-warn">
                      {{ t('groupsTokenBackupWarn', { min: PASSPHRASE_MIN_LENGTH, minComplex: PASSPHRASE_MIN_LENGTH_COMPLEX }) }}
                    </p>
                    <p
                      class="hint"
                      :class="{ 'hint-danger': enc.phase === 'error' || enc.invalid }"
                      role="status"
                      data-test="groups-token-backup-status"
                    >
                      {{ encStatusText }}
                    </p>
                    <p v-if="encOutdated" class="hint hint-warn" data-test="groups-token-backup-outdated">
                      {{ t('groupsTokenBackupOutdated') }}
                    </p>
                    <div v-if="encForm" class="pass-fields" data-test="groups-token-backup-form">
                      <label class="field">
                        <span class="field-label">{{ t('groupsPassphrase') }}</span>
                        <UiInput
                          v-model="pass1"
                          type="password"
                          :disabled="encBusy"
                          autocomplete="off"
                          spellcheck="false"
                          data-test="groups-token-pass1"
                          @update:model-value="encError = ''"
                        />
                      </label>
                      <label class="field">
                        <span class="field-label">{{ t('groupsPassphraseAgain') }}</span>
                        <UiInput
                          v-model="pass2"
                          type="password"
                          :disabled="encBusy"
                          autocomplete="off"
                          spellcheck="false"
                          data-test="groups-token-pass2"
                          @update:model-value="encError = ''"
                          @keydown.enter="saveEncrypted"
                        />
                      </label>
                    </div>
                    <p v-if="encError && !encUnlockable" class="hint hint-danger" role="alert" data-test="groups-token-backup-error">
                      {{ encError }}
                    </p>
                    <p v-if="encBusy && encForm" class="hint" data-test="groups-token-backup-saving">{{ t('groupsTokenBackupSaving') }}</p>
                    <p v-if="!saved && !encUnlockable" class="hint" data-test="groups-token-backup-need-token">
                      {{ t('groupsTokenBackupNeedToken') }}
                    </p>
                    <p
                      v-else-if="saved && enc.phase === 'ready' && enc.info && !enc.info.canWrite"
                      class="hint hint-danger"
                      data-test="groups-token-backup-nowrite"
                    >
                      {{ t('groupsTokenBackupNoWrite') }}
                    </p>
                    <div class="row">
                      <template v-if="encForm">
                        <UiButton
                          size="sm"
                          variant="primary"
                          :disabled="encBusy"
                          data-test="groups-token-backup-confirm"
                          @click="saveEncrypted"
                        >
                          {{ t('groupsTokenBackupConfirmSave') }}
                        </UiButton>
                        <UiButton size="sm" :disabled="encBusy" data-test="groups-token-backup-cancel" @click="closeEncForm">
                          {{ t('cancel') }}
                        </UiButton>
                      </template>
                      <UiButton v-else size="sm" :disabled="!encCanSave" data-test="groups-token-backup-save" @click="openEncForm">
                        {{ t('groupsTokenBackupSave') }}
                      </UiButton>
                    </div>
                  </div>
                </div>
              </details>
            </li>
          </ol>
        </div>
      </details>
    </section>

    <!-- 高级：仓库设置、令牌（浏览器同步时）、导入导出、备份、删除、说明 -->
    <details class="advanced" data-test="groups-advanced">
      <summary class="advanced-title">{{ t('groupsAdvanced') }}</summary>
      <div class="advanced-body">
        <template v-if="backendDraft === 'config-repo'">
          <div class="repo-fields">
            <label class="field">
              <span class="field-label">{{ t('groupsRepo') }}</span>
              <UiInput
                v-model="repoDraft"
                mono
                :placeholder="repoPlaceholder"
                :disabled="busy"
                spellcheck="false"
                autocomplete="off"
                data-test="groups-repo"
              />
            </label>
            <label class="field">
              <span class="field-label">{{ t('groupsRepoPath') }}</span>
              <UiInput v-model="pathDraft" mono :disabled="busy" spellcheck="false" autocomplete="off" data-test="groups-repo-path" />
            </label>
            <label class="field">
              <span class="field-label">{{ t('groupsRepoBranch') }}</span>
              <UiInput v-model="branchDraft" mono :disabled="busy" spellcheck="false" autocomplete="off" data-test="groups-repo-branch" />
            </label>
          </div>
          <p class="hint">{{ t('groupsRepoHint') }}</p>
          <div v-if="backups.length > 0 || enc.info?.exists" class="row">
            <template v-if="backups.length > 0">
              <span class="hint" data-test="groups-backups">{{ t('groupsBackups', { count: backups.length }) }}</span>
              <UiButton size="sm" data-test="groups-backups-download" @click="downloadBackups">{{ t('groupsBackupsDownload') }}</UiButton>
              <UiButton size="sm" data-test="groups-backups-clear" @click="clearBackups">{{ t('groupsBackupsClear') }}</UiButton>
            </template>
            <UiButton
              v-if="enc.info?.exists"
              size="sm"
              variant="danger"
              :disabled="!encCanDelete"
              data-test="groups-token-backup-delete"
              @click="encConfirming = true"
            >
              {{ t('groupsTokenBackupDelete') }}
            </UiButton>
          </div>
        </template>
        <template v-else>
          <!-- 恢复卡片已显示登录块时不重复渲染：避免「用 GitHub 登录」整块在页面上出现两次 -->
          <template v-if="!restoreVisible || restoreOpen">
            <h3 class="sync-title">{{ t('groupsAppTitle') }}</h3>
            <GroupsAppLogin />
          </template>
          <h3 class="sync-title">{{ t('groupsToken') }}</h3>
          <GroupsTokenField
            :draft="draft"
            :saved="saved !== ''"
            :invalid="invalid"
            :ready="tokenReady"
            @input="onInput"
            @commit="commit"
            @clear="storeToken('')"
          />
          <p class="hint">
            <a class="link" :href="NEW_TOKEN_URL" target="_blank" rel="noopener noreferrer">{{ t('tokenGuideOpen') }}</a>
            · {{ t('groupsTokenGuide') }}
          </p>
        </template>

        <div class="row data-actions">
          <TransferTools
            :import-label="t('groupsImport')"
            :export-label="t('groupsExport')"
            :disabled="!ready"
            @import="importFile"
            @export="exportFile"
          />
          <UiButton variant="danger" size="sm" :disabled="!ready || usage.owners === 0" data-test="groups-clear" @click="confirming = true">
            {{ t('groupsClear') }}
          </UiButton>
        </div>

        <ul class="notes" data-test="groups-about">
          <li v-for="key in NOTES" :key="key">{{ t(key) }}</li>
        </ul>
      </div>
    </details>

    <UiConfirm
      v-model:open="confirming"
      :title="t('groupsClearConfirm')"
      :confirm-label="t('groupsClear')"
      :cancel-label="t('cancel')"
      @confirm="clearAll"
    />
    <UiConfirm
      v-model:open="encConfirming"
      :title="t('groupsTokenBackupDeleteConfirm')"
      :confirm-label="t('groupsTokenBackupDelete')"
      :cancel-label="t('cancel')"
      @confirm="deleteEncrypted"
    />
  </div>
</template>

<script setup lang="ts">
  import { computed, nextTick, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
  import {
    DEFAULT_GROUPS_CONFIG,
    getGroupsConfig,
    githubLoginItem,
    groupsTokenItem,
    normalizeGithubLogin,
    setGroupsConfig,
    watchGroupsConfig,
    type GroupsConfig
  } from '../../core/groups/config'
  import {
    DEFAULT_CONFIG_REPO_NAME,
    DEFAULT_GROUPS_STORAGE,
    getGroupsStorage,
    normalizeRepoBranch,
    normalizeRepoName,
    normalizeRepoPath,
    setGroupsStorage,
    watchGroupsStorage,
    groupsTokenBackupItem,
    readTokenBackupRecord,
    type GroupsBackendChoice,
    type GroupsStorageConfig,
    type RepoSettings,
    type TokenBackupRecord
  } from '../../core/groups/config'
  import { getGroupStore, getRepoGroupStore, getSyncGroupStore, sendRepoRequest, type RepoResponse } from '../../core/groups/extension'
  import type { RepoRequest } from '../../core/groups/messages'
  import { buildExport, type ExportFile } from '../../core/groups/model'
  import { mergeOwners } from '../../core/groups/repo-merge'
  import {
    BACKUPS_KEY,
    EMPTY_STATUS,
    readBackupsValue,
    readStatusValue,
    STATUS_KEY,
    type RepoBackup,
    type RepoSyncStatus
  } from '../../core/groups/repo-store'
  import type { RepoProbe, TokenFileInfo, TokenWriteResult } from '../../core/groups/repo-sync'
  import { normalizeGroupsToken } from '../../core/groups/repos'
  import type { GroupStore, GroupsUsage } from '../../core/groups/store'
  import type { StorageAreaLike, StorageChange, StorageChangeEvent } from '../../core/groups/sync-store'
  import {
    checkPassphrase,
    decryptToken,
    encryptToken,
    parseTokenFile,
    PASSPHRASE_MIN_LENGTH,
    PASSPHRASE_MIN_LENGTH_COMPLEX,
    type PassphraseClass,
    serializeTokenFile,
    TokenCryptoError,
    tokenFilePath,
    tokenFingerprint,
    type EncryptedTokenFile
  } from '../../core/groups/token-crypto'
  import { browser } from 'wxt/browser'
  import TransferTools from '../../entrypoints/options/TransferTools.vue'
  import GroupsTokenField from './GroupsTokenField.vue'
  import GroupsAppLogin from './GroupsAppLogin.vue'
  import { groupsAppAuthItem, readAppAuthRecord } from '../../core/groups/app-auth'
  import { newConfigRepoUrl, newGroupsTokenUrl } from '../../core/groups/setup-links'
  import type { MessageKey } from '../../i18n'
  import { BACKUP_FORMAT } from '../../shared/backup'
  import { NEW_TOKEN_URL } from '../../shared/github-api'
  import { downloadText } from '../download'
  import { createToastSource } from '../toast'
  import UiButton from '../ui/UiButton.vue'
  import UiConfirm from '../ui/UiConfirm.vue'
  import UiInput from '../ui/UiInput.vue'
  import UiSelect from '../ui/UiSelect.vue'
  import UiSwitch from '../ui/UiSwitch.vue'
  import { useI18n } from '../ui-preferences'

  /**
   * 设置页的「分组」标签：开关（总开关、组织页、他人主页）、说明、读取存储库列表的令牌（只存 storage.local）、
   * 分组数据（用量、导入、导出、全部删除）。导出文件与 Repository Groups 扩展的格式相同，可互相导入；
   * 也可导入含分组的全部备份文件
   */
  const props = defineProps<{
    /** 测试用：替换存储 */
    groupStore?: GroupStore
    /** 测试用：替换两个后端与发给后台的消息 */
    syncStore?: GroupStore
    repoStore?: GroupStore
    sendRepo?: <T>(request: RepoRequest) => Promise<RepoResponse<T>>
  }>()

  /** 口令缺少的字符类别 → 文案 */
  const PASSPHRASE_CLASS_LABELS: Record<PassphraseClass, MessageKey> = {
    upper: 'groupsPassphraseClassUpper',
    lower: 'groupsPassphraseClassLower',
    digit: 'groupsPassphraseClassDigit',
    symbol: 'groupsPassphraseClassSymbol'
  }
  const NOTES: readonly MessageKey[] = ['groupsNoteWhere', 'groupsNoteNest', 'groupsNoteStorage', 'groupsNoteAutoLoad']

  const { t } = useI18n()
  const toast = createToastSource()
  const groupStore = props.groupStore ?? getGroupStore()
  const syncStore = (): GroupStore => props.syncStore ?? getSyncGroupStore()
  const repoStore = (): GroupStore => props.repoStore ?? getRepoGroupStore()
  const sendRepo = <T,>(request: RepoRequest): Promise<RepoResponse<T>> => (props.sendRepo ?? sendRepoRequest)<T>(request)

  const config = shallowRef<GroupsConfig>(DEFAULT_GROUPS_CONFIG)
  const ready = ref(false)
  const usage = shallowRef<GroupsUsage>({ owners: 0, groups: 0, repositories: 0 })
  const confirming = ref(false)

  const saved = ref('')
  const draft = ref('')
  const tokenReady = ref(false)
  const invalid = ref(false)

  async function refreshUsage(): Promise<void> {
    try {
      usage.value = await groupStore.usage()
    } catch {
      // 读取失败时保留上次的
    }
  }

  void Promise.all([getGroupsConfig().catch(() => DEFAULT_GROUPS_CONFIG), refreshUsage()]).then(([value]) => {
    config.value = value
    ready.value = true
    // 读完设置后下拉框才解除禁用，等 Vue 更新完再定位。
    if (location.hash === '#groups-sort') {
      void nextTick(() => {
        const field = document.getElementById('groups-sort')
        field?.scrollIntoView({ block: 'center' })
        field?.focus({ preventScroll: true })
      })
    }
  })
  const unwatchConfig = watchGroupsConfig(value => (config.value = value))
  const unsubscribe = groupStore.subscribe(() => void refreshUsage())

  function adopt(value: unknown): void {
    saved.value = typeof value === 'string' ? (normalizeGroupsToken(value) ?? '') : ''
    draft.value = saved.value
    invalid.value = false
  }
  groupsTokenItem
    .getValue()
    .then(adopt, () => undefined)
    .finally(() => (tokenReady.value = true))
  const unwatchToken = groupsTokenItem.watch(adopt)

  /** 「用 GitHub 登录」是否有效（与精细令牌并存，登录优先） */
  const appSignedIn = ref(false)
  const appReady = ref(false)
  void groupsAppAuthItem
    .getValue()
    .then(
      value => (appSignedIn.value = readAppAuthRecord(value) !== null),
      () => undefined
    )
    .finally(() => (appReady.value = true))
  const unwatchApp = groupsAppAuthItem.watch(value => {
    const was = appSignedIn.value
    // 恢复区显示着（本机没有令牌、没登录）时登录成功：接着切到配置仓库
    const fromRestore = restoreVisible.value && !restoreOpen.value
    appSignedIn.value = readAppAuthRecord(value) !== null
    if (!was && appSignedIn.value && fromRestore) void afterAppLogin()
  })

  /** 在 github.com 页面上看到的登录名：仓库栏留空时的默认帐户（有令牌时后台以 API 的登录名为准） */
  const seenLogin = ref('')
  void githubLoginItem.getValue().then(
    value => (seenLogin.value = normalizeGithubLogin(value)),
    () => undefined
  )
  const unwatchLogin = githubLoginItem.watch(value => (seenLogin.value = normalizeGithubLogin(value)))
  /** 仓库栏的占位：识别到帐户时显示实际会用的仓库 */
  const repoPlaceholder = computed(() => (seenLogin.value ? `${seenLogin.value}/${DEFAULT_CONFIG_REPO_NAME}` : t('groupsRepoPlaceholder')))

  onBeforeUnmount(() => {
    unwatchLogin()
    settleAsk(null)
    clearTimeout(encTimer)
    encSeq++
    pass1.value = ''
    pass2.value = ''
    unlockPass.value = ''
    restorePass.value = ''
    unwatchRecord()
    unwatchStorage()
    changes().removeListener(onLocalChange)
    unwatchConfig()
    unsubscribe()
    unwatchToken()
    unwatchApp()
  })

  async function saveConfig(patch: Partial<GroupsConfig>): Promise<void> {
    try {
      config.value = await setGroupsConfig(patch)
    } catch {
      toast.show('danger', 'saveFailed')
    }
  }

  function onInput(value: string): void {
    draft.value = value
    invalid.value = false
  }

  async function storeToken(token: string): Promise<void> {
    try {
      await groupsTokenItem.setValue(token)
    } catch {
      toast.show('danger', 'saveFailed')
      return
    }
    adopt(token)
  }

  /** 失去焦点、按 Enter：空则删除；格式不符时提示，不保存 */
  async function commit(): Promise<void> {
    const text = draft.value.trim()
    if (text === saved.value) return
    if (text === '') return storeToken('')
    const token = normalizeGroupsToken(text)
    if (!token) {
      invalid.value = true
      return
    }
    await storeToken(token)
  }

  const usageText = computed(() =>
    t('groupsUsage', { owners: usage.value.owners, groups: usage.value.groups, repos: usage.value.repositories })
  )
  const quotaText = computed(() => {
    const { bytes, quotaBytes } = usage.value
    if (bytes === undefined || quotaBytes === undefined) return ''
    return t('groupsQuota', { used: (bytes / 1024).toFixed(1), quota: Math.round(quotaBytes / 1024) })
  })

  // ---- 存储方式（浏览器同步 / 配置仓库） ----

  const storage = shallowRef<GroupsStorageConfig>(DEFAULT_GROUPS_STORAGE)
  const storageReady = ref(false)
  const backendDraft = ref<GroupsBackendChoice>('chrome-sync')
  const repoDraft = ref('')
  const pathDraft = ref(DEFAULT_GROUPS_STORAGE.path)
  const branchDraft = ref(DEFAULT_GROUPS_STORAGE.branch)
  const busy = ref(false)
  const testText = ref('')
  const testFailed = ref(false)
  /** 最近一次「测试连接」成功（仓库存在、可读）；改了仓库设置后作废 */
  const testOk = ref(false)
  const status = shallowRef<RepoSyncStatus>(EMPTY_STATUS)
  const backups = shallowRef<RepoBackup[]>([])

  const sortOptions = computed(() => [
    { value: 'github', label: t('groupsSortGithub') },
    { value: 'name', label: t('groupsSortName') },
    { value: 'updated', label: t('groupsSortUpdated') },
    { value: 'custom', label: t('groupsSortCustom') }
  ])

  const backendOptions = computed(() => [
    { value: 'chrome-sync', label: t('groupsBackendSync') },
    { value: 'config-repo', label: t('groupsBackendRepo') }
  ])

  function adoptStorage(value: GroupsStorageConfig): void {
    storage.value = value
    backendDraft.value = value.backend
    repoDraft.value = value.repo
    pathDraft.value = value.path
    branchDraft.value = value.branch
  }

  /** 输入的仓库设置；写法不对时为 null */
  const draftSettings = computed<RepoSettings | null>(() => {
    const repo = normalizeRepoName(repoDraft.value)
    const path = normalizeRepoPath(pathDraft.value)
    const branch = normalizeRepoBranch(branchDraft.value)
    return repo === undefined || path === undefined || branch === undefined ? null : { repo, path, branch }
  })

  /** 需要的操作按钮：切换后端，或在配置仓库下改了仓库设置 */
  const switchLabel = computed((): MessageKey | null => {
    if (backendDraft.value !== storage.value.backend)
      return backendDraft.value === 'config-repo' ? 'groupsSwitchToRepo' : 'groupsSwitchToSync'
    if (backendDraft.value !== 'config-repo') return null
    const d = draftSettings.value
    const s = storage.value
    return d && (d.repo !== s.repo || d.path !== s.path || d.branch !== s.branch) ? 'groupsRepoApply' : null
  })

  const local = (): StorageAreaLike => browser.storage.local as unknown as StorageAreaLike
  const changes = (): StorageChangeEvent => browser.storage.onChanged as unknown as StorageChangeEvent

  watch(draftSettings, () => (testOk.value = false))

  async function loadSyncState(): Promise<void> {
    try {
      const items = await local().get([STATUS_KEY, BACKUPS_KEY])
      status.value = readStatusValue(items[STATUS_KEY])
      backups.value = readBackupsValue(items[BACKUPS_KEY])
    } catch {
      // 读不到时保留
    }
  }
  const onLocalChange = (diff: Record<string, StorageChange>, area: string): void => {
    if (area !== 'local') return
    if (STATUS_KEY in diff) status.value = readStatusValue(diff[STATUS_KEY]?.newValue)
    if (BACKUPS_KEY in diff) backups.value = readBackupsValue(diff[BACKUPS_KEY]?.newValue)
  }
  changes().addListener(onLocalChange)
  void loadSyncState()

  void getGroupsStorage()
    .catch(() => DEFAULT_GROUPS_STORAGE)
    .then(value => {
      adoptStorage(value)
      storageReady.value = true
      if (value.backend === 'config-repo') void sendRepo({ type: 'ghp:groups-repo', action: 'pull' })
    })
  const unwatchStorage = watchGroupsStorage(value => {
    if (!busy.value) adoptStorage(value)
    void refreshUsage()
  })

  const timeText = (at: number): string => new Date(at).toLocaleString()

  function probeText(probe: RepoProbe): string {
    const parts = [
      probe.private === true ? t('groupsRepoPrivate') : t('groupsRepoPublic'),
      probe.exists ? t('groupsRepoFileFound', { owners: probe.owners, groups: probe.groups }) : t('groupsRepoFileMissing'),
      probe.readOnly ? t('groupsRepoReadOnly') : probe.canWrite ? t('groupsRepoWritable') : t('groupsRepoNoWrite')
    ]
    return t('groupsRepoTestOk', { repo: probe.repo, detail: parts.join(' · ') })
  }

  async function probe(settings: RepoSettings): Promise<RepoProbe | null> {
    const result = await sendRepo<RepoProbe>({ type: 'ghp:groups-repo', action: 'probe', settings })
    if (!result.ok) {
      testFailed.value = true
      testText.value = result.error.message
      return null
    }
    testFailed.value = !result.data.readOnly && !result.data.canWrite
    testText.value = probeText(result.data)
    testOk.value = true
    return result.data
  }

  async function testConnection(): Promise<void> {
    const settings = draftSettings.value
    if (!settings) return
    busy.value = true
    testText.value = t('groupsRepoTesting')
    testFailed.value = false
    try {
      await probe(settings)
    } catch (error) {
      testFailed.value = true
      testText.value = error instanceof Error ? error.message : String(error)
    } finally {
      busy.value = false
    }
  }

  // 迁移时远端（目标）已有数据：询问合并 / 覆盖 / 取消
  const asking = ref(false)
  const askText = ref('')
  let answerWith: ((mode: 'merge' | 'overwrite' | null) => void) | null = null
  function ask(target: MessageKey, owners: number): Promise<'merge' | 'overwrite' | null> {
    // 上一次的询问还没回答（不应出现）：当作取消，不留悬空的 Promise
    settleAsk(null)
    askText.value = t('groupsMigrateAsk', { target: t(target), owners })
    asking.value = true
    return new Promise(resolve => (answerWith = resolve))
  }
  /** 收起询问并给出答案；没有在等的询问时只收起。迁移结束（含出错）、卸载时都调用，表单不会一直灰着 */
  function settleAsk(mode: 'merge' | 'overwrite' | null): void {
    asking.value = false
    const resolve = answerWith
    answerWith = null
    resolve?.(mode)
  }
  function answer(mode: 'merge' | 'overwrite' | null): void {
    settleAsk(mode)
  }

  const ownerCount = (file: ExportFile): number => Object.keys(file.owners).length

  /** 把当前数据推到所选的后端，成功后切换（或改用新的仓库设置） */
  async function migrate(): Promise<void> {
    busy.value = true
    try {
      if (backendDraft.value === 'config-repo') await migrateToRepo()
      else await migrateToSync()
    } catch (error) {
      toast.show('danger', 'groupsMigrateFailed', { message: error instanceof Error ? error.message : String(error) })
    } finally {
      busy.value = false
      settleAsk(null)
    }
    await Promise.all([refreshUsage(), loadSyncState()])
  }

  async function migrateToRepo(): Promise<void> {
    const settings = draftSettings.value
    if (!settings) return
    // 来源：当前后端的数据（从浏览器同步切换，或在配置仓库之间改设置）
    const source = await (storage.value.backend === 'config-repo' ? repoStore() : syncStore()).exportAll()
    testText.value = t('groupsRepoTesting')
    testFailed.value = false
    const remote = await probe(settings)
    if (!remote) return
    let mode: 'merge' | 'overwrite' = ownerCount(source) > 0 ? 'overwrite' : 'merge'
    if (remote.owners > 0 && ownerCount(source) > 0) {
      const chosen = await ask('groupsTargetRepo', remote.owners)
      if (chosen === null) return
      mode = chosen
    }
    const result = await sendRepo<RepoSyncStatus>({ type: 'ghp:groups-repo', action: 'adopt', settings, data: source, mode })
    if (!result.ok) {
      toast.show('danger', 'groupsMigrateFailed', { message: result.error.message })
      return
    }
    await setGroupsStorage({ backend: 'config-repo', ...settings })
    adoptStorage({ backend: 'config-repo', ...settings })
    toast.show('success', 'groupsMigrateDone', { target: t('groupsTargetRepo') })
  }

  async function migrateToSync(): Promise<void> {
    const source = await repoStore().exportAll()
    const target = syncStore()
    const existing = await target.exportAll()
    if (ownerCount(source) > 0) {
      let mode: 'merge' | 'overwrite' = 'overwrite'
      if (ownerCount(existing) > 0) {
        const chosen = await ask('groupsTargetSync', ownerCount(existing))
        if (chosen === null) return
        mode = chosen
      }
      if (mode === 'overwrite') {
        await target.clearAll()
        await target.importAll(source)
      } else {
        // 合并：条目不冲突的都保留；冲突的帐户以浏览器同步中的为准，配置仓库的版本存为备份
        const merged = mergeOwners(null, source.owners, existing.owners)
        if (merged.conflicts.length > 0) {
          const at = Date.now()
          const entries: RepoBackup[] = merged.conflicts.flatMap(owner => {
            const state = source.owners[owner]
            return state ? [{ at, owner, state, reason: 'migrate' }] : []
          })
          const before = readBackupsValue((await local().get(BACKUPS_KEY))[BACKUPS_KEY])
          await local().set({ [BACKUPS_KEY]: [...entries, ...before].slice(0, 20) })
        }
        await target.importAll(buildExport(merged.owners, new Date()))
      }
    }
    const next = { ...storage.value, backend: 'chrome-sync' as const }
    await setGroupsStorage(next)
    adoptStorage(next)
    toast.show('success', 'groupsMigrateDone', { target: t('groupsTargetSync') })
  }

  // ---- 令牌的加密备份（配置仓库中的 token.enc.json）：口令只在本页内存里用于这一次操作 ----

  interface EncState {
    readonly phase: 'idle' | 'loading' | 'ready' | 'error' | 'need_login'
    readonly info: TokenFileInfo | null
    /** 解析好的文件；文件存在但无效时为 null 且 invalid */
    readonly file: EncryptedTokenFile | null
    readonly invalid: boolean
    readonly error: string
  }
  const ENC_IDLE: EncState = { phase: 'idle', info: null, file: null, invalid: false, error: '' }
  /** 改仓库设置、换令牌后重新检查的防抖 */
  const ENC_DEBOUNCE_MS = 300

  const enc = shallowRef<EncState>(ENC_IDLE)
  const encBusy = ref(false)
  const encForm = ref(false)
  const encConfirming = ref(false)
  const encError = ref('')
  const pass1 = ref('')
  const pass2 = ref('')
  const unlockPass = ref('')
  const record = shallowRef<TokenBackupRecord | null>(null)
  const fingerprint = ref('')
  let encSeq = 0
  let encTimer: ReturnType<typeof setTimeout> | undefined

  const failMessage = (error: unknown): string => (error instanceof Error ? error.message : String(error))
  const encTargetKey = (info: { repo: string; branch: string; path: string }): string =>
    `${info.repo}@${info.branch}:${info.path}`.toLowerCase()

  const encPath = computed(() => enc.value.info?.path ?? tokenFilePath(draftSettings.value?.path ?? DEFAULT_GROUPS_STORAGE.path))

  const encStatusText = computed(() => {
    const state = enc.value
    if (state.phase === 'loading' || state.phase === 'idle') return t('groupsTokenBackupChecking')
    if (state.phase === 'error') return state.error
    if (state.phase === 'need_login') return t('groupsNeedGithubPage')
    if (!state.info?.exists) return t('groupsTokenBackupMissing')
    if (state.invalid || !state.file) return t('groupsTokenBackupInvalid', { path: state.info.path })
    const at = Date.parse(state.file.savedAt)
    return Number.isNaN(at) ? t('groupsTokenBackupFoundNoTime') : t('groupsTokenBackupFound', { time: timeText(at) })
  })

  /** 本机没有令牌，仓库中有有效的加密令牌：可用口令解锁 */
  const encUnlockable = computed(() => !saved.value && enc.value.phase === 'ready' && enc.value.file !== null)
  const encCanSave = computed(
    () => !encBusy.value && saved.value !== '' && enc.value.phase === 'ready' && enc.value.info?.canWrite === true
  )
  const encCanDelete = computed(() => !encBusy.value && saved.value !== '' && enc.value.info?.exists === true && enc.value.info.canWrite)
  /** 本机令牌换了，而仓库中的文件还是上次本机保存（解锁）的那份 */
  const encOutdated = computed(() => {
    const info = enc.value.info
    const last = record.value
    return Boolean(
      info?.exists &&
      saved.value &&
      fingerprint.value &&
      last &&
      last.target === encTargetKey(info) &&
      last.sha === info.sha &&
      last.fingerprint !== fingerprint.value
    )
  })

  // ---- 设置步骤（① 建仓库 ② 建令牌并粘贴 ③ 测试并切换 ④ 加密备份令牌） ----

  type StepKey = 'repo' | 'token' | 'switch' | 'backup'
  interface Step {
    readonly key: StepKey
    readonly n: string
    readonly title: MessageKey
    readonly done: boolean
  }

  /** 已在用（或已切换到）当前填写的配置仓库 */
  const switched = computed(() => storage.value.backend === 'config-repo' && switchLabel.value === null)
  const steps = computed((): Step[] => [
    // 仓库存在：测试连接成功过、已切换过去，或读到了仓库里的加密令牌信息
    { key: 'repo', n: '1', title: 'groupsStepRepo', done: testOk.value || switched.value || enc.value.info !== null },
    { key: 'token', n: '2', title: 'groupsStepToken', done: saved.value !== '' || appSignedIn.value },
    { key: 'switch', n: '3', title: 'groupsStepSwitch', done: switched.value },
    {
      key: 'backup',
      n: '4',
      title: 'groupsStepBackup',
      // 用 GitHub 登录（没有精细令牌）时不需要备份：新浏览器再登录一次即可
      done:
        (appSignedIn.value && saved.value === '') ||
        (enc.value.info?.exists === true && enc.value.file !== null && !enc.value.invalid && !encOutdated.value)
    }
  ])
  const setupDone = computed(() => steps.value.every(step => step.done))
  /** 展开的步骤：第一个没完成的 */
  const currentStep = computed((): StepKey | null => steps.value.find(step => !step.done)?.key ?? null)
  const repoUrl = computed(() => newConfigRepoUrl(normalizeRepoName(repoDraft.value) ?? ''))
  const tokenUrl = computed(() => newGroupsTokenUrl(normalizeRepoName(repoDraft.value) ?? ''))

  async function loadTokenFile(): Promise<void> {
    clearTimeout(encTimer)
    const settings = backendDraft.value === 'config-repo' ? draftSettings.value : null
    const seq = ++encSeq
    if (!settings) {
      enc.value = ENC_IDLE
      return
    }
    enc.value = { ...enc.value, phase: 'loading' }
    let result: RepoResponse<TokenFileInfo>
    try {
      result = await sendRepo<TokenFileInfo>({ type: 'ghp:groups-repo', action: 'token-read', settings })
    } catch (error) {
      result = { ok: false, error: { kind: 'other', message: failMessage(error) } }
    }
    if (seq !== encSeq) return
    if (!result.ok) {
      // 还不知道帐户（没开过 github.com、没令牌、仓库栏空）：提示去打开 GitHub，不算出错
      if (result.error.kind === 'no_repo') enc.value = { ...ENC_IDLE, phase: 'need_login' }
      else enc.value = { ...ENC_IDLE, phase: 'error', error: result.error.message }
      return
    }
    let file: EncryptedTokenFile | null = null
    if (result.data.text !== null) {
      try {
        file = parseTokenFile(result.data.text)
      } catch {
        file = null
      }
    }
    enc.value = { phase: 'ready', info: result.data, file, invalid: result.data.exists && file === null, error: '' }
  }

  function scheduleTokenFile(): void {
    clearTimeout(encTimer)
    encTimer = setTimeout(() => void loadTokenFile(), ENC_DEBOUNCE_MS)
  }
  watch(
    () =>
      [
        backendDraft.value,
        JSON.stringify(draftSettings.value),
        saved.value,
        seenLogin.value,
        tokenReady.value,
        storageReady.value
      ] as const,
    () => {
      if (tokenReady.value && storageReady.value) scheduleTokenFile()
    }
  )
  watch(
    saved,
    token => {
      fingerprint.value = ''
      if (token)
        void tokenFingerprint(token).then(
          value => saved.value === token && (fingerprint.value = value),
          () => undefined
        )
    },
    { immediate: true }
  )
  void groupsTokenBackupItem.getValue().then(
    value => (record.value = readTokenBackupRecord(value)),
    () => undefined
  )
  const unwatchRecord = groupsTokenBackupItem.watch(value => (record.value = readTokenBackupRecord(value)))

  /** 记下这份加密文件对应的令牌指纹（只在本机），用来提示过期 */
  async function rememberBackup(at: { repo: string; branch: string; path: string }, sha: string | null, token: string): Promise<void> {
    try {
      if (sha === null) {
        await groupsTokenBackupItem.setValue(null)
        return
      }
      const next: TokenBackupRecord = { target: encTargetKey(at), sha, fingerprint: await tokenFingerprint(token) }
      await groupsTokenBackupItem.setValue(next)
      record.value = next
    } catch {
      // 只影响过期提示
    }
  }

  function openEncForm(): void {
    encError.value = ''
    pass1.value = ''
    pass2.value = ''
    encForm.value = true
  }

  function closeEncForm(): void {
    encForm.value = false
    encError.value = ''
    pass1.value = ''
    pass2.value = ''
  }

  /** 加密（口令输两次）→ 本页先解密核对 → 交给后台写入 token.enc.json */
  async function saveEncrypted(): Promise<void> {
    const settings = draftSettings.value
    const token = saved.value
    if (!settings || !token || encBusy.value) return
    const problem = checkPassphrase(pass1.value)
    if (problem) {
      encError.value =
        problem.kind === 'too_short'
          ? t('groupsPassphraseTooShort', { min: PASSPHRASE_MIN_LENGTH, minComplex: PASSPHRASE_MIN_LENGTH_COMPLEX })
          : t('groupsPassphraseTooSimple', {
              min: PASSPHRASE_MIN_LENGTH,
              missing: problem.missing.map(item => t(PASSPHRASE_CLASS_LABELS[item])).join(t('groupsPassphraseClassSeparator'))
            })
      return
    }
    if (pass1.value !== pass2.value) {
      encError.value = t('groupsPassphraseMismatch')
      return
    }
    encBusy.value = true
    encError.value = ''
    let done = false
    try {
      const file = await encryptToken(token, pass1.value)
      const text = serializeTokenFile(file)
      // 上传前核对：同一口令能从写出的文本解出同一令牌
      if ((await decryptToken(parseTokenFile(text), pass1.value)) !== token) throw new Error('round-trip check failed')
      const result = await sendRepo<TokenWriteResult>({ type: 'ghp:groups-repo', action: 'token-write', settings, text })
      if (!result.ok) {
        encError.value = result.error.message
        return
      }
      await rememberBackup(result.data, result.data.sha, token)
      done = true
      toast.show('success', 'groupsTokenBackupSaved')
    } catch (error) {
      encError.value = t('groupsMigrateFailed', { message: failMessage(error) })
    } finally {
      pass1.value = ''
      pass2.value = ''
      encBusy.value = false
    }
    if (done) {
      closeEncForm()
      await loadTokenFile()
    }
  }

  /** 用口令解密仓库中的令牌，存到本机（与手动填写令牌相同） */
  async function unlock(): Promise<void> {
    const { file, info } = enc.value
    if (!file || !info || encBusy.value || unlockPass.value === '') return
    encBusy.value = true
    encError.value = ''
    try {
      let plain: string
      try {
        plain = await decryptToken(file, unlockPass.value)
      } catch (error) {
        encError.value =
          error instanceof TokenCryptoError && error.kind === 'wrong_passphrase'
            ? t('groupsTokenUnlockWrong')
            : t('groupsTokenBackupInvalid', { path: info.path })
        return
      }
      const token = normalizeGroupsToken(plain)
      if (!token) {
        encError.value = t('groupsTokenUnlockBadToken')
        return
      }
      try {
        await groupsTokenItem.setValue(token)
      } catch {
        toast.show('danger', 'saveFailed')
        return
      }
      adopt(token)
      await rememberBackup(info, info.sha, token)
      toast.show('success', 'groupsTokenUnlocked')
    } finally {
      unlockPass.value = ''
      encBusy.value = false
    }
    // 只有成功时走到这里（失败都在上面 return 了）
    await loadTokenFile()
  }

  // ---- 「我之前设置过」：新浏览器上用口令恢复（解锁令牌 + 切到配置仓库） ----

  const restoreOpen = ref(false)
  const restoreBusy = ref(false)
  const restoreWho = ref('')
  const restorePass = ref('')
  const restoreMsg = ref('')
  /** 本机没有令牌（或正在恢复中途刚存了令牌）时显示 */
  const restoreVisible = computed(
    () => storageReady.value && tokenReady.value && appReady.value && ((!saved.value && !appSignedIn.value) || restoreOpen.value)
  )

  /** 恢复区里用 GitHub 登录成功：切到配置仓库（与口令恢复相同的迁移询问） */
  async function afterAppLogin(): Promise<void> {
    if (storage.value.backend === 'config-repo') return
    backendDraft.value = 'config-repo'
    if (switchLabel.value) await migrate()
  }

  /** 输入的用户名或仓库 → 配置仓库全名；留空用页面上识别到的登录名；写法不对时为 '' */
  const restoreTarget = computed(() => {
    const text = restoreWho.value.trim()
    if (text.includes('/')) return normalizeRepoName(text) ?? ''
    const login = text === '' ? seenLogin.value : normalizeGithubLogin(text.replace(/^@/, ''))
    return login ? `${login}/${DEFAULT_CONFIG_REPO_NAME}` : ''
  })

  function openRestore(): void {
    restoreWho.value = ''
    restorePass.value = ''
    restoreMsg.value = ''
    restoreOpen.value = true
  }

  function closeRestore(): void {
    settleAsk(null)
    restoreOpen.value = false
    restorePass.value = ''
    restoreMsg.value = ''
  }

  /** 读仓库里的 token.enc.json → 口令解密 → 存令牌 → 切到该配置仓库（本机已有分组时询问合并或覆盖） */
  async function restore(): Promise<void> {
    if (restoreBusy.value || busy.value || restorePass.value === '') return
    const repo = restoreTarget.value
    if (!repo) {
      restoreMsg.value = restoreWho.value.trim() === '' ? t('groupsRestoreNeedWho') : t('groupsRestoreBadWho')
      return
    }
    const settings: RepoSettings = {
      repo,
      path: normalizeRepoPath(pathDraft.value) ?? DEFAULT_GROUPS_STORAGE.path,
      branch: normalizeRepoBranch(branchDraft.value) ?? DEFAULT_GROUPS_STORAGE.branch
    }
    restoreBusy.value = true
    restoreMsg.value = t('groupsRestoreLooking', { repo })
    const pass = restorePass.value
    let unlocked: boolean
    try {
      let result: RepoResponse<TokenFileInfo>
      try {
        result = await sendRepo<TokenFileInfo>({ type: 'ghp:groups-repo', action: 'token-read', settings })
      } catch (error) {
        result = { ok: false, error: { kind: 'other', message: failMessage(error) } }
      }
      if (!result.ok) {
        restoreMsg.value = t('groupsRestoreReadFailed', { repo, message: result.error.message })
        return
      }
      const info = result.data
      if (!info.exists || info.text === null) {
        restoreMsg.value = t('groupsRestoreNoFile', { repo, path: info.path })
        return
      }
      let file: EncryptedTokenFile
      try {
        file = parseTokenFile(info.text)
      } catch {
        restoreMsg.value = t('groupsTokenBackupInvalid', { path: info.path })
        return
      }
      let plain: string
      try {
        plain = await decryptToken(file, pass)
      } catch (error) {
        restoreMsg.value =
          error instanceof TokenCryptoError && error.kind === 'wrong_passphrase'
            ? t('groupsTokenUnlockWrong')
            : t('groupsTokenBackupInvalid', { path: info.path })
        return
      }
      const token = normalizeGroupsToken(plain)
      if (!token) {
        restoreMsg.value = t('groupsTokenUnlockBadToken')
        return
      }
      try {
        await groupsTokenItem.setValue(token)
      } catch {
        restoreMsg.value = t('saveFailed')
        return
      }
      adopt(token)
      await rememberBackup(info, info.sha, token)
      unlocked = true
      restorePass.value = ''
      // 仓库栏：默认仓库（登录名/github-groups-config）留空，其余写上
      repoDraft.value = restoreWho.value.trim() === '' && repo === repoPlaceholder.value ? '' : repo
      pathDraft.value = settings.path
      branchDraft.value = settings.branch
      backendDraft.value = 'config-repo'
      const same =
        storage.value.backend === 'config-repo' &&
        storage.value.repo.toLowerCase() === settings.repo.toLowerCase() &&
        storage.value.path === settings.path &&
        storage.value.branch === settings.branch
      if (!same) {
        restoreMsg.value = t('groupsRestoreSwitching', { repo })
        await migrate()
      }
    } finally {
      restorePass.value = ''
      restoreBusy.value = false
    }
    if (!unlocked) return
    if (storage.value.backend === 'config-repo') {
      restoreOpen.value = false
      restoreMsg.value = ''
      toast.show('success', 'groupsRestoreDone', { repo })
      void sendRepo({ type: 'ghp:groups-repo', action: 'pull' })
    } else {
      // 令牌已解锁，只是没切换（取消了询问或出错）：可在下方第 3 步再切换
      restoreOpen.value = false
      restoreMsg.value = ''
      toast.show('success', 'groupsTokenUnlocked')
    }
    await loadTokenFile()
  }

  async function deleteEncrypted(): Promise<void> {
    const settings = draftSettings.value
    if (!settings || encBusy.value) return
    encBusy.value = true
    encError.value = ''
    try {
      const result = await sendRepo<TokenWriteResult>({ type: 'ghp:groups-repo', action: 'token-delete', settings })
      if (!result.ok) {
        encError.value = result.error.message
        return
      }
      await rememberBackup(result.data, null, '')
      record.value = null
      toast.show('success', 'groupsTokenBackupDeleted')
    } catch (error) {
      encError.value = t('groupsMigrateFailed', { message: failMessage(error) })
    } finally {
      encBusy.value = false
    }
    await loadTokenFile()
  }

  async function syncNow(): Promise<void> {
    busy.value = true
    try {
      const result = await sendRepo<RepoSyncStatus>({ type: 'ghp:groups-repo', action: 'sync' })
      if (result.ok) {
        status.value = result.data
        if (result.data.error) toast.show('danger', 'groupsMigrateFailed', { message: result.data.error.message })
        else toast.show('success', 'groupsSyncDone')
      } else {
        toast.show('danger', 'groupsMigrateFailed', { message: result.error.message })
      }
    } catch (error) {
      toast.show('danger', 'groupsMigrateFailed', { message: error instanceof Error ? error.message : String(error) })
    } finally {
      busy.value = false
    }
    await refreshUsage()
  }

  /** 冲突备份：每个帐户取最新的一份，存为导出格式（可在本页「导入分组」恢复） */
  function downloadBackups(): void {
    const owners: ExportFile['owners'] = {}
    for (const backup of backups.value) if (!(backup.owner in owners)) owners[backup.owner] = backup.state
    const now = new Date()
    const day = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(part => String(part).padStart(2, '0')).join('-')
    downloadText(`github-plus-groups-backup-${day}.json`, `${JSON.stringify(buildExport(owners, now), null, 2)}\n`)
  }

  async function clearBackups(): Promise<void> {
    try {
      await local().remove(BACKUPS_KEY)
      backups.value = []
    } catch {
      toast.show('danger', 'saveFailed')
    }
  }

  async function exportFile(): Promise<void> {
    try {
      const now = new Date()
      const file = await groupStore.exportAll(now)
      const day = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(part => String(part).padStart(2, '0')).join('-')
      downloadText(`github-plus-groups-${day}.json`, `${JSON.stringify(file, null, 2)}\n`)
    } catch {
      toast.show('danger', 'readFailed')
    }
  }

  /** 导入分组文件（本扩展或 Repository Groups 导出），或含分组的全部备份文件 */
  async function importFile(blob: Blob): Promise<void> {
    let raw: unknown
    try {
      raw = JSON.parse(await blob.text())
    } catch {
      toast.show('danger', 'invalidFormat')
      return
    }
    const record = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {}
    const file = record.format === BACKUP_FORMAT ? record.groups : raw
    try {
      const summary = await groupStore.importAll(file)
      toast.show('success', 'groupsImported', { owners: summary.owners, groups: summary.groups })
    } catch {
      toast.show('danger', 'invalidFormat')
    }
    await refreshUsage()
  }

  async function clearAll(): Promise<void> {
    try {
      await groupStore.clearAll()
      toast.show('success', 'groupsCleared')
    } catch {
      toast.show('danger', 'saveFailed')
    }
    await refreshUsage()
  }
</script>

<style scoped>
  .groups-section {
    gap: 24px;
    min-width: 0;
  }

  .subsection {
    display: grid;
    gap: 16px;
    min-width: 0;
  }

  .storage-heading {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--gcn-border);
  }

  .storage-controls {
    flex: 0 1 auto;
    min-width: 0;
  }

  .storage-usage {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 4px 16px;
  }

  .subsection-title {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
  }

  .or-title {
    margin: 8px 0 0;
    font-size: 12px;
    font-weight: 600;
    color: var(--gcn-fg-muted);
  }

  .token {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .token-input {
    flex: 1 1 180px;
    min-width: 0;
  }

  .token-status,
  .usage {
    margin: 0;
    font-size: 12px;
    color: var(--gcn-fg-muted);
  }

  .token-status {
    min-height: 1.5em;
  }

  .token-status-danger {
    color: var(--gcn-danger-fg);
  }

  .row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }

  .pass-fields {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(180px, 100%), 1fr));
    gap: 12px;
  }

  .repo-fields {
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr);
    gap: 12px;
  }

  .field {
    display: grid;
    gap: 6px;
    min-width: 0;
  }

  .field-label,
  .hint,
  .ask-text {
    margin: 0;
    font-size: 12px;
    color: var(--gcn-fg-muted);
    line-height: 1.65;
    overflow-wrap: anywhere;
  }

  .hint-warn {
    color: var(--gcn-attention-fg);
  }

  .hint-danger {
    color: var(--gcn-danger-fg);
  }

  /* 状态块、恢复区、询问区：同插件其他卡片的描边与圆角 */
  .ask,
  .sync,
  .restore {
    display: grid;
    gap: 12px;
    padding: 16px;
    border: 1px solid var(--gcn-border);
    border-radius: var(--gcn-radius-lg);
  }

  .ask {
    background: var(--gcn-bg-muted);
    border: 0;
  }

  .ask-text {
    color: var(--gcn-fg);
  }

  .restore-open {
    justify-self: start;
  }

  .sync-title {
    margin: 0;
    font-size: 14px;
    font-weight: 600;
    overflow-wrap: anywhere;
  }

  .setup,
  .advanced {
    border: 1px solid var(--gcn-border);
    border-radius: var(--gcn-radius-lg);
    min-width: 0;
  }

  .setup-title,
  .step-title,
  .advanced-title {
    cursor: pointer;
  }

  /* 折叠标题：与更新说明等 details 一致的悬停反馈与焦点框 */
  .setup-title,
  .advanced-title {
    padding: 14px 16px;
    line-height: 1.5;
    border-radius: var(--gcn-radius-lg);
  }

  .setup-title:hover,
  .advanced-title:hover {
    background: var(--gcn-invisible-hover-bg);
  }

  .setup-title:focus-visible,
  .advanced-title:focus-visible {
    outline: 2px solid var(--gcn-focus);
    outline-offset: -2px;
  }

  .setup[open] > .setup-title,
  .advanced[open] > .advanced-title {
    border-bottom: 1px solid var(--gcn-border-muted);
    border-radius: var(--gcn-radius-lg) var(--gcn-radius-lg) 0 0;
  }

  .setup-title {
    font-size: 14px;
    font-weight: 600;
  }

  .advanced-title {
    font-size: 14px;
    font-weight: 600;
  }

  .setup-body,
  .advanced-body {
    display: grid;
    gap: 16px;
    padding: 16px;
  }

  .steps {
    display: grid;
    gap: 0;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .step-title {
    display: flex;
    gap: 8px;
    align-items: center;
    font-size: 13px;
    list-style: none;
    padding: 12px 0;
    font-weight: 600;
    line-height: 1.5;
  }

  .step + .step {
    border-top: 1px solid var(--gcn-border-muted);
  }

  .step-title::after {
    content: '';
    width: 6px;
    height: 6px;
    margin: 0 4px 0 auto;
    border-right: 1px solid currentColor;
    border-bottom: 1px solid currentColor;
    transform: rotate(-45deg);
    flex: none;
  }

  details[open] > .step-title::after {
    transform: rotate(45deg);
  }

  .step-title:focus-visible {
    outline: 2px solid var(--gcn-focus);
    outline-offset: 2px;
    border-radius: var(--gcn-radius);
  }

  .step-title::-webkit-details-marker {
    display: none;
  }

  .step-mark {
    display: inline-grid;
    place-items: center;
    width: 22px;
    height: 22px;
    flex: none;
    border: 1px solid var(--gcn-border);
    border-radius: 50%;
    font-size: 12px;
    font-weight: 600;
  }

  .step-done .step-title {
    color: var(--gcn-fg-muted);
    font-weight: 400;
  }

  .step-done .step-mark,
  .check {
    color: var(--gcn-success-fg);
    border-color: var(--gcn-success-fg);
  }

  .step-body,
  .backup {
    display: grid;
    gap: 12px;
  }

  .step-body {
    padding: 0 0 16px 30px;
  }

  .data-actions {
    justify-content: space-between;
    border-top: 1px solid var(--gcn-border-muted);
    padding-top: 16px;
  }

  .mono {
    font-family: var(--gcn-font-mono);
    font-weight: 400;
  }

  .notes {
    display: grid;
    gap: 6px;
    margin: 0;
    padding-left: 24px;
    color: var(--gcn-fg-muted);
    font-size: 12px;
    line-height: 1.65;
  }

  .link {
    color: var(--gcn-accent);
    text-decoration: none;
  }

  .link:hover {
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }

  /* 窄屏：仓库的三个字段改为单列，避免挤压 */
  @media (max-width: 560px) {
    .storage-heading {
      align-items: stretch;
      flex-direction: column;
    }

    .storage-controls > :first-child {
      flex: 1;
      min-width: 0;
    }

    .repo-fields {
      grid-template-columns: 1fr;
    }

    .step-body {
      padding-left: 0;
    }
  }
</style>
