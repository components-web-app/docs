/** The window shapes that get the phone clips, and the phones that get the tall ones (home.css has the same). */
export const NARROW = '(max-width: 900px), (max-aspect-ratio: 6/5)'
export const PHONE = '(max-width: 767px)'

/** True when clips shouldn't play by themselves: reduced motion, or a visitor saving data. */
export function prefersStill() {
  return matchMedia('(prefers-reduced-motion: reduce)').matches
    || matchMedia('(prefers-reduced-data: reduce)').matches
    || !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
}

/** Calls `run` once, when the element gets within half a window of being seen. */
export function onceNear(element: Element, run: () => void, options: IntersectionObserverInit = { rootMargin: '50% 0px' }) {
  const observer = new IntersectionObserver((entries) => {
    if (entries.some(entry => entry.isIntersecting)) {
      observer.disconnect()
      run()
    }
  }, options)
  observer.observe(element)
  return () => observer.disconnect()
}
