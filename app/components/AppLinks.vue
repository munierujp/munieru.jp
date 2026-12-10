<template>
  <UPageSection :title="t('ui.headings.links')">
    <template #body>
      <ul
        class="flex flex-wrap items-center gap-3"
        role="list"
      >
        <li
          v-for="link in home.links"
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
import home from '#shared/data/home.yaml'

const { t } = useI18n()
</script>
