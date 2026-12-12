<template>
  <UPageCard
    :as="{ root: 'article', title: 'h3' }"
    class="h-full"
    :ui="{
      header: 'mb-3 w-full',
      body: 'grid grid-cols-1 content-start',
      title: 'row-start-2',
      description: 'contents'
    }"
    :to="talk.url"
    target="_blank"
    :aria-label="t('ui.slidesInfo', { title: talk.title })"
  >
    <template #header>
      <NuxtPicture
        class="mx-auto block w-full max-w-xl"
        :src="talk.image"
        :img-attrs="{ class: 'block h-auto w-full rounded-lg' }"
        sizes="100vw sm:576px"
        :alt="t('ui.cover', { title: talk.title })"
        :width="talk.imageWidth"
        :height="talk.imageHeight"
        loading="lazy"
        decoding="async"
      />
    </template>
    <template #title>
      <span :lang="talk.titleLang">{{ talk.title }}</span>
    </template>
    <template #description>
      <p class="row-start-1 mb-4 text-sm text-muted">
        <!-- eslint-disable-next-line @intlify/vue-i18n/no-raw-text -- 形式と日付の区切り記号は日英で共通のため。 -->
        {{ talk.format }} / <time :datetime="talk.date">{{ d(talk.date, 'date') }}</time>
      </p>
      <p
        v-if="locale === 'en' && talk.englishTitle"
        class="row-start-3 mt-1"
        lang="en"
      >
        {{ talk.englishTitle }}
      </p>
    </template>
    <template #footer>
      <ULink
        class="relative z-1 inline-flex min-h-11 flex-col justify-center underline underline-offset-4"
        :to="talk.eventUrl"
        target="_blank"
        :aria-label="t('ui.eventInfo', { title: talk.eventTitle })"
      >
        <span :lang="talk.eventTitleLang">{{ talk.eventTitle }}</span>
        <span
          v-if="locale === 'en' && talk.englishEventTitle"
          class="mt-1 block"
          lang="en"
        >{{ talk.englishEventTitle }}</span>
      </ULink>
    </template>
  </UPageCard>
</template>

<script setup lang="ts">
import type { Talk } from '~/types/Talk'

defineProps<{
  /** イベント・表紙・発表資料を含む登壇の情報。 */
  talk: Talk
}>()
const { locale, t, d } = useI18n()
</script>
