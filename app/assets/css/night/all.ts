/*
 * Every dark marketing page's CSS, in one fixed order. The pages import this one file, so the browser always
 * has the same stylesheet in the same order: a page looks the same opened directly or after another page, and
 * a later file's rule beats an earlier one's at the same specificity (home.css over code.css, promo.css over
 * code.css). Each file keeps to its own page's root class (.home-page, .developers, .agencies, .support, .about) or
 * the components' own prefixed classes, so one page's rules can't reach another, or the docs.
 * A plain import of each file, not one CSS file of @imports, which @nuxt/fonts can't read.
 * A new file goes here, after the shared ones it overrides; @keyframes stay at the top level of their file.
 */
import './base.css'
import './code.css'
import './promo.css'
import './term.css'
import './dev-story.css'
import './dev-hero-split.css'
import './dev-page.css'
import './dev-zoom.css'
import './dev-stack.css'
import './night-compare.css'
import './contact.css'
import './agencies.css'
import './support.css'
import './about.css'
import './home.css'
