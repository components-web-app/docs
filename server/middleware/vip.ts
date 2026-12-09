import { vipRoute } from '#shared/vip'

// /vip on the dev server, the same as Vercel's route (shared/vip.ts): to the home page, without the query
const match = new RegExp(vipRoute.src)

export default defineEventHandler((event) => {
  if (match.test(event.path.split('?')[0] ?? '')) {
    return sendRedirect(event, vipRoute.headers.Location, vipRoute.status)
  }
})
