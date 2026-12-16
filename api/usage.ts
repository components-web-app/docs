// create-cwa's anonymous usage stats (shared/usage/handler.ts), as a Vercel edge function.
// Checks each report and passes its body on to the stats endpoint, without the IP address
// or headers; nothing is stored here. `nuxt dev` serves the same
// handler from server/api/usage.ts.
import { handleUsageRequest, usageEnvFrom } from '../shared/usage/handler'

export const config = { runtime: 'edge' }

export default function handler(request: Request): Promise<Response> {
  return handleUsageRequest(request, usageEnvFrom(process.env))
}
