<!-- The layout: the header, its links and the footer around every page -->
<script setup lang="ts">
import { CwaComponentNames, useCwa, useCwaLayout } from '#imports'

const $cwa = useCwa()
useCwaLayout()
</script>

<template>
  <div>
    <header>
      Cheese &amp; Co
      <nav>
        <CwaComponentGroup
          reference="top"
          :location="$cwa.resources.layoutIri.value"
          :allowed-components="[CwaComponentNames.NavigationLink]"
        />
      </nav>
    </header>
    <slot />
    <footer>Open every day</footer>
  </div>
</template>
