<script setup lang="ts">
import type { Photo } from '#shared/types'

defineProps<{ photos: Photo[] }>()
const emit = defineEmits<{ open: [index: number] }>()
const { t } = useI18n()
</script>

<template>
  <ul class="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
    <li v-for="(photo, index) in photos" :key="photo.src">
      <figure class="bg-mist">
        <button type="button" class="block w-full cursor-zoom-in" :aria-label="t('openPhoto', { n: index + 1, total: photos.length, caption: photo.alt })" @click="emit('open', index)">
          <img
            :src="photo.src" alt="" :width="photo.width" :height="photo.height" loading="lazy"
            class="mx-auto aspect-[3/2] w-full" :class="photo.width > photo.height ? 'object-cover' : 'object-contain'"
            :style="{ maxWidth: `${frameWidth(photo)}px` }"
          >
        </button>
        <figcaption v-if="photo.caption" class="p-3 text-sm">{{ photo.caption }}</figcaption>
      </figure>
    </li>
  </ul>
</template>
