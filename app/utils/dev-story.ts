/*
 * What the screen in the developers page's story shows, step by step (DevStory.vue). The terminal
 * lines are what create-cwa, bin/up, the module's `cwa make:component` and the bundle's
 * `make:api-component` print, cut down to the lines that matter here.
 *
 * In a line, {d:…} is dim, {gr:…} grey, {b:…} bold, {g:…} green, {c:…} cyan, {y:…} yellow,
 * {m:…} magenta and {ok:…} Symfony's green success block.
 */

/*
 * A terminal session as a script of events, replayed at any moment by playTerm(). `type` types onto the
 * last line, `key` shows the key pressed, `print` adds lines, `swap` replaces the last `count` lines (a
 * prompt redrawn after its answer) and `spin` is a spinner that ends on `done`. `wait` is the pause before
 * the event. `caret` puts the cursor on a line counted back from the last (0 is the last).
 */
export type TermEvent
  = | { do: 'type', text: string, wait?: number }
    | { do: 'key', key: string, wait?: number }
    | { do: 'print', lines: string[], wait?: number, caret?: number }
    | { do: 'swap', count: number, lines: string[], wait?: number, caret?: number }
    | { do: 'spin', text: string, done: string, ms: number, wait?: number }

const TYPE = 40
const KEY = 300
const FRAMES = ['◒', '◐', '◓', '◑']

function length(event: TermEvent) {
  return event.do === 'type' ? event.text.length * TYPE : event.do === 'key' ? KEY : event.do === 'spin' ? event.ms : 0
}

/** When each event starts, and when the script ends */
export function timeTerm(script: TermEvent[]) {
  let at = 0
  const times = script.map((event) => {
    at += event.wait ?? (event.do === 'key' ? 300 : event.do === 'type' ? 400 : 250)
    const start = at
    at += length(event)
    return start
  })
  return { times, end: at }
}

/** The screen at `t` ms: its lines, the line with the cursor, and the key being pressed */
export function playTerm(script: TermEvent[], times: number[], t: number) {
  const lines: string[] = []
  let caret: number | undefined = 0
  let key: string | undefined
  script.forEach((event, index) => {
    const at = times[index]!
    if (t < at) {
      return
    }
    const since = t - at
    if (event.do === 'type') {
      lines[lines.length - 1] += since >= event.text.length * TYPE ? event.text : event.text.slice(0, Math.floor(since / TYPE))
      caret = 0
    } else if (event.do === 'key') {
      key = since < KEY + 150 ? event.key : undefined
    } else if (event.do === 'print') {
      lines.push(...event.lines)
      caret = event.caret
    } else if (event.do === 'swap') {
      lines.splice(lines.length - event.count, event.count, ...event.lines)
      caret = event.caret
    } else {
      lines.push(since < event.ms ? `{m:${FRAMES[Math.floor(since / 90) % 4]}}  ${event.text}` : event.done)
      caret = undefined
    }
  })
  return { lines, caret: caret === undefined ? undefined : lines.length - 1 - caret, key }
}

const SITES = '{c:~/sites} $ '
const PROJECT = '{c:$} '
const BAR = '{gr:│}'
const ON = '{c:│}'
const END = '{c:└}'
const HELP = `${ON}  {d:↑/↓} to navigate • {d:Enter:} confirm`

/** A @clack/prompts select while it's open, with `cursor` on an option */
function select(message: string, options: { label: string, hint?: string }[], cursor: number) {
  return [
    BAR,
    `{c:◆}  ${message}`,
    ...options.map((option, index) => index === cursor
      ? `${ON}  {g:●} ${option.label}${option.hint ? ` {d:(${option.hint})}` : ''}`
      : `${ON}  {d:○ ${option.label}}`),
    HELP,
    END
  ]
}
/** A prompt once answered */
const answered = (message: string, answer: string) => [BAR, `{g:◇}  ${message}`, `${BAR}  {d:${answer}}`]

