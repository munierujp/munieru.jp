<template>
  <UPageSection :title="section.title[locale]">
    <template #body>
      <UPageGrid
        as="ul"
        role="list"
      >
        <li
          v-for="work in section.items"
          :key="work.key"
          class="min-w-0"
        >
          <AppWorkCard
            :work="work"
            :category-label="section.categories[work.category][locale]"
            :discontinued-label="section.discontinued[locale]"
          />
        </li>
      </UPageGrid>
    </template>
  </UPageSection>
</template>

<script setup lang="ts">
import type { SectionOf } from '~~/config/homeContent'

defineProps<{
  section: SectionOf<'works'>
}>()
const { locale } = useI18n()
</script>
