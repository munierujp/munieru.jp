<template>
  <UFooter class="text-muted">
    <small
      class="text-sm"
      :lang="locale"
    >{{ t('site.copyright', { name: home.profile.name[locale] }) }}</small>
    <template #right>
      <AppIconLink
        :href="X_URL"
        :label="t('ui.xAccount', { name: home.profile.name[locale] })"
        icon="i-simple-icons-x"
      />
      <AppIconLink
        :href="REPOSITORY_URL"
        :label="t('ui.siteSourceCode')"
        icon="i-simple-icons-github"
      />
    </template>
  </UFooter>
</template>

<script setup lang="ts">
import home from '#shared/data/home.yaml'

const { locale, t } = useI18n()
</script>
