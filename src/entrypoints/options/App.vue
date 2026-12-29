<template>
  <div class="options">
    <header class="options-header">
      <img class="options-logo" :src="LOGO_URL" width="32" height="32" alt="" />
      <div class="options-brand">
        <h1 class="options-title">{{ t('appName') }}</h1>
        <span v-if="version" class="options-version" data-test="version">v{{ version }}</span>
        <UpdateBadge />
      </div>
      <div class="options-actions">
        <UpdateCheckButton />
        <TransferTools
          :import-label="t('importBackup')"
          :export-label="t('exportBackup')"
          @import="importScope($event, 'all')"
          @export="exportScope('all')"
        />
        <UiButton size="sm" :href="FEEDBACK_URL" target="_blank" rel="noopener noreferrer" data-test="feedback">
          {{ t('feedback') }}
        </UiButton>
        <UiButton size="sm" data-test="donate-author" @click="donateOpen = true">{{ t('donateAuthor') }}</UiButton>
      </div>
    </header>

    <main class="options-main">
      <UiTabs v-model="tab" :tabs="tabs" :label="t('settings')">
        <template #translation>
          <div class="options-group">
            <TranslationSwitch />
            <ExcludedPathsSection />
            <UiTabs v-model="dictionaryTab" :tabs="dictionaryTabs" :label="t('dictionaries')" variant="pill">
              <template #custom><CustomEntriesSection /></template>
              <template #builtin><DictionarySection /></template>
              <template #terms><TermReplacementsSection /></template>
              <template #actions>
                <UiButton size="sm" :href="CONTRIBUTE_DICTIONARY_URL" target="_blank" rel="noreferrer" data-test="contribute-dictionary">
                  {{ t('contributeDictionary') }}
                </UiButton>
              </template>
            </UiTabs>
          </div>
        </template>
        <template #accelerate><AccelerateSection /></template>
        <template #purify><SearchBlockSection /></template>
        <template #enhance>
          <UiTabs v-model="enhanceTab" :tabs="enhanceTabs" :label="t('enhanceSection')" variant="pill">
            <template #auto-load><AutoLoadSection /></template>
            <template #downloads><DownloadCountSection :active="tab === 'enhance' && enhanceTab === 'downloads'" /></template>
            <template #new-tab><NewTabSection /></template>
            <template #freshness><FreshnessSection /></template>
            <template #time-format><TimeFormatSection /></template>
            <template #bilingual><BilingualSection /></template>
            <template #groups><GroupsSection /></template>
          </UiTabs>
        </template>
        <template #enterprise><EnterpriseSection /></template>
      </UiTabs>

      <UpdateSection />

      <section class="section" aria-labelledby="about-title">
        <h2 id="about-title" class="section-title">{{ t('about') }}</h2>
        <dl class="pairs">
          <dt>{{ t('githubRepository') }}</dt>
          <dd>
            <a class="link" :href="REPOSITORY_URL" target="_blank" rel="noreferrer" data-test="repository">
              {{ REPOSITORY_LABEL }}
            </a>
          </dd>
        </dl>
      </section>
    </main>

    <UiBackToTop page :label="t('backToTop')" />
    <ToastHost />
    <DonateDialog v-model:open="donateOpen" />
  </div>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import GroupsSection from '../../components/groups/GroupsSection.vue'
  import ToastHost from '../../components/ToastHost.vue'
  import type { UiTab } from '../../components/ui/types'
  import UiBackToTop from '../../components/ui/UiBackToTop.vue'
  import UiButton from '../../components/ui/UiButton.vue'
  import UiTabs from '../../components/ui/UiTabs.vue'
  import { useI18n, useUiPreferencesSync } from '../../components/ui-preferences'
  import UpdateBadge from '../../components/UpdateBadge.vue'
  import UpdateCheckButton from '../../components/UpdateCheckButton.vue'
  import DonateDialog from '../../components/DonateDialog.vue'
  import { provideUpdateCheck } from '../../components/useUpdateCheck'
  import type { MessageKey } from '../../i18n'
  import { CONTRIBUTE_DICTIONARY_URL, FEEDBACK_URL, getExtensionDisplayVersion, REPOSITORY_URL } from '../../shared/extension'
  import AccelerateSection from './AccelerateSection.vue'
  import AutoLoadSection from './AutoLoadSection.vue'
  import BilingualSection from './BilingualSection.vue'
  import CustomEntriesSection from './CustomEntriesSection.vue'
  import DictionarySection from './DictionarySection.vue'
  import DownloadCountSection from './DownloadCountSection.vue'
  import EnterpriseSection from './EnterpriseSection.vue'
  import ExcludedPathsSection from './ExcludedPathsSection.vue'
  import FreshnessSection from './FreshnessSection.vue'
  import NewTabSection from './NewTabSection.vue'
  import SearchBlockSection from './SearchBlockSection.vue'
  import TermReplacementsSection from './TermReplacementsSection.vue'
  import TimeFormatSection from './TimeFormatSection.vue'
  import TranslationSwitch from './TranslationSwitch.vue'
  import TransferTools from './TransferTools.vue'
  import UpdateSection from './UpdateSection.vue'
  import { useBackup } from './useBackup'

  /** 扩展图标（public/ 下的文件）。用绑定而非静态属性：模板里静态的绝对路径会被编译成模块导入 */
  const LOGO_URL = '/icon/96.png'
  /** 显示的存储库地址：省略协议 */
  const REPOSITORY_LABEL = REPOSITORY_URL.replace(/^https:\/\//, '')

  /** 标签：值是 UiTabs 的插槽名，文字取自界面文案 */
  interface TabDef {
    readonly value: string
    readonly label: MessageKey
  }

  /** 按功能分标签页：汉化、加速、净化（搜索结果）、增强、企业版站点。值是 UiTabs 的插槽名 */
  const TABS: readonly TabDef[] = [
    { value: 'translation', label: 'translationSection' },
    { value: 'accelerate', label: 'accelerateSection' },
    { value: 'purify', label: 'purifySection' },
    { value: 'enhance', label: 'enhanceSection' },
    { value: 'enterprise', label: 'enterpriseSection' }
  ]
  /** 汉化设置里的词库和术语偏好 */
  const DICTIONARY_TABS: readonly TabDef[] = [
    { value: 'custom', label: 'customEntries' },
    { value: 'builtin', label: 'builtinDictionary' },
    { value: 'terms', label: 'termReplacements' }
  ]
  /**
   * 增强设置里的各功能：自动加载、下载次数（个人访问令牌）、新标签页打开、更新时间着色（颜色）、时间格式、中英对照、存储库分组；
   * 图片预览、下载文件夹、中文版自述只在弹出页开关
   */
  const ENHANCE_TABS: readonly TabDef[] = [
    { value: 'auto-load', label: 'autoLoad' },
    { value: 'downloads', label: 'downloadCount' },
    { value: 'new-tab', label: 'newTab' },
    { value: 'freshness', label: 'freshness' },
    { value: 'time-format', label: 'timeFormat' },
    { value: 'bilingual', label: 'bilingual' },
    { value: 'groups', label: 'groupsSection' }
  ]

  useUiPreferencesSync()
  provideUpdateCheck()
  const { t } = useI18n()
  const version = getExtensionDisplayVersion()
  const donateOpen = ref(false)
  const { exportScope, importScope } = useBackup()
  const labelled = (defs: readonly TabDef[]): UiTab[] => defs.map(({ value, label }) => ({ value, label: t(label) }))
  // 仓库列表的分组设置和排序快捷入口都要打开两层标签。
  const showGroups = location.hash === '#groups' || location.hash === '#groups-sort'
  const tab = ref(showGroups ? 'enhance' : 'translation')
  const tabs = computed(() => labelled(TABS))
  const dictionaryTab = ref('custom')
  const dictionaryTabs = computed(() => labelled(DICTIONARY_TABS))
  const enhanceTab = ref(showGroups ? 'groups' : 'auto-load')
  const enhanceTabs = computed(() => labelled(ENHANCE_TABS))
</script>

<style scoped>
  .options {
    max-width: 760px;
    margin: 0 auto;
    padding: 32px 24px 48px;
  }

  .options-header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
    padding-bottom: 24px;
    margin-bottom: 8px;
  }

  /* 图标自带深色底：描一圈细边，深色背景上也能看出轮廓 */
  .options-logo {
    flex: none;
    border-radius: 7px;
    box-shadow: 0 0 0 1px var(--gcn-border-muted);
  }

  /* 名称与版本号按文字基线对齐；窄屏时版本号换到下一行 */
  .options-brand {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    column-gap: 8px;
    min-width: 0;
  }

  .options-title {
    font-size: 24px;
    font-weight: 600;
  }

  /* 备份与反馈：靠右；窄屏时换到下一行 */
  .options-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-left: auto;
  }

  .options-version {
    font-size: 14px;
    font-variant-numeric: tabular-nums;
    color: var(--gcn-fg-muted);
    white-space: nowrap;
  }

  .options-main,
  .options-group {
    display: grid;
    gap: 40px;
  }

  /* 窄屏时值换到名称下方 */
  .pairs {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 4px 16px;
    margin: 0;
    padding: 12px 16px;
    border: 1px solid var(--gcn-border);
    border-radius: var(--gcn-radius-lg);
  }

  .pairs dd {
    min-width: 0;
    margin: 0;
    overflow-wrap: anywhere;
  }

  .link {
    color: var(--gcn-accent);
    text-decoration: none;
  }

  .link:hover {
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }
</style>
