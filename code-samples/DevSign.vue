<template>
  <p class="rounded-lg border px-6 py-4 text-2xl">
    <LazyCwaUiInlineEdit
      v-if="$cwa.admin.isEditing"
      :model="text"
      label="Sign"
    />
    <template v-else>{{ resource?.data?.text }}</template>
  </p>
</template>

<script setup lang="ts">
import type { IriProp } from '#cwa/composables/cwa-resource'

defineCwaConfig({
  name: 'Sign',
  description: 'One line on a shop sign',
  icon: 'lucide:signpost',
  group: 'Text',
  defaultData: { text: 'Cheese, cut to order' },
  styles: {
    chalk: { label: 'Chalkboard', classes: 'bg-black font-serif text-white' },
  },
})

const props = defineProps<IriProp>()
const { resource, exposeMeta, $cwa } = useCwaComponent(props)
const text = useCwaResourceModel<string>(toRef(props, 'iri'), 'text')
defineExpose(exposeMeta)
</script>
