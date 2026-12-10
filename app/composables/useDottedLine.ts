import type { Ref } from 'vue'

const SVG = 'http://www.w3.org/2000/svg'
// `lowest`: for each dot, the lowest point the line has reached by then. A dot shows once the draw line
// is below it and every dot before it, so the line grows in order even where it loops back up.
type Part = { dots: SVGElement[], lowest: number[], along: number[], on: number, guide: SVGPathElement }

type Box = { l: number, t: number, b: number, w: number }

/** What a page plans its lines with: `box` measures an element and `dot` draws a path. */
export interface LinePlan { W: number, em: number, box: (element?: Element | null) => Box, dot: (d: string) => void }

export interface DottedLineOptions {
  /** On load, the first stretch is drawn, and an arrowhead leads the line wherever it's being drawn (default true) */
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
  // The first stretch, drawn from the start: the line stays that far ahead of the scroll, so it grows
  // from the first pixel scrolled. The arrowhead leads it, at the last dot drawn.
  let first = Number.NEGATIVE_INFINITY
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
      first = Number.NEGATIVE_INFINITY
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
    const paths: string[] = []
    ;(plan ?? markedLine(around))({ W, em, box, dot: d => paths.push(d) })
    const key = [W, em, innerHeight, Math.round(reach(0)), calm, ...paths].join('|')
    if (key === laid) {
      draw()
      return
    }
    laid = key
    parts = []
    cue = undefined
    aim = undefined
    first = Number.NEGATIVE_INFINITY
    lead = 0
    // Built off the page and drawn before it goes in, so the dots already showing don't fade in again
    const built = document.createDocumentFragment()

    const dot = (d: string) => {
      const guide = document.createElementNS(SVG, 'path') as SVGPathElement
      guide.setAttribute('d', d)
      const length = guide.getTotalLength()
      if (!length) {
        return
      }
      const dots: SVGElement[] = []
      const lowest: number[] = []
      const along: number[] = []
      const count = Math.max(1, Math.round(length / gap))
      for (let i = 0; i <= count; i++) {
        const circle = document.createElementNS(SVG, 'circle')
        const point = guide.getPointAtLength(length * i / count)
        lowest.push(Math.max(point.y, lowest.at(-1) ?? point.y))
        along.push(length * i / count)
        circle.setAttribute('cx', String(point.x + wobble() * R * 1.1))
        circle.setAttribute('cy', String(point.y + wobble() * R * 1.1))
        circle.setAttribute('r', String(R * (1 + wobble() * 0.45)))
        dots.push(circle)
      }
      // Where the line loops back up, the loop's dots share one depth and would show in a single
      // frame: each waits its share of the way to the next depth, so the loop draws with the scroll
      for (let i = 0; i < lowest.length;) {
        let j = i
        while (j + 1 < lowest.length && lowest[j + 1] === lowest[i]) {
          j++
        }
        const next = lowest[j + 1]
        if (next !== undefined) {
          for (let k = i + 1; k <= j; k++) {
            lowest[k] = lowest[i]! + (next - lowest[i]!) * (k - i) / (j + 1 - i)
          }
        }
        i = j + 1
      }
      dots.push(arrow(guide.getPointAtLength(length), guide.getPointAtLength(length - em)))
      lowest.push(lowest.at(-1)!)
      along.push(length)
      built.append(...dots)
      parts.push({ dots, lowest, along, on: 0, guide })
    }

    paths.forEach(dot)

    // The first stretch: down to near the bottom of the window as the page opens, at least a few dots
    const start = parts[0]
    if (start && hasCue && !calm) {
      first = Math.min(start.lowest.at(-1)!, Math.max(start.lowest[0]! + em * 3, reach(0) + innerHeight * (1 - at) - em * 2.5))
      // At the last dot drawn, pointing the way the line goes on
      const tip = start.along[Math.max(0, shownOf(start, first) - 1)]!
      cue = arrow(start.guide.getPointAtLength(tip + gap * 0.8), start.guide.getPointAtLength(tip - em))
      cue.classList.add('cue', 'on')
      built.append(cue)
      lead = first - reach(0)
      // Moved to the last dot drawn of the stretch being drawn, pointing on along it
      aim = (part: Part) => {
        const tip = part.along[Math.max(0, part.on - 1)]!
        cue?.setAttribute('d', pointer(part.guide.getPointAtLength(tip + gap * 0.8), part.guide.getPointAtLength(tip - em)))
      }
    }
    draw()
    art.value.replaceChildren(built)
  }

  // How many of a part's dots show with the line drawn down to `y`
  const shownOf = (part: Part, y: number) => {
    const index = part.lowest.findIndex(low => low > y)
    return index < 0 ? part.dots.length : index
  }

  function draw() {
    const y = Math.max(state.y + lead, first)
    // The stretch still being drawn: the arrowhead leads it. A finished stretch ends in its own.
    let drawing: Part | undefined
    for (const part of parts) {
      const count = calm ? part.dots.length : shownOf(part, y)
      while (part.on < count) {
        part.dots[part.on++]?.classList.add('on')
      }
      while (part.on > count) {
        part.dots[--part.on]?.classList.remove('on')
      }
      if (!drawing && part.on > 0 && part.on < part.dots.length - 1) {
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
