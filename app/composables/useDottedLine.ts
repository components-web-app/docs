import type { Ref } from 'vue'

const SVG = 'http://www.w3.org/2000/svg'
// How many dots of the line show on load, behind the arrowhead
const TAIL = 5
// Each stretch of line draws evenly between two depths of the draw line, `from` and `to`: its own top
// and bottom, stretched where it runs mostly across the page, and never starting before the stretch
// above it ends, so a sideways run or a loop doesn't flash in all at once. A stretch drawn `together`
// with the one before it (a line that splits) draws over the same depths, so they start and finish as one
type Part = { dots: SVGElement[], along: number[], length: number, from: number, to: number, on: number, guide: SVGPathElement }

type Box = { l: number, t: number, b: number, w: number }

/** What a page plans its lines with: `box` measures an element and `dot` draws a path. */
export interface LinePlan { W: number, em: number, box: (element?: Element | null) => Box, dot: (d: string, together?: boolean) => void }

export interface DottedLineOptions {
  /** On load an arrowhead waits a few dots into the line, then leads it wherever it's being drawn (default true) */
  cue?: boolean
  /** How far down the window the line is drawn to, as a fraction of its height (default 0.72) */
  at?: number
}

/**
 * The plan used when a page gives none: a line from each element marked `data-line` to the next, in
 * the order they're in the page. It leaves from below an element and arrives above the next one, at
 * the side `data-line` names: `left` (the default, a little in from the left edge), `centre` or `right`.
 */
export function markedLine(container: HTMLElement) {
  return ({ em, box, dot }: LinePlan) => {
    const points = [...container.querySelectorAll<HTMLElement>('[data-line]')]
    const x = (element: HTMLElement) => {
      const r = box(element)
      const side = element.dataset.line
      return side === 'centre' ? r.l + r.w / 2 : side === 'right' ? r.l + r.w - em * 4 : r.l + em * 4
    }
    points.slice(0, -1).forEach((element, index) => {
      const next = points[index + 1]!
      const x0 = x(element)
      const y0 = box(element).b + em * 1.5
      const x1 = x(next)
      const y1 = box(next).t - em * 1.5
      const d = y1 - y0
      const s = Math.sign(x1 - x0) || 1
      // A lazy S from one to the next
      dot(`M${x0} ${y0}C${x0 - s * em * 2} ${y0 + d * 0.45} ${x1 + s * em * 2} ${y0 + d * 0.55} ${x1} ${y1}`)
    })
  }
}

/**
 * The dotted line down a page. `art` is an svg that covers the element it's in (the `.line-art`
 * class); `plan` works the line out from where things are (by default `markedLine`, through the
 * elements marked `data-line`), again whenever the page changes size. Scrolling draws it, eased by
 * GSAP, and scrolling back takes it back. With reduced motion it's drawn whole, with no cue.
 */
