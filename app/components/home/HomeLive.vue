<script setup lang="ts">
// Real sites on the monitor. The screen changes slowly while it's in view, until the visitor picks one.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
defineProps<{ live: any }>()
const at = ref(0)
const figure = useTemplateRef('figure')
let picked = false
let timer: ReturnType<typeof setInterval> | undefined
let seen: IntersectionObserver | undefined

function stop() {
  picked = true
  clearInterval(timer)
}
function show(index: number) {
  stop()
  at.value = index
}
onMounted(() => {
  if (prefersStill() || !figure.value) {
    return
  }
  seen = new IntersectionObserver((entries) => {
    clearInterval(timer)
    if (entries.at(-1)?.isIntersecting && !picked) {
      timer = setInterval(() => at.value = (at.value + 1) % realSites.length, 4500)
    }
  }, { threshold: 0.5 })
  seen.observe(figure.value)
})
onBeforeUnmount(() => {
  clearInterval(timer)
  seen?.disconnect()
})
</script>

<template>
  <section class="live">
    <div>
      <NightHtml
        as="h2"
        :html="live.title"
      />
      <ul
        @pointerenter="stop"
        @focusin="stop"
      >
        <li
          v-for="(site, index) in realSites"
          :key="site.id"
          :class="{ at: at === index }"
        >
          <button
            type="button"
            :aria-pressed="at === index"
            :aria-label="`Show ${site.name} on the screen`"
            @click="show(index)"
          >
            {{ site.name }}
          </button>
          <a
            :href="site.url"
            target="_blank"
            rel="noopener"
            :aria-label="`Visit ${site.name}`"
          >Visit</a>
        </li>
      </ul>
      <p>{{ live.description }}</p>
    </div>
    <figure ref="figure">
      <HomeStill
        name="room"
        :alt="live.alt"
      />
      <HomeStill
        v-for="(site, index) in realSites"
        :key="site.id"
        :name="`screen-${site.id}`"
        :class="{ at: at === index }"
      />
    </figure>
  </section>
</template>
