<script setup lang="ts">
// Contact Us: the contact form on a page of its own. Every "Talk to us" on the site comes here
// (support plans use the form on /support). The words are in content/contact.yml.
// ?topic=<name> chooses what it's about (CONTACT_TOPIC_NAMES), such as /contact?topic=website.
import '~/assets/css/night/all'
import { CONTACT_TOPIC_NAMES } from '#shared/contact/fields'

definePageMeta({ colorMode: 'dark' })
const page = await useNightPage('/contact')
const contactForm = useRuntimeConfig().public.contact.enabled

// The topic from the address, after mounting only, so the prerendered page and the first render match
const route = useRoute()
const topic = ref('')
onMounted(() => {
  topic.value = CONTACT_TOPIC_NAMES[String(route.query.topic ?? '')] ?? ''
})

useSeoMeta({
  title: page.value.title,
  ogTitle: page.value.title,
  description: page.value.description,
  ogDescription: page.value.description
})
defineOgImage('Docs.satori', {
  title: page.value.title,
  description: page.value.description
})
</script>

<template>
  <div class="night-page promo contact-page">
    <NightTop>
      <div class="say">
        <NightHtml
          as="h1"
          :html="page.hero.title"
        />
        <p>{{ page.hero.description }}</p>
      </div>
      <div class="act">
        <NightLinks :links="page.hero.links" />
      </div>
    </NightTop>

    <section
      id="contact"
      class="contact"
    >
      <div class="wrap">
        <NightContact
          v-if="contactForm"
          :title="page.contact.title"
          :intro="page.contact.intro"
          :topic="topic"
        />
        <!-- A build without the SES key and Turnstile (local work without them): no form to show -->
        <p v-else>
          The contact form isn’t set up on this copy of the site.
        </p>
      </div>
    </section>
  </div>
</template>
