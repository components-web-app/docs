<script setup lang="ts">
// The words are in content/support.yml. Signing up is by email. When the site can send email, the
// contact form (NightContact) sits under the plans and the Talk to us links go to it: a plan's as
// ?plan=<name>#contact, which chooses that plan in the form. Without the form they stay mailto links.
import '~/assets/css/night/all'
import { CONTACT_TOPICS } from '#shared/contact/fields'

definePageMeta({ colorMode: 'dark' })
const page = await useNightPage('/support')
const contactForm = useRuntimeConfig().public.contact.enabled

type Link = { label: string, to: string, form?: string }
/** A link with a `form` label goes to the form under that label, when there is one. */
const toForm = (links: Link[]) => links.map(link => contactForm && link.form ? { label: link.form, to: '/support#contact' } : link)
const heroLinks = computed(() => toForm(page.value.hero.links))
const closingLinks = computed(() => toForm(page.value.closing.links))
const planLink = (plan: { name: string, to: string }) => ({
  label: page.value.plans.button,
  to: contactForm ? `/support?plan=${plan.name.toLowerCase()}#contact` : plan.to
})

// Arriving at the form: choose the plan from ?plan=, and after a click on this page move focus to the
// form's heading (a page opened at #contact already starts Tab there). After mounting only, so the
// prerendered page and the first render match. afterEach, not a watch on the route, so a second
// click on the same link moves focus too.
const route = useRoute()
const router = useRouter()
const topic = ref('')
const contact = ref<{ focus: () => void }>()
function arrive(to: { query: Record<string, unknown>, hash: string }, focus = true) {
  const plan = `${to.query.plan ?? ''} plan`.toLowerCase()
  const chosen = CONTACT_TOPICS.find(name => name.toLowerCase() === plan)
  if (chosen) topic.value = chosen
  if (focus && to.hash === '#contact') nextTick(() => contact.value?.focus())
}
let stopArriving: (() => void) | undefined
onMounted(() => {
  if (!contactForm) return
  arrive(route, false)
  stopArriving = router.afterEach(to => arrive(to))
})
onBeforeUnmount(() => stopArriving?.())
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
  <div class="night-page promo support">
    <NightTop>
      <div class="say">
        <NightHtml
          as="h1"
          :html="page.hero.title"
        />
        <p>{{ page.hero.description }}</p>
      </div>
      <div class="act">
        <NightLinks :links="heroLinks" />
      </div>
    </NightTop>

    <section class="plans">
      <div class="wrap">
        <div class="head">
          <NightHtml
            as="h2"
            :html="page.plans.title"
          />
          <p>{{ page.plans.description }}</p>
        </div>
        <ul class="plan-list">
          <li
            v-for="plan in page.plans.items"
            :key="plan.name"
            :class="{ usual: plan.usual }"
          >
            <p
              v-if="plan.usual"
              class="plan-flag"
            >
              {{ page.plans.usual }}
            </p>
            <h3>{{ plan.name }}</h3>
            <p class="plan-price">
              <span v-if="plan.from">{{ plan.from }} </span><b>{{ plan.price }}</b> <span>{{ plan.period }}</span>
            </p>
            <p class="plan-line">
              {{ plan.line }}
            </p>
            <ul class="plan-features">
              <li
                v-for="feature in plan.features"
                :key="feature"
              >
                {{ feature }}
              </li>
            </ul>
            <NightLinks
              :links="[planLink(plan)]"
              :solid="!!plan.usual"
            />
          </li>
        </ul>
        <p class="small">
          {{ page.plans.vat }}
        </p>
        <div class="signup">
          <h3>{{ page.steps.title }}</h3>
          <ol>
            <li
              v-for="step in page.steps.items"
              :key="step"
            >
              <NightHtml :html="step" />
            </li>
          </ol>
        </div>
      </div>
    </section>

    <!-- The contact form, when the site has the SES key -->
    <section
      v-if="contactForm"
      id="contact"
      class="contact"
    >
      <div class="wrap">
        <NightContact
          ref="contact"
          :title="page.contact.title"
          :intro="page.contact.intro"
          :topic="topic"
        />
      </div>
    </section>

    <section class="times">
      <div class="wrap">
        <div class="head">
          <NightHtml
            as="h2"
            :html="page.times.title"
          />
          <p>{{ page.times.description }}</p>
        </div>
        <!-- Wide screens: priorities down, plans across -->
        <table class="rt">
          <caption class="vh">
            {{ page.times.caption }}
          </caption>
          <thead>
            <tr>
              <th scope="col">
                {{ page.times.priority }}
              </th>
              <th
                v-for="(plan, index) in page.times.plans"
                :key="plan"
                scope="col"
                :class="{ usual: index === 1 }"
              >
                {{ plan }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in page.times.rows"
              :key="row.name"
            >
              <th scope="row">
                <b>{{ row.name }}</b>
                <span>{{ row.what }}</span>
              </th>
              <td
                v-for="(time, index) in row.times"
                :key="index"
                :class="{ usual: index === 1 }"
              >
                {{ time }}
              </td>
            </tr>
          </tbody>
        </table>
        <!-- Phones: one block per plan, its priorities underneath -->
        <div class="rt-plans">
          <div
            v-for="(plan, column) in page.times.plans"
            :key="plan"
            class="rt-plan"
            :class="{ usual: column === 1 }"
          >
            <h3>{{ plan }}</h3>
            <dl>
              <div
                v-for="row in page.times.rows"
                :key="row.name"
              >
                <dt>
                  <b>{{ row.name }}</b>
                  <span>{{ row.what }}</span>
                </dt>
                <dd>{{ row.times[column] }}</dd>
              </div>
            </dl>
          </div>
        </div>
        <p class="small rt-note">
          {{ page.times.note }}
        </p>
      </div>
    </section>

    <section class="covered">
      <div class="wrap">
        <NightHtml
          as="h2"
          :html="page.covered.title"
        />
        <div class="cover-pair">
          <div class="cover in">
            <h3>{{ page.covered.in.title }}</h3>
            <ul>
              <li
                v-for="line in page.covered.in.items"
                :key="line"
              >
                <UIcon
                  name="i-heroicons-check-20-solid"
                  class="cover-mark"
                />
                <NightHtml :html="line" />
              </li>
            </ul>
          </div>
          <div class="cover out">
            <h3>{{ page.covered.out.title }}</h3>
            <ul>
              <li
                v-for="line in page.covered.out.items"
                :key="line"
              >
                <UIcon
                  name="i-heroicons-minus-20-solid"
                  class="cover-mark"
                />
                <NightHtml :html="line" />
              </li>
            </ul>
            <NightLinks
              :links="page.covered.out.links"
              :solid="false"
            />
          </div>
        </div>
      </div>
    </section>

    <section class="asked">
      <div class="wrap">
        <NightHtml
          as="h2"
          :html="page.questions.title"
        />
        <ul class="cards">
          <li
            v-for="item in page.questions.items"
            :key="item.title"
          >
            <UIcon
              :name="item.icon"
              class="card-icon"
            />
            <h3>{{ item.title }}</h3>
            <NightHtml
              as="p"
              :html="item.text"
            />
          </li>
        </ul>
      </div>
    </section>

    <section class="end">
      <div class="wrap">
        <div>
          <NightHtml
            as="h2"
            :html="page.closing.title"
          />
          <p>{{ page.closing.text }}</p>
        </div>
        <div class="act">
          <NightLinks :links="closingLinks" />
        </div>
      </div>
    </section>
  </div>
</template>
