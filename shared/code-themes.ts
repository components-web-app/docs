// The code themes, with every token colour adjusted to at least 4.5:1 on the site's own code
// background (WCAG 1.4.3). The stock themes are made for their own backgrounds: on ours,
// github-light's green and github-dark's comments fall just short.
import githubDark from '@shikijs/themes/github-dark'
import githubLight from '@shikijs/themes/github-light'

type Rgb = [number, number, number]
const hex = (h: string): Rgb => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)) as Rgb
const toHex = (c: Rgb) => '#' + c.map(v => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('')
const luminance = (c: Rgb) => {
  const [r, g, b] = c.map((v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }) as Rgb
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a: Rgb, b: Rgb) => {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m) as [number, number]
  return (x + 0.05) / (y + 0.05)
}

// Mixes the colour towards white (on a dark background) or black (on a light one) until it reads
export function readable(colour: string, background: string, ratio = 4.6): string {
  if (!/^#[0-9a-f]{6}$/i.test(colour)) {
    return colour
  }
  const bg = hex(background)
  const start = hex(colour)
  const target: Rgb = luminance(bg) < 0.2 ? [255, 255, 255] : [0, 0, 0]
  for (let t = 0; t <= 1; t += 0.02) {
    const mixed = start.map((v, i) => v + (target[i]! - v) * t) as Rgb
    if (contrast(mixed, bg) >= ratio) {
      return toHex(mixed)
    }
  }
  return toHex(target)
}

function forBackground<T extends { name?: string, tokenColors?: { settings?: { foreground?: string } }[] }>(theme: T, name: string, background: string): T {
  return {
    ...theme,
    name,
    tokenColors: theme.tokenColors?.map(rule => rule.settings?.foreground
      ? { ...rule, settings: { ...rule.settings, foreground: readable(rule.settings.foreground, background) } }
      : rule)
  }
}

// The backgrounds are --cwa-code-bg in app/assets/css/tokens.css
export const codeDark = forBackground(githubDark, 'cwa-github-dark', '#1b1a18')
export const codeLight = forBackground(githubLight, 'cwa-github-light', '#f7f5f2')
