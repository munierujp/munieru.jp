<template>
  <UPageSection :title="section.title[locale]">
    <template #body>
      <UPageGrid
        as="ul"
        role="list"
      >
        <li
          v-for="book in section.items"
          :key="book.key"
          class="min-w-0"
        >
          <AppBookCard :book="book" />
        </li>
      </UPageGrid>
    </template>
  </UPageSection>
</template>

<script setup lang="ts">
import type { SectionOf } from '~~/config/homeContent'

defineProps<{
  section: SectionOf<'books'>
}>()
const { locale } = useI18n()
</script>
