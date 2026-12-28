# Case study template on the SDLC: implementation plan

**Goal:** all three case study pages use one template built on seven development phases, with fixed security and SEO
checks and a Pinterest-style video wall.

**Architecture:** phase and check names live once in `lib/caseTemplate.ts`. The content types are keyed by them, so
TypeScript refuses a study with a phase or check missing. `components/CaseStudy.tsx` stays the page and puts smaller
pieces together. The dialog player is shared with the video mosaic.

**Tech stack:** Next.js 16, React 19, Tailwind CSS v4, Vitest. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-28-case-study-sdlc-design.md`

Mark approved the design and told Claude to build it in this session, on his computer only. Nothing is committed or
pushed until he asks.

## Global constraints

- Text of a lead, fact, check note or picture group: one sentence or two short ones, at most 170 characters.
- No new colours, shadows or gradients (`tests/design/guard.test.ts`).
- No sideways page scroll from 360px up. Things you tap are at least 44px tall.
- Nothing moves by itself with reduced motion or saved data.
- Every fact comes from the project's files or a check that was run.

## Review focus

1. A study with no tall video: the public page shows no wall and no empty box.
2. A study with no scores: the scores row is left out, with no zeros.
3. A phone held sideways: the two-row header must not cover the page, so it stops being sticky.
4. Opening a wall video by keyboard, then Escape: focus goes back to the tile.
5. A link to `#security` or `#seo`: the heading lands below the sticky header.

## Tasks

- [ ] **1. Names and types.** Create `lib/caseTemplate.ts` (`PHASES`, `SECURITY_CHECKS`, `SEO_CHECKS`,
  `CHECK_STATUSES`). In `content/types.ts` replace `CaseChapter` with `Check`, `CaseGroup`, `Clip`, `WallPicture`,
  `CaseWall`, `CasePhases`, `CaseScores`.
- [ ] **2. Tests first.** Rewrite `tests/components/CaseStudy.test.tsx` for the template and the review focus above.
  Run it and see it fail.
- [ ] **3. Content.** Move all 29 pictures and their words into phases in the three `content/case-*.ts` files. Add the
  wall, checks and facts from the approved preview.
- [ ] **4. Shared player.** Move the dialog out of `components/VideoEdits.tsx` into `components/VideoPlayer.tsx`
  (`{ title, wide, onClose, children }`). Its existing tests must pass unchanged.
- [ ] **5. Template.** Create `CasePhases`, `CaseShot`, `CheckList`, `PhaseNav`, `VideoWall` and `WallClip`. Each
  `app/work/*/page.tsx` loads its own two fonts with `next/font` and passes them in.
- [ ] **6. Scores.** Run Lighthouse on a local production build of each site and store the numbers with their date.
- [ ] **7. Rules and guide.** Update `BIBLE.md` section 10, `HOW-TO-ADD-WORK.md` and `CHANGELOG.md`.
- [ ] **8. Verify.** Tests, lint, types and production build; then look at the pages at 1280, 375 and sideways phone.
