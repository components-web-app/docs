---
title: Accessibility
description: The standard CWA's editing screens are built to, the report we're preparing, and how to tell us about a problem.
---

This page covers the screens that come with the CWA software: the admin pages and edit mode, which your clients use to change their site. It doesn't cover the public pages of a site built with CWA. Those are made from the developer's own components and theme, so checking them is part of building the site.

The CWA software is made by **Silverback Web Apps**. Ask us about anything on this page through [Contact Us](/contact).

## The standard

We build CWA's admin pages and edit mode to [WCAG 2.2](https://www.w3.org/TR/WCAG22/) level AA.

For a signed-in admin, the first Tab stop on every page is a **Skip to content** link. On an admin page it moves focus past the header to the page's main content. On a site page, in edit mode or not, it moves focus past the admin header to the page itself. There, the admin header is a region named **Site editor**, and in edit mode the manager panel is a region named for what's selected, such as **Title settings** (see [Admin Panel Reference › The Menu and the Bottom Bar](/nuxt-module/cwa-layer/admin-panel#the-menu-and-the-bottom-bar)).

## The conformance report

We're preparing an Accessibility Conformance Report for the admin pages and edit mode, in the VPAT 2.5 EU format: it reports against EN 301 549, the European standard that UK and EU public bodies use, and against WCAG 2.2 Level A and AA. It says, criterion by criterion, what supports the standard and what doesn't yet, with a workaround where there is one. We'll publish it on this page. Until then, ask us for its progress through [Contact Us](/contact).

## Report a problem

If something in the admin or edit mode is hard or impossible to use with your keyboard, screen reader or other assistive technology, tell us:

- through [Contact Us](/contact), or
- as an issue on [the Nuxt module's GitHub repository](https://github.com/components-web-app/cwa-nuxt-module/issues).

Say which page you were on, what you were trying to do, and which browser and assistive technology you used. The same goes for this website, cwa.rocks.
