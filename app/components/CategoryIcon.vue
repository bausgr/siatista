<script setup lang="ts">
defineProps<{ categoryId: number }>()

const PATHS: Record<number, string> = {
  1: 'M3 11 12 4l9 7M5 10v11h14V10M8 13h2v3H8zM14 13h2v3h-2zM10 21v-3h4v3',
  2: 'M12 2v5M10 4h4M6 21V13a6 6 0 0 1 12 0v8M4 21h16M10 21v-5a2 2 0 0 1 4 0v5',
  3: 'M13 6V2l3 4c3 3 4 8 4 16M13 6 3 15l3 4 6-5 3 1-3 7M13 10.5h.01',
  4: 'M4 9 12 4l8 5zM6 9v8M10 9v8M14 9v8M18 9v8M4 17h16M3 20h18',
  5: 'M12 3a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM9 16l1-7h4l1 7zM7 16h10v5H7z',
  6: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6z',
}
</script>

<template>
  <svg class="size-9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path :d="PATHS[categoryId]" />
  </svg>
</template>
