// CWA Developer, the MCP server for building CWA sites (shared/mcp/handler.ts), as a Vercel
// edge function. `nuxt dev` serves the same handler from server/api/mcp.ts.
import { handleMcpRequest, mcpEnvFrom } from '../shared/mcp/handler'

export const config = { runtime: 'edge' }

export default function handler(request: Request): Promise<Response> {
  return handleMcpRequest(request, mcpEnvFrom(process.env))
}
