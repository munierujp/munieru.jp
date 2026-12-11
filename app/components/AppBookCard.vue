<template>
  <UPageCard
    :as="{ root: 'article', title: 'h3' }"
    class="h-full"
    :title="book.title"
    :description="book.description[locale]"
    :to="book.url"
    target="_blank"
  >
    <template #header>
      <NuxtPicture
        class="block w-[clamp(96px,20vw,128px)] max-w-full"
        :src="book.image"
        :img-attrs="{ class: 'block h-auto w-full rounded-lg' }"
        sizes="96px 480:20vw sm:128px"
        :alt="t('ui.cover', { title: book.title })"
        :width="book.imageWidth"
        :height="book.imageHeight"
        loading="lazy"
        decoding="async"
      />
      <p class="mt-3 text-sm text-muted">
        <!-- eslint-disable-next-line @intlify/vue-i18n/no-raw-text -- 形式と日付の区切り記号は日英で共通のため。 -->
        {{ book.format[locale] }} / <time :datetime="book.date">{{ d(book.date, 'date') }}</time>
      </p>
    </template>
  </UPageCard>
</template>

<script setup lang="ts">
import type { SectionOf } from '~~/config/homeContent'

defineProps<{
  /** 表紙・紹介文・販売先を含む書籍の情報。 */
  book: SectionOf<'books'>['items'][number]
}>()
const { locale, t, d } = useI18n()
</script>
