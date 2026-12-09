<!-- base's Title, with the shop's own styles. -->
<template>
  <div>
    <component
      :is="tag"
      class="c-title"
    >
      <InlineText
        :iri="iri"
        field="title"
        label="Title"
        placeholder="Add a title"
      />
    </component>
    <p
      v-if="resource?.data?.intro || $cwa.admin.isEditing"
      class="c-intro"
    >
      <InlineText
        :iri="iri"
        field="intro"
        label="Intro"
        placeholder="Add an intro"
      />
    </p>
  </div>
</template>

<script setup lang="ts">
import type { IriProp } from '#cwa/composables/cwa-resource'
import { useCwaComponent, defineCwaConfig, useHeadingTag } from '#imports'

defineCwaConfig({
  name: 'Title',
  description: 'A heading, with a line of text under it if you want one.',
  icon: 'heading',
  group: 'Text',
  allowMultiple: false,
  // Added to base's styles.
  styles: {
    label: { label: 'Cheese label', classes: 'c-look-label' },
    ticket: { label: 'Price ticket', classes: 'c-look-ticket' },
  },
})

const props = defineProps<IriProp>()
const { resource, exposeMeta, $cwa } = useCwaComponent(props)
const tag = useHeadingTag()
defineExpose(exposeMeta)
</script>
