import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { docsImagesBase, liveChannels, type DocsChannel } from './docs-versions'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
// DOCS_REPO can name a local clone, to try a release branch before it's pushed
const REPO = process.env.DOCS_REPO || 'https://github.com/components-web-app/docs.git'
const IMAGES = 'public/images/docs'

const git = (...args: string[]) => execFileSync('git', args, {
  stdio: ['ignore', 'ignore', 'pipe'],
  timeout: 120_000,
  // Never use the checkout's own repository, and never stop to ask for a password
  env: { ...process.env, GIT_DIR: undefined, GIT_WORK_TREE: undefined, GIT_TERMINAL_PROMPT: '0' }
})

const fetched = new Map<string, string>()

/**
 * The folder a version's markdown is read from. Edge is this checkout's `content/`. A release
 * line's is its branch, cloned into `.data/` (only the markdown and its images), and its
 * images are copied to `public/_docs/<id>/`. Build time only: content.config.ts calls it.
 */
export function docsSource(channel: DocsChannel): string {
  if (channel.kind === 'edge') {
    return join(ROOT, 'content')
  }
  const known = fetched.get(channel.id)
  if (known) {
    return known
  }
  const clone = join(ROOT, '.data', 'docs-versions', channel.id)
  const content = join(clone, 'content')
  try {
    if (!existsSync(join(clone, '.git'))) {
      rmSync(clone, { recursive: true, force: true })
      mkdirSync(dirname(clone), { recursive: true })
      git('clone', '--quiet', '--depth', '1', '--filter=blob:none', '--sparse', '--branch', channel.branch, REPO, clone)
      git('-C', clone, 'sparse-checkout', 'set', 'content', IMAGES)
    } else {
      git('-C', clone, 'fetch', '--quiet', '--depth', '1', REPO, channel.branch)
      git('-C', clone, 'reset', '--quiet', '--hard', 'FETCH_HEAD')
    }
  } catch (error) {
    // Offline in development, the last copy is fine. A build must have the branch as it is now.
    if (process.env.CI || process.env.VERCEL || !existsSync(content)) {
      throw new Error(`Could not read the "${channel.branch}" branch for the ${channel.label} docs`, { cause: error })
    }
    console.warn(`[docs] Could not update the "${channel.branch}" branch: using the copy in .data/docs-versions/${channel.id}`)
  }
  const images = join(ROOT, 'public', docsImagesBase(channel))
  rmSync(images, { recursive: true, force: true })
  if (existsSync(join(clone, IMAGES))) {
    cpSync(join(clone, IMAGES), join(images, 'images', 'docs'), { recursive: true })
  }
  fetched.set(channel.id, content)
  return content
}

/** Every live version with the folder its markdown is in. */
export const docsSources = () => liveChannels().map(channel => ({ channel, cwd: docsSource(channel) }))
