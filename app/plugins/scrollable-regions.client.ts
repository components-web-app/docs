// A code block or table that scrolls can be reached with the keyboard, so it can be scrolled without a mouse
// (WCAG 2.1.1): it gets a tab stop and a name while it overflows, and loses them when it doesn't.
export default defineNuxtPlugin((nuxtApp) => {
  const mark = () => {
    for (const el of document.querySelectorAll<HTMLElement>('pre, .dz-code, .overflow-x-auto:has(> table)')) {
      const scrolls = el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1
      if (scrolls && !el.hasAttribute('tabindex')) {
        el.setAttribute('tabindex', '0')
        el.setAttribute('role', 'region')
        el.setAttribute('aria-label', el.querySelector('table') ? 'Table' : 'Code')
        el.dataset.scrollMarked = ''
      }
      else if (!scrolls && el.dataset.scrollMarked !== undefined) {
        el.removeAttribute('tabindex')
        el.removeAttribute('role')
        el.removeAttribute('aria-label')
        delete el.dataset.scrollMarked
      }
    }
  }
  let frame = 0
  const later = () => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(mark)
  }
  nuxtApp.hook('page:finish', () => setTimeout(later, 50))
  nuxtApp.hook('app:mounted', later)
  addEventListener('resize', later)
  // Code that arrives later, such as a tab or a file picked in a viewer
  new MutationObserver(later).observe(document.body, { childList: true, subtree: true })
})