export function useDottedLine(art: Ref<SVGSVGElement | null>, plan?: (line: LinePlan) => void, options: DottedLineOptions = {}) {
  const { cue: hasCue = true, at = 0.72 } = options
  let parts: Part[] = []
  let calm = false
  let size: ResizeObserver | undefined
  let pending = 0
  // Where the line is drawn to, in the svg's own coordinates
  const state = { y: 0 }
  // How far ahead of the window's draw line the line is drawn, so it starts with the first pixel scrolled
  let lead = 0
  let cue: SVGPathElement | undefined
  let aim: ((part: Part) => void) | undefined
  let media: ReturnType<typeof import('gsap').gsap.matchMedia> | undefined
  let unwatch: (() => void) | undefined
  let unmounted = false
  // What the line was last laid out from: laying it out again from the same is skipped
  let laid = ''
  // Once a frame at most, after whatever changed has been laid out
  const later = () => {
    cancelAnimationFrame(pending)
    pending = requestAnimationFrame(lay)
  }
  // Where the line reaches with the page scrolled to `scroll`
  const reach = (scroll: number) => art.value ? scroll + innerHeight * at - (art.value.getBoundingClientRect().top + scrollY) : 0

  function lay() {
    const around = art.value?.parentElement
    if (!around || !art.value) {
      return
    }
    // Where a step's words and clip are stacked, spacing alone separates the steps
    if (matchMedia(SMALL).matches) {
      art.value.replaceChildren()
      parts = []
      cue = undefined
      aim = undefined
      lead = 0
      laid = ''
      return
    }
    const origin = around.getBoundingClientRect()
    const W = origin.width
    const em = parseFloat(getComputedStyle(around).fontSize)
    const gap = em * 0.8
    const R = Math.max(1.7, em * 0.105)

    const box = (element?: Element | null): Box => {
      const r = element?.getBoundingClientRect() ?? new DOMRect()
      return { l: r.left - origin.left, t: r.top - origin.top, b: r.bottom - origin.top, w: r.width }
    }
    // The same wobble every time
    let seed = 7
    const wobble = () => (seed = seed * 16807 % 2147483647) / 2147483647 - 0.5
    const pointer = (end: DOMPoint, before: DOMPoint) => {
      const angle = Math.atan2(end.y - before.y, end.x - before.x)
      const barb = (turn: number, far: number) => `${end.x - Math.cos(angle + turn) * em * far} ${end.y - Math.sin(angle + turn) * em * far}`
      return `M${barb(0.62, 0.78)}L${end.x + Math.cos(angle) * R * 2} ${end.y + Math.sin(angle) * R * 2}L${barb(-0.55, 0.86)}`
    }
    const arrow = (end: DOMPoint, before: DOMPoint) => {
      const head = document.createElementNS(SVG, 'path')
      head.setAttribute('d', pointer(end, before))
      head.setAttribute('stroke-width', String(R * 1.7))
      return head
    }

    // The plan first: if the line would come out the same, the dots stay as they are, with no fade
    const paths: [d: string, together: boolean][] = []
    ;(plan ?? markedLine(around))({ W, em, box, dot: (d, together = false) => paths.push([d, together]) })
    const key = [W, em, innerHeight, Math.round(reach(0)), calm, ...paths.map(([d, together]) => (together ? '+' : '') + d)].join('|')
    if (key === laid) {
      draw()
      return
    }
    laid = key
    parts = []
    cue = undefined
    aim = undefined
    lead = 0
    // Built off the page and drawn before it goes in, so the dots already showing don't fade in again
    const built = document.createDocumentFragment()

    const dot = (d: string, together: boolean) => {
      const guide = document.createElementNS(SVG, 'path') as SVGPathElement
      guide.setAttribute('d', d)
      const length = guide.getTotalLength()
      if (!length) {
        return
      }
      const dots: SVGElement[] = []
      const along: number[] = []
      const count = Math.max(1, Math.round(length / gap))
      let top = Number.POSITIVE_INFINITY
      let bottom = Number.NEGATIVE_INFINITY
      for (let i = 0; i <= count; i++) {
        const circle = document.createElementNS(SVG, 'circle')
        const point = guide.getPointAtLength(length * i / count)
        top = Math.min(top, point.y)
        bottom = Math.max(bottom, point.y)
        along.push(length * i / count)
        circle.setAttribute('cx', String(point.x + wobble() * R * 1.1))
        circle.setAttribute('cy', String(point.y + wobble() * R * 1.1))
        circle.setAttribute('r', String(R * (1 + wobble() * 0.45)))
        dots.push(circle)
      }
      // Its end: shown at once, where the leading arrowhead was, so the hand-over doesn't blink
      const end = arrow(guide.getPointAtLength(length), guide.getPointAtLength(length - em))
      end.classList.add('end')
      dots.push(end)
      along.push(length)
      const before = parts.at(-1)
      const from = together && before ? before.from : Math.max(top, before?.to ?? top)
      const to = together && before ? before.to : from + Math.max(bottom - top, length * 0.5)
      parts.push({ dots, along, length, from, to, on: 0, guide })
      built.append(...dots)
    }

    paths.forEach(([d, together]) => dot(d, together))

    // On load the line's first few dots show behind the arrowhead, so it reads as a line on its way
    // somewhere; the first pixel scrolled draws on from there
    const start = parts[0]
    if (start && hasCue && !calm) {
      const tail = Math.min(TAIL / start.dots.length, 0.3)
      lead = start.from + (start.to - start.from) * tail - reach(0)
      cue = document.createElementNS(SVG, 'path')
      cue.setAttribute('stroke-width', String(R * 1.7))
      cue.classList.add('cue', 'on')
      built.append(cue)
      // Just past the last dot drawn, pointing on along the line; at the very end, exactly where the
      // stretch's own arrowhead is
      aim = (part: Part) => {
        const tip = part.on > 0 ? part.along[part.on - 1]! + gap * 0.8 : em
        const at = Math.min(Math.max(tip, em), part.length)
        cue?.setAttribute('d', pointer(part.guide.getPointAtLength(at), part.guide.getPointAtLength(at - em)))
      }
    }
    draw()
    art.value.replaceChildren(built)
  }

  // How many of a part's dots show with the line drawn down to `y`: evenly from `from` to `to`
  const shownOf = (part: Part, y: number) => {
    const share = (y - part.from) / (part.to - part.from || 1)
    return Math.round(Math.min(1, Math.max(0, share)) * part.dots.length)
  }

  function draw() {
    const y = state.y + lead
    // The first stretch not yet finished: the arrowhead leads it, or waits at its start.
    // A finished stretch ends in its own arrowhead.
    let drawing: Part | undefined
    for (const part of parts) {
      const count = calm ? part.dots.length : shownOf(part, y)
      while (part.on < count) {
        part.dots[part.on++]?.classList.add('on')
      }
      while (part.on > count) {
        part.dots[--part.on]?.classList.remove('on')
      }
      if (!drawing && part.on < part.dots.length) {
        drawing = part
      }
    }
    if (cue) {
      if (drawing) {
        aim?.(drawing)
      }
      cue.classList.toggle('on', !!drawing)
    }
  }

  onMounted(async () => {
    if (!art.value?.parentElement) {
      return
    }
    calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    state.y = reach(scrollY)
    // Again whenever the page, a step or anything in it changes size: a resize, fonts, pictures
    const around = art.value.parentElement
    size = new ResizeObserver(later)
    for (const element of [around, ...around.querySelectorAll(':scope > *, section, figure, img, video')]) {
      size.observe(element)
    }
    document.fonts.ready.then(later)
    around.addEventListener('load', later, true)
    addEventListener('resize', later)
    // A part of the page that changes by itself says so: the home page's client brief when it ends
    addEventListener('cwa:relayout', later)
    lay()
    const { gsap, ScrollTrigger } = await loadGsap()
    if (unmounted) {
      return
    }
    media = gsap.matchMedia()
    media.add({ motion: '(prefers-reduced-motion: no-preference)', still: '(prefers-reduced-motion: reduce)' }, (context) => {
      calm = !context.conditions?.motion
      if (calm) {
        // Drawn whole, with no cue
        lay()
        return
      }
      // The line follows the scroll, eased so it settles when the page stops or turns
      gsap.fromTo(state, { y: () => reach(0) }, {
        y: () => reach(ScrollTrigger.maxScroll(window)),
        ease: 'none',
        scrollTrigger: { start: 0, end: 'max', scrub: 0.2, invalidateOnRefresh: true },
        onUpdate: draw
      })
      lay()
    })
    unwatch = refreshOnLayout(ScrollTrigger)
  })
  onBeforeUnmount(() => {
    unmounted = true
    cancelAnimationFrame(pending)
    size?.disconnect()
    media?.revert()
    unwatch?.()
    art.value?.parentElement?.removeEventListener('load', later, true)
    removeEventListener('resize', later)
    removeEventListener('cwa:relayout', later)
  })
}
