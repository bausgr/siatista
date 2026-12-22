<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()
</script>

<template>
  <header class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
    <NuxtLink :to="localePath('index')" class="text-3xl font-light italic uppercase tracking-[0.15em] text-dark md:text-4xl">{{ t('site') }}</NuxtLink>
    <LanguageSwitch />
  </header>
</template>
