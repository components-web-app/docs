/** The window shapes that get the phone clips, and the upright phones that get the tall ones. */
export const NARROW = '(max-width: 900px), (max-aspect-ratio: 6/5)'
export const TALL = '(max-width: 767px) and (orientation: portrait)'
/** The shapes a clip comes in change when either of these does. Phones on their side count as narrow. */
export const SMALL = `${NARROW}, (max-width: 1000px) and (max-height: 500px)`

/** True when clips shouldn't play by themselves: reduced motion, or a visitor saving data. */
export function prefersStill() {
  return matchMedia('(prefers-reduced-motion: reduce)').matches
    || matchMedia('(prefers-reduced-data: reduce)').matches
    || !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
}

/**
 * How much of the element can be seen, from 0 to 1: the part of it on screen below the sticky header, out of
 * all of it, or out of the screen when it's taller than the screen.
 */
export function seenOf(element: Element) {
  const { top, bottom, height } = element.getBoundingClientRect()
  const header = Math.max(0, document.querySelector('header')?.getBoundingClientRect().bottom ?? 0)
  const room = innerHeight - header
  return height && room > 0 ? Math.max(0, Math.min(bottom, innerHeight) - Math.max(top, header)) / Math.min(height, room) : 0
}

/** Seen enough to play: nearly all of it, so a visitor scrolling slowly sees it from the start. */
export const SEEN = 0.9
/** Seen so little that it stops. */
export const GONE = 0.15

/**
 * Calls `on` when the element comes fully into view (seenOf reaches SEEN) and `off` when it has all but left
 * (below GONE). With `once`, it stops watching after the first `on`. Returns a function that stops watching.
 */
export function whenSeen(element: Element, on: () => void, off?: () => void, once = false) {
  let inside = false
  let frame = 0
  function check() {
    frame = 0
    const seen = seenOf(element)
    if (!inside && seen >= SEEN) {
      inside = true
      on()
      if (once) {
        stop()
      }
    } else if (inside && seen < GONE) {
      inside = false
      off?.()
    }
  }
  const later = () => {
    frame ||= requestAnimationFrame(check)
  }
  function stop() {
    cancelAnimationFrame(frame)
    removeEventListener('scroll', later)
    removeEventListener('resize', later)
  }
  addEventListener('scroll', later, { passive: true })
  addEventListener('resize', later)
  later()
  return stop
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

/** A clip that takes turns: `play` and `pause` are for the page to call, not the visitor. */
export interface Clip { element: Element, play: () => void, pause: () => void }
const clips = new Set<Clip>()
let frame = 0

// Only the clip nearest the middle of the window plays, and none that's out of view
function choose() {
  frame = 0
  let near: Clip | undefined
  let least = Infinity
  for (const clip of clips) {
    const { top, bottom } = clip.element.getBoundingClientRect()
    const seen = seenOf(clip.element)
    const far = Math.abs((top + bottom - innerHeight) / 2)
    if (seen >= SEEN && far < least) {
      near = clip
      least = far
    } else if (seen < GONE) {
      clip.pause()
    }
  }
  if (near) {
    onlyClip(near)
    near.play()
  }
}
function later() {
  frame ||= requestAnimationFrame(choose)
}

/** Pauses every clip but this one. */
export function onlyClip(clip: Clip) {
  clips.forEach(other => other !== clip && other.pause())
}

/** Lets a clip take its turn, until the function it returns is called. */
export function takeTurns(clip: Clip) {
  if (!clips.size) {
    addEventListener('scroll', later, { passive: true })
    addEventListener('resize', later)
  }
  clips.add(clip)
  later()
  return () => {
    clips.delete(clip)
    if (!clips.size) {
      removeEventListener('scroll', later)
      removeEventListener('resize', later)
    }
  }
}
