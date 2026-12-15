---
title: Accessibility Conformance Report
description: How the CWA admin and edit mode meet EN 301 549 and WCAG 2.2 Level A and AA, criterion by criterion, in the VPAT 2.5 EU format.
---
**EU Edition. Based on VPAT® Version 2.5Rev EU. Covers EN 301 549 V3.2.1 (2021-03) and WCAG 2.2 Levels A and AA.**


## Name of Product/Version

Components Web App Nuxt module (`@cwa/nuxt`) **2.0.0-alpha.56**: the admin interface and edit mode, with api-components-bundle **2.0.0-alpha.68** and components-web-app **2.0.0-alpha.68**, released together with this report.

## Report Date

2026-12-15

## Product Description

`@cwa/nuxt` adds an admin and an in-page editor to a website built with Components Web App. This report covers the screens the module ships:

- **Admin pages under `/_cwa`:** Dashboard, Pages, Data, Routes, Layouts, Users and the user dialog, Site settings (General, SEO, Maintenance, History, Security log, About), My profile (Quick links, Account settings, Sign-in security, Assistants), Orphaned resources and the page preview.
- **Sign-in screens:**
  - the password step;
  - "Confirm it's you" (the two-factor code);
  - "Protect your account" (setting up two-factor sign-in, with the method cards and "Remind me in N days", or "Skip for now" where the site sets no reminder);
  - the session warning ("Still there?") and the idle sign-in cover.
- **Edit mode on a site's pages:**
  - selecting components and the manager bar with its tabs;
  - Add a component, the Styles and Order tabs, publishing and scheduling;
  - More actions, Move and Clone with the placement menu, and the Shift+F10 stack;
  - date pickers, inline editing and the empty-group control.

A site's own pages, components, layouts and rich-text editor are written by its developer. They are outside this report, except where the module decides what they expose: the name and role edit mode gives each component, and the markup rich text keeps.

## Contact Information

