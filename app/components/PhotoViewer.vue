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
    ref="dialog" :aria-label="t('viewer')" class="m-auto w-full max-w-2xl bg-ink p-4 text-white backdrop:bg-black/85"
    @close="index = null" @keydown.left="step(-1)" @keydown.right="step(1)"
  >
    <template v-if="photo">
      <img :src="photo.src" :alt="photo.alt" :width="photo.width" :height="photo.height" class="mx-auto h-auto max-h-[70dvh] w-auto max-w-full">
      <p class="mt-3 text-center" aria-live="polite">{{ photo.caption ?? photo.alt }} ({{ t('of', { n: index! + 1, total: photos.length }) }})</p>
    </template>
    <div class="mt-3 flex flex-wrap justify-center gap-3">
      <button type="button" class="min-h-11 min-w-24 bg-olive px-4 font-semibold text-ink" @click="step(-1)">{{ t('prev') }}</button>
      <button type="button" class="min-h-11 min-w-24 bg-olive px-4 font-semibold text-ink" @click="step(1)">{{ t('next') }}</button>
      <button type="button" class="min-h-11 min-w-24 bg-olive px-4 font-semibold text-ink" @click="index = null">{{ t('close') }}</button>
    </div>
  </dialog>
</template>
