<template>
  <UPageSection :title="section.title[locale]">
    <template #body>
      <ul
        class="flex flex-wrap items-center gap-3"
        role="list"
      >
        <li
          v-for="item in section.items"
          :key="localized(item.title, locale)"
          class="min-w-0"
        >
          <UBadge>
            <AppIconImage
              v-if="item.image"
              class="size-6 object-contain rounded-lg bg-white"
              :src="item.image"
            />
            <span>{{ localized(item.title, locale) }}</span>
          </UBadge>
        </li>
      </ul>
    </template>
  </UPageSection>
</template>

<script setup lang="ts">
import type { SectionOf } from '~~/config/homeContent'
import { localized } from '#shared/utils/localized'

defineProps<{
  section: SectionOf<'badges'>
}>()
const { locale } = useI18n()
</script>
