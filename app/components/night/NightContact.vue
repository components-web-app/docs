<script setup lang="ts">
/**
 * The contact form, for the dark marketing pages (/support, and any other that wants it).
 * It posts to /api/contact (shared/contact/handler.ts), which emails the message to us
 * through Amazon SES. Its styles are in assets/css/night/contact.css.
 *
 * Shown only when the build has the SES key (runtimeConfig.public.contact.enabled), like the
 * chat button: the page checks that flag and keeps its mailto links otherwise. If the
 * endpoint says it's unavailable at run time, the form gives way to an email link.
 */
import { CONTACT_LIMITS, CONTACT_TOPICS, emptyContact, normaliseContact, validateContact, type ContactErrors, type ContactField } from '#shared/contact/fields'

const props = withDefaults(defineProps<{
  /** The heading, with <em> for the teal words. */
  title?: string
  intro?: string
  /** The topic chosen to begin with: one of CONTACT_TOPICS. */
  topic?: string
  /** Where people can write instead. */
  email?: string
  /** The heading level, so the form fits the page's outline. */
  level?: 'h2' | 'h3'
}>(), {
  title: 'Send us <em>a message.</em>',
  intro: 'Tell us what you’re working on and what you need. We’ll reply by email.',
  topic: '',
  email: 'hello@cwa.rocks',
  level: 'h2'
})

const route = useRoute()
const id = useId()
const fieldId = (field: string) => `${id}-${field}`

const fields = reactive(emptyContact(props.topic))
const website = ref('')
const errors = ref<ContactErrors>({})
const formError = ref('')
const status = ref<'ready' | 'sending' | 'sent'>('ready')
const unavailable = ref(false)
const tried = ref(false)
const ticket = ref<string>()
const sentTo = ref('')
const statusText = ref('')

const form = ref<HTMLFormElement>()
const errorBox = ref<HTMLElement>()
const thanks = ref<HTMLElement>()
const turnstileBox = ref<HTMLElement>()
const turnstile = useTurnstile(turnstileBox)

const order: ContactField[] = ['name', 'email', 'company', 'topic', 'message']

async function fetchTicket() {
  try {
    const result = await $fetch<{ available: boolean, ticket?: string }>('/api/contact')
    unavailable.value = !result.available
    ticket.value = result.ticket
  } catch {
    unavailable.value = true
  }
}
onMounted(fetchTicket)

// A page can choose the topic after loading, as /support does when a plan's button brings someone here.
watch(() => props.topic, (topic) => {
  if (topic && status.value !== 'sent') fields.topic = topic
})

/** Moves focus to the heading, for a link that brings someone to the form: Tab goes on into it. */
function focus() {
  document.getElementById(fieldId('title'))?.focus({ preventScroll: true })
}
defineExpose({ focus })

// Once someone has tried to send, the messages follow what they type.
watch(fields, () => {
  if (tried.value) errors.value = validateContact(normaliseContact(fields))
})

function describedBy(field: ContactField, ...more: string[]) {
  return [...more, errors.value[field] ? fieldId(`${field}-error`) : ''].filter(Boolean).join(' ') || undefined
}

function focusFirstError() {
  const first = order.find(field => errors.value[field])
  if (first) document.getElementById(fieldId(first))?.focus()
}

