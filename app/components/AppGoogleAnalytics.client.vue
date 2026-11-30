<template>
  <!-- 表示要素を持たず、同意後のタグ読み込みだけを担当する。 -->
  <span hidden />
</template>

<script setup lang="ts">
/**
 * PVはGA4の拡張計測に任せ、Nuxtの遷移フックから重ねて送信しない。
 */
useScriptGoogleAnalytics({
  id: useRuntimeConfig().public.googleAnalyticsId,
  defaultConsent: {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  },
  onBeforeGtagStart (gtag) {
    gtag('set', {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      // 同意の撤回時にこのホストだけで削除できるCookieに限定する。
      cookie_domain: 'none'
    })
  },
  scriptOptions: { trigger: 'onNuxtReady' }
})
</script>
