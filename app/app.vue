<template>
  <!-- Nuxt UIのlocale・Tooltip・Overlay等の共通コンテキストをページへ提供する。 -->
  <UApp>
    <!-- クライアント側のページ遷移で変わるタイトルを、支援技術へ穏やかに通知する。 -->
    <NuxtRouteAnnouncer />
    <AppHeader />
    <NuxtPage />
    <AppFooter />
  </UApp>
</template>

<script setup lang="ts">
import { markdownPages, pageMarkdownPath } from '#shared/utils/pageMarkdown'

const route = useRoute()
useHead(() => {
  const pagePath = route.path.endsWith('/') ? route.path : route.path + '/'
  if (!Object.hasOwn(markdownPages, pagePath)) return {}

  return {
    link: [{ rel: 'alternate', type: 'text/markdown', href: pageMarkdownPath(pagePath) }]
  }
})
</script>