const PIPELINE = 'Where will the pipeline run? {d:(it builds, tests and deploys the site; choose None to set one up later)}'
const PIPELINES = [{ label: 'GitHub Actions' }, { label: 'GitLab CI' }, { label: 'None yet' }]
const DEPLOY = 'Deploy to?'
const DEPLOYS = [{ label: 'A Kubernetes cluster', hint: 'Helm; review apps, staging and production' }, { label: 'One server with Docker' }]
const CONTENT = 'Start with a home page? {d:(edit or delete it in the admin later)}'
const CONTENTS = [{ label: 'Yes' }, { label: 'No' }]
const DOCKER = 'Start the Docker stack when the project is ready? {d:(bin/up: starts it, loads fixtures, prints the login)}'

/** `pnpm create cwa my-project`: create-cwa's prompts (@clack/prompts), then bin/up */
export const createTerminal: TermEvent[] = [
  { do: 'print', lines: [SITES], caret: 0, wait: 0 },
  { do: 'type', text: 'pnpm create cwa my-project' },
  { do: 'key', key: 'Enter' },
  { do: 'print', lines: ['{gr:┌}  create-cwa — Components Web App scaffolder', BAR], wait: 500 },
  { do: 'spin', text: 'Fetching manifest...', done: '{g:◇}  Manifest loaded.', ms: 700 },
  // The name given in the command is already filled in
  { do: 'print', lines: [BAR, '{c:◆}  Project name?', `${ON}  my-project`, END], caret: 1 },
  { do: 'key', key: 'Enter', wait: 700 },
  { do: 'swap', count: 4, lines: answered('Project name?', 'my-project') },
  { do: 'print', lines: select(PIPELINE, PIPELINES, 0), caret: undefined },
  { do: 'key', key: '↓', wait: 800 },
  { do: 'swap', count: 7, lines: select(PIPELINE, PIPELINES, 1), wait: 0 },
  { do: 'key', key: 'Enter', wait: 600 },
  { do: 'swap', count: 7, lines: answered(PIPELINE, 'GitLab CI') },
  { do: 'print', lines: select(DEPLOY, DEPLOYS, 0) },
  { do: 'key', key: 'Enter', wait: 900 },
  { do: 'swap', count: 6, lines: answered(DEPLOY, 'A Kubernetes cluster') },
  { do: 'print', lines: select(CONTENT, CONTENTS, 0) },
  { do: 'key', key: 'Enter', wait: 800 },
  { do: 'swap', count: 6, lines: answered(CONTENT, 'Yes') },
  { do: 'print', lines: [BAR, `{c:◆}  ${DOCKER}`, `${ON}  {g:●} Yes {d:/ ○ No}`, END] },
  { do: 'key', key: 'Enter', wait: 800 },
  { do: 'swap', count: 4, lines: [...answered(DOCKER, 'Yes'), BAR] },
  { do: 'spin', text: 'Checking Docker and ports...', done: '{g:◇}  Docker checked.', ms: 600 },
  { do: 'print', lines: [BAR] },
  { do: 'spin', text: 'Configuring project...', done: '{g:◇}  Project created.', ms: 600 },
  { do: 'print', lines: [BAR, '{g:◇}  Running: bin/up'] },
  { do: 'print', lines: ['', '{b:==> Starting the stack (docker compose up -d --wait)}', '    The first run builds the images, installs composer and pnpm dependencies and migrates: several minutes.'] },
  { do: 'print', lines: ['    done in 380s'], wait: 1400 },
  { do: 'print', lines: ['', '{b:==> Loading fixtures: the admin and the sample pages (--append, only what\'s missing)}'] },
  { do: 'print', lines: ['    done in 9s'], wait: 700 },
  { do: 'print', lines: ['', '{b:==> Pre-compiling / and /login}'] },
  { do: 'print', lines: ['    done in 21s'], wait: 700 },
  { do: 'print', lines: ['', '{b:Ready in 412s.}', '', '  Site:      https://localhost', '  Sign in:   https://localhost/login', '  Admin:     admin / admin', '  Emails:    http://localhost:8025 (Mailpit catches every email the API sends)'], wait: 400 },
  { do: 'print', lines: [BAR, '{gr:└}  The site is ready: sign in with the login printed above. Next time: cd my-project && bin/up', '', SITES], wait: 400, caret: 0 }
]

/** A Symfony console yes/no question, as make:api-component asks it */
const confirm = (question: string, attribute: string, rest: string) => ` {g:${question}} {y:${attribute}} {g:${rest}} (yes/no) [{y:no}]:`

