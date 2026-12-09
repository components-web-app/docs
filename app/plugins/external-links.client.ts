import { isExternalHref, NEW_TAB_TEXT } from '#shared/external-links'
import '~/assets/css/external-links.css'

/**
 * Every link to another website, wherever it comes from (markdown, the marketing copy, Nuxt UI's
 * buttons, release notes), opens in a new tab: target="_blank", rel="noopener noreferrer", and
 * "(opens in a new tab)" for screen readers. A link set in running text also gets a small arrow.
 *
 * It runs once the page has hydrated, then on whatever Vue adds or changes, so the server's HTML
 * and the first render stay the same and nothing is reported as a hydration mismatch.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const REL = ['noopener', 'noreferrer']

  function mark(link: HTMLAnchorElement) {
    if (!isExternalHref(link.getAttribute('href'), location.href)) return
    if (link.target !== '_blank') link.target = '_blank'
    const rel = new Set((link.getAttribute('rel') ?? '').split(/\s+/).filter(Boolean))
    if (REL.some(token => !rel.has(token))) {
      REL.forEach(token => rel.add(token))
      link.setAttribute('rel', [...rel].join(' '))
    }
    const label = link.getAttribute('aria-label')
    if (label && !label.includes(NEW_TAB_TEXT)) link.setAttribute('aria-label', `${label} ${NEW_TAB_TEXT}`)
    if (link.querySelector(':scope > .new-tab-note')) return
    // An arrow only where the link is a word or two in running text, not a button, a card or an icon
    const inText = getComputedStyle(link).display === 'inline' && !!link.textContent?.trim()
      && !link.querySelector('svg, img, .iconify, [class^="i-"], [class*=" i-"]')
    if (inText) {
      const arrow = document.createElement('span')
      arrow.className = 'new-tab-arrow'
      arrow.ariaHidden = 'true'
      link.append(arrow)
    }
    // Positioned, so it takes no room in a button's row
    const note = document.createElement('span')
    note.className = 'new-tab-note'
    note.textContent = NEW_TAB_TEXT
    link.append(note)
  }

  function sweep(root: ParentNode) {
    if (root instanceof HTMLAnchorElement) mark(root)
    root.querySelectorAll?.<HTMLAnchorElement>('a[href]').forEach(mark)
  }

  let observer: MutationObserver | undefined
  function start() {
    sweep(document.body)
    if (observer) return
    observer = new MutationObserver((records) => {
      for (const record of records) {
        if (record.type === 'attributes') mark(record.target as HTMLAnchorElement)
        else record.addedNodes.forEach(node => node instanceof Element && sweep(node))
        // Vue replacing a link's text takes the note out with it
        const link = (record.target as Element).closest?.('a[href]')
        if (link) mark(link as HTMLAnchorElement)
      }
    })
    observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['href'] })
  }

  nuxtApp.hook('app:suspense:resolve', () => {
    requestAnimationFrame(start)
  })
  nuxtApp.hook('page:finish', () => {
    requestAnimationFrame(() => sweep(document.body))
  })
})
