<template><div>
  <h1>
    <CwaUiInlineText :model="title" label="Title" placeholder="Title">
      {{ resource?.data?.title }}
    </CwaUiInlineText>
  </h1>
  …
</div></template>
<script setup lang="ts">
…
defineCwaConfig({ styles: {
  label: { label: 'Cheese label', classes: 'cheese-label' },
  ticket: { label: 'Price ticket', classes: 'price-ticket' }
} })
…