/** The module's generator, then the bundle's maker */
export const componentTerminal: TermEvent[] = [
  { do: 'print', lines: [PROJECT], caret: 0, wait: 0 },
  { do: 'type', text: 'docker compose exec app pnpm exec cwa make:component' },
  { do: 'key', key: 'Enter' },
  { do: 'print', lines: ['', '{b:cwa make:component}', '', 'Component name {d:(PascalCase, e.g. BlogPost)}: '], wait: 500, caret: 0 },
  { do: 'type', text: 'Sign' },
  { do: 'key', key: 'Enter' },
  { do: 'print', lines: ['', 'Component type:', '  {d:1.} Basic  {d:Standard resource component}', '  {d:2.} File  {d:Includes withFile() plugin (uploadable file fields, files map)}', '  {d:3.} Collection  {d:Includes withCollection() plugin (pagination, filters)}', 'Enter 1–3: '], caret: 0 },
  { do: 'type', text: '1', wait: 700 },
  { do: 'key', key: 'Enter' },
  { do: 'print', lines: ['', 'Add --timestamped behaviour (createdAt / modifiedAt)? {d:(y/N)} '], caret: 0 },
  { do: 'key', key: 'Enter', wait: 800 },
  { do: 'print', lines: ['Add --publishable behaviour (draft / published lifecycle)? {d:(y/N)} '], caret: 0 },
  { do: 'type', text: 'y', wait: 700 },
  { do: 'key', key: 'Enter' },
  { do: 'print', lines: ['Add --uploadable behaviour (file upload)? {d:(y/N)} '], caret: 0 },
  { do: 'key', key: 'Enter', wait: 800 },
  { do: 'print', lines: ['', '{g:✓} Created {b:app/cwa/components/Sign/Sign.vue}', '', '{b:Next: create the API component}', 'Run in your API project:', '', '  {c:php bin/console make:api-component Sign --publishable}', '', PROJECT], caret: 0 },
  { do: 'type', text: 'docker compose exec php bin/console make:api-component Sign --publishable', wait: 900 },
  { do: 'key', key: 'Enter' },
  { do: 'print', lines: ['', confirm('Add', '#[Timestamped]', 'behaviour (createdAt / modifiedAt)?'), ' > '], wait: 600, caret: 0 },
  { do: 'key', key: 'Enter', wait: 800 },
  { do: 'print', lines: ['', confirm('Add', '#[Uploadable]', 'behaviour (includes a file property)?'), ' > '], caret: 0 },
  { do: 'key', key: 'Enter', wait: 800 },
  { do: 'print', lines: ['', ' {g:created}: src/Entity/Component/Sign.php', '', '{ok:                    }', '{ok:  Success!          }', '{ok:                    }', '', ' Next: run {y:php bin/console make:migration} to generate the migration for',
    ' your new component.', ' {y:Always review the generated migration} before running it — adjust column', ' types, lengths, or indexes to match your requirements.', '', PROJECT], wait: 500, caret: 0 }
]
/** Step 4, once Sign.php has its column: the migration, then the API's entry point, which lists the Sign */
export const migrateTerminal: TermEvent[] = [
  { do: 'print', lines: [PROJECT], caret: 0, wait: 0 },
  { do: 'type', text: 'docker compose exec php bin/console make:migration' },
  { do: 'key', key: 'Enter' },
  { do: 'print', lines: ['', ' {g:created}: migrations/Version20261209103000.php', '', '{ok:  Success!          }', '', ' Review the new migration then run it with {y:php bin/console doctrine:migrations:migrate}', '', PROJECT], wait: 700, caret: 0 },
  { do: 'type', text: 'docker compose exec php bin/console doctrine:migrations:migrate' },
  { do: 'key', key: 'Enter' },
  { do: 'print', lines: ['', ' {y:WARNING!} You are about to execute a migration in database "app" that could result in schema changes and data loss. Are you sure you wish to continue? (yes/no) [{y:yes}]:', ' > '], wait: 600, caret: 0 },
  { do: 'key', key: 'Enter', wait: 700 },
  { do: 'print', lines: ['', '{d:[notice]} Migrating up to DoctrineMigrations\\Version20261209103000', '', ' {g:[OK] Successfully migrated to version: DoctrineMigrations\\Version20261209103000}', '', PROJECT], wait: 600, caret: 0 },
  { do: 'type', text: 'curl -sk https://localhost/_api' },
  { do: 'key', key: 'Enter' },
  { do: 'print', lines: ['{d:# The API’s entry point lists the Sign’s new address, beside every other resource}', '{', '  "@context": "/_api/contexts/Entrypoint",', '  "@id": "/_api",', '  "@type": "Entrypoint",', '  …', '  "section": "/_api/component/sections",', '  "sign": "/_api/component/signs",', '  "siteConfigParameter": "/_api/_/site_config_parameters",', '  …', '}', '', PROJECT], wait: 600, caret: 0 }
]

