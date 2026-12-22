<script setup lang="ts">
const { t, locale, locales } = useI18n()
</script>

<template>
  <ul class="flex" :aria-label="t('language')">
    <li v-for="item in locales" :key="item.code">
      <SwitchLocalePathLink
        :locale="item.code"
        :lang="item.code"
        :aria-label="item.name"
        :title="item.name"
        :aria-current="item.code === locale ? 'true' : undefined"
        class="grid size-11 place-items-center border-2 border-transparent hover:bg-sage aria-[current=true]:border-dark"
      >
        <FlagIcon :code="item.code" class="h-5 w-7 ring-1 ring-black/25" />
      </SwitchLocalePathLink>
    </li>
  </ul>
</template>
