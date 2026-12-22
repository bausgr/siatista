<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const { t, locale } = useI18n()
const localePath = useLocalePath()
const message = computed(() => props.error.statusCode === 404 ? t('notFound') : t('error'))
useHead(() => ({ htmlAttrs: { lang: locale.value }, title: message.value }))
</script>

<template>
  <main class="mx-auto max-w-2xl px-4 py-24 text-center font-sans text-ink">
    <h1 class="text-3xl font-semibold">{{ message }}</h1>
    <a :href="localePath('index')" class="mt-6 inline-block py-2 underline">{{ t('backHome') }}</a>
  </main>
</template>
