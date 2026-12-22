<script setup lang="ts">
import type { Locale, MonumentPage } from '#shared/types'

const { t, locale } = useI18n()
const localePath = useLocalePath()
const route = useRoute()
const setI18nParams = useSetI18nParams()
const { categorySlug, monumentSlug } = route.params as { categorySlug: string, monumentSlug: string }
const { data: monument, error } = await useFetch<MonumentPage>(`/api/${locale.value}/${encodeURIComponent(categorySlug)}/${encodeURIComponent(monumentSlug)}`)
if (error.value || !monument.value) throw createError({ statusCode: error.value?.statusCode ?? 404, fatal: true })

const param = (l: Locale) => ({ categorySlug: monument.value!.category.slugs[l], monumentSlug: monument.value!.slugs[l] })
setI18nParams({ el: param('el'), en: param('en'), de: param('de'), fr: param('fr') })
useSeoMeta({ title: () => `${monument.value?.name} · ${t('site')}` })

const open = ref<number | null>(null)
</script>

<template>
  <div v-if="monument" class="mx-auto max-w-6xl px-4 py-8">
    <nav :aria-label="t('breadcrumb')" class="text-sm">
      <NuxtLink :to="localePath('index')" class="inline-block py-2 underline">{{ t('home') }}</NuxtLink>
      /
      <NuxtLink :to="localePath({ name: 'categorySlug', params: { categorySlug: monument.category.slug } })" class="inline-block py-2 underline">{{ monument.category.name }}</NuxtLink>
    </nav>
    <h1 class="mt-2 border-l-8 border-olive pl-4 text-3xl hyphens-auto break-words font-semibold tracking-wide md:text-4xl">{{ monument.name }}</h1>
    <PhotoGrid class="mt-8" :photos="monument.photos" @open="open = $event" />
    <PhotoViewer v-model:index="open" :photos="monument.photos" />
  </div>
</template>