async function submit() {
  if (status.value === 'sending') return
  tried.value = true
  formError.value = ''
  const values = normaliseContact(fields)
  errors.value = validateContact(values)
  if (Object.keys(errors.value).length) {
    statusText.value = ''
    await nextTick()
    focusFirstError()
    return
  }

  status.value = 'sending'
  statusText.value = 'Sending your message…'
  try {
    let turnstileToken: string | undefined
    try {
      turnstileToken = await turnstile.token()
    } catch {
      throw new Error('We couldn’t confirm the message came from a person. Reload the page and try again.')
    }
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...values, page: route.path, website: website.value, ticket: ticket.value, turnstileToken })
    })
    const result = await response.json().catch(() => ({})) as { ok?: boolean, error?: string, errors?: ContactErrors }
    if (!response.ok || !result.ok) {
      if (result.errors) errors.value = result.errors
      // A ticket is used up by a refusal only if it's expired, but a fresh one never hurts.
      if (response.status === 400) fetchTicket()
      throw new Error(result.error || `We couldn’t send your message. Please try again, or email ${props.email}.`)
    }
    sentTo.value = values.email
    status.value = 'sent'
    statusText.value = 'Message sent.'
    await nextTick()
    thanks.value?.focus()
  } catch (error) {
    status.value = 'ready'
    statusText.value = ''
    formError.value = error instanceof Error && error.message !== 'Failed to fetch'
      ? error.message
      : `We couldn’t reach the server. Check your connection and try again, or email ${props.email}.`
    await nextTick()
    if (Object.keys(errors.value).length) focusFirstError()
    else errorBox.value?.focus()
  }
}

async function again() {
  Object.assign(fields, emptyContact(props.topic))
  errors.value = {}
  tried.value = false
  status.value = 'ready'
  statusText.value = ''
  await fetchTicket()
  await nextTick()
  document.getElementById(fieldId('name'))?.focus()
}
</script>

