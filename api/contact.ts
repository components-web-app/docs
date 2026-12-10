// The contact form (shared/contact/handler.ts), as a Vercel edge function. It emails each
// message through Amazon SES; nothing is stored. `nuxt dev` serves the same handler from
// server/api/contact.ts.
import { contactEnvFrom, handleContactRequest } from '../shared/contact/handler'

export const config = { runtime: 'edge' }

export default function handler(request: Request): Promise<Response> {
  return handleContactRequest(request, contactEnvFrom(process.env))
}
