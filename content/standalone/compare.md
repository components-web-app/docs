---
title: How CWA Compares
description: CWA side by side with WordPress, Storyblok, Contentful, Sanity, Payload, ApostropheCMS, EmDash, Drupal, Webflow and Wix Studio, and with the main ways to give clients an editable website.
---

## Product by product

The table puts CWA beside three of the ten products teams often weigh it against (one on a phone). Choose each product from the menu at the top of its column; the other columns stay where they are. **Accurate as of October 2026 (ApostropheCMS and EmDash: December 2026):** products and prices change quickly, so check each one's current documentation and pricing before you decide.

::comparison-table
::

::callout{icon="i-heroicons-information-circle"}
**Partly** means the product does some of it, as the note says. **Paid plan** means the free version doesn't include it. **Not checked** means we couldn't confirm it from the product's own pages.
::

## Compared with other approaches

There are several ways to give clients an editable website. This table compares the approaches rather than products.

| | CWA | Hosted visual CMS | Headless CMS with its own admin | Git-based editing | PHP CMS with its own templates |
|---|---|---|---|---|---|
| **Where editors work** | On the live page, in edit mode | In the vendor's editor, with a preview of your site | In a separate admin app | In an editor that commits files | In the CMS's admin, sometimes with a page builder |
| **Draft, publish and scheduling** | Per component, and per page through its route | Usually built in | Varies by product and plan | Through Git branches and merges | Usually built in |
| **Hosting** | Self-hosted | Vendor-hosted (SaaS) | Often both | Your Git host and your site host | Usually self-hosted |
| **Licence and cost** | MIT; you pay for hosting and developers | Subscription, often per seat or tier | Open source, source-available or commercial | Often free | Open source or commercial |
| **Front end** | Nuxt (Vue) | Any, through an SDK | Any, through the API | Usually tied to a static site generator | The CMS's own templates, or headless |
| **Back end** | Symfony and API Platform (PHP) | The vendor's | Varies (often Node.js) | None | PHP |
| **Real-time updates to open pages** | Built in (Mercure) | Varies | Varies | Usually after a rebuild | Varies |
| **Production stack included** | Docker, Helm, CI, page cache, Mercure | Hosted for you | You build it | You build it | Varies |
| **Maturity** | 2.0 prerelease, heading for a beta | Often mature | Often mature | Varies | Often mature |

Examples of each approach: hosted visual CMSs such as Storyblok; headless CMSs such as Strapi, Payload and Directus; Git-based editors such as Nuxt Studio; PHP CMSs such as Sulu, Statamic and Craft.

::callout{icon="i-heroicons-information-circle"}
**ApostropheCMS is the closest product to CWA, and doesn't fit one column.** It's also open source, self-hosted and edited on the live page. It runs on Node.js with MongoDB, PostgreSQL or SQLite, and pages use its own templates or Astro. Its free edition includes version history and content in several languages, which CWA doesn't have built in. CWA adds editing together in real time and cache purging out to the CDN.
::

::callout{icon="i-heroicons-information-circle"}
**EmDash is the newest, and also free and open source.** Cloudflare's CMS runs inside an Astro site and reached 1.0 in September 2026. It starts with Node.js alone, where CWA needs Docker, and has version history and content in several languages built in. Its drafts and schedules are for a whole page or entry; CWA's can be for one component, and CWA's editors add, move and remove components on the page itself.
::

::callout{icon="i-heroicons-information-circle"}
On the PHP side, CWA's closest neighbours are Symfony content platforms. If your team already runs Symfony and API Platform and wants a Nuxt front end with page building, CWA is built for that.
::

## Is CWA right for you?

The comparison shows what CWA does. Whether it fits your project depends on your team and your clients: read [Built for Agencies](/built-for/agencies) or [Built for Developers](/built-for/developers), or [open a demo site](https://trycwa.com/) and edit a CWA site yourself.

::comparison-sources
::
