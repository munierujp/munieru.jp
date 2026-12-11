<template>
  <!-- 登壇一覧。カード全体から発表資料を開き、イベント名には独立したリンクを付ける。 -->
  <UPageSection :title="section.title[locale]">
    <template #body>
      <UPageGrid
        as="ul"
        role="list"
      >
        <li
          v-for="talk in section.items"
          :key="talk.key"
          class="min-w-0"
        >
          <AppTalkCard :talk="talk" />
        </li>
      </UPageGrid>
    </template>
  </UPageSection>
</template>

<script setup lang="ts">
import type { SectionOf } from '~~/config/homeContent'

defineProps<{
  section: SectionOf<'talks'>
}>()
const { locale } = useI18n()
</script>
