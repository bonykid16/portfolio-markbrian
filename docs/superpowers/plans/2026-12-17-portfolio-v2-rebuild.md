# Portfolio v2 Rebuild Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild every visual part of the portfolio as a quiet, centered, black-and-white site with one blue accent, following `BIBLE.md`.

**Architecture:** Keep all words, data and behaviour (`content/`, chatbot matcher, contact submit logic, video dialog). Replace the colour tokens first, then restyle one section per task, then delete dead code and add guard tests so old colours and the timeline hero cannot creep back. All work happens on branch `v2`; `master` is untouched.

**Tech Stack:** Next.js 16.5.1 (App Router, cacheComponents, Turbopack), React 19, TypeScript, Tailwind v4 (`@theme` tokens in `app/globals.css`), Poppins, Vitest + Testing Library (jsdom).

**Spec:** `BIBLE.md` (repo root, committed on `v2`). Read it before every task.

## Global Constraints

- Branch `v2` only. Never push, deploy or merge without the user asking.
- Colour tokens (Tailwind names in brackets): paper `#ffffff` [`paper`], surface `#fafafa` [`surface`], ink `#0a0a0a` [`ink`], muted `#525252` [`muted`], line `#e5e5e5` [`line`], accent `#2563eb` [`accent`], error `#b42318` [`error`]. Nothing else. No gradients, no shadows, no dark mode.
- Accent is used only for focus rings, text-link hover and focus, the selected-tab underline and the chat caret. Never for buttons or large areas.
- Font: Poppins only. Hero name `clamp(3rem, 9vw, 6.5rem)` weight 700 tracking -0.05em line-height 0.95. h2 `clamp(2.25rem, 5vw, 3.75rem)` weight 600 tracking -0.04em line-height 1.05. h3 1.5rem weight 600. Body 17px line-height 1.65. Body lines at most `max-w-[60ch]`.
- Centered by default. Exceptions: contact section (headline left, form right) and the two chat windows.
- Spacing in multiples of 8px. Section padding `py-24` phones, `md:py-36` from `md`. Heading to content 48px. Content width `max-w-5xl`; Tools strip and work grid `max-w-6xl`.
- Radius: 16px cards and chat windows, 12px inputs, fully round buttons and chips. Borders `line`, no shadows.
- The uppercase spaced label (12px, +0.18em) exists only above the Tools strip.
- No emoji, no arrows in buttons, no per-section fade-in, no coloured single word in a heading. The contact headline's second line in `muted` is the only two-tone heading.
- Every animation sits inside `@media (prefers-reduced-motion: no-preference)`.
- Line endings: `components/ContactForm.tsx` and `tests/components/ContactForm.test.tsx` are CRLF. Read and write them with `newline=""` and keep CRLF. Other files are LF.
- Commit message ends with `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.
- Verification command for every task: `npx vitest run && npx tsc --noEmit && npx eslint .` must be clean (no failures, no errors, no warnings).
- Browser checks use the dev server `portfolio` (port 3000) via `preview_start`; always reset the viewport with `resize_window` preset `desktop` afterwards.

## Review Focus

1. Phone width 360px: the header must not overflow; links collapse into a Menu button. Pinned in Task 2 (aria-expanded, Escape closes) and the Task 11 browser check.
2. Reduced motion: the Tools strip must stand still and stay scrollable. Pinned in Task 8 (CSS guard test).
3. A tool without a logo file must still appear (its name as text), never a blank gap. Pinned in Task 8.
4. Anchor links must not land under the sticky header. Pinned in Task 11 (every section id has a `scroll-mt-` class).
5. Chat and tab keyboard use must survive the restyle (arrow keys on tabs, Enter on Send, focus ring visible). Pinned by keeping the existing behaviour tests green in Tasks 5 to 7.

---

### Task 1: Tokens and page base

**Files:**
- Modify: `app/globals.css` (replace the `@theme` block, the global `:focus-visible` rule)
- Modify: `app/layout.tsx` (body classes)
- Create: `tests/design/tokens.test.ts`

**Interfaces:**
- Produces: Tailwind colour utilities `bg-paper`, `bg-surface`, `text-ink`, `text-muted`, `border-line`, `text-accent`, `ring-accent`, `text-error`. Removes `bench`, `panel`, `playhead`, `animation`, `video`, `social`, `web`. Later tasks use only the new names.

- [ ] **Step 1: Write the failing test** `tests/design/tokens.test.ts` reading `app/globals.css` as text:
  - `declares exactly the bible colours`: the `@theme` block contains `--color-paper: #ffffff`, `--color-surface: #fafafa`, `--color-ink: #0a0a0a`, `--color-muted: #525252`, `--color-line: #e5e5e5`, `--color-accent: #2563eb`, `--color-error: #b42318`.
  - `has no track colours left`: the file does not contain `--color-animation`, `--color-video`, `--color-social`, `--color-web`, `--color-bench`, `--color-panel`, `--color-playhead`.
  - `focus ring uses the accent`: a `:focus-visible` rule contains `var(--color-accent)`.
