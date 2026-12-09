<script setup lang="ts">
// The Extensions & Themes section: its own sidebar on the left, like the docs', and the page beside it.
// On phones the sidebar is a Browse menu at the top.
const { data: items } = await useExtensions()
const route = useRoute()
const groups = computed(() => [
  { title: 'Themes', links: items.value.filter(item => item.type === 'Theme') },
  { title: 'Extensions', links: items.value.filter(item => item.type === 'Extension') }
].map(group => ({ title: group.title, links: group.links.map(item => ({ label: item.name, to: `${EXTENSIONS_PATH}/${item.slug}` })) })))
const open = ref(false)
watch(() => route.path, () => open.value = false)
</script>

<template>
  <div class="ext-shell">
    <nav
      class="ext-side"
      aria-label="Extensions & Themes"
    >
      <button
        type="button"
        class="ext-browse"
        aria-controls="ext-side-list"
        :aria-expanded="open"
        @click="open = !open"
      >
        Browse <span
          class="ext-chev"
          aria-hidden="true"
        />
      </button>
      <div
        id="ext-side-list"
        class="ext-side-list"
        :class="{ open }"
      >
        <SiteNavLink
          class="ext-top"
          :link="{ label: 'Extensions & Themes', to: EXTENSIONS_PATH }"
        />
        <div
          v-for="group in groups"
          :key="group.title"
          class="ext-group"
        >
          <b>{{ group.title }}</b>
          <ul>
            <li
              v-for="link in group.links"
              :key="link.to"
            >
              <SiteNavLink :link="link" />
            </li>
          </ul>
        </div>
        <SiteNavLink
          class="ext-top ext-own"
          :link="{ label: 'Build your own', to: '/extending-the-cwa' }"
        />
      </div>
    </nav>
    <div class="ext-main">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.ext-shell {
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr);
  gap: clamp(40px, 5vw, 96px);
  padding: 0 var(--side);
}
.ext-side {
  position: sticky;
  top: calc(var(--bar) + 40px);
  align-self: start;
  max-height: calc(100svh - var(--bar) - 80px);
  padding-top: var(--s5);
  overflow-y: auto;
  font-size: 15px;
  line-height: 1.5;
}
.ext-browse {
  display: none;
}
.ext-side-list {
  display: grid;
  gap: 20px;
}
.ext-side a {
  display: block;
  padding: 6px 12px;
  color: var(--cwa-muted);
  text-decoration: none;
}
.ext-side a:hover {
  color: var(--cwa-text);
}
.ext-side .ext-top {
  margin-left: -12px;
  font-weight: 600;
  color: var(--cwa-text);
}
.ext-side .ext-own::after {
  content: " ›";
}
.ext-group b {
  display: block;
  padding: 6px 0;
  font-weight: 600;
  color: var(--cwa-text);
}
.ext-group ul {
  margin: 0;
  padding: 0;
  list-style: none;
  border-left: 1px solid var(--cwa-line-strong);
}
.ext-group li a {
  position: relative;
}
.ext-side a[aria-current="page"] {
  font-weight: 500;
  color: var(--cwa-teal);
}
.ext-group a[aria-current="page"]::before {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  left: -1px;
  width: 2px;
  background: var(--cwa-teal);
}
.ext-main {
  min-width: 0;
}
.ext-main :deep(section) {
  padding-inline: 0;
}
.ext-main :deep(.wrap) {
  padding-inline: 0;
}

@media (max-width: 1080px) {
  .ext-shell {
    grid-template-columns: 180px minmax(0, 1fr);
  }
}
@media (max-width: 700px) {
  .ext-shell {
    display: block;
  }
  .ext-side {
    position: static;
    max-height: none;
    padding-top: 24px;
    overflow: visible;
  }
  .ext-browse {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    min-height: 48px;
    padding: 0 16px;
    border: 1px solid var(--cwa-line-bold);
    font-weight: 600;
  }
  .ext-chev {
    width: 8px;
    height: 8px;
    border-right: 2px solid currentColor;
    border-bottom: 2px solid currentColor;
    transform: translateY(-2px) rotate(45deg);
  }
  [aria-expanded="true"] .ext-chev {
    transform: translateY(2px) rotate(-135deg);
  }
  .ext-side-list {
    display: none;
    padding: 16px 16px 8px;
    border: 1px solid var(--cwa-line-bold);
    border-top: 0;
  }
  .ext-side-list.open {
    display: grid;
  }
  .ext-side .ext-top {
    margin-left: 0;
    padding-left: 0;
  }
}
</style>
