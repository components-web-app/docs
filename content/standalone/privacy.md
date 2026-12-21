---
title: Privacy
description: What cwa.rocks collects when you visit, who it is shared with, and how to ask us to remove it.
---

This page covers the cwa.rocks website, its documentation and the demo sites at trycwa.com. It doesn't cover the CWA software you install: a site you build with CWA has its own privacy policy, and what it collects is up to you.

The site is run by **Silverback Web Apps**. Ask us about anything on this page through [Contact Us](/contact).

## What we collect

### Visits: Cloudflare Web Analytics

We count page views with [Cloudflare Web Analytics](https://www.cloudflare.com/web-analytics/). It records the page you visited, the page you came from, your browser and device type, and your country. Cloudflare says it uses no cookies, no local storage and no fingerprinting, so we can't identify you from it.

### Hosting

The site is hosted on Vercel. Like any web server, Vercel receives your IP address and browser details with each request, and may keep them in its logs to run and protect the service. We don't use those logs to identify visitors.

### If you joined our mailing list

This site no longer has a sign-up form. If you joined before, your email address is on our list at [Campaign Monitor](https://www.campaignmonitor.com/), our email provider, and we use it only to send you CWA news. Campaign Monitor records opens and clicks only if you agreed to that when you joined.

Every email has an unsubscribe link. To have your address removed completely, ask us through [Contact Us](/contact).

### The docs chat assistant

The **Ask AI** button opens an assistant that answers questions from these docs. It only sends anything when you ask a question. Then our server function on Vercel sends [Anthropic](https://www.anthropic.com/), whose Claude model writes the answer:

- your question;
- the earlier questions and answers in the same conversation, so it can follow on;
- the passages of these docs that best match your question.

It doesn't send your IP address, cookies or anything else about you to Anthropic.

We store nothing. The conversation is kept only in your open browser tab, and it's gone when you reload or close the tab. To stop one address asking too many questions, the server function counts your IP address's questions in memory for up to a day, and doesn't write it anywhere. Hosting logs are covered under [Hosting](#hosting).

To keep bots from using the assistant, each question first passes [Cloudflare Turnstile](https://www.cloudflare.com/products/turnstile/). When you ask a question, your browser loads Turnstile from Cloudflare, which looks at signals from your browser to decide whether you're a person; usually you see nothing, and sometimes it asks you to tick a box. Our server function then sends Cloudflare the result and your IP address to confirm it. Cloudflare handles this under its [Turnstile privacy addendum](https://www.cloudflare.com/turnstile-privacy-policy/).

Anthropic handles what we send under its commercial terms. It doesn't use it to train its models, and it deletes it within 30 days, unless it has to keep it longer to enforce its Usage Policy or by law. See Anthropic's [Is my data used for model training?](https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training) and [How long do you store my organization's data?](https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data).

Please don't put personal or confidential details in your questions.

### CWA Developer

[CWA Developer](/getting-started/build-with-ai) lets an AI tool search and read these docs. Our server function on Vercel gets what the tool sends: its search words, or the page it wants. It answers from the docs alone, and sends nothing to an AI company.

We store nothing. To stop one address sending too many requests, the server function counts your IP address's requests in memory for a minute, and doesn't write it anywhere. Hosting logs are covered under [Hosting](#hosting). The AI tool you use has its own privacy terms.

### The contact form

The contact form on [Contact Us](/contact) and [Support Plans](/support) sends us what you type in it: your name, your email address, your company if you give it, what it's about and your message. Our server function on Vercel emails it to us through [Amazon SES](https://aws.amazon.com/ses/), Amazon Web Services' email service, in its London region. Your email address is set as the one to reply to, so we can answer you. Amazon handles the email to deliver it, under the [AWS Privacy Notice](https://aws.amazon.com/privacy/).

The site doesn't store your message. It's kept in our inbox like any other email you send us, and we use it only to reply to you. To have it deleted, ask us through [Contact Us](/contact).

To stop one address sending too many messages, the server function counts your IP address's messages in memory for up to a day, and doesn't write it anywhere. The form also uses Cloudflare Turnstile to keep bots out, as described under [The docs chat assistant](#the-docs-chat-assistant).

### create-cwa's usage statistics

When you create a project with `create-cwa`, it asks whether to send anonymous usage stats, and the answer defaults to No. If you agree, it sends one request with your setup choices (including which of our themes you start with and roughly how many components you add), its own version, Node's major version, your operating system and processor type, Docker's memory band, whether it worked and how long it took. The full list is in [Installation › Usage statistics](/getting-started/installation#usage-statistics). It sends no names, paths or IDs.

Our server function on Vercel adds 1 to a daily count for each value, kept in a Postgres database at [Supabase](https://supabase.com/). It doesn't keep or log the request itself, its headers or your IP address, so the counts can't be traced back to you.

## Trying CWA at trycwa.com

[trycwa.com](https://trycwa.com) gives you a CWA site of your own to try. It's a separate website, also run by us. It runs on Google Cloud in London, behind Cloudflare.

- **What you put in your demo** is deleted when the demo ends: after 15 minutes without use, or when you start again. There are no backups.
- **Your IP address** is stored only as a scrambled code, to limit how many demos one connection can start. It's deleted within a day or so.
- **Our server's logs** list the pages opened in each demo, without IP addresses, for up to 30 days. We also keep daily totals, such as how many demos were started, for a year.
- **Cookies:** one on trycwa.com remembers which demo, or place in the queue, is yours, for a day. Your demo uses its own cookies to keep you signed in.
- **Cloudflare** carries the traffic and checks that you're a person, so it sees your IP address and may set a cookie.

Please don't put personal or confidential information in a demo.

## Cookies and storage in your browser

We don't use advertising or tracking cookies. cwa.rocks stores these small values in your browser:

| Name | Type | What it's for | How long |
|------|------|---------------|----------|
| `nuxt-color-mode` | Local storage | Remembers light or dark mode, if you choose one | Until you clear it |
| `cwa-docs-alpha-notice-dismissed` | Local storage | Remembers that you closed the alpha notice in the docs | Until you clear it |

None of these leave your browser.

## Content from other services

Fonts, pictures, videos and the docs search are served from cwa.rocks itself, so they send nothing to anyone else.

## Changes

If what the site collects changes, we'll update this page.
