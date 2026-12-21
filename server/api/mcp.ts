// `nuxt dev` only: on Vercel, /api/mcp is the edge function in api/mcp.ts.
import { handleMcpRequest, mcpEnvFrom } from '#shared/mcp/handler'

export default defineEventHandler(event => handleMcpRequest(toWebRequest(event), mcpEnvFrom(process.env)))
