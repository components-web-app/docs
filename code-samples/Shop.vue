<template>
  <div>
    <header class="shop-header">
      <NuxtLink to="/">The Cheese Shop</NuxtLink>
      <nav>
        <CwaComponentGroup
          reference="links"
          :location="$cwa.resources.layoutIri.value"
        />
      </nav>
    </header>
    <slot />
  </div>
</template>

<script setup lang="ts">
const $cwa = useCwa()
useCwaLayout()
</script>