- [ ] **Step 2: Run** `npx vitest run tests/design/tokens.test.ts`. Expected: 3 FAIL.
- [ ] **Step 3: Implement.** Rewrite the `@theme` block with the seven tokens. Change `:focus-visible` to a 2px accent outline with 2px offset. In `app/layout.tsx` change body classes to `min-h-screen bg-paper font-sans text-ink`. Leave section CSS (sketches, chat, tools, device) in place for now; later tasks delete it. Classes that referenced removed tokens render nothing until their task restyles them; that is expected.
- [ ] **Step 4: Run** the single test file. Expected: 3 PASS.
- [ ] **Step 5: Commit** `git add app/globals.css app/layout.tsx tests/design/tokens.test.ts` then commit "feat(v2): black and white tokens with one blue accent".

### Task 2: Navigation

**Files:**
- Modify: `components/SiteHeader.tsx`, `content/site.ts` (`nav`)
- Test: `tests/components/SiteHeader.test.tsx` (create)

**Interfaces:**
- Produces: `SiteHeader()` client component. `SITE.nav: { label: string; href: string }[]` = Work `#selected-work`, What I make `#services`, Process `#process`, About `#about`, Contact `#contact`. Section ids must match these hrefs.

- [ ] **Step 1: Write failing tests:**
  - `shows the name as a link home and the five links`: link "Mark Bonilla" has href `#top`; `getByRole("navigation", {name: "Main"})` contains links Work, What I make, Process, About, Contact with those hrefs.
  - `Contact link is the ink button`: its class contains `bg-ink`.
  - `the menu button opens and closes the links on phones`: a button "Menu" has `aria-expanded="false"`; click sets `"true"`; clicking a link or pressing Escape sets it back to `"false"`.
- [ ] **Step 2: Run** the file. Expected: FAIL.
- [ ] **Step 3: Implement** `SiteHeader` as a client component: sticky top bar, `bg-paper`, 1px bottom `line`, `max-w-6xl`, name left, links right from `md` up; below `md` a "Menu" button toggles a full-width list; Escape and link click close it; `id="top"` stays on the header. Update `nav` in `content/site.ts`.
- [ ] **Step 4: Run** the file. Expected: PASS.
- [ ] **Step 5: Commit** "feat(v2): simple sticky navigation with a phone menu".

### Task 3: Hero (replaces the timeline hero)

**Files:**
- Create: `components/Hero.tsx`, `tests/components/Hero.test.tsx`
- Modify: `content/site.ts` (`hero`), `app/page.tsx`
- Delete: `components/HeroTimeline.tsx`, `components/Timeline.tsx`, `components/Monitor.tsx`, `hooks/usePlayhead.ts`, `lib/timeline.ts`, and their tests (`HeroTimeline.test.tsx`, `Timeline.test.tsx`, `Monitor.test.tsx`, `tests/hooks/usePlayhead.test.ts`, `tests/lib/timeline.test.ts`). Delete `.device*` rules from `app/globals.css`. Keep `hooks/usePrefersReducedMotion.ts` only if still imported; otherwise delete it too.

**Interfaces:**
- Produces: `Hero()` server component. `SITE.hero = { headline: string; sub: string; primaryCta: string; secondaryCta: string; status: string }` with defaults "Websites and videos for small businesses.", "I'm Mark Bonilla. I make websites, video edits, social media designs and animated reels, from the first draft to the final files.", "See my work", "Send a message", "Available for work".

