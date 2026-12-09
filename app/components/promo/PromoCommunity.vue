<script setup lang="ts">
// GitHub stars and contributors, from /api/stats.json (fetched when the site is built). The pictures
// are resized and served from this site by Nuxt Image, so nothing is sent to GitHub.
const { data: stats } = await useFetch('/api/stats.json', {
  // Without GitHub's answer the list is only a few seeded people: show their faces, but no counts
  transform: ({ stargazers, contributors, fetched }) => ({
    fetched,
    stars: stargazers,
    people: Object.values(contributors)
      .sort((a, b) => b.contributions - a.contributions)
      .map(({ username, link, image }) => ({ username, link: link ?? `https://github.com/${username}`, image }))
  })
})
const format = (count?: number) => count ? new Intl.NumberFormat('en-GB').format(count) : ''
</script>

<template>
  <section class="community">
    <div class="wrap">
      <div>
        <h2>With help from our <em>community.</em></h2>
        <p
          v-if="stats?.fetched"
          class="counts"
        >
          <a
            v-if="stats.stars"
            href="https://github.com/components-web-app"
          ><b>{{ format(stats.stars) }}</b> GitHub stars</a>
          <a href="https://github.com/components-web-app"><b>{{ format(stats.people.length) }}</b> contributors</a>
        </p>
      </div>
      <ul
        v-if="stats?.people.length"
        class="faces"
      >
        <PromoFace
          v-for="person in stats.people"
          :key="person.username"
          :person="person"
        />
      </ul>
    </div>
  </section>
</template>
