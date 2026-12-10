// `nuxt dev` only: on Vercel, /api/contact is the edge function in api/contact.ts.
// Both call the same handler, so the form can be tested locally
// (set NUXT_CONTACT_MOCK=true to log each message instead of sending it).
import { contactEnvFrom, handleContactRequest } from '#shared/contact/handler'

export default defineEventHandler(event => handleContactRequest(toWebRequest(event), contactEnvFrom(process.env)))