- [ ] **Step 1: Write failing tests:** `renders the headline as the only h1`; `has two links: "See my work" to #selected-work and "Send a message" to #contact`; `shows the status line`; `has no timeline or device frame` (no element with `data-testid="timeline"`, no `role="slider"`).
- [ ] **Step 2: Run.** Expected: FAIL (module missing).
- [ ] **Step 3: Implement** `Hero`: centered, `py-24 md:py-36`, h1 in hero-name style, sub in body style centered `max-w-[60ch]`, primary ink button and secondary outline button, status line with a small ink dot. Update `hero` content. In `app/page.tsx` replace `HeroTimeline` with `Hero`. Delete the listed files and rules.
- [ ] **Step 4: Run** full verification command. Expected: clean (deleted tests gone, no dangling imports).
- [ ] **Step 5: Commit** "feat(v2): type-only hero, remove the timeline and device frame".

### Task 4: Selected work and video edits

**Files:**
- Modify: `components/SelectedWork.tsx`, `components/VideoEdits.tsx`, `app/globals.css` (delete `.site-card` hover and card-glide rules)
- Delete: `components/GlideIn.tsx`, `tests/components/GlideIn.test.tsx`
- Test: `tests/components/SelectedWork.test.tsx` (update)

**Interfaces:**
- Consumes: `SITE.work`, `PROJECTS` and `isVideoWork` from `lib/videoWork.ts` (unchanged).
- Produces: section `id="selected-work"` with class `scroll-mt-24`; `VideoEdits` keeps `aria-label="Play {title}"` buttons and the `<dialog>` player behaviour.

- [ ] **Step 1: Update tests first:** drop GlideIn expectations; add `heading and intro are centered` (h2 has `text-center`), `websites render in a two column grid` (container class contains `md:grid-cols-2`), and keep the existing link, sample-label and dialog tests.
- [ ] **Step 2: Run** the file. Expected: the new assertions FAIL.
- [ ] **Step 3: Implement:** centered h2 and intro; cards are plain `border-line` frames with no hover tint, no shadow, thumbnails in full colour; video edits as a row of cards below with the same frame style; remove `GlideIn` usage and file.
- [ ] **Step 4: Run** full verification command. Expected: clean.
- [ ] **Step 5: Commit** "feat(v2): plain, centered selected work".

### Task 5: What I make (tabs, grey sketches)

**Files:**
- Modify: `components/Services.tsx`, `content/tracks.ts` (remove `colorClass`), `app/globals.css` (sketch classes recoloured to `ink` and `line` greys)
- Test: `tests/components/Services.test.tsx` (update)

**Interfaces:**
- Consumes: `SITE.services.items` (`track`, `title`, `body`). `TrackId` stays.
- Produces: tablist with the same roles and ids as today (`service-tab-{track}`, `service-panel`); section `id="services"` with `scroll-mt-24`.

- [ ] **Step 1: Update tests first:** remove assertions about coloured dots; add `tabs are centered above one panel` (tablist has `justify-center`), `the selected tab shows an accent underline` (class contains `border-accent`), `arrow keys still move selection` (keep existing). Add a guard: `no element uses a track colour class` (no `bg-animation`, `bg-video`, `bg-social`, `bg-web` in the container HTML).
- [ ] **Step 2: Run.** Expected: new assertions FAIL.
- [ ] **Step 3: Implement:** horizontal centered tab row (text buttons, selected = ink + 2px accent underline, others muted), single panel in a `surface` card with title and body centered over the sketch; sketches recoloured to greys; remove dots and `colorClass`.
- [ ] **Step 4: Run** full verification command. Expected: clean.
- [ ] **Step 5: Commit** "feat(v2): black and white services tabs".

### Task 6: How a project goes

**Files:**
- Modify: `components/HowIWork.tsx`, `app/globals.css` (chat bubble rules recoloured)
- Test: `tests/components/HowIWork.test.tsx` (update)

**Interfaces:**
- Consumes: `SITE.process.steps` (`ProcessStep`). Unchanged behaviour: `jumpTo`, play, replay, typing dots, `role="log"` named "Sample conversation", group "Chat with Mark Bonilla".
- Produces: section `id="process"` with `scroll-mt-24`.

- [ ] **Step 1: Update tests first:** keep all 11 behaviour tests; add `steps sit in one centered row above the chat` (steps list has `justify-center` and the chat group follows it in document order) and `my bubbles are ink and the client's are bordered white` (class checks `bg-ink` / `border-line bg-white`).
- [ ] **Step 2: Run.** Expected: new assertions FAIL.
- [ ] **Step 3: Implement:** centered h2; steps as a centered row of buttons (number hidden from screen readers as today, current step ink with accent underline); chat window `surface`, 16px radius, `line` border, centered with `max-w-2xl`; header avatar is a plain ink circle with initials (no conic gradient); video card progress bar ink; heart reaction ink.
- [ ] **Step 4: Run** full verification command. Expected: clean.
- [ ] **Step 5: Commit** "feat(v2): black and white project chat".

