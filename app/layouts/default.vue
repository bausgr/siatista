<script setup lang="ts">
const { t } = useI18n()
const head = useLocaleHead({ seo: true })
useHead(() => ({
  htmlAttrs: { lang: head.value.htmlAttrs?.lang },
  link: [...(head.value.link ?? [])],
  meta: [...(head.value.meta ?? [])],
}))
</script>

<template>
  <div class="bg-white font-sans text-ink antialiased">
    <a href="#main" class="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-white focus:p-3">{{ t('skip') }}</a>
    <AppHeader />
    <CategoryNav />
    <main id="main">
      <slot />
    </main>
    <footer class="mt-16 bg-dark px-4 py-8 text-center text-sm text-white">
      <p class="uppercase tracking-[0.3em]">{{ t('site') }}</p>
      <p class="mt-3" lang="en">© 2026 by Chris Vasdaris</p>
    </footer>
  </div>
</template>
