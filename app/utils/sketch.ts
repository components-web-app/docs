/**
 * A ring drawn round something as if by hand with a pen: one loop that starts off to one side, sweeps
 * round and runs past its start, a little tilted and uneven, thin at both ends and fuller in the middle.
 * Everything is in a box 100 high and as wide as the picture it goes over: `aspect` is its width over
 * its height. A ring's box is in percent of the picture.
 */
type Box = [left: number, top: number, width: number, height: number]
export type Side = 'top' | 'bottom' | 'right' | 'left'

const H = 1
const STEPS = 64

function centre([left, top, width, height]: Box, W: number) {
  const cx = (left + width / 2) * W
  const cy = (top + height / 2) * H
  const rx = (width / 2) * W + 1.5
  const ry = (height / 2) * H + 1.5
  const tilt = -0.06
  const points: [number, number][] = []
  for (let i = 0; i <= STEPS; i++) {
    const u = i / STEPS
    // Starts a little outside, comes in round the far side, and runs on past the start
    const t = -2.5 + u * Math.PI * 2 * 1.13
    const grow = 1.07 - 0.1 * Math.sin(u * Math.PI) + 0.05 * u + 0.018 * Math.sin(u * 11)
    const x = Math.cos(t) * rx * grow
    const y = Math.sin(t) * ry * grow
    points.push([cx + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt)])
  }
  return points
}

const line = (points: [number, number][]) => `M${points.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' L')}`

/** The pen's path, for the mask that draws the ring in. */
export const sketchPath = (box: Box, aspect: number) => line(centre(box, aspect))

/** The ring itself, filled: thin where the pen lands and lifts, fuller as it sweeps round. */
export function sketchShape(box: Box, aspect: number, weight = 2) {
  const points = centre(box, aspect)
  const left: [number, number][] = []
  const right: [number, number][] = []
  points.forEach(([x, y], i) => {
    const [px, py] = points[Math.max(0, i - 1)]!
    const [nx, ny] = points[Math.min(points.length - 1, i + 1)]!
    const length = Math.hypot(nx - px, ny - py) || 1
    const u = i / STEPS
    const width = weight * (0.18 + 0.82 * Math.sin(Math.min(1, u * 1.15) * Math.PI) ** 0.7)
    const ox = (-(ny - py) / length) * width / 2
    const oy = ((nx - px) / length) * width / 2
    left.push([x + ox, y + oy])
    right.push([x - ox, y - oy])
  })
  return `${line(left)} L${line(right.reverse()).slice(1)} Z`
}

/** The ring's middle, for the dimmed picture's clear hole. */
export function sketchHole([left, top, width, height]: Box, W: number) {
  return { cx: (left + width / 2) * W, cy: top + height / 2, rx: (width / 2) * W + 2, ry: height / 2 + 1.5 }
}

// Lowercase letters as single pen strokes, on a baseline at 10 with the x-height at 5
const GLYPHS: Record<string, [width: number, path: string]> = {
  'd': [5, 'M4.5,7.5 C4,4.6 0.5,4.8 0.5,7.8 C0.5,10.6 4,10.6 4.5,7.8 M4.5,0.5 L4.5,10'],
  'e': [5, 'M0.6,7.6 L4.4,7.4 C4.6,5 1,4.4 0.6,7.4 C0.4,10 3,10.6 4.4,9.4'],
  'f': [4, 'M3.8,1 C2.5,0 1.5,0.5 1.5,2.5 L1.5,10 M0,5.2 L3.5,5.2'],
  'i': [2, 'M1,5 L1,10 M1,2.6 L1.1,2.9'],
  'l': [2.2, 'M1,0.5 L1,9 C1,10 1.6,10.2 2.2,9.8'],
  'm': [8, 'M0.5,10 L0.5,5 M0.5,7 C0.8,4.6 3.8,4.6 3.8,7 L3.8,10 M3.8,7 C4.1,4.6 7.2,4.6 7.2,7 L7.2,10'],
  'o': [5, 'M2.8,5 C0.4,5 0.4,10 2.5,10 C4.6,10 4.8,5 2.8,5'],
  'r': [4, 'M0.5,10 L0.5,5 M0.5,7 C1.5,5 3,4.8 3.8,5.3'],
  's': [4, 'M3.6,5.5 C2.5,4.6 0.5,5 0.8,6.5 C1,7.6 3.6,7.6 3.6,9 C3.6,10.6 1,10.4 0.3,9.4'],
  't': [4, 'M1.8,2 L1.8,9 C1.8,10.2 3,10.2 3.6,9.6 M0,5.2 L3.6,5.2'],
  'u': [5, 'M0.5,5 L0.5,8.5 C0.5,10.5 4,10.5 4.5,8 L4.5,5 M4.5,8 L4.8,10'],
  'y': [5, 'M0.5,5 L0.5,8 C0.5,10 4,10 4.5,7.5 M4.5,5 L4.5,11.5 C4.5,14.5 1,14.5 0.5,12.5'],
  ' ': [2.5, '']
}

// Moves every number pair in a path along by `dx`, or down by `dy`
const shiftY = (path: string, dy: number) => dy ? path.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${x},${(+y + dy).toFixed(2)}`) : path
const shift = (path: string, dx: number) => path.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${(+x + dx).toFixed(2)},${y}`)

/**
 * A word written by hand, with an arrow towards what it labels: a path per letter, in order, in a box
 * 15 high (17.5 with an arrow under it).
 * `side` is where the word sits: the arrow points the other way, from the word's end, or its start
 * with `arrowFirst`.
 */
export function handWriting(word: string, side: Side, arrowFirst = false) {
  const arrows: Record<Side, [path: string, width: number]> = {
    right: ['M8,6 C5.5,6.4 3,7 0.6,8.2 M0.6,8.2 L2.8,6.2 M0.6,8.2 L3.2,9.2', 10],
    left: ['M0.5,6 C3,6.4 5.5,7 7.9,8.2 M7.9,8.2 L5.7,6.2 M7.9,8.2 L5.3,9.2', 9],
    top: ['M0,10.5 C1.8,12 2,14 1,16.5 M1,16.5 L-0.6,14.8 M1,16.5 L2.4,14.6', 3],
    // Under the ring, the arrow points up, and the word sits lower
    bottom: ['M1,6.5 C2,4.5 2,2.5 0.8,0.4 M0.8,0.4 L-0.4,2.4 M0.8,0.4 L2.4,2', 3]
  }
  const [arrow, arrowWidth] = arrows[side]
  const first = side === 'right' || (arrowFirst && side !== 'left')
  const down = side === 'bottom' ? 7 : 0
  let x = first ? arrowWidth : 0
  const parts = first ? [shift(arrow, side === 'right' ? 0 : 0.6)] : []
  for (const letter of word) {
    const [width, path] = GLYPHS[letter] ?? GLYPHS[' ']!
    if (path) {
      parts.push(shiftY(shift(path, x), down))
    }
    x += width + 0.9
  }
  if (!first) {
    parts.push(shift(arrow, x))
    x += arrowWidth
  }
  return { strokes: parts, width: x, height: side === 'top' ? 17.5 : side === 'bottom' ? 22 : 15 }
}
