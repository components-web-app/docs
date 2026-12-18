import { docsImagesBase, versionPath, type DocsChannel } from '#shared/docs-versions'

const LINK_PROPS = ['href', 'to']

/**
 * A page's parsed markdown with its links and images pointing at the same version: content
 * always links to the plain path (`/api/routes`), and `/images/docs/...` is that branch's own.
 */
export function versionBody<T>(node: T, channel: DocsChannel): T {
  if (!Array.isArray(node)) {
    return node
  }
  const [tag, props, ...children] = node
  if (typeof tag !== 'string' || !props || typeof props !== 'object' || Array.isArray(props)) {
    return node.map(child => versionBody(child, channel)) as T
  }
  const changed = { ...props } as Record<string, unknown>
  for (const key of LINK_PROPS) {
    if (typeof changed[key] === 'string') {
      changed[key] = versionPath(changed[key], channel)
    }
  }
  if (typeof changed.src === 'string' && changed.src.startsWith('/images/docs/')) {
    changed.src = `${docsImagesBase(channel)}${changed.src}`
  }
  return [tag, changed, ...children.map(child => versionBody(child, channel))] as T
}
