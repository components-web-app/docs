import type { LinePlan } from '~/composables/useDottedLine'

/** The home page's dotted line, from each step to the next. `page` holds the .hero and the .steps. */
export function homeLine(page: HTMLElement, { W, em, box, dot }: LinePlan) {
  const list = [...page.querySelectorAll('.hero, .steps > section')]
  const is = (index: number, selector: string) => !!list[index]?.matches(selector)
  // Everything a step says. The line arrives above it and leaves below it.
  // The brief arrives at its heading and leaves from below its card
  const words = list.map(step => step.matches('.flood') ? { ...box(step.querySelector('h2')), b: box(step).b } : box(step.firstElementChild))
  const pictures = list.map((step, i) => {
    if (is(i, '.flood')) {
      return box(step)
    }
    return is(i, '.plain') ? { t: words[i]!.t - em * 6, b: words[i]!.b } : box(step.querySelector('figure, .clip'))
  })

  words.slice(0, -1).forEach((a, i) => {
    const picture = pictures[i]!
    const next = pictures[i + 1]!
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

  // The last line splits in three, one for each Built for page, drawn together so they arrive at once
  const y0 = box(page.querySelector('.end h2')).b + em * 1.5
  page.querySelectorAll('.steps .who > a').forEach((card, i) => {
    const a = box(card)
    const x = a.l + a.w / 2
    const y1 = a.t - em * 1.5
    const d = y1 - y0
    const o = W / 2 + (i - 1) * em * 0.9
    dot(i === 1
      ? `M${o} ${y0}C${o + em * 0.7} ${y0 + d * 0.35} ${o - em * 0.7} ${y0 + d * 0.65} ${x} ${y1}`
      : `M${o} ${y0}C${o + (i - 1) * em * 0.5} ${y0 + d * 0.6} ${x} ${y0 + d * 0.2} ${x} ${y1}`, i > 0)
  })
}
