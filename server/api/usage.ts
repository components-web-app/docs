// `nuxt dev` only: on Vercel, /api/usage is the edge function in api/usage.ts.
// Set NUXT_USAGE_MOCK=true to log each report's counters instead of forwarding them.
import { handleUsageRequest, usageEnvFrom } from '#shared/usage/handler'

export default defineEventHandler(event => handleUsageRequest(toWebRequest(event), usageEnvFrom(process.env)))
