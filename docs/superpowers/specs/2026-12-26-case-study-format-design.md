# Case study format: design

Status: approved by Mark in chat (layout A, 26 Dec 2026).

## Intent

Every case study should answer the same questions in the same place, so a client on a laptop sees the work
and the facts in one screen, and adding a project means filling in fields, not designing a page.

## Goals

- One fixed "spec" block per case study: objective, role, timeline, status, fonts, colours, stack, the AI model
  it was made with, skills used, links.
- A demo reel at the top: PC (16:9) with the phone (9:16) in its corner, the same frames as the Selected work card.
- A clear placeholder when a project has no reel yet, on both the PC and phone frames.
- The existing step-by-step story stays, but becomes optional.

## Non-goals

- No new visual language. Same black and white page, one blue accent, Poppins, no shadows or gradients.
- No sound or controls on the reel in this change (the full demo with sound is a later step).
- Not rewriting the Malolos or Faith store stories.

## Layout (A)

```
Title + one-line summary
+---------------------------+  Objective
| Demo reel 16:9 (+ phone)  |  Role, Timeline, Status
|                           |  Fonts, Colours (swatches)
+---------------------------+  Stack, Made with, Skills, Links
Story, step by step (optional)
```

On wide screens the reel is the left column (about 60%) and the spec sheet the right. Below `md` they stack:
reel first, then the spec sheet. The phone frame is hidden below `md`, as on the card.

## Data

`CaseStudyContent` gains a `spec` object and an optional `reel`; `facts` is replaced by `spec`:

- `spec.objective: string`, `spec.role`, `spec.timeline`, `spec.status`
- `spec.fonts: { role: string; name: string }[]` (heading, body, others)
- `spec.colors: { name: string; hex: string }[]` (hex is validated by a test)
- `spec.stack: string[]`
- `spec.madeWith?: string` (the AI model, only what the owner confirms)
- `spec.skills?: string[]` (only what the owner confirms; the row is left out when empty)
- `reel?: { src; poster; phone?: { src; poster } }` (same shape as the card's reel)
- `chapters` stays; a study may have none.

## Approaches considered

- A: reel left, spec right (chosen: video and facts in one laptop screen).
- B: full-width reel with spec cards underneath (more dramatic, needs scrolling for facts).
- C: spec first, reel after (reads like a document, weakest first impression).

## Decisions and calls

- Colour swatches take their colour from content data; this is project data, not site styling. A test limits
  inline hex colours to the swatch component.
- The placeholder says "Demo reel coming soon" and uses the browser-bar and phone frames, no video requested.
- `madeWith` for Discover Malolos is "Claude Opus 5.6", as Mark stated. `skills` is left empty until Mark lists them.
- Colours for Discover Malolos come from the project's own `globals.css`: teal `#17363a`, gold `#e8b84f`,
  cream `#faf7f0`, charcoal `#252a2b`.
