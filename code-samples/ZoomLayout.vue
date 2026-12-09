<!-- The layout: the header and footer around every page -->
<script setup lang="ts">
useCwaLayout()
</script>

<template>
  <div>
    <header>Cheese &amp; Co</header>
    <slot />
    <footer>Open every day</footer>
  </div>
</template>
