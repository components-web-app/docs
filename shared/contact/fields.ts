/**
 * The contact form's fields and their checks. The form (app/components/night/NightContact.vue)
 * and the endpoint (shared/contact/handler.ts) both use validateContact, so a visitor sees
 * the same message the server would give.
 */

/** The plan names are the ones on /support (content/support.yml › plans). */
export const CONTACT_TOPICS = ['A website built for you', 'Studio plan', 'Agency plan', 'Enterprise plan', 'Managed server plans', 'Something else'] as const
export type ContactTopic = typeof CONTACT_TOPICS[number]

/** A link to /contact chooses a topic with ?topic=<name>, such as /contact?topic=website. */
export const CONTACT_TOPIC_NAMES: Record<string, ContactTopic> = {
  website: 'A website built for you',
  studio: 'Studio plan',
  agency: 'Agency plan',
  enterprise: 'Enterprise plan',
  servers: 'Managed server plans',
  other: 'Something else'
}

export const CONTACT_LIMITS = {
  name: 100,
  email: 254,
  company: 120,
  messageMin: 10,
  message: 5000,
  /** The whole request body, in characters. */
  body: 16_000,
  /** Seconds between the form loading and being sent. Quicker than this is a bot. */
  minSeconds: 3,
  /** Hours a form's ticket stays valid: after that, the page needs a reload. */
  ticketHours: 24,
  /** Per IP, per edge instance. */
  perHour: 5,
  perDay: 20
} as const

export interface ContactFields {
  name: string
  email: string
  company: string
  topic: string
  message: string
}

export type ContactField = keyof ContactFields
export type ContactErrors = Partial<Record<ContactField, string>>

/** One address, no display name, no spaces, commas or line breaks: it goes into Reply-To. */
const EMAIL = /^[^\s@<>,;:"()[\]\\]+@[^\s@<>,;:"()[\]\\]+\.[a-z]{2,}$/i
/** Control characters, including line breaks, which have no place in a one-line field. */
// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u001f\u007f]/

export function emptyContact(topic: string = ''): ContactFields {
  return { name: '', email: '', company: '', topic, message: '' }
}

/** Trims every field and keeps only the known ones, from whatever was sent. */
export function normaliseContact(input: unknown): ContactFields {
  const raw = (input ?? {}) as Record<string, unknown>
  const text = (key: ContactField) => typeof raw[key] === 'string' ? (raw[key] as string).trim() : ''
  return { name: text('name'), email: text('email'), company: text('company'), topic: text('topic'), message: text('message') }
}

export function validateContact(fields: ContactFields): ContactErrors {
  const errors: ContactErrors = {}
  if (!fields.name) errors.name = 'Enter your name.'
  else if (fields.name.length > CONTACT_LIMITS.name) errors.name = `Keep your name under ${CONTACT_LIMITS.name} characters.`
  else if (CONTROL.test(fields.name)) errors.name = 'Your name can only be one line.'

  if (!fields.email) errors.email = 'Enter your email address, so we can reply.'
  else if (fields.email.length > CONTACT_LIMITS.email || !EMAIL.test(fields.email)) errors.email = 'Enter an email address like name@example.com.'

  if (fields.company.length > CONTACT_LIMITS.company) errors.company = `Keep your company’s name under ${CONTACT_LIMITS.company} characters.`
  else if (CONTROL.test(fields.company)) errors.company = 'Your company’s name can only be one line.'

  if (!(CONTACT_TOPICS as readonly string[]).includes(fields.topic)) errors.topic = 'Choose what it’s about.'

  if (!fields.message) errors.message = 'Write a message.'
  else if (fields.message.length < CONTACT_LIMITS.messageMin) errors.message = 'Tell us a little more, in a sentence or two.'
  else if (fields.message.length > CONTACT_LIMITS.message) errors.message = `Keep your message under ${CONTACT_LIMITS.message.toLocaleString('en-GB')} characters.`
  return errors
}
