/** A file from code-samples/, highlighted line by line (server/api/code-samples.json.get.ts). */
export type CodeSample = {
  text: string
  /** Each part is its text, and the number of its colour class when it has one. */
  lines: { indent: number, parts: [text: string, colour?: number][] }[]
}