Silverback Internet Services Limited, trading as Silverback Web Apps  
Registered in England and Wales, company number 07120829  
Registered address: Progress House, 404 Brighton Road, South Croydon, CR2 6AN, United Kingdom  
Contact: [Contact Us](/contact)  
Website: [silverback.is](https://silverback.is)

## Notes

- Defects found in this audit are tracked in components-web-app/cwa-nuxt-module. The Phase 1 findings (#656–#668), the Phase 2 findings (#714–#716), focus on Cancel at the authenticator app's code step (#751) and the role of a component whose root element is a paragraph are fixed in the version tested, and were retested on it on 2026-12-14. There are no known defects at Level A or AA.
- WCAG 4.1.1 Parsing is obsolete in WCAG 2.2. It is listed for completeness and is always satisfied.

## Evaluation Methods Used

- **Automated:** axe-core 4.14.1 (`@axe-core/playwright`) with the WCAG 2.0, 2.1 and 2.2 A and AA rules plus best practice, and the experimental `label-content-name-mismatch` rule (2.5.3) turned on. Playwright 1.64.1, headless Chromium, and headless Firefox for the 2.0.0-alpha.56 retest.
  - **Pages:** every admin page and tab listed above.
  - **States:**
    - a selected component, the manager bar, and its Order and Publish tabs;
    - Add a component, the Style select, More actions, the placement menu and the status popover;
    - the Shift+F10 stack, the calendar, page settings and the typed delete confirm;
    - the header menu;
    - "Still there?" and the idle sign-in cover;
    - "Confirm it's you", "Protect your account" and Sign-in security through to the recovery codes.
  - **Release retest (2026-12-14, module 2.0.0-alpha.55):** the Dashboard, Pages, Users, every Site settings tab, every My profile tab, the header menu, the sign-in page signed out, and edit mode with a component selected and the bar open. No WCAG violations; `label-content-name-mismatch` found nothing.
  - **Release retest (2026-12-14, module 2.0.0-alpha.56):** the same pages and states again, in Chromium and Firefox. No WCAG violations; `label-content-name-mismatch` found nothing.
  - **Contrast:** colour contrast axe couldn't decide (text over pseudo-element backgrounds) was measured from screenshots: the background was read with the text hidden.
- **Keyboard:** a keyboard-only pass through the main tasks:
  - enter edit mode, select a component (Enter or Space), move between a component and its bar (F6), open the stack (Shift+F10);
  - add, draft, publish, schedule, reorder (Order tab) and move across positions (More actions › Move);
  - open and close every dialog and menu with Escape.
  
  Focus order and focus loss were read from `document.activeElement` at each step. Focus hidden behind the fixed bars (2.4.11) was measured by sampling points on each focused element with `elementFromPoint`, Tab and Shift+Tab, 90 stops, in Chromium and Firefox, repeated on 2.0.0-alpha.55 and 2.0.0-alpha.56 with a component selected. Skip to content was retested on admin pages and on a site page in and out of edit mode, with and without a component selected, in Chromium and Firefox.
- **Zoom and reflow:** 200% (720×450), 400% (320×256) and 360 px phone width. Text spacing used the WCAG 1.4.12 values injected as CSS.
- **Motion and timing:** `prefers-reduced-motion: reduce` emulated, with running animations listed. The session warning and lock were driven with Playwright's clock.
- **Screen-reader proxy:** Playwright ARIA snapshots, and Chrome's accessibility tree through the DevTools protocol. Live-region text was recorded as it changed.
- **Source review:** `@cwa/nuxt` v2.0.0-alpha.53, and v2.0.0-alpha.55 and v2.0.0-alpha.56 for the retests, for what the browser couldn't trigger (warning toasts, the list reorder handle, the rich-text allow-list, and the role of a component whose root element is a paragraph, which the test site doesn't have).
- **Two-factor sign-in:** "Protect your account", with "Remind me in N days" and "Skip for now", was rendered against mocked `/login` and `/2fa` answers, because the test site doesn't require two-factor sign-in. Sign-in security, the recovery codes and "Confirm it's you" ran against the real API with a temporary account. On the 2.0.0-alpha.55 retest, temporary admin accounts (created, verified by email and deleted again) went through Sign-in security to the recovery codes and "Confirm it's you" in Chromium and Firefox; "Protect your account" and "< Back to sign in" from both steps used a mocked `/login` answer. On the 2.0.0-alpha.56 retest, temporary admin accounts went through the same steps in Chromium and Firefox. They also cancelled the authenticator app's code step by keyboard and by mouse, and entered wrong codes on "Confirm it's you" until the limit refused them. Three things used mocked answers: Add authenticator app (which needs an account with only passkeys), a code step that locks for the day (20 wrong codes in a day), and "Protect your account" with "Remind me in 30 days" and "Skip for now".
- **Not tested:**
  - real screen readers (NVDA, JAWS, VoiceOver, TalkBack);
  - forced colours and Windows high contrast;
  - WebKit/Safari (Playwright's WebKit build didn't start on the test machine);
  - speech input;
  - touch devices other than emulated viewports.

## Applicable Standards/Guidelines

| Standard/Guideline | Included In Report |
|---|---|
| EN 301 549 Accessibility requirements for ICT products and services, V3.2.1 (2021-03) | Yes |
| [Web Content Accessibility Guidelines 2.2](https://www.w3.org/TR/WCAG22/) | Level A (Yes), Level AA (Yes), Level AAA (No) |

- **Clause 9 and WCAG 2.1.** Clause 9.0 of EN 301 549 says: "Conformance with W3C Web Content Accessibility Guidelines (WCAG 2.1) [5] Level AA is equivalent to conforming with all of clauses 9.1 to 9.4 and the conformance requirements of clause 9.6 of the present document."
- **WCAG 2.2 criteria beyond EN 301 549.** Six WCAG 2.2 criteria have no clause in EN 301 549 V3.2.1: 2.4.11 Focus Not Obscured (Minimum), 2.5.7 Dragging Movements, 2.5.8 Target Size (Minimum), 3.2.6 Consistent Help, 3.3.7 Redundant Entry and 3.3.8 Accessible Authentication (Minimum). Chapter 9 reports them too, marked "WCAG 2.2 only, beyond EN 301 549".
- **ATAG 2.0 as guidance.** Clause 11.8.0 says: "For those creating web content authoring tools, ATAG 2.0 [i.32] provides information that can be of interest to those who want to go beyond these requirements." The audit used ATAG 2.0 Parts A and B as guidance for the authoring-tool clauses (5.4, 11.8 and 12). ATAG 2.0 is not a reporting standard in this report.

## Terms

- **Supports:** the functionality meets the criterion without known defects, or meets it with equivalent facilitation.
- **Partially Supports:** some functionality does not meet the criterion.
- **Does Not Support:** the majority of functionality does not meet the criterion.
- **Not Applicable:** the criterion is not relevant to the product.

## EN 301 549 Report

### Chapter 4: Functional Performance Statements (FPS)

Each statement is judged from the Chapter 9 results for the WCAG criteria that EN 301 549 Annex B (Table B.2) relates to it.

| Criteria | Conformance Level | Remarks and Explanations |
|---|---|---|
| 4.2.1 Usage without vision | Supports | The admin exposes its structure and controls to assistive technology: names for icon-only controls and the QR code (1.1.1), headings, tables, tab lists, named regions and dialogs (1.3.1), full keyboard operation (2.1.1), a working Skip to content in and out of edit mode (2.4.1), focus that follows each two-factor step (2.4.3), and status messages announced without moving focus (4.1.3). The date range field's name includes the chosen range, and in edit mode each component is a named group (4.1.2). Screen-reader proxy only: Playwright ARIA snapshots and Chrome's accessibility tree; not tested with real screen readers. |
| 4.2.2 Usage with limited vision | Partially Supports | Text and controls meet contrast (1.4.3, 1.4.11). Admin pages and edit mode work at 200% and 400% zoom without sideways scrolling (1.4.4, 1.4.10) and with the WCAG text spacing (1.4.12). Focus shows a 2 px #60a5fa ring (2.4.7). Skip to content moves focus to the page, on screen, in and out of edit mode (2.4.1, 2.4.7), no focused element was hidden behind the fixed bars (2.4.11), and focus stays in place through two-factor setup, so a magnifier user keeps their place (2.4.3). Partially Supports only because forced colours (Windows High Contrast) were not tested; see 11.7. |
| 4.2.3 Usage without perception of colour | Supports | Status is given in words, not colour alone: "Status: Draft", "Live", "New", "1 to fix", and badges with text. The selected method card has a filled radio as well as its colour (1.4.1). Error messages are text (3.3.1). |
| 4.2.4 Usage without hearing | Not Applicable | The clause applies "Where ICT provides auditory modes of operation". The admin has no audio and no auditory mode (1.2.1, 1.4.2). |
| 4.2.5 Usage with limited hearing | Not Applicable | The clause applies "Where ICT provides auditory modes of operation". The admin has no audio and no auditory mode. |
| 4.2.6 Usage with no or limited vocal capability | Not Applicable | The clause applies "Where ICT requires vocal input from users". The admin takes no vocal input. |
| 4.2.7 Usage with limited manipulation or strength | Supports | Every task works from the keyboard (2.1.1). Dragging has keyboard and single-pointer alternatives: the Order tab, More actions › Move, and the list handle's arrow keys (2.5.1, 2.5.7). Drags complete on pointer up and Escape cancels (2.5.2). There are no single-character shortcuts (2.1.4), and targets are at least 24×24 px (2.5.8). Skip to content works in edit mode (2.4.1), and focus follows each two-factor step, including Cancel, so no keystrokes are needed to find your place again (2.4.3). |
| 4.2.8 Usage with limited reach | Not Applicable | The clause applies "Where ICT products are free-standing or installed". The admin is a web application used on the person's own device. |
| 4.2.9 Minimize photosensitive seizure triggers | Supports | No flashing was found (2.3.1). The empty-group "+" pulses 3 times and stops, and spinners run only while work is in progress (2.2.2). Under reduced motion nothing animates. |
| 4.2.10 Usage with limited cognition, language or learning | Supports | The idle limit is adjustable, and "Still there?" offers "I'm here" before it ends (2.2.1). Errors are identified in text with how to fix them (3.3.1, 3.3.3), every field has a visible label (3.3.2), and deleting a page needs its name typed (3.3.4). Navigation and names are consistent (3.2.3, 3.2.4). Skip to content works in and out of edit mode (2.4.1, 2.4.7), and focus follows each two-factor step, back to where it started after Cancel (2.4.3). |
| 4.2.11 Privacy | Supports | The admin works in the person's own browser with their own assistive technology, and has no accessibility mode that handles personal data differently. Password fields allow password managers and paste (3.3.8), and carry `autocomplete` for current-password, new-password and one-time-code (1.3.5). A passkey that uses a fingerprint or face is checked on the person's own device (see 5.3). |

### Chapter 5: Generic Requirements

| Criteria | Conformance Level | Remarks and Explanations |
|---|---|---|
| 5.1 Closed Functionality (5.1.2.1 to 5.1.7) | Not Applicable | Clause 5.1.2.1 applies "Where ICT has closed functionality". The admin is a web application in the person's own browser, open to their assistive technology, browser zoom and settings. |
| 5.2 Activation of Accessibility Features | Supports | The admin's documented accessibility features are always on, so nothing needs activating: the keyboard model (Tab, Enter or Space, F6, Shift+F10), Skip to content and the named regions. Reduced motion is followed from the browser's setting. |
| 5.3 Biometrics | Supports | The admin never relies on a biological characteristic alone. Sign-in is a password, and the second factor can be a passkey, an authenticator code or a recovery code (3.3.8). A passkey is optional: the docs describe it as "Use your fingerprint, face or screen lock", so even a passkey needn't be biometric, and two-factor setup also offers the Authenticator app ("Enter a 6-digit code from an app such as Google Authenticator, 1Password or Bitwarden."). Someone with only passkeys can add an authenticator app (Account Security › Sign-In Security). |
| 5.4 Preservation of Accessibility Information During Conversion | Supports | Rich text is sanitised to an allow-list that keeps structure (headings, lists, tables, captions, `alt`, `abbr title`) and `lang` and `dir` on every kept element (checked in source, `directives/sanitise-html.ts`). Image variants are generated by the bundle, and the `alt` is stored on the component, not in the file, so a variant can't lose it. |
| 5.5.1 Means of Operation | Not Applicable | The clause covers operable parts "that require grasping, pinching, or twisting of the wrist". The admin is software with no physical operable parts. |
| 5.5.2 Operable Parts Discernibility | Not Applicable | The clause's note points to tactile discernibility of physical operable parts. The admin has none. Its on-screen controls have names (4.1.2). |
| 5.6.1 Tactile or Auditory Status | Not Applicable | The clause covers locking or toggle controls such as the "Caps Lock" key. The admin has no physical controls. Its on-screen switches expose their state to assistive technology (4.1.2). |
| 5.6.2 Visual Status | Not Applicable | The clause covers locking or toggle controls whose status is presented non-visually. The admin has no such controls. |
| 5.7 Key Repeat | Not Applicable | The admin has no key repeat function of its own. Key repeat belongs to the platform's keyboard. |
| 5.8 Double-Strike Key Acceptance | Not Applicable | The clause applies "Where ICT has a keyboard or keypad". The admin has none: it uses the platform's keyboard. |
| 5.9 Simultaneous User Actions | Supports | The one chord shortcut is Shift+F10, which opens the component stack. It isn't needed: Tab reaches each component and Enter or Space selects it, and a pointer click also selects. F6 is a single key. There are no single-character shortcuts (2.1.4), and no gesture needs more than one finger or pointer (2.5.1). |

### Chapter 6: ICT with Two-Way Voice Communication

Not Applicable. The admin provides no two-way voice communication.

### Chapter 7: ICT with Video Capabilities

Not Applicable. The admin plays no video of its own. Video components on a site are the site's content, written by its developer.

### Chapter 8: Hardware

Not Applicable. The admin is software, not hardware.

### Chapter 9: Web

Each clause 9.x.x.x requires the WCAG criterion with the same number after "9." (for example, 9.1.1.1 requires 1.1.1). Rows marked "WCAG 2.2 only, beyond EN 301 549" have no clause in EN 301 549 V3.2.1.

| Criteria | Conformance Level | Remarks and Explanations |
|---|---|---|
| 9.6 WCAG Conformance Requirements | Supports | Every Level A and AA row is Supports or Not Applicable on the release retest (module 2.0.0-alpha.56, 2026-12-14). A site's own pages and components are outside this report (see Product Description). |

#### Table 1: Success Criteria, Level A

| Criteria | Conformance Level | Remarks and Explanations |
|---|---|---|
| 9.1.1.1 Non-text Content (Level A) | Supports | Icon-only controls have names: Close, Copy key, More actions, the presence button, Alt text, Choose a date. The two-factor QR code is named "QR code for your authenticator app", and its key is also given as text. The header's save indicator is hidden from assistive technology, because saves are announced. |
| 9.1.2.1 Audio-only and Video-only (Prerecorded) (Level A) | Not Applicable | The admin has no audio or video. |
| 9.1.2.2 Captions (Prerecorded) (Level A) | Not Applicable | No media. |
| 9.1.2.3 Audio Description or Media Alternative (Prerecorded) (Level A) | Not Applicable | No media. |
| 9.1.3.1 Info and Relationships (Level A) | Supports | Structure is exposed: headings, tables with headers (Pages, Users), tab lists, named regions for form sections, dialogs and alert dialogs, radio groups (the two-factor method cards), the stack as a `tree`, and lists (recovery codes). On site pages the admin header is a region named "Site editor" and the bar a region named "<Name> settings". Labels are tied to their fields. |
| 9.1.3.2 Meaningful Sequence (Level A) | Supports | The DOM order matches the visual order. The bar comes after the page, and F6 moves between a component and its bar. |
| 9.1.3.3 Sensory Characteristics (Level A) | Supports | Instructions don't rely on shape or position alone. The empty-group control draws the "+" its help refers to. |
| 9.1.4.1 Use of Color (Level A) | Supports | Status is given in words: "Status: Draft", "Live", "New", "1 to fix" and badges with text. The selected method card has a filled radio as well as its colour. |
| 9.1.4.2 Audio Control (Level A) | Not Applicable | No audio. |
| 9.2.1.1 Keyboard (Level A) | Supports | Every task in the pass works from the keyboard:<br>- select with Enter or Space; F6 and Shift+F10;<br>- inline editing; Add; Styles;<br>- scheduling with a typed date or the calendar;<br>- publishing; reordering in the Order tab; moving across positions;<br>- delete with a typed confirm;<br>- two-factor setup and sign-in;<br>- every dialog and menu.<br>Dragging has these keyboard alternatives. |
| 9.2.1.2 No Keyboard Trap (Level A) | Supports | Dialogs, menus, popovers and inline editors close with Escape or Close and return focus. The idle sign-in cover keeps focus inside on purpose and offers its own sign-in and "Sign out instead". |
| 9.2.1.4 Character Key Shortcuts (Level A) | Supports | No single-character shortcuts. F6 and Shift+F10 are the only shortcuts. |
| 9.2.2.1 Timing Adjustable (Level A) | Supports | The idle limit is set by the site and by each person (5–30 minutes). "Still there?" comes up about two minutes before the limit with "I'm here", which extends the session. The sign-in cover keeps the page and unsaved changes. Error and warning toasts, and toasts with actions, stay until closed. Info toasts close after 4 seconds; they pause on hover and focus and are announced. Not every info toast was checked against text shown elsewhere. |
| 9.2.2.2 Pause, Stop, Hide (Level A) | Supports | The empty-group "+" pulses 3 times, then stops. Spinners run only while work is in progress. |
| 9.2.3.1 Three Flashes or Below Threshold (Level A) | Supports | No flashing found. |
| 9.2.4.1 Bypass Blocks (Level A) | Supports | "Skip to content" is the first Tab stop on every page. On admin pages it moves focus to the main content (`#cwa-admin-main`). On site pages it moves focus past the admin header to the page area (`[data-cwa-page-area]`), on screen, in and out of edit mode and with a component selected, and opens no menu (Chromium and Firefox; #714 fixed). The admin header and bar are named regions, so screen-reader users can also move by landmark. |
| 9.2.4.2 Page Titled (Level A) | Supports | Admin pages have descriptive titles ("Pages \| <site>"). A page opened by its resource link is titled with its reference ("Product page \| <site>"). |
| 9.2.4.3 Focus Order (Level A) | Supports | Dialogs and menus return focus to their trigger. After Add, + Draft, Publish now, Move and Escape in the placement menu, focus goes to the new component, Publish now, the bar's next control, Cancel and the component respectively. In My profile › Sign-in security, focus goes to the selected method card after Turn on, back to Turn on after Cancel or Escape on the password step, to the code field on the QR step, back to Turn on after Cancel on the QR step, and to the "Your new recovery codes" heading after the final Turn on. Cancel on the QR step opened by Add authenticator app returns focus to Add authenticator app (#751 fixed). On the sign-in page it goes to the code field on "Confirm it's you", to the "Protect your account" heading, and to the username after "< Back to sign in" (#715 fixed). A wrong code keeps focus where it was, and a code step that locks moves focus to the message that replaces the field, on "Confirm it's you" and in a dialog that asks for the second factor. In edit mode, Skip to content moves focus to the page area (#714 fixed). Checked in Chromium and Firefox. |
| 9.2.4.4 Link Purpose (In Context) (Level A) | Supports | List links name their target ("Edit Home", "View Home"). |
| 9.2.5.1 Pointer Gestures (Level A) | Supports | Dragging a component, or a list row where an app turns that on, has single-pointer and keyboard alternatives: the Order tab, Move, and the list handle's arrow keys. |
| 9.2.5.2 Pointer Cancellation (Level A) | Supports | Drags complete on pointer up, and Escape cancels. |
| 9.2.5.3 Label in Name (Level A) | Supports | Accessible names contain the visible label ("Create page" for "+ Page", "Add draft" for "+ Draft"). The date range field is named "Dates Any dates", its label and the range it shows. axe's `label-content-name-mismatch` found nothing on the pages in the release retest; its earlier hits were options and tree items whose name is their title without the description. |
| 9.2.5.4 Motion Actuation (Level A) | Not Applicable | No device-motion input. |
| 9.3.1.1 Language of Page (Level A) | Supports | `lang="en"` on admin pages. It comes from the host app's configuration. |
| 9.3.2.1 On Focus (Level A) | Supports | Focus doesn't change context. |
| 9.3.2.2 On Input (Level A) | Supports | Fields save in place. Choosing a method card or a select option doesn't change context. |
| 3.2.6 Consistent Help (Level A) (WCAG 2.2 only, beyond EN 301 549) | Not Applicable | The admin repeats no help mechanism across pages. Contextual "About …" buttons sit beside their own fields. |
| 9.3.3.1 Error Identification (Level A) | Supports | Invalid fields are marked `aria-invalid` with text. Dialog footers count them ("1 to fix", shown on phones too). Two-factor and password refusals are worded in text ("That code is not valid…", breached-password messages). |
| 9.3.3.2 Labels or Instructions (Level A) | Supports | Every field has a visible label. The typed delete confirm is named "Type the page name, “This week”, to confirm". Password rules are listed under password fields. |
| 3.3.7 Redundant Entry (Level A) (WCAG 2.2 only, beyond EN 301 549) | Supports | The idle sign-in cover fills in the username, and the page and unsaved changes are kept. Re-entering a password for security is exempt. |
| 9.4.1.1 Parsing (Level A) | Supports | Obsolete in WCAG 2.2, and always satisfied. Duplicate ids across the module's separately mounted Vue roots were fixed (#662). |
| 9.4.1.2 Name, Role, Value (Level A) | Supports | These are exposed correctly: dialogs, alert dialogs, tabs, switches, comboboxes, listboxes, menus, radio groups, the stack tree, spinbutton date segments, the calendar ("Go live, December 2026") and inline editors (an editable editor is a named textbox; a read-only one is not a textbox). The date range field (Site settings › History, Security log) is named by its label and the range it shows, "Dates Any dates" in Chrome's accessibility tree (#716 fixed). In edit mode each component is named "<Name> component". A component whose root element is a `div`, `span` or paragraph also gets `role="group"`, which ARIA needs before it allows the name. Other roots keep their own role, such as `section` or `article`. Roles a site already set are never replaced. The pages tested have no component whose root element is a paragraph, so that case was checked in source and in the module's tests. |

#### Table 2: Success Criteria, Level AA

| Criteria | Conformance Level | Remarks and Explanations |
|---|---|---|
| 9.1.2.4 Captions (Live) (Level AA) | Not Applicable | No media. |
| 9.1.2.5 Audio Description (Prerecorded) (Level AA) | Not Applicable | No media. |
| 9.1.3.4 Orientation (Level AA) | Supports | No orientation lock. Admin pages and edit mode lay out in portrait at 320 px. |
| 9.1.3.5 Identify Input Purpose (Level AA) | Supports | `autocomplete` is set on username, email, current-password, new-password and one-time-code fields. |
| 9.1.4.3 Contrast (Minimum) (Level AA) | Supports | Every admin text sample measured passes 4.5:1:<br>- highlighted rows: option and menu descriptions #d6d3d1 on #57534e (5.1:1);<br>- calendar days outside the month: #a8a29e on #292524 (6.0:1);<br>- the header menu's site name: 4.9:1;<br>- Done: 5.2:1.<br>Site content dimmed behind a modal is inactive and exempt. |
| 9.1.4.4 Resize Text (Level AA) | Supports | At 200% (720×450) no admin page or edit-mode screen loses content or scrolls sideways. |
| 9.1.4.5 Images of Text (Level AA) | Supports | Only the CWA logotype. |
| 9.1.4.10 Reflow (Level AA) | Supports | At 320×256:<br>- no admin page or edit-mode screen scrolls sideways, and list filters wrap;<br>- dialogs show their footer lines;<br>- "Protect your account" fits;<br>- while the bar is open the header tucks to a tab, leaving 156 px of 256 for the page.<br>The bar's field row and tab strip scroll within the bar, with arrow cues at each end, and the selected tab scrolls into view. Below 640 px wide these rows rely on the exception for toolbars that need two-dimensional layout. The bar stays one row deep, so it never covers the content being edited. |
| 9.1.4.11 Non-text Contrast (Level AA) | Supports | Focus rings: #60a5fa, 2 px. The keyboard outline on a component is dashed, in the tone that shows on its background. Measured pairs are listed in the module's kit-token tests. |
| 9.1.4.12 Text Spacing (Level AA) | Supports | With the WCAG spacing applied, no admin page, dialog or the bar clips text. Long file names in the bar were already cut short with an ellipsis; their full name is in the link's accessible name. |
| 9.1.4.13 Content on Hover or Focus (Level AA) | Supports | Tooltips (including the move handle's) stay while hovered and close with Escape. |
| 9.2.4.5 Multiple Ways (Level AA) | Supports | The top bar, the header menu, Dashboard cards and list search all reach each area. |
| 9.2.4.6 Headings and Labels (Level AA) | Supports | Headings and labels describe their purpose. The empty-group control is "Add a component to this group", and the calendar is named after its field. |
| 9.2.4.7 Focus Visible (Level AA) | Supports | Every admin control shows a 2 px #60a5fa ring (or one on its field wrapper). A component reached by Tab in edit mode gets CWA's dashed outline. Skip to content shows at the top left when focused, and in edit mode moves focus to the page area on screen, not into an off-screen menu (#714 fixed). |
| 2.4.11 Focus Not Obscured (Minimum) (Level AA) (WCAG 2.2 only, beyond EN 301 549) | Supports | On site pages the browser scrolls focus clear of the fixed header and bar. In 90 Tab and Shift+Tab stops with a component selected (1280×640, Chromium and Firefox, module 2.0.0-alpha.56), no focused element was hidden: in Chromium none was even partly covered; in Firefox the bar covered the lower part of 2 tall components near the bottom of the window, but never all of one. |
| 2.5.7 Dragging Movements (Level AA) (WCAG 2.2 only, beyond EN 301 549) | Supports | Order tab Move up/Move down, More actions › Move, and list handles with the arrow keys (where an app turns list reordering on; checked in source). |
| 2.5.8 Target Size (Minimum) (Level AA) (WCAG 2.2 only, beyond EN 301 549) | Supports | Controls are 36 px or more (44 px on touch). Small icon buttons are at least 24×24 px. The header menu's links are 24 px tall. Inline text links are exempt. |
| 9.3.1.2 Language of Parts (Level AA) | Not Applicable | The admin is in English only. |
| 9.3.2.3 Consistent Navigation (Level AA) | Supports | The same top bar, menu and bottom bar on every admin page. |
| 9.3.2.4 Consistent Identification (Level AA) | Supports | The same controls have the same names throughout (Close, More actions, Publish now). |
| 9.3.3.3 Error Suggestion (Level AA) | Supports | Messages say how to fix the problem: password rules ticked off as you type, the earliest allowed time for a date, and the methods a two-factor refusal accepts. |
| 9.3.3.4 Error Prevention (Legal, Financial, Data) (Level AA) | Supports | Deleting a page needs its name typed. Account deletion, data download and security changes ask for the password, and the second factor where it's on. Restoring a version shows what would change first. |
| 3.3.8 Accessible Authentication (Minimum) (Level AA) (WCAG 2.2 only, beyond EN 301 549) | Supports | Password fields allow password managers and paste. A second factor can be a passkey, an authenticator code (which can be pasted) or a recovery code. Sign-in providers are offered where set up. |
| 9.4.1.3 Status Messages (Level AA) | Supports | Announced without moving focus:<br>- "Sign added", "Draft added", "Published";<br>- "Saving…" and "All changes saved";<br>- "Position 2 of 2";<br>- a list's count once it loads ("1 user");<br>- "Two-factor sign-in is on";<br>- route titles and toasts.<br>The session warning tells screen readers the real time left. |

#### Table 3: Success Criteria, Level AAA

Not evaluated.

### Chapter 10: Non-Web Documents

The admin itself is a web application, and Chapter 9 reports it. It offers two downloads, which clause 10.0 counts as non-web documents:

| Criteria | Conformance Level | Remarks and Explanations |
|---|---|---|
| 10 Non-web documents (recovery codes) | Supports | The two-factor recovery codes download as a plain UTF-8 text file. Plain text carries no images, colour, layout or interaction, so it reads the same in any text editor, screen reader or Braille display, and most clause 10 requirements don't apply to it. |
| 10 Non-web documents (Download my data) | Not Applicable | "Download my data" is a JSON data export for moving personal data to another service (data portability), not a document for reading. The same data is shown in the admin's own pages, which Chapter 9 covers. |

### Chapter 11: Software

Clause 11.0 says: "Requirements in clauses 11.1 to 11.5 apply to software: • that is not a web page; • not embedded in web pages nor used in the rendering or functioning of the page. Clause 9 provides requirements for software that is in web pages or that is embedded in web pages and that is used in the rendering or that is intended to be rendered together with the web page in which it is embedded." The admin is web software, so Chapter 9 reports it in place of 11.1 to 11.5. Clauses 11.6, 11.7 and 11.8 still apply.

| Criteria | Conformance Level | Remarks and Explanations |
|---|---|---|
| 11.1 Perceivable | Not Applicable | Web application, see Chapter 9. |
| 11.2 Operable | Not Applicable | Web application, see Chapter 9. |
| 11.3 Understandable | Not Applicable | Web application, see Chapter 9. |
| 11.4 Robust | Not Applicable | Web application, see Chapter 9. |
| 11.5 Interoperability with Assistive Technology | Not Applicable | Web application, see Chapter 9. |
| 11.6.1 User Control of Accessibility Features | Not Applicable | The clause applies "Where software is a platform", and the admin is not one. |
| 11.6.2 No Disruption of Accessibility Features | Supports | The admin leaves the browser's and the system's accessibility features working: zoom, text size, screen readers and reduced motion (see 9.1.4.4, 9.1.4.10, 9.4.1.2, 9.2.2.2). Shift+F10 and the context-menu key are used only on a focused component, where they open its own menu, as they would anywhere. F6 is used only in edit mode while a component is selected, to move between it and its bar. Otherwise the browser keeps F6 (checked in source, module dev; checklist item 8). |
| 11.7 User Preferences | Partially Supports | NOTE 2: "For web content, the underlying platform is the user agent." The admin follows the browser's font size and zoom, and reduced motion. It uses its own colours and focus ring, which meet contrast (9.1.4.3, 9.1.4.11). Forced colours and Windows high contrast were not tested. |

#### 11.8 Authoring Tools

Clause 11.8 applies. Clause 11.8.0 says: "NOTE: This is applicable both to standalone and to web based authoring tools." CWA's content is built from components that the site's developer writes, so several results depend on the site.

| Criteria | Conformance Level | Remarks and Explanations |
|---|---|---|
| 11.8.1 Content Technology | Supports | The admin's output is HTML, which supports all the information required for accessibility in clause 9. So clauses 11.8.2 to 11.8.5 apply in full, and their rows below give the results. |
| 11.8.2 Accessible Content Creation | Partially Supports | The clause says authoring tools "shall enable and guide the production of content that conforms to clauses 9 (Web content) or 10 (Non-Web content) as applicable."<br>**Enable:** authors can give images alternative text, in the bar beside Replace and Remove, and keep heading structure and table headers. Rich text keeps a passage's `lang` and `dir`, and the rich-text editor's Language control (`CwaUiLanguagePopover`) marks a selected passage's language and direction; sites on the themes get it once the themes' editor adds the Language mark and button. Components and layouts offer only the styles their developer declares with `defineCwaConfig` (Building Your UI › Creating Layouts). The rest depends on the fields the site's components expose.<br>**Guide:** alt text sits beside the picture with its hint ("Who, where, doing what") and an amber dot while it's missing. The documentation explains how headings help screen reader users and which levels to offer in the editor. The component picker describes the image component as having alt text for screen readers. The documentation's examples model accessible practice.<br>**Why partial:** the Language control doesn't reach sites on the themes yet, and much of what authors can set depends on each site's components. Guidance covers alt text and headings, but there is no accessibility checking, so the admin doesn't warn about skipped heading levels or low-contrast choices. |
| 11.8.3 Preservation of Accessibility Information in Transformations | Supports | Rich text is sanitised to an allow-list that keeps headings, lists, tables, captions, `alt`, `abbr title`, and `lang` and `dir` on every kept element (checked in source, `directives/sanitise-html.ts`). The bundle stores the same allow-list. Image variants keep their alternative text, because the `alt` is stored on the component, not in the file. |
| 11.8.4 Repair Assistance | Not Applicable | The clause applies "If the accessibility checking functionality of an authoring tool can detect that content does not meet a requirement of clauses 9 (Web) or 10 (Non-web documents)". The admin has no accessibility checking functionality, so the condition isn't met. |
| 11.8.5 Templates | Not Applicable | The clause applies "When an authoring tool provides templates". The module ships no layouts, page templates or pre-authored content. The layout and page UI selects list the site's own templates, which its developer writes in code. |

### Chapter 12: Documentation and Support Services

| Criteria | Conformance Level | Remarks and Explanations |
|---|---|---|
| 12.1.1 Accessibility and Compatibility Features | Supports | The documentation at cwa.rocks describes the keyboard model for edit mode: Tab to each component, Enter or Space to select it, Shift+F10 for the selection menu, F6 between the component and its manager tab (Admin Panel › Edit Mode), and Move up / Move down in the Order tab as the keyboard way to reorder (Reordering). It also describes Skip to content and the named regions (CWA Layer › Admin Panel). The interface says the same where it matters: the Order tab's help text, and the F6 shortcut announced on the selected tab. |
| 12.1.2 Accessible Documentation | Supports | The documentation is a web format. It was checked with axe-core (WCAG 2.2 A and AA) on ten representative pages, in dark mode on a desktop width and in light mode on a phone width, with no violations. Issues found on the way were fixed first: code and diagram colours below 4.5:1, scrolling code blocks and tables that a keyboard couldn't reach, two header buttons whose names didn't contain their visible text, and a hidden demo terminal left in the tab order. |
| 12.2.2 Information on Accessibility and Compatibility Features | Supports | Support is in writing, through [Contact Us](/contact). Support plans ([Support](/support)) cover questions on how to build with CWA, and the Enterprise plan includes a procurement pack with security and accessibility. Accessibility problems can be reported to the same address. |
| 12.2.3 Effective Communication | Supports | Support is available in writing to everyone, through [Contact Us](/contact). The Agency and Enterprise support plans add telephone support, so a customer can choose spoken or written communication. |
| 12.2.4 Accessible Documentation | Supports | The support page links to the documentation at cwa.rocks, a web format checked as described under 12.1.2. |

### Chapter 13: ICT Providing Relay or Emergency Service Access

Not Applicable. The admin provides no relay services and no access to relay or emergency services.

## Legal Disclaimer

This report describes the accessibility of the Components Web App admin, as built by the open-source `@cwa/nuxt` module, at the version named above. It reflects the evaluation described under Evaluation Methods Used, on the date shown, and is provided for information only. It is not a warranty, and it is not a statement that any website built with CWA conforms: each site's own content, components, styles and configuration need their own evaluation. Silverback Internet Services Limited may revise this report as the product changes. Report accessibility problems through [Contact Us](/contact).
