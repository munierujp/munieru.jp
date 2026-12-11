<template>
  <UPageSection :title="section.title[locale]">
    <template #body>
      <ul
        class="flex flex-wrap items-center gap-3"
        role="list"
      >
        <li
          v-for="link in section.items"
          :key="link.title"
          class="min-w-0"
        >
          <AppServiceLink :link="link" />
        </li>
      </ul>
    </template>
  </UPageSection>
</template>

<script setup lang="ts">
import type { SectionOf } from '~~/config/homeContent'

defineProps<{
  section: SectionOf<'links'>
}>()
const { locale } = useI18n()
</script>
