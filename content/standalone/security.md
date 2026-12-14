---
title: Security
description: The standard we review CWA against, how we handle vulnerabilities, the protections built in, and how to report a problem.
---

This page covers the CWA software: the API bundle, the Nuxt module and the project template. A site built with CWA also has its own code and hosting, and keeping those secure is the job of the developer who builds and runs it.

The CWA software is made by **Silverback Web Apps**. Ask us about anything on this page through [Contact Us](/contact).

## The standard we check against

We review CWA against the [OWASP Application Security Verification Standard (ASVS)](https://owasp.org/www-project-application-security-verification-standard/) 5.0, Level 2, and fix what the review finds.

The review is our own. It isn't a certification or an outside audit.

## How we handle vulnerabilities

- **Reports are private.** We aim to acknowledge a report within 3 working days.
- **Fix time frames.** We aim to release a fix within 7 days for a critical vulnerability, 30 days for high and 90 days for medium. A low one is fixed in the next planned release.
- **Dependencies too.** The same time frames apply to a published advisory for one of CWA's dependencies, counted from when it's confirmed to affect the package.
- **Checked every week.** Dependabot checks the dependencies and GitHub Actions of the bundle, the module and the template.
- **Fixes for each major version.** Each major version gets security fixes for a set time.

These are aims, not a guarantee. The details, including how long each version is supported, are in [Releases › Versions and support](/getting-started/releases#versions-and-support).

## What's built in

- **Two-factor sign-in** with an authenticator app or a passkey (see [Two-Factor Sign-In](/api/users/two-factor-sign-in)).
- **A maximum session length**, after which the user signs in again (see [Sessions › The Maximum Session Length](/api/users/sessions#the-maximum-session-length)).
- **A security audit log** of sign-ins, password, role and two-factor changes and more (see [Security Audit Log](/api/users/security-audit-log)).
- **A script security policy** on every rendered page, which runs only the site's own scripts (see [Script Security Policy](/nuxt-module/script-csp)).
- **A rate limit on requests that miss the cache** (see [Origin Protection › Rate Limit on Cache Misses](/deployment/origin-protection#rate-limit-on-cache-misses)).
- **Security headers** on the API's responses (see [Security Headers](/api/security-headers)).
- **Rich text cleaned to an allow-list** when it's written (see [Creating Components › Text Is Cleaned When It's Written](/api/components/creating-components#text-is-cleaned-when-its-written)).
- **Upload checks.** A stored file is named by its detected type, and anything but a raster image downloads instead of opening (see [Uploadable › How a Downloaded File Is Served](/api/components/annotations/uploadable#how-a-downloaded-file-is-served)).
- **Password rules**: at least 15 characters by default, and never one from a known data breach (see [Passwords and Sign-In Limits › The Password Policy](/api/users/passwords-and-sign-in-limits#the-password-policy)).

## Report a vulnerability

Don't open a public issue, pull request or discussion for a security problem. Report it privately, either:

- through GitHub's private vulnerability reporting, on the **Security** tab of the repository, then **Report a vulnerability**, or
- by email, to the address in the [template's security policy](https://github.com/components-web-app/components-web-app/blob/main/SECURITY.md).

A problem in the API bundle or the Nuxt module can be reported on [api-components-bundle](https://github.com/components-web-app/api-components-bundle) or [cwa-nuxt-module](https://github.com/components-web-app/cwa-nuxt-module) in the same way. Say which versions you use, what is affected and how, and the steps to reproduce it.
