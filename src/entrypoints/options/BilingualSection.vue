<template>
  <div class="section">
    <ul class="switches">
      <li>
        <UiSwitch
          :label="t('bilingual')"
          :checked="settings.bilingual"
          :disabled="!ready || !settings.translation"
          aria-describedby="bilingual-help"
          data-test="bilingual"
          @change="save({ bilingual: $event })"
        />
      </li>
    </ul>
    <p id="bilingual-help" class="hint">{{ t('bilingualHelp') }}</p>

    <section class="section" aria-labelledby="bilingual-style-title">
      <h2 id="bilingual-style-title" class="section-title">{{ t('bilingualStyle') }}</h2>
      <UiSelect
        :model-value="settings.bilingualStyle"
        :options="styleOptions"
        :disabled="blocked"
        aria-labelledby="bilingual-style-title"
        aria-describedby="bilingual-safety"
        data-test="bilingual-style"
        @update:model-value="setStyle"
      />
      <div class="bilingual-preview" data-test="bilingual-preview" :aria-label="t('bilingualPreview')">
        <template v-if="settings.bilingualStyle === 'inline'">
          <span lang="en">Pull requests</span>
          {{ sampleTranslation }}
        </template>
        <template v-else-if="settings.bilingualStyle === 'brackets'">
          <span>{{ sampleTranslation }}（Pull requests）</span>
        </template>
        <template v-else>
          {{ sampleTranslation }}
          <UiHelpTip :label="t('bilingualOriginal')" text="Pull requests" />
        </template>
      </div>
      <p id="bilingual-safety" class="hint">{{ t('bilingualSafety') }}</p>
      <p class="hint">{{ t('bilingualSingleLanguage') }}</p>
    </section>

    <section class="section" aria-labelledby="bilingual-scopes-title">
      <h2 id="bilingual-scopes-title" class="section-title">{{ t('scopes') }}</h2>
      <p class="hint">{{ t('bilingualScopeHelp') }}</p>
      <ul class="switches">
        <li v-for="scope in SCOPES" :key="scope.value">
          <UiSwitch
            :label="t(scope.label)"
            :checked="settings.bilingualScopes.includes(scope.value)"
            :disabled="blocked"
            :data-test="`bilingual-scope-${scope.value}`"
            @change="setScope(scope.value, $event)"
          />
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import type { UiSelectOption } from '../../components/ui/types'
  import UiHelpTip from '../../components/ui/UiHelpTip.vue'
  import UiSelect from '../../components/ui/UiSelect.vue'
  import UiSwitch from '../../components/ui/UiSwitch.vue'
  import { useI18n } from '../../components/ui-preferences'
  import type { MessageKey } from '../../i18n'
  import {
    BILINGUAL_SCOPES,
    BILINGUAL_STYLES,
    isBilingualStyle,
    toggleBilingualScope,
    type BilingualScope,
    type BilingualStyle
  } from '../../shared/bilingual'
  import { languageEnvironment } from '../../shared/language-env'
  import { resolvePageLocale } from '../../shared/locale'
  import { useSettingsSave } from './useSettingsSave'

  const STYLE_LABELS: Readonly<Record<BilingualStyle, MessageKey>> = {
    inline: 'bilingualInline',
    brackets: 'bilingualBrackets',
    hover: 'bilingualHover'
  }
  const SCOPE_LABELS: Readonly<Record<BilingualScope, MessageKey>> = {
    repository: 'bilingualRepository',
    issues: 'bilingualIssues',
    pulls: 'bilingualPulls',
    security: 'bilingualSecurity',
    settings: 'bilingualSettings',
    profile: 'bilingualProfile',
    search: 'bilingualSearch',
    other: 'bilingualOther'
  }
  const SCOPES = BILINGUAL_SCOPES.map(value => ({ value, label: SCOPE_LABELS[value] }))

  const { t } = useI18n()
  const { settings, ready, save } = useSettingsSave()
  const env = languageEnvironment()
  const blocked = computed(() => !ready.value || !settings.value.translation || !settings.value.bilingual)
  const styleOptions = computed<readonly UiSelectOption[]>(() => BILINGUAL_STYLES.map(value => ({ value, label: t(STYLE_LABELS[value]) })))
  const sampleTranslation = computed(() => (resolvePageLocale(settings.value.language, env) === 'zh-TW' ? '拉取請求' : '拉取请求'))

  async function setStyle(value: string): Promise<void> {
    if (isBilingualStyle(value)) await save({ bilingualStyle: value })
  }

  async function setScope(scope: BilingualScope, on: boolean): Promise<void> {
    await save(current => ({ bilingualScopes: toggleBilingualScope(current.bilingualScopes, scope, on) }))
  }
</script>

<style scoped>
  .hint {
    margin: 0;
    color: var(--gcn-fg-muted);
    font-size: 13px;
    line-height: 1.5;
  }

  .bilingual-preview {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px;
    min-width: 0;
    padding: 12px 16px;
    border: 1px solid var(--gcn-border);
    border-radius: var(--gcn-radius-lg);
    overflow-wrap: anywhere;
  }
</style>
