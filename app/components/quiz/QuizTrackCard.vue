<script setup lang="ts">
import type { QuizBest } from '~/composables/useQuizProgress'

/**
 * What's new or a track on the start page: a quiz from every level, started on its own with no
 * topic. The page decides whether to show it (enough families); this only draws one.
 */
defineProps<{
  title: string
  blurb: string
  icon: string
  /** A short label above the title, such as who the quiz is for. */
  badge?: string
  /** Live families in the set. Shown in dev only. */
  families: number
  /** Families needed before visitors see the card. Shown in dev only. */
  minFamilies: number
  passed: boolean
  best?: QuizBest
}>()

const emit = defineEmits<{ start: [] }>()

const isDev = import.meta.dev
</script>

<template>
  <div class="flex h-full flex-col gap-3 rounded-xl border border-default bg-default p-5">
    <div class="flex items-start justify-between gap-2">
      <span
        class="flex size-10 items-center justify-center rounded-lg bg-elevated text-primary"
        aria-hidden="true"
      >
        <UIcon
          :name="icon"
          class="size-6"
        />
      </span>
      <UBadge
        v-if="passed"
        label="Passed"
        color="success"
        variant="subtle"
        icon="i-heroicons-check-badge-solid"
      />
    </div>
    <div>
      <p
        v-if="badge"
        class="text-xs font-medium uppercase tracking-wide text-primary"
      >
        {{ badge }}
      </p>
      <h3 class="text-lg font-semibold text-highlighted">
        {{ title }}
      </h3>
      <p class="mt-1 text-sm text-muted">
        {{ blurb }}
      </p>
    </div>
    <p
      v-if="isDev || best"
      class="flex flex-wrap gap-x-3 gap-y-1 text-xs text-dimmed"
    >
      <span v-if="isDev">{{ families }} families in the bank (shown from {{ minFamilies }})</span>
      <span v-if="best">Best {{ best.score }}/{{ best.total }}</span>
    </p>
    <UButton
      label="Start"
      :aria-label="`Start ${title}`"
      class="mt-auto self-start"
      color="neutral"
      variant="outline"
      trailing-icon="i-heroicons-arrow-right"
      :disabled="!families"
      @click="emit('start')"
    />
  </div>
</template>
