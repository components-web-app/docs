<script setup lang="ts">
// On phones, a long extra folds behind a button named after it. Elsewhere, and without JavaScript, it's open.
defineProps<{ label: string }>()
const phone = usePhone()
const open = ref(false)
</script>

<template>
  <button
    v-if="phone"
    type="button"
    class="pf"
    :aria-expanded="open"
    @click="open = !open"
  >
    {{ label }}
  </button>
  <div
    v-show="!phone || open"
    class="fold-body"
  >
    <slot />
  </div>
</template>
