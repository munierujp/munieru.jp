<template>
  <UPageCard
    :as="{ root: 'article', title: 'h3' }"
    class="h-full"
    :ui="{
      wrapper: 'grid grid-cols-1 grid-rows-[auto_1fr]',
      header: 'col-start-1 row-start-1 mb-3',
      body: 'col-start-1 row-start-2 grid grid-cols-1 content-start',
      title: 'row-start-2',
      description: 'contents',
      footer: 'col-start-1 row-start-1 mt-0 justify-self-end pt-0'
    }"
    :to="work.publicationEnded ? undefined : work.url"
    target="_blank"
  >
    <template #header>
      <div class="flex items-start">
        <AppIconImage
          class="size-[clamp(48px,10vw,66px)] rounded-xl object-contain"
          :src="work.image"
          :size="66"
          sizes="48px 480:10vw sm:10vw 660:66px"
          :icon="category.icon"
        />
      </div>
    </template>
    <template #title>
      <span :lang="work.titleLang">{{ work.title }}</span> <UBadge v-if="work.publicationEnded">
        {{ t('ui.publicationEnded') }}
      </UBadge>
    </template>
    <template #description>
      <p class="row-start-1 mb-4 text-sm text-muted">
        <!-- eslint-disable-next-line @intlify/vue-i18n/no-raw-text -- 分類と日付の区切り記号は日英で共通のため。 -->
        {{ category.label }} / <time :datetime="work.date">{{ d(work.date, 'date') }}</time>
      </p>
      <p class="row-start-3 mt-1">
        {{ work.description[locale] }}
      </p>
    </template>
    <template #footer>
      <AppIconLink
        class="relative z-1"
        :href="work.github"
        :label="t('ui.sourceCode', { title: work.title })"
        icon="i-simple-icons-github"
      />
    </template>
  </UPageCard>
</template>

<script setup lang="ts">
import type { Work } from '~/types/Work'
import type { IconName } from '~/types/IconName'

const props = defineProps<{
  /** 分類・公開状態・ソースコードを含む作品の情報。 */
  work: Work
}>()
const { locale, t, d } = useI18n()
/** 作品の分類に対応する、ローカル同梱のアイコン名。 */
const categoryIcons: Record<Work['category'], IconName> = {
  web: 'i-lucide-globe',
  extension: 'i-lucide-puzzle',
  library: 'i-lucide-code',
  cli: 'i-lucide-terminal'
}
const category = computed(() => ({
  label: t(`ui.categories.${props.work.category}`),
  icon: categoryIcons[props.work.category]
}))
</script>
