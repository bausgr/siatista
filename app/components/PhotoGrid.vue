<script setup lang="ts">
import type { Photo } from '#shared/types'

defineProps<{ photos: Photo[] }>()
const emit = defineEmits<{ open: [index: number] }>()
const { t } = useI18n()
</script>

<template>
  <ul class="flex flex-wrap justify-center gap-4">
    <li v-for="(photo, index) in photos" :key="photo.src" class="w-full sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)]">
      <figure class="group flex h-full flex-col bg-linear-to-b from-mist to-sage hover:bg-olive hover:bg-none focus-within:bg-olive focus-within:bg-none">
        <button type="button" class="flex aspect-[3/2] w-full cursor-zoom-in items-center justify-center" :aria-label="t('openPhoto', { n: index + 1, total: photos.length, caption: photo.alt })" @click="emit('open', index)">
          <img
            :src="photo.src" alt="" :width="photo.width" :height="photo.height" loading="lazy"
            class="mx-auto aspect-[3/2] w-full" :class="photo.width > photo.height ? 'object-cover' : 'object-contain'"
            :style="{ maxWidth: `${frameWidth(photo)}px` }"
          >
        </button>
        <figcaption v-if="photo.caption" class="flex-1 p-3 text-center text-sm">{{ photo.caption }}</figcaption>
      </figure>
    </li>
  </ul>
</template>
