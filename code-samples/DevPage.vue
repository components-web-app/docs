<template>
  <div class="mx-auto max-w-3xl px-6 py-10">
    <h1 class="mb-8 text-3xl font-semibold text-highlighted">
      {{ title }}
    </h1>
    <CwaComponentGroup
      reference="primary"
      :location="iri"
      :allowed-components="[CwaComponentNames.Sign]"
    />
  </div>
</template>
