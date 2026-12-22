<script setup lang="ts">
import type { CategoryLink } from '#shared/types'

const { t, locale } = useI18n()
const localePath = useLocalePath()
const route = useRoute()
const { data: categories, error } = await useFetch<CategoryLink[]>(() => `/api/${locale.value}/categories`)

function current(slug: string) {
  if (route.params.categorySlug !== slug) return undefined
  return route.params.monumentSlug ? 'true' : 'page'
}
</script>

<template>
  <nav id="category-nav" :aria-label="t('categories')" class="bg-sage">
    <p v-if="error" role="alert" class="p-4 text-center font-semibold">{{ t('error') }}</p>
    <ul v-else class="mx-auto grid max-w-6xl grid-cols-3 md:grid-cols-6">
      <li v-for="category in categories" :key="category.id" class="min-w-0">
        <NuxtLink
          :to="localePath({ name: 'categorySlug', params: { categorySlug: category.slug } })"
          :aria-current="current(category.slug)"
          class="flex h-full min-h-20 flex-col items-center justify-center gap-2 px-2 py-3 text-center text-sm font-semibold hover:bg-olive aria-[current]:bg-dark aria-[current]:text-white"
        >
          <CategoryIcon :category-id="category.id" />
          <span class="max-w-full hyphens-auto break-words">{{ category.name }}</span>
        </NuxtLink>
      </li>
    </ul>
  </nav>
</template>
