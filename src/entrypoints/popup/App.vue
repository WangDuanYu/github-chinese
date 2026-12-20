<template>
  <main class="popup" :class="{ 'is-loading': !settingsReady }">
    <header class="popup-header">
      <img class="popup-logo" :src="LOGO_URL" width="20" height="20" alt="" />
      <div class="popup-brand">
        <h1 class="popup-title">{{ t('appName') }}</h1>
        <span v-if="version" class="popup-version" data-test="version">v{{ version }}</span>
        <UpdateBadge />
      </div>
      <UiButton
        class="popup-end"
        variant="invisible"
        size="sm"
        icon
        :aria-label="themeLabel"
        :title="themeLabel"
        :disabled="!settingsReady"
        data-test="theme-toggle"
        @click="cycleTheme"
      >
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" class="popup-icon">
          <template v-if="settings.theme === 'light'">
            <circle cx="8" cy="8" r="3" fill="none" stroke="currentColor" stroke-width="1.5" />
            <path
              d="M8 1v1.5M8 13.5V15M1 8h1.5M13.5 8H15M3.05 3.05l1.06 1.06M11.89 11.89l1.06 1.06M3.05 12.95l1.06-1.06M11.89 4.11l1.06-1.06"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
            />
          </template>
          <path
            v-else-if="settings.theme === 'dark'"
            d="M13.5 9.6A5.75 5.75 0 0 1 6.4 2.5a5.75 5.75 0 1 0 7.1 7.1Z"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linejoin="round"
          />
          <template v-else>
            <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.5" />
            <path d="M8 2a6 6 0 0 0 0 12Z" fill="currentColor" />
          </template>
        </svg>
      </UiButton>
    </header>
    <div class="app">
      <section class="popup-section popup-status">
        <UiSwitch class="popup-enable" :label="t('enable')" :checked="settings.enabled" :disabled="!settingsReady" @change="setEnabled" />
        <div class="popup-row">
          <span>{{ t('status') }}</span>
          <span class="popup-row-end">
            <span class="state" :class="`state-${state}`" role="status" data-test="state">
              <span class="state-dot" aria-hidden="true"></span>
              {{ t(PAGE_STATE_MESSAGE[state]) }}
            </span>
            <UiButton v-if="state === 'not-ready'" size="sm" @click="reloadTab">{{ t('reload') }}</UiButton>
            <UiButton v-else-if="state === 'unauthorized'" variant="primary" size="sm" @click="authorize">
              {{ t('authorize') }}
            </UiButton>
          </span>
        </div>
      </section>

      <GeneralSection class="popup-section" />
      <LanguageSection class="popup-section" />
    </div>
    <footer class="popup-footer">
      <UiButton size="sm" @click="openOptions">{{ t('settings') }}</UiButton>
      <UiButton size="sm" data-test="sponsor-author" @click="donateOpen = true">{{ t('sponsorAuthor') }}</UiButton>
      <UpdateCheckButton />
      <UiButton v-if="tab" size="sm" :disabled="!canToggleExcluded" @click="toggleExcluded">
        {{ excluded ? t('includePage') : t('excludePage') }}
      </UiButton>
      <UiButton
        class="popup-end"
        variant="invisible"
        size="sm"
        icon
        :href="REPOSITORY_URL"
        target="_blank"
        rel="noreferrer"
        :aria-label="t('githubRepository')"
        :title="t('githubRepository')"
        data-test="repository"
      >
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" class="popup-icon">
          <path
            fill="currentColor"
            d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z"
          />
        </svg>
      </UiButton>
    </footer>

    <ToastHost />
    <DonateDialog v-model:open="donateOpen" />
  </main>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import DonateDialog from '../../components/DonateDialog.vue'
  import ToastHost from '../../components/ToastHost.vue'
  import UiButton from '../../components/ui/UiButton.vue'
  import UiSwitch from '../../components/ui/UiSwitch.vue'
  import { THEME_MESSAGE, useI18n, useUiPreferencesSync } from '../../components/ui-preferences'
  import UpdateBadge from '../../components/UpdateBadge.vue'
  import UpdateCheckButton from '../../components/UpdateCheckButton.vue'
  import { provideUpdateCheck } from '../../components/useUpdateCheck'
  import { REPOSITORY_URL } from '../../shared/extension'
  import GeneralSection from './GeneralSection.vue'
  import LanguageSection from './LanguageSection.vue'
  import { PAGE_STATE_MESSAGE, usePopup } from './usePopup'

  /** 扩展图标（public/ 下的文件）。用绑定而非静态属性：模板里静态的绝对路径会被编译成模块导入 */
  const LOGO_URL = '/icon/48.png'

  useUiPreferencesSync()
  provideUpdateCheck()
  const { t } = useI18n()
  const donateOpen = ref(false)

  const {
    version,
    settings,
    settingsReady,
    tab,
    state,
    excluded,
    canToggleExcluded,
    setEnabled,
    cycleTheme,
    toggleExcluded,
    authorize,
    reloadTab,
    openOptions
  } = usePopup()

  const themeLabel = computed(() => t('appearanceCurrent', { mode: t(THEME_MESSAGE[settings.value.theme]) }))
