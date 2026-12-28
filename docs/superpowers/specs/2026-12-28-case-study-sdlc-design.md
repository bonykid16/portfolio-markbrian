# Case study template on the software development life cycle: design

Status: approved by Mark in chat (28 Dec 2026). Preview: `docs/previews/case-study-sdlc.html` (throwaway, not in git).

## Intent

Every website in Selected work tells its story the same way, following the software development life cycle, so a
client sees a complete process and not only screenshots. Security and SEO work is shown for each site. The facts
Mark already shows (objective, role, status, fonts, colours, stack) stay where they are.

## Page, top to bottom

1. Title and summary. Unchanged.
2. Demo reel beside the spec sheet. Unchanged.
3. **See it in action**: the Pinterest-style wall (below).
4. Seven phases, always these, in this order, each with a heading, one sentence and three facts:

| Phase | Facts | Also holds |
|---|---|---|
| 1. Plan | Problem, Built for, Left out on purpose | |
| 2. Requirements | Must do, Rules, Limits | picture groups |
| 3. Design | none | type samples in the project's own fonts, large swatches, picture groups |
| 4. Build | Pages, Data, The hard part | picture groups |
| 5. Test and security | Automated tests, Accessibility, Phones | six security checks, phone screenshots |
| 6. Launch and SEO | Hosting, Code, Before launch | six SEO checks, Lighthouse scores |
| 7. Maintain | Version control, Backups, Next | |

The phases are links in a second row of the sticky header; the current one is marked. On phones the row scrolls
sideways. "See it in action" is not a phase, so it has no number and is not in that row.

**Security checks:** input checked, spam and abuse limits, sign-in and access, keys and secrets, browser protection,
package flaws. **SEO checks:** titles and descriptions, link previews, sitemap and robots, search result data, one
address per page, pictures and speed. Each has a status (Done, Part done, Next, Not needed) and one sentence. The
status is always written out; the black dot beside it is decoration.

## The video wall

Five pins of different heights that end on one line: a tall 9:16 video in the middle, a wide 16:9 video at the lower
right, and three pictures around them. On phones it becomes two columns with the tall video first.

- The tall video is Mark's advertisement or demo reel. It plays silently while on screen; pressing it opens the
  existing player with sound and controls. The wide video works the same way.
- With reduced motion or saved data nothing plays by itself: the poster shows with its play button.
- A missing tall video hides the whole section on the public site. A missing wide video is replaced by a picture.
  Visitors never see an empty box. While developing (`npm run dev`) the empty tall slot shows with its size.
- Files go in `public/work/web/` as MP4 with a JPG poster, like the reels.

## Data

`CaseStudyContent` keeps `title`, `summary`, `spec`, `reel` and `code`. `chapters` is replaced by:

- `wall?: { tall?: Clip; wide: Clip | WallPicture; pictures }`: always three pictures, and `wide` is a picture until
  there is a second video, so TypeScript never lets a pin be empty.
- `phases`: one object with a fixed key for each phase, so TypeScript refuses a case study with a phase missing.
- `security` (in the test phase) and `seo` (in the launch phase): one object each, with a fixed key for every check and `{ status, note }` as its value.
- `phases.launch.scores?`: the four Lighthouse numbers and the date measured. The row is left out until they are measured.

Check names and phase names live in `lib/caseTemplate.ts`, never in a content file, so projects cannot drift apart.

## Rules

- Nothing is invented. Every claim comes from the project's files, tests or a check that was run, and dated numbers
  keep their date. Gaps say Next.
- Short: one sentence of at most 170 characters for a phase, a fact, a check or a picture group.
- A public page never explains how to use an open weakness.
- All 29 pictures now in the chapters are kept, moved to the phase they belong to.
- No new colours, shadows or gradients. BIBLE section 10 (five chapters at most, no lists) is rewritten to match.

## Approaches considered

- **One page with seven phases (chosen).** Everything can be skimmed and linked to. The page gets longer.
- **Tabs, one phase at a time.** Shorter, but most visitors would only ever see the first tab.
- **The old page with an SDLC summary added.** Least work, but the process stays a footnote and pages keep differing.

## Not in this change

- Adding security headers or tests to Discover Malolos, or Git to EarthBloom.
- Making the advertisement videos themselves.
- Case studies for video edits.

## Calls made here, open to correction

- The wall sits right after the facts, so the video is seen before the reading starts.
- "Problem" and "Built for" were worded from the project files and need Mark's eye.
- Lighthouse is run on a local production build of each site, and the page says so.
- The type samples load only on the case study that uses them, served from the site itself.

## Done when

- All three pages use the template, with the same phases and checks in the same order, proven by tests.
- No sideways scroll from 360px up, all tests pass, and the production build works.
- `HOW-TO-ADD-WORK.md` explains in Tagalog how to add a case study and where the videos go.