/** Events of `componentTerminal` after which Sign.vue and then Sign.php exist */
export const VUE_MADE = 16
export const PHP_MADE = 23

/** A line's parts, each with its class: d, b, g, c, y or none */
export function lineParts(text: string): [string, string?][] {
  const parts: [string, string?][] = []
  const pattern = /\{([a-z]+):([^}]*)\}/g
  let last = 0
  for (const match of text.matchAll(pattern)) {
    if (match.index > last) parts.push([text.slice(last, match.index)])
    parts.push([match[2]!, match[1]])
    last = match.index + match[0].length
  }
  if (last < text.length) parts.push([text.slice(last)])
  return parts
}

/** Cuts parts down to their first `count` characters */
export function cutParts<T extends [string, ...unknown[]]>(parts: T[], count: number): T[] {
  const cut: T[] = []
  let left = count
  for (const part of parts) {
    if (left <= 0) break
    cut.push((part[0].length <= left ? part : [part[0].slice(0, left), ...part.slice(1)]) as T)
    left -= part[0].length
  }
  return cut
}

/** The lines of `after` that aren't in `before`, by their place in `after`: what was typed. */
export function addedLines(before: string[], after: string[]): Set<number> {
  const rows = before.length
  const cols = after.length
  const table = Array.from({ length: rows + 1 }, () => Array<number>(cols + 1).fill(0))
  for (let i = rows - 1; i >= 0; i--) {
    for (let j = cols - 1; j >= 0; j--) {
      table[i]![j] = before[i] === after[j] ? table[i + 1]![j + 1]! + 1 : Math.max(table[i + 1]![j]!, table[i]![j + 1]!)
    }
  }
  const added = new Set<number>()
  let i = 0
  let j = 0
  while (j < cols) {
    if (i < rows && before[i] === after[j]) {
      i++
      j++
    } else if (i < rows && table[i + 1]![j]! >= table[i]![j + 1]!) {
      i++
    } else {
      added.add(j++)
    }
  }
  return added
}

/** A folder or file in the screen's file tree. `lit` marks CWA's parts, `ghost` one that comes later. */
export type TreeRow = { name: string, depth: number, lit?: boolean, dim?: boolean, ghost?: boolean, at?: 'vue' | 'php', until?: 'vue' | 'php' }

/** The two folders, opened down to CWA's parts */
export const apiTreeOpen: TreeRow[] = [
  { name: 'api/', depth: 0 },
  { name: 'bin/', depth: 1, dim: true },
  { name: 'config/', depth: 1, dim: true },
  { name: 'migrations/', depth: 1, dim: true },
  { name: 'public/', depth: 1, dim: true },
  { name: 'src/', depth: 1 },
  { name: 'DataFixtures/', depth: 2, dim: true },
  { name: 'Entity/', depth: 2, lit: true },
  { name: 'Kernel.php', depth: 2, dim: true },
  { name: 'templates/', depth: 1, dim: true },
  { name: 'tests/', depth: 1, dim: true },
  { name: 'composer.json', depth: 1, dim: true },
  { name: 'Dockerfile', depth: 1, dim: true }
]

export const appTreeOpen: TreeRow[] = [
  { name: 'app/', depth: 0 },
  { name: 'app/', depth: 1 },
  { name: 'assets/', depth: 2, dim: true },
  { name: 'cwa/', depth: 2 },
  { name: 'components/', depth: 3, lit: true, ghost: true },
  { name: 'layouts/', depth: 3, lit: true },
  { name: 'pages/', depth: 3, lit: true },
  { name: 'app.vue', depth: 2, dim: true },
  { name: 'public/', depth: 1, dim: true },
  { name: 'server/', depth: 1, dim: true },
  { name: 'shared/', depth: 1, dim: true },
  { name: 'nuxt.config.ts', depth: 1, dim: true },
  { name: 'package.json', depth: 1, dim: true },
  { name: 'Dockerfile', depth: 1, dim: true }
]

