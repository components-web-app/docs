/**
 * The header moves up only as far as the page is scrolled down, and comes back as the page is
 * scrolled up, from anywhere. It stays put while a menu is open or the keyboard is in it.
 *
 * Elements with the `follow-header` class (the docs' contents bar on a phone) are sticky below
 * the header, so their `top` moves with it.
 */
export function useSlidingHeader(bars: Ref<HTMLElement | null>[], held: () => boolean) {
  const scrolled = ref(false)
  let last = 0
  let off = 0

  function update() {
    const bar = bars[0]?.value
    if (!bar) return
    // Clamped, so a phone's overscroll bounce doesn't count as scrolling
    const y = Math.max(0, Math.min(window.scrollY, document.documentElement.scrollHeight - window.innerHeight))
    const focused = bars.some(({ value }) => value?.matches(':focus-visible') || value?.querySelector(':focus-visible'))
    const before = off
    off = held() || focused ? 0 : Math.min(0, Math.max(-bar.offsetHeight, off - (y - last)))
    last = y
    scrolled.value = y > 8
    if (off === before) return
    for (const { value } of bars) {
      if (value) value.style.transform = off ? `translateY(${off}px)` : ''
    }
    for (const element of document.querySelectorAll<HTMLElement>('.follow-header')) {
      element.style.top = off ? `calc(var(--ui-header-height) + ${off}px)` : ''
    }
  }

  onMounted(() => {
    last = Math.max(0, window.scrollY)
    update()
    window.addEventListener('scroll', update, { passive: true })
    for (const { value } of bars) value?.addEventListener('focusin', update)
  })
  onBeforeUnmount(() => window.removeEventListener('scroll', update))

  return { scrolled, update }
}
