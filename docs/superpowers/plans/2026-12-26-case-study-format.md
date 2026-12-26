# Case study format Implementation Plan

> **For agentic workers:** Execute task by task with TDD (test first, watch it fail, then implement).

**Goal:** Every case study opens with a demo reel (PC and phone) beside a fixed spec sheet (layout A), then an optional story.

**Architecture:** `CaseStudyContent` gets `spec` (replaces `facts`) and optional `reel`. A shared `ReelFrames` component draws the PC frame with the phone in its corner (or a placeholder) and is used by the Selected work card and the case study. A `SpecSheet` component renders the rows.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind v4, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-26-case-study-format-design.md`

## Global Constraints

- Black and white, one accent `#2563eb`, Poppins. No shadow, gradient or uppercase anywhere in `components/` or `app/` (guard tests).
- Inline hex colours only for the project swatches (a test enforces it).
- Preserve line endings (`git ls-files --eol`): `content/types.ts` and `components/SelectedWork.tsx` are CRLF; the rest LF.
- Only fill `madeWith` and `skills` with what Mark confirmed. Malolos `madeWith` is "Claude Opus 5.6"; `skills` stays empty.
- Never commit or push unless Mark asks. Do not stage `.agent-office.json` or `.claude/agents/`.

## Review Focus

- A study with no `reel` shows the placeholder, never an empty box.
- A study with no `skills`, `madeWith`, `fonts` or `colors` leaves that row out (no empty labels).
- The phone frame stays hidden below `md`; the page never scrolls sideways on a phone.
- Swatches are not conveyed by colour alone: each shows its name and hex as text.
- The existing "Status" lookup (`dt` then `dd`) keeps working for Faith store.

---

### Task 1: Spec data and SpecSheet

**Files:** Modify `content/types.ts`; Create `components/SpecSheet.tsx`; Test `tests/components/SpecSheet.test.tsx`.

**Interfaces:**
- Produces: `CaseSpec` type, `SpecSheet({ spec: CaseSpec, code?: string })`.

- [ ] Write tests: rows appear with labels Objective, Role, Timeline, Status, Stack; Fonts lists each `role: name`; Colors lists each name and hex as text with one swatch each (`[data-swatch]`); `madeWith` and `skills` rows appear only when given; the GitHub link appears only with `code`; swatch is the only element with an inline `background-color`.
- [ ] Run, watch fail.
- [ ] Implement `CaseSpec = { objective; role; timeline; status; stack: string[]; fonts?: {role;name}[]; colors?: {name;hex}[]; madeWith?: string; skills?: string[] }` in `content/types.ts` (CRLF) and `SpecSheet` as a `<dl>` with `dt` and `dd` rows.
- [ ] Run, pass.

### Task 2: ReelFrames

**Files:** Create `components/ReelFrames.tsx`; Modify `components/SelectedWork.tsx`; Test `tests/components/ReelFrames.test.tsx`.

**Interfaces:**
- Produces: `ReelFrames({ reel?: Reel; label?: string })` where `Reel = { src; poster; phone?: { src; poster } }` (the type already on `media.reel`; export it from `content/types.ts`).

- [ ] Write tests: with a reel, the desktop video comes first, the phone video sits in a `hidden md:block absolute` frame inside the same `relative` box; without a reel there is no `<video>` and the text "Demo reel coming soon" shows in both the PC frame and the phone frame; the placeholder carries `role="img"` with an aria-label.
- [ ] Run, watch fail.
- [ ] Implement `ReelFrames`; use it in the `SelectedWork` reel card (card behaviour and tests unchanged).
- [ ] Run all, pass.

### Task 3: CaseStudy layout A and content

**Files:** Modify `components/CaseStudy.tsx`, `content/types.ts`, `content/case-discover-malolos.ts`, `content/case-faith-store.ts`, `tests/components/CaseStudy.test.tsx`, `BIBLE.md`, `CHANGELOG.md`.

- [ ] Update tests first: each study shows the spec sheet next to the reel on `md`+ (`md:grid-cols-[...]`), the reel frame appears before the spec in the DOM, the placeholder shows for a study without a reel, hex values in `spec.colors` match `/^#[0-9a-f]{6}$/i`, Faith store "Status" still reads via `dt`/`dd`.
- [ ] Run, watch fail.
- [ ] Implement: `CaseStudyContent` gets `spec: CaseSpec`, `reel?: Reel`, loses `facts`; `chapters` stays. Header: title and summary, then a two-column grid (`md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]`) with `ReelFrames` and `SpecSheet`; cover image moves into the story as the first image only if no reel (keep cover required, shown under the grid).
- [ ] Migrate Malolos (objective, role, timeline, status, fonts Playfair Display and Inter, colours `#17363a #e8b84f #faf7f0 #252a2b`, stack, `madeWith` "Claude Opus 5.6", `reel` from the Selected work reel files) and Faith store (existing facts mapped to spec; colours and fonts only if found in its project files).
- [ ] Docs: BIBLE case study paragraph, CHANGELOG "Unreleased".
- [ ] Run vitest, `tsc --noEmit`, `eslint .`; check at 1280px and 375px in the browser.