/** The tree beside the terminal and the files, with the component's two files once they're made */
export const sideTree: TreeRow[] = [
  { name: 'api/', depth: 0 },
  { name: 'src/Entity/', depth: 1 },
  { name: 'Component/', depth: 2, at: 'php' },
  { name: 'Sign.php', depth: 3, at: 'php', lit: true },
  { name: 'app/', depth: 0 },
  { name: 'app/cwa/', depth: 1 },
  { name: 'components/', depth: 2, ghost: true, until: 'vue' },
  { name: 'components/', depth: 2, at: 'vue' },
  { name: 'Sign/', depth: 3, at: 'vue' },
  { name: 'Sign.vue', depth: 4, at: 'vue', lit: true },
  { name: 'layouts/', depth: 2 },
  { name: 'primary.vue', depth: 3 },
  { name: 'pages/', depth: 2 },
  { name: 'PrimaryPage.vue', depth: 3 },
  { name: 'ProductPageTemplate.vue', depth: 3 }
]

/** Lines in the story's files that appear at once and stay dim: comments, imports, wrappers, blanks. */
export const BOILERPLATE = /^\s*(<!--|\/\/ |<\?php|import |const props = defineProps|defineExpose|<\/?script|<\/?template>|$)/

/*
 * The files the story's code steps type, by sample name. `from` is the file before the step; a `fresh`
 * file is typed from the top, over the generator's `base`. The page template is shown, not typed.
 */
export const STORY_EDITS = {
  php: { from: 'DevSign.gen.php', to: 'DevSign.php', path: 'api/src/Entity/Component/Sign.php' },
  vue: { base: 'DevSign.gen.vue', to: 'DevSign.vue', fresh: true, path: 'app/app/cwa/components/Sign/Sign.vue' },
  add: { from: 'DevSign.vue', to: 'DevSign.add.vue', path: 'app/app/cwa/components/Sign/Sign.vue', peek: { to: 'DevProductPage.vue', path: 'app/app/cwa/pages/ProductPageTemplate.vue' } },
  style: { from: 'DevSign.add.vue', to: 'DevSign.style.vue', path: 'app/app/cwa/components/Sign/Sign.vue' }
} as Record<string, { from?: string, base?: string, to: string, fresh?: boolean, path: string, peek?: { to: string, path: string } }>

/**
 * How many lines each code step has the reader write: lines that aren't in the file before it (or the
 * generator's file), leaving out blanks, comments and boilerplate.
 */
export function storyLines(samples: Record<string, { text: string }> | undefined): Record<string, number> {
  const lines = (name?: string) => name ? samples?.[name]?.text.split('\n') ?? [] : []
  return Object.fromEntries(Object.entries(STORY_EDITS).map(([screen, edit]) => {
    const after = lines(edit.to)
    const added = addedLines(lines(edit.base ?? edit.from), after)
    return [screen, [...added].filter(index => !BOILERPLATE.test(after[index]!)).length + groupLines(lines(edit.peek?.to))]
  }))
}

/** The page template's component group for the Sign: from <CwaComponentGroup to its /> */
function groupLines(lines: string[]) {
  const start = lines.findIndex(line => line.trim().startsWith('<CwaComponentGroup'))
  const end = lines.findIndex((line, index) => index >= start && line.trim().endsWith('/>'))
  return start < 0 || end < 0 ? 0 : end - start + 1
}

/** How long each of DevAdmin.vue's scenes takes to play out, in ms of its `t` */
export const ADMIN_END = { json: 800, inline: 3600, add: 3400, style: 3800, publish: 7400 } as const

/*
 * The story's chapters: the steps that share one pinned screen. A step with an `after` line ends its
 * chapter, and the screen leaves with the page before that line.
 */
export function storyChapters(steps: { after?: string }[]) {
  const chapters: number[][] = [[]]
  steps.forEach((step, index) => {
    chapters.at(-1)!.push(index)
    if (step.after && index < steps.length - 1) {
      chapters.push([])
    }
  })
  return chapters
}
