import type { Ref } from 'vue'

const SVG = 'http://www.w3.org/2000/svg'
type Part = { dots: SVGElement[], from: number, to: number, on: number }

/**
 * The home page's dotted line from each step to the next. It's worked out from where the words are,
 * and scrolling draws it. `page` holds the .hero and the .steps; `art` is the svg over the steps.
 */
export function useDottedLine(page: Ref<HTMLElement | null>, art: Ref<SVGSVGElement | null>) {
  let parts: Part[] = []
  let calm = false
  let size: ResizeObserver | undefined

  function plan() {
    const steps = page.value?.querySelector('.steps')
    if (!page.value || !art.value || !steps) {
      return
    }
    art.value.replaceChildren()
    parts = []
    const origin = steps.getBoundingClientRect()
    const narrow = matchMedia(NARROW).matches
    const phone = narrow && matchMedia(PHONE).matches
    const full = steps.matches('.full')
    const W = origin.width
    const em = parseFloat(getComputedStyle(page.value).fontSize)
    const gap = em * (narrow ? 0.75 : 0.8)
    const R = Math.max(1.7, em * 0.105)

    const box = (element?: Element | null) => {
      const r = element?.getBoundingClientRect() ?? new DOMRect()
      return { l: r.left - origin.left, t: r.top - origin.top, b: r.bottom - origin.top, w: r.width }
    }
    const list = [...page.value.querySelectorAll('.hero, .steps > section')]
      .filter(step => !(phone && step.matches('.two')) && step.getClientRects().length)
    const is = (index: number, selector: string) => !!list[index]?.matches(selector)
    const words = list.map(step => box(step.matches('.flood') ? step : step.matches('.made') ? step.querySelector('h2') : step.firstElementChild))
    // On narrow windows a step's clip and words are stacked, so the line starts under the whole step
    const stacked = (index: number) => narrow && index > 0 && !is(index, '.plain')
    const ends = list.map((step, i) => {
      if (phone && full && is(i, '.one')) {
        return box(steps.querySelector('.two'))
      }
      return is(i, '.flood') || stacked(i) ? box(step) : words[i]!
    })
    const pictures = list.map((step, i) => {
      if (is(i, '.flood') || stacked(i)) {
        return box(step)
      }
      return is(i, '.plain') ? { t: words[i]!.t - em * (narrow ? 0 : 6), b: words[i]!.b } : box(step.querySelector('figure, .clip'))
    })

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

    ends.slice(0, -1).forEach((a, i) => {
      const picture = pictures[i]!
      const next = pictures[i + 1]!
      if (narrow || is(i, '.plain')) {
        const x = W * 0.5
        const y0 = (i ? a.b : picture.b) + em * (is(i, '.flood') ? 1.8 : 0.9)
        const y1 = next.t + (narrow || !is(i + 1, '.plain') ? 0 : em * 6) - em * (narrow ? 0.6 : 1.2)
        const d = y1 - y0
        const k = (i % 2 ? -1 : 1) * Math.min(W * 0.06, 46)
        dot(`M${x} ${y0}C${x + k} ${y0 + d * 0.3} ${x - k} ${y0 + d * 0.65} ${x} ${y1}`)
        return
      }
      const centred = is(i + 1, '.plain, .flood')
      const x1 = (centred ? W / 2 - em * 4 : words[i + 1]!.l) + em * 4
      const y1 = words[i + 1]!.t - em * 1.7
      if (is(i, '.flood')) {
        const x = W / 2
        const y = a.b + em
        const d = y1 - y
        dot(`M${x} ${y}C${x - em * 3} ${y + d * 0.45} ${x + em * 4} ${y + d * 0.62} ${(x + x1) / 2} ${y + d * 0.42}S${x1 + em * 2} ${y + d * 0.4} ${x1} ${y1}`)
        return
      }
      const x0 = a.l + em * (i % 2 ? 8 : 5)
      const y0 = a.b + em * 2
      const m = (picture.b + next.t) / 2
      const s = Math.sign(x1 - x0)
      const xm = (x0 + x1) / 2
      const q = Math.min((next.t - picture.b) * 0.36, em * (i % 3 ? 4.4 : 3.4))
      const c = Math.min(Math.abs(x1 - x0) * 0.2, em * 14)
      // A lazy S, or a loop
      const middle = i % 3 === 1
        ? `S${xm + s * c * 0.2} ${m - q * 0.5} ${xm + s * c * 0.5} ${m - q * 0.25}`
        : `S${xm - s * q * 0.4} ${m + q * 0.9} ${xm + s * q * 0.75} ${m + q * 0.15}S${xm + s * q * 0.1} ${m - q * 1.05} ${xm - s * q * 0.5} ${m - q * 0.35}S${xm + s * q * 0.7} ${m + q * 0.75} ${xm + s * q * 2.2} ${m + q * 0.2}`
      dot(`M${x0} ${y0}C${x0 - s * em * 2} ${y0 + (m - y0) * 0.55} ${x0} ${m + q * 0.3} ${x0 + s * c} ${m + q * 0.35}${middle}S${x1 + s * em * 1.5} ${m - q * 0.5} ${x1} ${y1}`)
    })

    // The last line splits in three, one for each Built for page
    if (!narrow) {
      const y0 = box(steps.querySelector('.end h2')).b + em * 0.9
      steps.querySelectorAll('.who > div').forEach((card, i) => {
        const a = box(card)
        const x = a.l + a.w / 2
        const y1 = a.t - em * 0.9
        const d = y1 - y0
        const o = W / 2 + (i - 1) * em * 0.9
        dot(i === 1
          ? `M${o} ${y0}C${o + em * 0.7} ${y0 + d * 0.35} ${o - em * 0.7} ${y0 + d * 0.65} ${x} ${y1}`
          : `M${o} ${y0}C${o + (i - 1) * em * 0.5} ${y0 + d * 0.6} ${x} ${y0 + d * 0.2} ${x} ${y1}`)
      })
    }
    draw()
  }

  function draw() {
    if (!art.value) {
      return
    }
    const y = innerHeight * (matchMedia(NARROW).matches ? 0.8 : 0.72) - art.value.getBoundingClientRect().top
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
    const steps = page.value?.querySelector('.steps')
    if (!steps) {
      return
    }
    calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    size = new ResizeObserver(plan)
    size.observe(steps)
    document.fonts.ready.then(plan)
    addEventListener('scroll', draw, { passive: true })
  })
  onBeforeUnmount(() => {
    size?.disconnect()
    removeEventListener('scroll', draw)
  })
}
