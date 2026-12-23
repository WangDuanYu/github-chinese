<template>
  <div class="token-field">
    <div class="token">
      <UiInput
        class="token-input"
        type="password"
        mono
        :model-value="draft"
        placeholder="github_pat_…"
        :disabled="!ready"
        :aria-invalid="invalid ? 'true' : undefined"
        :aria-label="t('groupsToken')"
        aria-describedby="groups-token-status"
        autocomplete="off"
        spellcheck="false"
        data-test="groups-token"
        @update:model-value="emit('input', $event)"
        @change="emit('commit')"
      />
      <UiButton :disabled="!ready || !saved" data-test="groups-clear-token" @click="emit('clear')">{{ t('clear') }}</UiButton>
    </div>
    <p
      id="groups-token-status"
      class="token-status"
      :class="{ 'token-status-danger': invalid }"
      role="status"
      data-test="groups-token-status"
    >
      {{ invalid ? t('groupsTokenInvalid') : saved ? t('groupsTokenSaved') : t('groupsTokenEmpty') }}
    </p>
  </div>
</template>

<script setup lang="ts">
  import UiButton from '../ui/UiButton.vue'
  import UiInput from '../ui/UiInput.vue'
  import { useI18n } from '../ui-preferences'

  /** 「分组」标签的令牌框：配置仓库时在设置步骤 ② 里，浏览器同步时在「高级」里（同一时刻只出现一处） */
  defineProps<{ draft: string; saved: boolean; invalid: boolean; ready: boolean }>()
  const emit = defineEmits<{ input: [value: string]; commit: []; clear: [] }>()
  const { t } = useI18n()
</script>

<style scoped>
  .token-field {
    display: grid;
    gap: 6px;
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

  .token-status {
    min-height: 1.5em;
    margin: 0;
    font-size: 12px;
    font-variant-numeric: tabular-nums;
    color: var(--gcn-fg-muted);
  }

  .token-status-danger {
    color: var(--gcn-danger-fg);
  }
</style>
