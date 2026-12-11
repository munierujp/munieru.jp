<template>
  <UPageSection :title="section.title[locale]">
    <template #body>
      <UPageGrid
        as="ul"
        role="list"
      >
        <li
          v-for="card in section.items"
          :key="card.key"
          class="min-w-0"
        >
          <AppContentCard
            :card="card"
            :appearance="section.appearance"
          />
        </li>
      </UPageGrid>
    </template>
  </UPageSection>
</template>

<script setup lang="ts">
import type { SectionOf } from '~~/config/homeContent'

defineProps<{ section: SectionOf<'cards'> }>()
const { locale } = useI18n()
</script>