### Task 7: Who you'll work with

**Files:**
- Modify: `components/About.tsx`, `components/AskMe.tsx`
- Test: `tests/components/AskMe.test.tsx`, `tests/components/Sections.test.tsx` (update)

**Interfaces:**
- Consumes: `SITE.about` (`heading`, `paragraphs`, `ask`), `matchQuestion`. Behaviour unchanged.
- Produces: section `id="about"` with `scroll-mt-24`; the Tools strip is not inside it (Task 8).

- [ ] **Step 1: Update tests first:** keep every AskMe behaviour test; add `About centers its heading and paragraphs` (h2 and paragraphs have `text-center`) and `the chat sits under the text` (the `log` follows the last paragraph in document order). In AskMe add `my bubbles are ink and the visitor's are bordered white` and `the send button is ink`.
- [ ] **Step 2: Run.** Expected: new assertions FAIL.
- [ ] **Step 3: Implement:** About becomes one centered column (`max-w-3xl`), then the chat window centered below (`max-w-2xl`). AskMe: ink and white bubbles, plain ink avatar, status dot in ink, suggestion chips white with `line` border, input with accent focus ring.
- [ ] **Step 4: Run** full verification command. Expected: clean.
- [ ] **Step 5: Commit** "feat(v2): centered about with a black and white ask me chat".

### Task 8: Tools strip (collaborators style)

**Files:**
- Modify: `components/Tools.tsx`, `app/globals.css` (replace all `.tools-*` and `.tool-card` rules), `content/site.ts` (`about.toolsHeading` becomes the label text "Tools I use")
- Test: `tests/components/Sections.test.tsx` (update the tools tests), `tests/design/motion.test.ts` (create)

**Interfaces:**
- Consumes: `SITE.about.tools: { name: string; logo?: string }[]`.
- Produces: `Tools()` server component, section `id="tools"`; `aria-labelledby` list named "Tools I use"; each `li` has an accessible name equal to the tool name; the duplicate loop copy is `aria-hidden`.

- [ ] **Step 1: Write failing tests:**
  - `label above the strip is the tiny spaced label`: element with text "Tools I use" has class containing `uppercase` and `tracking-[0.18em]`; it is not an h2.
  - `one row of logos with no visible names`: every `li` with a logo contains an `img` with `alt` equal to the tool name and no visible text node.
  - `a tool without a logo falls back to its name as text` (render with a tool whose `logo` is undefined via a prop or mocked content; the `li` shows its name).
  - `the loop copy is hidden from screen readers`: a second `ul[aria-hidden="true"]` exists with the same length.
  - `motion.test.ts`: in `app/globals.css`, the `animation:` declaration for the tools track appears only inside an `@media (prefers-reduced-motion: no-preference)` block, and the base `.tools-strip` has `overflow-x: auto`.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement:** label (12px, uppercase, `tracking-[0.18em]`, `muted`, centered); one `max-w-6xl` row; each logo about 28px tall, `grayscale`, `opacity-60`, `hover:opacity-100`, about 120px spacing; edges masked; track animates left about 40s linear, pauses on hover, only under `no-preference`; reduced motion leaves a scrollable row. Delete the spotlight and `.tool-card` rules. Logos without a file render the name in 14px `muted`.
- [ ] **Step 4: Run** full verification command. Expected: clean.
- [ ] **Step 5: Commit** "feat(v2): collaborators-style tools strip".

### Task 9: Contact

**Files:**
- Modify: `components/ContactForm.tsx` (CRLF), `app/globals.css` (delete `.contact-tilt`)
- Test: `tests/components/ContactForm.test.tsx` (CRLF, update)

**Interfaces:**
- Consumes: `SITE.contact`, `lib/contact.ts` validation, `submit` and `fallback` props (unchanged).
- Produces: section `id="contact"` with `scroll-mt-24`.

