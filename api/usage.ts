// create-cwa's anonymous usage stats (shared/usage/handler.ts), as a Vercel edge function.
// Counts only: no IP address, header or report is stored. `nuxt dev` serves the same
// handler from server/api/usage.ts.
import { handleUsageRequest, usageEnvFrom } from '../shared/usage/handler'

export const config = { runtime: 'edge' }

export default function handler(request: Request): Promise<Response> {
  return handleUsageRequest(request, usageEnvFrom(process.env))
}
