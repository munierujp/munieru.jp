<template>
  <UDropdownMenu
    :items="items"
    :ui="{ content: 'min-w-40', item: 'text-base' }"
  >
    <UButton
      square
      icon="i-lucide-languages"
      :aria-label="t('ui.language', { language: localeProperties.name ?? locale })"
    />
    <template #item-label="{ item }">
      <!-- 自動翻訳中でも、自分の言語を原表記で見つけられるようにする。 -->
      <span
        :lang="item.lang"
        translate="no"
      >{{ item.label }}</span>
    </template>
    <template #item-trailing="{ item }">
      <UIcon
        v-if="item.active"
        name="i-lucide-check"
        class="size-4"
        aria-hidden="true"
      />
    </template>
  </UDropdownMenu>
</template>

<script setup lang="ts">
/**
 * 言語別URLを通常のページ読み込みで開き、ホーム画面用のManifestも読み直す。
 */
const { locale, locales, localeProperties, t } = useI18n()
const switchLocalePath = useSwitchLocalePath()
const items = computed(() => locales.value.map(language => ({
  label: language.name,
  // 言語名をページの言語ではなく、その言語の発音で読み上げるための指定。
  lang: language.code,
  to: switchLocalePath(language.code),
  // Nuxt UIによる現在の言語への再変換を止める。
  locale: false,
  // iPhone Safariで最初の言語のManifestが残らないよう、HTMLごと読み込む。
  external: true,
  active: language.code === locale.value
})))
</script>
