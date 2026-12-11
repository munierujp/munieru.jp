<template>
  <UPageCard
    :as="{ root: 'article', title: 'h3' }"
    class="h-full"
    :description="card.description && localized(card.description, locale)"
    :title="card.titleLang || card.badge ? undefined : title"
    :ui="appearance === 'icon' ? { header: 'w-full' } : undefined"
    :to="card.url"
    target="_blank"
    :aria-label="card.url ? localized(card.linkLabel ?? card.title, locale) : undefined"
  >
    <template
      v-if="appearance === 'icon' || card.image || card.meta || card.date || iconLinks.length > 0"
      #header
    >
      <div
        v-if="appearance === 'icon' || iconLinks.length > 0"
        class="flex items-start justify-between gap-3"
      >
        <AppIconImage
          v-if="appearance === 'icon'"
          class="size-[clamp(48px,10vw,66px)] rounded-xl object-contain"
          :src="card.thumbnail"
          :size="66"
          sizes="48px 480:10vw sm:10vw 660:66px"
          :icon="card.fallbackIcon"
        />
        <AppIconLink
          v-for="link in iconLinks"
          :key="link.url"
          class="relative z-1 shrink-0"
          :href="link.url"
          :label="localized(link.label ?? link.title, locale)"
          :icon="link.icon"
        />
      </div>
      <NuxtPicture
        v-if="card.image"
        :class="appearance === 'portrait' ? 'block w-[clamp(96px,20vw,128px)] max-w-full' : 'mx-auto block w-full max-w-xl'"
        :src="card.image.src"
        :img-attrs="{ class: 'block h-auto w-full rounded-lg' }"
        :sizes="appearance === 'portrait' ? '96px 480:20vw sm:128px' : '100vw sm:576px'"
        :alt="localized(card.image.alt, locale)"
        :width="card.image.width"
        :height="card.image.height"
        loading="lazy"
        decoding="async"
      />
      <p
        v-if="card.meta || card.date"
        class="mt-3 text-sm text-muted"
      >
        {{ meta }}
        <time
          v-if="card.date"
          :datetime="card.date"
        >{{ d(card.date, 'date') }}</time>
      </p>
    </template>
    <template
      v-if="card.titleLang || card.badge"
      #title
    >
      <span :lang="card.titleLang">{{ title }}</span> <UBadge v-if="card.badge">
        {{ localized(card.badge, locale) }}
      </UBadge>
    </template>
    <template
      v-if="card.subtitle?.[locale]"
      #description
    >
      <p :lang="locale">
        {{ card.subtitle[locale] }}
      </p>
      <p v-if="card.description">
        {{ localized(card.description, locale) }}
      </p>
    </template>
    <template
      v-if="textLinks.length > 0"
      #footer
    >
      <ULink
        v-for="link in textLinks"
        :key="link.url"
        class="relative z-1 inline-flex min-h-11 flex-col justify-center underline underline-offset-4"
        :to="link.url"
        target="_blank"
        :aria-label="link.label && localized(link.label, locale)"
      >
        <span :lang="link.titleLang">{{ localized(link.title, locale) }}</span>
        <span
          v-if="link.note?.[locale]"
          class="mt-1 block"
          :lang="locale"
        >{{ link.note[locale] }}</span>
      </ULink>
    </template>
  </UPageCard>
</template>

<script setup lang="ts">
import type { ContentCard, SectionOf } from '~~/config/homeContent'
import { localized } from '#shared/utils/localized'

const props = defineProps<{
  card: ContentCard
  appearance: SectionOf<'cards'>['appearance']
}>()
const { locale, d } = useI18n()
const title = computed(() => localized(props.card.title, locale.value))
const meta = computed(() => {
  if (!props.card.meta) return ''
  const label = localized(props.card.meta, locale.value)
  return props.card.date ? label + ' / ' : label
})
const iconLinks = computed(() => props.card.links?.flatMap(link => link.icon ? [{ ...link, icon: link.icon }] : []) ?? [])
const textLinks = computed(() => props.card.links?.filter(link => !link.icon) ?? [])
</script>
