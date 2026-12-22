<script setup lang="ts">
import type { Locale } from '#shared/types'

defineProps<{ code: Locale }>()
</script>

<template>
  <svg v-if="code === 'el'" viewBox="0 0 27 18" preserveAspectRatio="none" aria-hidden="true">
    <path fill="#0d5eaf" d="M0 0h27v18H0z" />
    <path stroke="#fff" stroke-width="2" d="M0 3h27M0 7h27M0 11h27M0 15h27" />
    <path fill="#0d5eaf" d="M0 0h10v10H0z" />
    <path stroke="#fff" stroke-width="2" d="M5 0v10M0 5h10" />
  </svg>
  <svg v-else-if="code === 'en'" viewBox="0 0 60 30" preserveAspectRatio="none" aria-hidden="true">
    <path fill="#012169" d="M0 0h60v30H0z" />
    <path stroke="#fff" stroke-width="6" d="m0 0 60 30M60 0 0 30" />
    <path stroke="#c8102e" stroke-width="2" d="m0 0 60 30M60 0 0 30" />
    <path stroke="#fff" stroke-width="10" d="M30 0v30M0 15h60" />
    <path stroke="#c8102e" stroke-width="6" d="M30 0v30M0 15h60" />
  </svg>
  <svg v-else-if="code === 'de'" viewBox="0 0 5 3" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 0h5v3H0z" />
    <path fill="#d00" d="M0 1h5v2H0z" />
    <path fill="#ffce00" d="M0 2h5v1H0z" />
  </svg>
  <svg v-else viewBox="0 0 3 2" preserveAspectRatio="none" aria-hidden="true">
    <path fill="#fff" d="M0 0h3v2H0z" />
    <path fill="#002654" d="M0 0h1v2H0z" />
    <path fill="#ce1126" d="M2 0h1v2H2z" />
  </svg>
</template>
