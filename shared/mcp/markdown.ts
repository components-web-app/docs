/** Finds a section of a docs page's markdown by its address's #id, as the site makes them. */

export interface Section { title: string, id: string, level: number, line: number }

function slug(title: string): string {
  const id = title.toLowerCase().replace(/[^\p{L}\p{N}\p{M}\s_-]/gu, '').trim().replace(/\s/g, '-')
    .replace(/-+/g, '-').replace(/^-|-$/g, '')
  return /^\d/.test(id) ? `_${id}` : id
}

export function sectionsOf(markdown: string): Section[] {
  const seen = new Map<string, number>()
  const sections: Section[] = []
  let fence = ''
  markdown.split('\n').forEach((line, index) => {
    const mark = line.match(/^\s*(`{3,}|~{3,})/)?.[1]
    if (mark && (!fence || (mark[0] === fence[0] && mark.length >= fence.length))) {
      fence = fence ? '' : mark
      return
    }
    const heading = fence ? null : line.match(/^(#{2,6}) +(.+?)\s*$/)
    if (!heading) return
    const title = heading[2]!.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[`*]/g, '')
    const base = slug(title)
    const count = seen.get(base) ?? 0
    seen.set(base, count + 1)
    sections.push({ title, id: count ? `${base}-${count}` : base, level: heading[1]!.length, line: index })
  })
  return sections
}

/** The section and those under it, or undefined when the page has no such section. */
export function sectionOf(markdown: string, id: string): string | undefined {
  const sections = sectionsOf(markdown)
  const at = sections.findIndex(section => section.id === id)
  if (at < 0) return undefined
  const end = sections.slice(at + 1).find(section => section.level <= sections[at]!.level)?.line
  return markdown.split('\n').slice(sections[at]!.line, end).join('\n').trim()
}
