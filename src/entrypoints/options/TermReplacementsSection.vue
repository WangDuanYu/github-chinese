<template>
  <div class="section" data-test="terms">
    <p class="hint">{{ t('termHint', { length: MAX_TERM_LENGTH, count: MAX_TERMS }) }}</p>
    <div v-if="!full && !Object.hasOwn(terms, preset[0])" class="section-tools">
      <UiButton size="sm" :disabled="!loaded" data-test="term-preset" @click="add(preset[0], preset[1])">
        {{ t('termPreset') }} {{ preset[0] }} → {{ preset[1] }}
      </UiButton>
    </div>
    <form class="term-row" @submit.prevent="submit">
      <UiInput v-model="source" :maxlength="MAX_TERM_LENGTH" :aria-label="t('originalTerm')" :placeholder="t('originalTerm')" />
      <span aria-hidden="true">→</span>
      <UiInput v-model="target" :maxlength="MAX_TERM_LENGTH" :aria-label="t('preferredTerm')" :placeholder="t('preferredTerm')" />
      <UiButton type="submit" variant="primary" :disabled="!loaded || full || !valid || duplicate">{{ t('add') }}</UiButton>
    </form>
    <p v-if="loadFailed || duplicate || (source && target && !valid)" class="hint" role="status">
      {{ t(loadFailed ? 'loadFailed' : duplicate ? 'exists' : 'termInvalid') }}
    </p>
    <ul v-if="rows.length" class="switches">
      <li v-for="[from, to] in rows" :key="from" class="term-row">
        <span>{{ from }}</span>
        <span aria-hidden="true">→</span>
        <span>{{ to }}</span>
        <UiButton size="sm" :aria-label="t('deleteEntry', { source: from })" @click="remove(from)">{{ t('delete') }}</UiButton>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import UiButton from '../../components/ui/UiButton.vue'
  import UiInput from '../../components/ui/UiInput.vue'
  import { useI18n } from '../../components/ui-preferences'
  import { languageEnvironment } from '../../shared/language-env'
  import { resolvePageLocale } from '../../shared/locale'
  import { MAX_TERMS, MAX_TERM_LENGTH, validTerm } from '../../shared/term-replacements'
  import { useSettingsSave } from './useSettingsSave'

  const { t } = useI18n()
  const { settings, loaded, loadFailed, save } = useSettingsSave()
  const env = languageEnvironment()
  const preset = computed<readonly [string, string]>(() =>
    resolvePageLocale(settings.value.language, env) === 'zh-TW' ? ['儲存庫', '倉庫'] : ['存储库', '仓库']
  )
  const terms = computed(() => settings.value.termReplacements)
  const rows = computed(() => Object.entries(terms.value).reverse())
  const full = computed(() => rows.value.length >= MAX_TERMS)
  const source = ref('')
  const target = ref('')
  const valid = computed(
    () => validTerm(source.value.trim()) && validTerm(target.value.trim()) && source.value.trim() !== target.value.trim()
  )
  const duplicate = computed(() => Object.hasOwn(terms.value, source.value.trim()))

  function add(from: string, to: string): Promise<boolean> {
    return save(({ termReplacements }) => {
      if (Object.hasOwn(termReplacements, from) || Object.keys(termReplacements).length >= MAX_TERMS) return {}
      return { termReplacements: { ...termReplacements, [from]: to } }
    })
  }

  async function submit(): Promise<void> {
    if (!loaded.value || full.value || !valid.value || duplicate.value) return
    if (await add(source.value.trim(), target.value.trim())) {
      source.value = ''
      target.value = ''
    }
  }

  function remove(from: string): Promise<boolean> {
    return save(({ termReplacements }) => {
      const next = { ...termReplacements }
      delete next[from]
      return { termReplacements: next }
    })
  }
</script>

<style scoped>
  .hint {
    margin: 0;
    color: var(--gcn-fg-muted);
    font-size: 13px;
    line-height: 1.6;
  }

  .term-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr) auto;
    gap: 8px;
    align-items: center;
    overflow-wrap: anywhere;
  }
</style>
