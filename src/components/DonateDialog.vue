<template>
  <dialog ref="dialog" class="donate-dialog" :aria-labelledby="titleId" data-test="donate-dialog" @close="close">
    <h3 :id="titleId" class="donate-dialog-title">{{ t('donateTitle') }}</h3>
    <div class="donate-dialog-body">
      <p class="donate-dialog-message">{{ t('donateMessage') }}</p>
      <div class="donate-options">
        <figure class="donate-option">
          <figcaption>{{ t('donateQQ') }}</figcaption>
          <img class="donate-dialog-image" :src="QQ_PAY_IMAGE_URL" :alt="t('donateQQ')" data-test="donate-image" />
        </figure>
        <figure class="donate-option">
          <figcaption>{{ t('donateAlipay') }}</figcaption>
          <img class="donate-dialog-image" :src="ALIPAY_IMAGE_URL" :alt="t('donateAlipay')" data-test="donate-image" />
        </figure>
        <figure class="donate-option">
          <figcaption>{{ t('donateWeChat') }}</figcaption>
          <img class="donate-dialog-image" :src="WECHAT_PAY_IMAGE_URL" :alt="t('donateWeChat')" data-test="donate-image" />
        </figure>
      </div>
    </div>
    <div class="donate-dialog-actions">
      <UiButton autofocus data-test="donate-close" @click="close">{{ t('close') }}</UiButton>
    </div>
  </dialog>
</template>

<script setup lang="ts">
  import { onMounted, useId, useTemplateRef, watch } from 'vue'
  import UiButton from './ui/UiButton.vue'
  import { useI18n } from './ui-preferences'

  const QQ_PAY_IMAGE_URL = new URL('../../assets/qq.webp', import.meta.url).href
  const ALIPAY_IMAGE_URL = new URL('../../assets/alipay.webp', import.meta.url).href
  const WECHAT_PAY_IMAGE_URL = new URL('../../assets/wx.webp', import.meta.url).href

  const open = defineModel<boolean>('open', { default: false })
  const { t } = useI18n()
  const titleId = useId()
  const dialog = useTemplateRef<HTMLDialogElement>('dialog')

  function sync(): void {
    const element = dialog.value
    if (!element || element.open === open.value) return
    if (open.value) element.showModal()
    else element.close()
  }

  function close(): void {
    open.value = false
  }

  watch(open, sync, { flush: 'post' })
  onMounted(sync)
</script>

<style scoped>
  .donate-dialog {
    grid-template-rows: auto minmax(0, 1fr) auto;
    width: min(760px, calc(100vw - 32px));
    max-height: calc(100vh - 32px);
    padding: 16px;
    color: var(--gcn-fg);
    overflow-wrap: anywhere;
    background: var(--gcn-overlay-bg);
    border: 1px solid var(--gcn-overlay-border);
    border-radius: var(--gcn-radius-overlay);
    box-shadow: var(--gcn-shadow-overlay);
  }

  .donate-dialog[open] {
    display: grid;
    animation: donate-dialog-in var(--gcn-duration-base) var(--gcn-ease-out);
  }

  .donate-dialog::backdrop {
    background: var(--gcn-backdrop);
  }

  .donate-dialog-title {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
    line-height: 24px;
  }

  .donate-dialog-message {
    margin: 12px 0 16px;
    color: var(--gcn-fg-muted);
    font-size: 14px;
    line-height: 1.6;
  }

  .donate-dialog-body {
    min-height: 0;
    overflow-y: auto;
  }

  .donate-options {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
  }

  .donate-option {
    min-width: 0;
    margin: 0;
    padding: 12px;
    text-align: center;
    border: 1px solid var(--gcn-border);
    border-radius: var(--gcn-radius-lg);
  }

  .donate-option figcaption {
    margin-bottom: 8px;
    font-size: 14px;
    font-weight: 600;
  }

  .donate-dialog-image {
    display: block;
    width: min(100%, 220px);
    margin: 0 auto;
    object-fit: contain;
  }

  @media (max-width: 560px) {
    .donate-options {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  .donate-dialog-actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 16px;
  }

  @keyframes donate-dialog-in {
    from {
      opacity: 0;
      transform: scale(0.96);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .donate-dialog[open] {
      animation: none;
    }
  }
</style>
