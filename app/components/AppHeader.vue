<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()
</script>

<template>
  <header class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
    <NuxtLink :to="localePath('index')" class="text-2xl font-semibold uppercase tracking-[0.3em] text-dark">{{ t('site') }}</NuxtLink>
    <LanguageSwitch />
  </header>
</template>
