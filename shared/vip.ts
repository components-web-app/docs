/**
 * /vip is on printed cards, so it always has to lead somewhere. For now that's the home page,
 * with a 302 so browsers don't remember it and the address can get a page of its own later.
 * This is the route Vercel uses: it also takes /VIP, /vip/, anything after it, and /api/vip.
 */
export const vipRoute = {
  src: '^(?:/api)?/[vV][iI][pP](?:/.*)?$',
  status: 302,
  headers: { Location: '/' }
}
