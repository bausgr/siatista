<script setup lang="ts">
const { t } = useI18n()
useSeoMeta({ title: () => t('site'), description: () => t('intro') })
const strips = [311, 27, 228, 356]
</script>

<template>
  <div>
    <section class="mx-auto grid max-w-6xl lg:grid-cols-[1fr_auto]">
      <div class="flex flex-col justify-end bg-olive p-8 md:p-12">
        <h1 class="text-balance text-4xl font-light italic tracking-[0.15em] md:text-5xl lg:text-right">{{ t('hero') }}</h1>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-4 lg:w-[40rem]">
        <img v-for="(id, i) in strips" :key="id" :src="`/fotos/siatista_${id}.jpg`" :alt="t(`heroAlt${i + 1}`)" class="h-64 w-full object-cover md:h-[22rem]">
      </div>
    </section>
    <section class="mx-auto grid max-w-6xl md:grid-cols-[2fr_1fr]">
      <div class="bg-mist p-8 md:p-12">
        <h2 class="text-sm font-bold uppercase tracking-[0.3em] text-dark">{{ t('townHeading') }}</h2>
        <p class="mt-4 max-w-prose text-lg leading-relaxed">{{ t('intro') }}</p>
      </div>
      <div class="grid min-h-32 grid-cols-2" aria-hidden="true">
        <div class="bg-sage" />
        <div class="bg-olive" />
      </div>
    </section>
  </div>
</template>
