<script setup lang="ts">
import type { Photo } from '#shared/types'

const props = defineProps<{ photos: Photo[] }>()
const index = defineModel<number | null>('index', { required: true })
const { t } = useI18n()
const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const photo = computed(() => index.value === null ? null : props.photos[index.value] ?? null)

watch(index, (value) => {
  if (value === null) dialog.value?.close()
  else if (!dialog.value?.open) dialog.value?.showModal()
})

function step(delta: number) {
  if (index.value !== null) index.value = (index.value + delta + props.photos.length) % props.photos.length
}
</script>

<template>
  <dialog
    ref="dialog" :aria-label="t('viewer')" class="m-auto w-full max-w-2xl bg-ink p-3 text-white backdrop:bg-black/85"
    @close="index = null" @keydown.left="step(-1)" @keydown.right="step(1)"
  >
    <div class="flex justify-end">
      <button type="button" class="grid size-11 place-items-center rounded-full bg-olive text-ink hover:bg-sage" :aria-label="t('close')" :title="t('close')" @click="index = null">
        <svg class="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
      </button>
    </div>
    <div class="relative mt-3" :class="{ 'sm:px-12': photos.length > 1 }">
      <img v-if="photo" :src="photo.src" :alt="photo.alt" :width="photo.width" :height="photo.height" class="mx-auto h-auto max-h-[70dvh] w-auto max-w-full">
      <button v-if="photos.length > 1" type="button" class="absolute left-0 top-1/2 -translate-y-1/2 grid size-11 place-items-center rounded-full bg-olive text-ink hover:bg-sage" :aria-label="t('prev')" :title="t('prev')" @click="step(-1)">
        <svg class="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
      </button>
      <button v-if="photos.length > 1" type="button" class="absolute right-0 top-1/2 -translate-y-1/2 grid size-11 place-items-center rounded-full bg-olive text-ink hover:bg-sage" :aria-label="t('next')" :title="t('next')" @click="step(1)">
        <svg class="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
      </button>
    </div>
    <p v-if="photo" class="mt-3 text-center" aria-live="polite">{{ photo.caption ?? photo.alt }} ({{ t('of', { n: index! + 1, total: photos.length }) }})</p>
  </dialog>
</template>
