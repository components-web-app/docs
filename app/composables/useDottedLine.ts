import type { Ref } from 'vue'

const SVG = 'http://www.w3.org/2000/svg'
type Part = { dots: SVGElement[], from: number, to: number, on: number }

type Box = { l: number, t: number, b: number, w: number }

/** What a page plans its lines with: `box` measures an element and `dot` draws a path. */
export interface LinePlan { W: number, em: number, box: (element?: Element | null) => Box, dot: (d: string) => void }

/**
 * The dotted line between steps. `plan` works it out from where the words are, again whenever the
 * page changes size, and scrolling draws it. `art` is an svg that covers the element it's in.
 */
export function useDottedLine(art: Ref<SVGSVGElement | null>, plan: (line: LinePlan) => void) {
  let parts: Part[] = []
  let calm = false
  let size: ResizeObserver | undefined
  let pending = 0
  // Once a frame at most, after whatever changed has been laid out
  const later = () => {
    cancelAnimationFrame(pending)
    pending = requestAnimationFrame(lay)
  }

  function lay() {
    const around = art.value?.parentElement
    if (!around || !art.value) {
      return
    }
    art.value.replaceChildren()
    parts = []
    // Where a step's words and clip are stacked, spacing alone separates the steps
    if (matchMedia(SMALL).matches) {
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

    const dot = (d: string) => {
      const guide = document.createElementNS(SVG, 'path') as SVGPathElement
      guide.setAttribute('d', d)
      const length = guide.getTotalLength()
      if (!length) {
        return
      }
      const dots: SVGElement[] = []
      const count = Math.max(1, Math.round(length / gap))
      for (let i = 0; i <= count; i++) {
        const circle = document.createElementNS(SVG, 'circle')
        const point = guide.getPointAtLength(length * i / count)
        circle.setAttribute('cx', String(point.x + wobble() * R * 1.1))
        circle.setAttribute('cy', String(point.y + wobble() * R * 1.1))
        circle.setAttribute('r', String(R * (1 + wobble() * 0.45)))
        dots.push(circle)
      }
      const end = guide.getPointAtLength(length)
      const before = guide.getPointAtLength(length - em)
      const angle = Math.atan2(end.y - before.y, end.x - before.x)
      const barb = (turn: number, far: number) => `${end.x - Math.cos(angle + turn) * em * far} ${end.y - Math.sin(angle + turn) * em * far}`
      const head = document.createElementNS(SVG, 'path')
      head.setAttribute('d', `M${barb(0.62, 0.78)}L${end.x + Math.cos(angle) * R * 2} ${end.y + Math.sin(angle) * R * 2}L${barb(-0.55, 0.86)}`)
      head.setAttribute('stroke-width', String(R * 1.7))
      dots.push(head)
      art.value?.append(...dots)
      parts.push({ dots, from: guide.getPointAtLength(0).y, to: end.y, on: 0 })
    }

    plan({ W, em, box, dot })
    draw()
  }

  function draw() {
    if (!art.value) {
      return
    }
    const y = innerHeight * 0.72 - art.value.getBoundingClientRect().top
    for (const part of parts) {
      const count = calm ? part.dots.length : Math.round(part.dots.length * Math.max(0, Math.min(1, (y - part.from) / (part.to - part.from))))
      while (part.on < count) {
        part.dots[part.on++]?.classList.add('on')
      }
      while (part.on > count) {
        part.dots[--part.on]?.classList.remove('on')
      }
    }
  }

  onMounted(() => {
    if (!art.value?.parentElement) {
      return
    }
    calm = matchMedia('(prefers-reduced-motion: reduce)').matches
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
    addEventListener('scroll', draw, { passive: true })
  })
  onBeforeUnmount(() => {
    cancelAnimationFrame(pending)
    size?.disconnect()
    art.value?.parentElement?.removeEventListener('load', later, true)
    removeEventListener('resize', later)
    removeEventListener('cwa:relayout', later)
    removeEventListener('scroll', draw)
  })
}
