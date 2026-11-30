<template>
  <template v-if="isEnabled">
    <AppGoogleAnalytics v-if="choice === 'accepted'" />
    <UModal
      v-model:open="open"
      :title="t('analytics.title')"
      :description="t('analytics.description')"
      :ui="{ header: 'pe-16 sm:pe-16' }"
    >
      <UButton
        color="neutral"
        variant="link"
        :label="t('analytics.title')"
      />
      <template #body>
        <p>{{ t('analytics.details') }}</p>
        <ULink
          to="https://policies.google.com/technologies/partner-sites"
          target="_blank"
          class="mt-4 inline-block underline"
        >
          {{ t('analytics.googlePolicy') }}
        </ULink>
      </template>
      <template #footer>
        <UButton
          color="neutral"
          variant="outline"
          :label="t('analytics.reject')"
          @click="choose('rejected')"
        />
        <UButton
          color="neutral"
          variant="outline"
          :label="t('analytics.accept')"
          @click="choose('accepted')"
        />
      </template>
    </UModal>
  </template>
</template>

<script setup lang="ts">
/**
 * 本番ホストでだけ選択を案内し、同意した場合に限りGoogleタグを初期化する。
 */
const { t } = useI18n()
const config = useRuntimeConfig()
const isEnabled = Boolean(config.public.googleAnalyticsId) && location.hostname === new URL(BASE_URL).hostname
/**
 * 同意・拒否を日英共通で180日保存する。未選択や閉じる操作では計測しない。
 */
const choice = useCookie<'accepted' | 'rejected'>('analytics-consent', {
  maxAge: 60 * 60 * 24 * 180,
  path: '/',
  sameSite: 'lax',
  secure: true
})
const open = ref(choice.value !== 'accepted' && choice.value !== 'rejected')

/**
 * 読み込み済みのタグは取り外すだけでは停止しないため、無効化して再読み込みする。
 * Cookieの保存後に実行し、別タブでの同意撤回も反映する。
 */
watch(choice, async (value, previous) => {
  if (!isEnabled || previous !== 'accepted' || value === 'accepted') return

  Object.assign(globalThis, { [`ga-disable-${config.public.googleAnalyticsId}`]: true })
  // タグが後から保存するCookieを撤回時に読み、cookie_domain: 'none'と同じ範囲で削除する。
  useCookie<string | undefined>('_ga', { path: '/' }).value = undefined
  useCookie<string | undefined>(`_ga_${config.public.googleAnalyticsId.slice(2)}`, { path: '/' }).value = undefined
  await nextTick()
  location.reload()
}, { flush: 'post' })

/**
 * 同意または拒否を保存し、案内を閉じる。
 * @param value - 保存する選択
 */
function choose (value: 'accepted' | 'rejected'): void {
  choice.value = value
  open.value = false
}
</script>
