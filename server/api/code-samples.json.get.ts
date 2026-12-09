import { createHighlighterCore } from 'shiki/core'
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript'
import bash from '@shikijs/langs/bash'
import css from '@shikijs/langs/css'
import json from '@shikijs/langs/json'
import php from '@shikijs/langs/php'
import typescript from '@shikijs/langs/typescript'
import vue from '@shikijs/langs/vue'
import githubDark from '@shikijs/themes/github-dark'
import type { CodeSample } from '#shared/code-samples'

/**
 * The files in code-samples/, highlighted at prerender time and split into lines, so the marketing
 * pages can light single lines up (NightCode.vue) and the browser never loads Shiki.
 */

const LANGS: Record<string, string> = { php: 'php', vue: 'vue', css: 'css', ts: 'typescript', sh: 'bash', json: 'json' }
const AROUND: Record<string, [before: string, after: string]> = {
  php: ['<?php', ''],
  typescript: ['const styles = {', '}'],
  vue: ['<template>', '</template>']
}
// github-dark's colours, as the classes in assets/css/night/code.css
const COLOURS = ['#F97583', '#79B8FF', '#B392F0', '#85E89D', '#9ECBFF', '#FFAB70', '#6A737D']

export default defineEventHandler(async () => {
  const storage = useStorage('assets:code-samples')
  const shiki = await createHighlighterCore({
    langs: [bash, css, json, php, typescript, vue],
    themes: [githubDark],
    engine: createJavaScriptRegexEngine({ forgiving: true })
  })

  const samples: Record<string, CodeSample> = {}
  for (const name of (await storage.getKeys()).sort()) {
    const raw = await storage.getItemRaw(name)
    const text = (typeof raw === 'string' ? raw : new TextDecoder().decode(raw as Uint8Array)).trimEnd()
    const lang = LANGS[name.split('.').pop() ?? ''] ?? 'bash'
    // A few lines of a file only highlight inside what they came from
    const [before, after] = text.includes(lang === 'php' ? '<?php' : '<template>') ? [] : AROUND[lang] ?? []
    const { tokens } = shiki.codeToTokens(before ? `${before}\n${text}\n${after}` : text, { lang, theme: 'github-dark' })
    samples[name] = {
      text,
      lines: (before ? tokens.slice(1, -1) : tokens).map((line) => {
        const whole = line.map(token => token.content).join('')
        const indent = whole.length - whole.trimStart().length
        let cut = indent
        const parts: CodeSample['lines'][number]['parts'] = []
        for (const token of line) {
          const content = token.content.slice(cut)
          cut = Math.max(0, cut - token.content.length)
          if (!content) {
            continue
          }
          const colour = COLOURS.indexOf((token.color ?? '').toUpperCase())
          parts.push(colour < 0 || !content.trim() ? [content] : [content, colour])
        }
        return { indent, parts }
      })
    }
  }
  return samples
})