- [ ] **Step 1: Update tests first:** keep all behaviour tests (validation, submit, fallback, radio chips, copy email, honeypot); add `the form card has no gradient block behind it` (no `.contact-tilt` element) and `selected chip is ink with white text` (class contains `bg-ink` on the checked radio's label span via `peer-checked`).
- [ ] **Step 2: Run.** Expected: new assertions FAIL.
- [ ] **Step 3: Implement:** keep the two-column layout with the two-line headline (line two `muted`); card `surface`, 16px radius, `line` border; chips round, `line` border, selected ink; remove coloured dots and the gradient block; inputs 12px radius with accent focus ring; submit is the ink button without an arrow. Preserve CRLF.
- [ ] **Step 4: Run** full verification command. Expected: clean.
- [ ] **Step 5: Commit** "feat(v2): black and white contact".

### Task 10: Footer and page composition

**Files:**
- Modify: `components/SiteFooter.tsx`, `app/page.tsx`, `app/globals.css` (section divider rule)
- Test: `tests/components/SiteFooter.test.tsx` (update), `tests/components/Page.test.tsx` (create)

**Interfaces:**
- Produces: page order Hero, SelectedWork, Services, HowIWork, About, Tools, ContactForm, then SiteFooter. Dividers: a 1px `line` rule inside the content width between sibling sections (CSS on `main > section + section::before`, left and right inset to match `max-w-5xl`).

- [ ] **Step 1: Write failing tests:**
  - `SiteFooter`: shows the name, a `mailto:` link when an email is given, and the current year; has no "Back to top" link; no link when the email is empty.
  - `Page.test.tsx` renders `<Home />` and asserts the h2 and h1 order by text: "Websites and videos…" (h1), "Selected work", "What I make", "How a project goes", "Who you'll work with", "Tools I use" (label), "Got a project?".
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement:** one-line footer (name, email, year), `border-t border-line`, centered; compose `app/page.tsx` in the order above; section vertical padding `py-24 md:py-36` applied on each section wrapper.
- [ ] **Step 4: Run** full verification command. Expected: clean.
- [ ] **Step 5: Commit** "feat(v2): one-line footer and page order".

### Task 11: Cleanup, guards and visual check

**Files:**
- Modify: `app/globals.css` (delete every rule no component uses), remove unused imports and files found by the checks below
- Create: `tests/design/guard.test.ts`

**Interfaces:**
- Consumes: everything above.

- [ ] **Step 1: Write failing guard tests** scanning `components/**/*.tsx`, `app/**/*.{tsx,css}`:
  - `no old colour classes`: none of `bg-bench`, `bg-panel`, `bg-playhead`, `bg-animation`, `bg-video`, `bg-social`, `bg-web`, `text-playhead`, any class matching the word-boundary pattern `\b(from|via|to)-[a-z]` (so `auto-rows` is not caught), `bg-gradient`, `conic-gradient`, `linear-gradient` appear (the Tools edge mask is a `mask-image`, not a gradient background, and is whitelisted by that exact property).
  - `no shadows`: no `shadow-` class and no `box-shadow` in `app/globals.css`.
  - `every nav target exists`: each `SITE.nav` href has a matching `id` in the rendered page (`render(<Home />)`), and each such section has a class containing `scroll-mt-`.
  - `no uppercase labels except the tools strip`: only one element in the rendered page has class `uppercase`.
- [ ] **Step 2: Run.** Expected: FAIL for whatever is left over from earlier tasks.
- [ ] **Step 3: Implement:** remove leftovers until the guards pass; delete CSS no longer referenced.
- [ ] **Step 4: Run** full verification command and `npx next build`. Expected: all clean, build succeeds.
- [ ] **Step 5: Browser check** with `preview_start` name `portfolio`: at 1280px and 375px scroll the whole page, confirm no sideways scroll (`scrollWidth - innerWidth <= 0` allowing the scrollbar offset), no console errors, nav anchors land below the header, Tools strip moves and pauses on hover, each chat and tab works, focus ring visible on Tab. Take one screenshot per section for the user. Reset viewport to desktop.
- [ ] **Step 6: Commit** "chore(v2): remove leftovers and add design guard tests". Do not push.

---

## Self-review

- **Spec coverage:** colour (Task 1, guards in 11), type and spacing (Tasks 2 to 10, constraints), navigation (2), hero (3), every section in bible order (4 to 9), footer and divider (10), Tools strip copy (8), motion (8, 11), quality floor (11), what stays/removed (3, 4, 9, 11), version plan (branch `v2`). Open decisions (photo, hero sentence, clients, testimonials, real work) use the bible defaults; no task blocks on them.
- **Type consistency:** `SITE.nav`, `SITE.hero`, `SITE.about.toolsHeading`, section ids (`selected-work`, `services`, `process`, `about`, `tools`, `contact`) are defined once and reused in Tasks 2, 10 and 11.
- **Proportion:** tasks list decisions, test names and files; no component bodies are written out.
