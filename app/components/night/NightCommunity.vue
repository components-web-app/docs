<script setup lang="ts">
// Stars, contributors and sponsors, for the bottom of the Developers page. Names only, with no
// pictures from GitHub, so it sends nothing to anyone.
const { data: stats } = await useFetch('/api/stats.json', {
  transform: ({ stargazers, contributors }) => ({
    stars: stargazers,
    people: Object.values(contributors)
      .sort((a, b) => b.contributions - a.contributions)
      .map(({ username, link }) => ({ label: username, to: link ?? `https://github.com/${username}` }))
  })
})
const stars = computed(() => stats.value?.stars ? new Intl.NumberFormat('en-GB').format(stats.value.stars) : '')
</script>

<template>
  <section
    class="community"
    aria-label="Community"
  >
    <dl>
      <div v-if="stars">
        <dt>GitHub stars</dt>
        <dd>
          <a href="https://github.com/components-web-app">{{ stars }}</a>
        </dd>
      </div>
      <div v-if="stats?.people.length">
        <dt>Contributors</dt>
        <dd>
          <SiteNavLink
            v-for="person in stats.people"
            :key="person.label"
            :link="person"
          />
        </dd>
      </div>
      <div>
        <dt>Sponsors</dt>
        <dd>
          <SvgoLogoSwa
            role="img"
            aria-label="Silverback Web Apps"
            :font-controlled="false"
          />
          <SvgoLogoUbc
            role="img"
            aria-label="Unlocking Behaviour Change"
            :font-controlled="false"
          />
        </dd>
      </div>
    </dl>
  </section>
</template>

<style>
.night-page .community {
  font-size: 15px;
  line-height: 24px;
  color: #a8a29a;
}
.night-page .community dl {
  display: flex;
  flex-wrap: wrap;
  gap: 24px 56px;
  margin: 0;
  padding: 24px 0 0;
  border-top: 1px solid #2b2926;
}
.night-page .community dl > div {
  display: block;
  padding: 0;
  border: 0;
}
.night-page .community dt {
  font-weight: 400;
  color: #a8a29a;
}
.night-page .community dd {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 18px;
  margin: 4px 0 0;
  color: #cfc8be;
}
.night-page .community a:hover {
  color: #5eead4;
}
.night-page .community svg {
  width: auto;
  height: 30px;
  opacity: .7;
}
</style>
