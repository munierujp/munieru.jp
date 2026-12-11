<template>
  <!-- UPageHeroの縦配置を使い、画像を先頭、名前と自己紹介を中央に表示する。 -->
  <UPageHero
    :as="{ root: 'section', title: 'p' }"
    orientation="vertical"
    :ui="{ container: 'py-12 sm:py-12 lg:py-12' }"
  >
    <template #title>
      <span :lang="locale">{{ home.profile.name[locale] }}</span>
      <span
        class="mt-[0.25em] block text-[0.5em] font-medium text-muted"
        :lang="locale === 'en' ? 'ja' : 'en'"
      >{{ home.profile.name[locale === 'en' ? 'ja' : 'en'] }}</span>
    </template>
    <template #description>
      <p
        v-for="(paragraph, index) in home.profile.paragraphs[locale]"
        :key="index"
        :class="{ 'mt-3': index > 0 }"
      >
        {{ paragraph }}
      </p>
    </template>
    <div class="grid place-items-center order-first">
      <!-- 背景や枠を設けず、表示幅に合わせて生成した画像自体を円形で表示する。 -->
      <NuxtPicture
        class="block aspect-square w-[clamp(112px,25vw,260px)] overflow-hidden rounded-full"
        :src="home.profile.image.src"
        :img-attrs="{ class: 'block size-full object-cover', fetchpriority: 'high' }"
        sizes="112px 448:25vw sm:25vw md:25vw 1040:260px"
        :alt="localized(home.profile.image.alt, locale)"
        :width="home.profile.image.width"
        :height="home.profile.image.height"
        loading="eager"
      />
    </div>
  </UPageHero>
</template>

<script setup lang="ts">
import home from '#shared/data/home.yaml'
import { localized } from '#shared/utils/localized'

const { locale } = useI18n()
</script>
