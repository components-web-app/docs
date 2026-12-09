<template><div>
  <h1>
    <LazyCwaUiInlineEdit v-if="$cwa.admin.isEditing"
      :model="title" label="Title" placeholder="Title" />
    <template v-else>{{ resource?.data?.title }}</template>
  </h1>
  …
</div></template>

<script setup lang="ts">
defineCwaConfig({ styles: {
  label: { label: 'Cheese label', classes: 'cheese-label' },
  ticket: { label: 'Price ticket', classes: 'price-ticket' }
} })
…
const title = useCwaResourceModel<string>(iri, 'title')
</script>