<template>
  <div class="cf">
    <div class="cf-intro">
      <NightHtml
        :id="fieldId('title')"
        :as="level"
        :html="title"
        tabindex="-1"
      />
      <p>{{ intro }}</p>
      <p class="cf-alt">
        Or email <a :href="`mailto:${email}`">{{ email }}</a>.
      </p>
    </div>

    <div class="cf-body">
      <!-- Announces sending and sent to screen readers; the words on screen are below -->
      <p
        class="vh"
        role="status"
      >
        {{ statusText }}
      </p>

      <div
        v-if="unavailable"
        class="cf-panel cf-off"
      >
        <p>The form isn’t working right now. Please email us instead.</p>
        <NightLinks :links="[{ label: `Email ${email}`, to: `mailto:${email}` }]" />
      </div>

      <div
        v-else-if="status === 'sent'"
        ref="thanks"
        class="cf-panel cf-thanks"
        tabindex="-1"
      >
        <UIcon
          name="i-heroicons-check-circle-20-solid"
          class="cf-thanks-icon"
          aria-hidden="true"
        />
        <p class="cf-thanks-title">
          Thanks. Your message is on its way.
        </p>
        <p>We’ll reply to <b>{{ sentTo }}</b>.</p>
        <button
          type="button"
          class="cf-again"
          @click="again"
        >
          Send another message
        </button>
      </div>

      <form
        v-else
        ref="form"
        class="cf-panel cf-form"
        :aria-labelledby="fieldId('title')"
        :aria-busy="status === 'sending'"
        novalidate
        @submit.prevent="submit"
      >
        <p
          v-if="formError"
          ref="errorBox"
          class="cf-error-box"
          role="alert"
          tabindex="-1"
        >
          <UIcon
            name="i-heroicons-exclamation-circle-20-solid"
            aria-hidden="true"
          />
          {{ formError }}
        </p>

        <div class="cf-row">
          <div
            class="cf-field"
            :class="{ bad: errors.name }"
          >
            <label :for="fieldId('name')">Name</label>
            <input
              :id="fieldId('name')"
              v-model="fields.name"
              name="name"
              type="text"
              autocomplete="name"
              :maxlength="CONTACT_LIMITS.name"
              required
              :aria-invalid="errors.name ? 'true' : undefined"
              :aria-describedby="describedBy('name')"
            >
            <p
              v-if="errors.name"
              :id="fieldId('name-error')"
              class="cf-error"
            >
              {{ errors.name }}
            </p>
          </div>
          <div
            class="cf-field"
            :class="{ bad: errors.email }"
          >
            <label :for="fieldId('email')">Email</label>
            <input
              :id="fieldId('email')"
              v-model="fields.email"
              name="email"
              type="email"
              autocomplete="email"
              inputmode="email"
              spellcheck="false"
              :maxlength="CONTACT_LIMITS.email"
              required
              :aria-invalid="errors.email ? 'true' : undefined"
              :aria-describedby="describedBy('email')"
            >
            <p
              v-if="errors.email"
              :id="fieldId('email-error')"
              class="cf-error"
            >
              {{ errors.email }}
            </p>
          </div>
        </div>

        <div class="cf-row">
          <div
            class="cf-field"
            :class="{ bad: errors.company }"
          >
            <label :for="fieldId('company')">Company <span>(optional)</span></label>
            <input
              :id="fieldId('company')"
              v-model="fields.company"
              name="company"
              type="text"
              autocomplete="organization"
              :maxlength="CONTACT_LIMITS.company"
              :aria-invalid="errors.company ? 'true' : undefined"
              :aria-describedby="describedBy('company')"
            >
            <p
              v-if="errors.company"
              :id="fieldId('company-error')"
              class="cf-error"
            >
              {{ errors.company }}
            </p>
          </div>
          <div
            class="cf-field"
            :class="{ bad: errors.topic }"
          >
            <label :for="fieldId('topic')">What it’s about</label>
            <div class="cf-select">
              <select
                :id="fieldId('topic')"
                v-model="fields.topic"
                name="topic"
                required
                :aria-invalid="errors.topic ? 'true' : undefined"
                :aria-describedby="describedBy('topic')"
              >
                <option
                  value=""
                  disabled
                >
                  Choose one
                </option>
                <option
                  v-for="option in CONTACT_TOPICS"
                  :key="option"
                  :value="option"
                >
                  {{ option }}
                </option>
              </select>
              <UIcon
                name="i-heroicons-chevron-down-20-solid"
                aria-hidden="true"
              />
            </div>
            <p
              v-if="errors.topic"
              :id="fieldId('topic-error')"
              class="cf-error"
            >
              {{ errors.topic }}
            </p>
          </div>
        </div>

        <div
          class="cf-field"
          :class="{ bad: errors.message }"
        >
          <label :for="fieldId('message')">Message</label>
          <textarea
            :id="fieldId('message')"
            v-model="fields.message"
            name="message"
            rows="6"
            :maxlength="CONTACT_LIMITS.message"
            required
            :aria-invalid="errors.message ? 'true' : undefined"
            :aria-describedby="describedBy('message', fieldId('message-hint'))"
          />
          <p
            :id="fieldId('message-hint')"
            class="cf-hint"
          >
            Your sites, your clients and what you need. Please don’t include passwords or other secrets.
          </p>
          <p
            v-if="errors.message"
            :id="fieldId('message-error')"
            class="cf-error"
          >
            {{ errors.message }}
          </p>
        </div>

        <!-- The honeypot: hidden from people and screen readers, so only a bot fills it in -->
        <div
          class="cf-hp"
          aria-hidden="true"
        >
          <label :for="fieldId('website')">Leave this empty</label>
          <input
            :id="fieldId('website')"
            v-model="website"
            name="website"
            type="text"
            tabindex="-1"
            autocomplete="off"
          >
        </div>

        <div
          v-if="turnstile.enabled"
          ref="turnstileBox"
          class="cf-turnstile"
        />

        <div class="cf-send">
          <button
            type="submit"
            class="cf-submit"
            :aria-disabled="status === 'sending' ? 'true' : undefined"
          >
            <UIcon
              v-if="status === 'sending'"
              name="i-heroicons-arrow-path-20-solid"
              class="cf-spin"
              aria-hidden="true"
            />
            {{ status === 'sending' ? 'Sending…' : 'Send message' }}
          </button>
          <p class="cf-note">
            We use what you send only to reply. <NuxtLink to="/privacy#the-contact-form">
              Privacy › The contact form
            </NuxtLink>
          </p>
        </div>
      </form>
    </div>
  </div>
</template>
