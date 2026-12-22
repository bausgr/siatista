<script setup lang="ts">
const { t, locale, locales } = useI18n()
const short = { el: 'GR', en: 'EN', de: 'DE', fr: 'FR' }
</script>

<template>
  <ul class="flex" :aria-label="t('language')">
    <li v-for="item in locales" :key="item.code">
      <SwitchLocalePathLink
        :locale="item.code"
        :lang="item.code"
        :aria-label="`${short[item.code]} ${item.name}`"
        :title="item.name"
        :aria-current="item.code === locale ? 'true' : undefined"
        class="grid size-11 place-items-center text-sm font-semibold hover:bg-sage aria-[current=true]:bg-dark aria-[current=true]:text-white"
      >{{ short[item.code] }}</SwitchLocalePathLink>
    </li>
  </ul>
</template>
