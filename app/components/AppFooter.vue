<script setup lang="ts">
const { footer } = useAppConfig()

defineProps<{
  isVip?: boolean
}>()
</script>

<template>
  <footer class="site-footer">
    <div class="inner">
      <span class="owner">
        {{ footer.credits }}
        <a
          :href="footer.owner.to"
          target="_blank"
          rel="noopener"
        >{{ footer.owner.label }}</a>
      </span>

      <nav aria-label="Footer">
        <span
          role="group"
          aria-labelledby="footer-built-for"
        >
          <b id="footer-built-for">Built for</b>
          <SiteNavLink
            v-for="link in builtForLinks"
            :key="link.to"
            :link="link"
          />
        </span>
        <SiteNavLink
          v-for="link in [...siteLinks, ...footer.extraLinks]"
          :key="link.to"
          :link="link"
        />
      </nav>

      <div class="social">
        <UButton
          v-for="link of footer.links"
          :key="link.to"
          v-bind="{ color: 'neutral', variant: 'ghost', ...link }"
        />
      </div>
    </div>
  </footer>
  <!-- Room for the VIP button -->
  <div
    v-if="isVip"
    class="h-28"
  />
</template>