</script>

<style scoped>
  /*
 * 宽度：语言标签（中文界面 4 字，英文界面一个单词）与下拉（最小 180px）放得下同一行。
 * min-width：弹出页比 330px 宽时铺满，不留空白；计算弹出页宽度时百分比不计，仍为 330px
 * 高度：弹性列布局，最多到浏览器弹出页上限 600px；头部与底部固定，只让中间的 .app 滚动，
 * 这样滚动条只在内容区出现，不会让整个弹出页（连按钮一起）滚动。
 */
  /* 整页不滚动：只让 .app 滚动。不设 height:100%——popup 视口高度随内容计算，百分比高度会塌缩 */
  :global(html),
  :global(body) {
    overflow: hidden;
  }

  .popup {
    display: flex;
    flex-direction: column;
    width: 330px;
    min-width: 100%;
    /* 浏览器弹出页的高度上限；不用 vh——popup 的视口高度随内容计算，min(600px,100vh) 会塌缩 */
    max-height: 600px;
    overflow: hidden;
  }

  /* Firefox 出现占宽的纵向滚动条时不加宽弹出页：随之收窄，不出横向滚动条（判断方式同 theme.css 的滚动条样式） */
  @supports not selector(::-webkit-scrollbar) {
    .popup {
      max-width: 100%;
    }
  }

  /* 设置读取前显示的是默认值，避免开关从默认状态动画切换 */
  .popup.is-loading :deep(*) {
    transition: none !important;
  }

  /* 右侧是图标按钮：内边距小一些，图标与下方开关的右缘对齐 */
  .popup-header {
    display: flex;
    flex: none;
    align-items: center;
    gap: 8px;
    min-height: 48px;
    padding: 8px 10px 8px 16px;
    background: var(--gcn-bg-muted);
    border-bottom: 1px solid var(--gcn-border);
  }

  /* 只有内容区滚动；min-height:0 让它在 flex 列里收缩到可滚动 */
  .app {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
  }

  /* 图标自带深色底：描一圈细边，深色背景上也能看出轮廓 */
  .popup-logo {
    flex: none;
    border-radius: 5px;
    box-shadow: 0 0 0 1px var(--gcn-border-muted);
  }

  /* 名称与版本号按文字基线对齐；放不下时「新版本」换到下一行（英文界面、版本号较长） */
  .popup-brand {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 6px;
    min-width: 0;
  }

  .popup-title {
    font-size: 14px;
    font-weight: 600;
  }

  .popup-version {
    font-size: 12px;
    font-variant-numeric: tabular-nums;
    color: var(--gcn-fg-muted);
    white-space: nowrap;
  }

  /* 排在一行的末尾（顶部的外观按钮、底部的存储库链接） */
  .popup-end {
    margin-left: auto;
  }

  .popup-icon {
    display: block;
  }

  /* 也用于常规、语言两个分区组件的根元素（模板中以 class 传入） */
  .popup-section {
    display: grid;
    gap: 4px;
    padding: 12px 16px;
    border-bottom: 1px solid var(--gcn-border);
  }

  /* 总开关与当前页状态：同属当前页，放在一个分区 */
  .popup-status {
    gap: 6px;
  }

  .popup-enable {
    font-weight: 600;
  }

  /* 状态：标签在左，状态与操作在右，与上方开关右缘对齐 */
  .popup-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-height: var(--gcn-control-sm);
  }

  .popup-row-end {
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }

  .state {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 2px 10px;
    font-size: 12px;
    font-weight: 500;
    line-height: 18px;
    white-space: nowrap;
    color: var(--gcn-fg-muted);
    background: var(--gcn-neutral-bg);
    border-radius: 999px;
  }

  .state-dot {
    width: 6px;
    height: 6px;
    background: currentColor;
    border-radius: 50%;
  }

  .state-translated {
    color: var(--gcn-success-fg);
    background: var(--gcn-success-bg);
  }

  .state-not-ready {
    color: var(--gcn-attention-fg);
    background: var(--gcn-attention-bg);
  }

  .state-unauthorized {
    color: var(--gcn-danger-fg);
    background: var(--gcn-danger-bg);
  }

  /* 右侧同顶部：图标与上方开关的右缘对齐 */
  /* 按钮放不下时换行（英文界面） */
  .popup-footer {
    display: flex;
    flex: none;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    padding: 12px 10px 12px 16px;
    background: var(--gcn-bg-muted);
  }
</style>
