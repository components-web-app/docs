/**
 * Sentences about what CWA doesn't have built in, kept in one place so each is changed once. Copy in
 * content/ uses them as [[name]], and NightHtml.vue fills them in. The tables read the same thing
 * from app/utils/comparison.ts (COMPARISON_MISSING_ROWS).
 */
export const FACTS: Record<string, string> = {
  // Built for Content Managers: after "Write it now. Show it later." and in "What if I change my mind?"
  historyAfterPublish: 'Once you’ve published, there’s no list of old versions to go back to.',
  // Built for Agencies: "Choose something else if you"
  historyChooseElse: 'need version history or several languages built in',
  // Built for Developers: "Why not something else?"
  historyClosest: 'ApostropheCMS and EmDash are the closest. Both have version history and content in several languages built in, and CWA doesn’t. If you need those, start there.',
  // Compare: the opening line
  historyCompareLead: 'If you need version history or content in several languages built in, ApostropheCMS and EmDash both have them, and CWA doesn’t.',
  // Compare: the closest neighbours
  historyApostrophe: 'Its free edition includes version history and content in several languages, which CWA doesn’t have built in.',
  historyEmdash: 'It starts with Node.js alone, where CWA needs Docker, and has version history and content in several languages built in.'
}

/** Fills in each [[name]] from FACTS */
export const withFacts = (text: string) => text.replace(/\[\[(\w+)\]\]/g, (whole, name: string) => FACTS[name] ?? whole)
