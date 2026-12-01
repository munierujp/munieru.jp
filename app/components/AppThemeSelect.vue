<template>
  <!-- 保存値が分からない静的HTMLでは、システム選択を無効な状態で表示する。 -->
  <USelect
    v-if="!colorMode.forced"
    v-model="colorMode.preference"
    :items="items"
    :icon="preference?.icon"
    :disabled="colorMode.unknown"
    :ui="iconSelectUi"
    :aria-label="t('ui.theme')"
  />
</template>

<script setup lang="ts">
import { useLocale } from '@nuxt/ui/composables/useLocale'

const { t } = useI18n()
const { t: translateUi } = useLocale()
const colorMode = useColorMode()
const appConfig = useAppConfig()

/** 選択肢はNuxt UI、テーマの保存・OS追従・初期化状態はNuxt Color Modeを使う。 */
const items = computed(() => [
  { label: translateUi('colorMode.system'), value: 'system', icon: appConfig.ui.icons.system },
  { label: translateUi('colorMode.light'), value: 'light', icon: appConfig.ui.icons.light },
  { label: translateUi('colorMode.dark'), value: 'dark', icon: appConfig.ui.icons.dark }
])
const preference = computed(() => items.value.find(item => item.value === colorMode.preference) ?? items.value[0])
</script>
