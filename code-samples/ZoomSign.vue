<!-- The Sign component: what editors add to a page -->
<script setup lang="ts">
import type { IriProp } from '#cwa/composables/cwa-resource'

defineCwaConfig({
  name: 'Sign',
  description: 'One line on a shop sign',
  icon: 'lucide:signpost',
  defaultData: { text: 'Cheese, cut to order' },
  styles: {
    chalk: { label: 'Chalkboard', classes: 'rotate-1 border-[#8a5a35] bg-[#2b322d] font-chalk text-[#f4f0e6]' },
    ticket: { label: 'Price ticket', classes: '-rotate-2 rounded-none border-0 bg-[#f4c95d] text-[#261f17] shadow-lg' },
  },
})

const props = defineProps<IriProp>()
const { resource, exposeMeta, $cwa } = useCwaComponent(props)
const text = useCwaResourceModel<string>(toRef(props, 'iri'), 'text')
defineExpose(exposeMeta)
</script>

<template>
  <p class="c-sign">
    <LazyCwaUiInlineEdit
      v-if="$cwa.admin.isEditing"
      :model="text"
      label="Sign"
      placeholder="Type the sign"
    />
    <template v-else>{{ resource?.data?.text }}</template>
  </p>
</template>
