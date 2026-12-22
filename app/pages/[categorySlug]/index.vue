<script setup lang="ts">
import type { CategoryPage, Locale } from '#shared/types'

const { t, locale } = useI18n()
const localePath = useLocalePath()
const route = useRoute()
const setI18nParams = useSetI18nParams()
const slug = route.params.categorySlug as string
const { data: category, error } = await useFetch<CategoryPage>(`/api/${locale.value}/${encodeURIComponent(slug)}`)
if (error.value || !category.value) throw createError({ statusCode: error.value?.statusCode ?? 404, fatal: true })

const param = (l: Locale) => ({ categorySlug: category.value!.slugs[l] })
setI18nParams({ el: param('el'), en: param('en'), de: param('de'), fr: param('fr') })
useSeoMeta({ title: () => `${category.value?.name} · ${t('site')}` })
</script>

<template>
  <div v-if="category" class="mx-auto max-w-6xl md:flex">
    <div class="min-w-0 bg-dark px-4 py-4 text-white md:w-24 md:shrink-0 md:px-0 md:py-8">
      <h1 class="hyphens-auto break-words text-2xl font-bold tracking-[0.1em] md:mx-auto md:text-3xl md:tracking-[0.25em] md:rotate-180 md:[writing-mode:vertical-rl]">{{ category.name }}</h1>
    </div>
    <ul class="grid flex-1 content-start gap-px bg-white sm:grid-cols-2 md:pl-px lg:grid-cols-3">
      <li v-for="monument in category.monuments" :key="monument.id" class="bg-mist">
        <NuxtLink :to="localePath({ name: 'categorySlug-monumentSlug', params: { categorySlug: category.slug, monumentSlug: monument.slug } })" class="group block h-full">
          <img
            v-if="monument.cover" :src="monument.cover.src" alt="" :width="monument.cover.width" :height="monument.cover.height" loading="lazy"
            class="mx-auto aspect-[3/2] w-full" :class="monument.cover.width > monument.cover.height ? 'object-cover' : 'object-contain'"
            :style="{ maxWidth: `${frameWidth(monument.cover)}px` }"
          >
          <div v-else class="aspect-[3/2] bg-sage" />
          <span class="block p-4 font-semibold group-hover:underline">{{ monument.name }}</span>
        </NuxtLink>
      </li>
    </ul>
  </div>
</template>
