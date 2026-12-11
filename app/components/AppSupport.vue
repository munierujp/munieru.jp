<template>
  <UPageSection :title="section.title[locale]">
    <template #body>
      <ul
        class="flex flex-wrap items-center gap-3"
        role="list"
      >
        <li
          v-for="link in section.items"
          :key="link.key"
          class="min-w-0"
        >
          <AppServiceLink :link="{ ...link, title: typeof link.title === 'string' ? link.title : link.title[locale] }" />
        </li>
      </ul>
    </template>
  </UPageSection>
</template>

<script setup lang="ts">
import type { SectionOf } from '~~/config/homeContent'

defineProps<{
  section: SectionOf<'support'>
}>()
const { locale } = useI18n()
</script>
