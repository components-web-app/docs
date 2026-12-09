/*
 * GSAP and ScrollTrigger, loaded in the browser only when a page asks for them (the developers
 * story and the dotted line), and registered once however many pages ask.
 */
let loading: Promise<{ gsap: typeof import('gsap').gsap, ScrollTrigger: typeof import('gsap/ScrollTrigger').ScrollTrigger }> | undefined

export function loadGsap() {
  loading ||= Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
    gsap.registerPlugin(ScrollTrigger)
    return { gsap, ScrollTrigger }
  })
  return loading
}

/*
 * ScrollTrigger measures the page once; it measures again on a resize and on load by itself. This
 * also does it once the fonts are in, and whenever the page's height changes (pictures and clips
 * arriving above). Returns a function that stops watching.
 */
export function refreshOnLayout(ScrollTrigger: typeof import('gsap/ScrollTrigger').ScrollTrigger) {
  let height = document.body.scrollHeight
  let timer: ReturnType<typeof setTimeout> | undefined
  const observer = new ResizeObserver(() => {
    if (Math.abs(document.body.scrollHeight - height) < 2) {
      return
    }
    height = document.body.scrollHeight
    clearTimeout(timer)
    timer = setTimeout(() => ScrollTrigger.refresh(), 150)
  })
  observer.observe(document.body)
  document.fonts?.ready.then(() => ScrollTrigger.refresh())
  return () => {
    observer.disconnect()
    clearTimeout(timer)
  }
}
