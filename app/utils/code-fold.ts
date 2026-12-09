/**
 * The part of a file an editor folds away: a PHP file's namespace and `use` lines, or the imports at
 * the top of a Vue file's script. `start` and `end` are line indexes, both folded; `label` says what's
 * in it, as "namespace and 5 imports".
 */
export type CodeFold = { start: number, end: number, label: string }

export function codeFold(text?: string): CodeFold | undefined {
  const lines = text?.split('\n') ?? []
  const php = lines[0]?.startsWith('<?php')
  const imports = lines.flatMap((line, index) => (php ? /^use [A-Z\\]/ : /^import /).test(line) ? [index] : [])
  const space = php ? lines.findIndex(line => line.startsWith('namespace ')) : -1
  if (!imports.length && space < 0) {
    return undefined
  }
  const start = space >= 0 ? space : imports[0]!
  const end = imports.length ? imports.at(-1)! : space
  const count = `${imports.length} ${imports.length === 1 ? 'import' : 'imports'}`
  return { start, end, label: space < 0 ? count : imports.length ? `namespace and ${count}` : 'namespace' }
}
