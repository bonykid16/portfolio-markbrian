# Changelog

What changed in each version of the portfolio. The newest version is first. Each version is a git tag
(`git checkout v2.1` shows the site exactly as it was then), and `backup/v2` on GitHub always holds the latest work.

How to add a version: commit the work, write a section here (date, what changed, what was removed, anything
to know), then tag it, for example `git tag -a v2.2 -m "v2.2: short summary"` and `git push origin v2.2`.
Only `git push origin v2` publishes the live site.

## v2.3 (2026-12-25)

Tag `v2.3`, commit `f7eead4`.

### Changed
- The "Send a message" card has one soft, wide shadow (`0 16px 40px -12px`, `ink` at 12%) so the form lifts a
  little above the page. It is the fifth deliberate exception in `BIBLE.md`; the guard test allows exactly this
  class, in the contact form only.

## v2.2 (2026-12-25)

Tag `v2.2`, commit `1566686`.

### Added
- **Sand scroll in "Selected work"**: on a desktop with a mouse, each block (heading and intro, website cards,
  video tiles) dissolves into drifting black grains below a line near the bottom of the screen and condenses back
  as you scroll up past it. One fixed canvas, only `opacity` moves on the page blocks, links stay clickable.
  (`components/SandReveal.tsx`, `lib/sandScroll.ts`, `lib/sandAvailable.ts`.) It replaces the soft rise in that
  section only. Inspired by the "Particle Scroll" demo on canvasui.dev, written from scratch because that demo
  needs an experimental browser feature (HTML-in-Canvas) that most visitors do not have.
- Tests for the effect and a `BIBLE.md` entry (fourth exception).

### Good to know
- Not shown on phones, tablets or touch screens, with reduced motion, with saved data or in forced colours;
  those visitors keep the soft rise.
- The grains gather over each block's box. They are not the page's own pixels.

## v2.1 (2026-12-25)

Tag `v2.1`, commit `a20bbae`.

### Added
- **Drifting-letters background** behind the whole home page: 90 grey letters that drift down and link to each
  other with thin lines. Letters near the mouse turn blue and link to it. A light version runs on phones and
  touch screens, and nothing is drawn with reduced motion or saveData. (`components/ParticleDrift.tsx`,
  `lib/particleDrift.ts`; adapted from ThreeUI Community, MIT, credit kept in the code.)
- **Footer switch** "Moving background" to turn the background off and on. The choice is remembered.
  (`components/BackgroundSwitch.tsx`)
- **Steel scanner for "What I make"**: a brushed-steel device with a dot-matrix screen, a dial that turns to the
  chosen service, four keys (the four services) and one blue scan line that pauses when off screen. On phones the
  screen comes first, with the dial and keys below. (`components/Services.tsx`, `app/scanner.css`)
- **Three button hover moves**, flat and transform-only (`app/buttons.css`):
  - rolling label on the main ink buttons (hero "See my work", header "Contact", the contact form, "Play conversation");
  - ink fill that grows from the pointer on the white hero button and the case study "View the code" link;
  - pressed key for the chat "Send" button.
  With reduced motion the buttons only change colour.
- `BIBLE.md` documents the background, the scanner (third exception: gradients and soft shadows only in
  `app/scanner.css`) and the button moves. New tests guard each of them.

### Changed
- Background streaks: the blue streaks that rose behind the letters were removed because they were distracting
  (first cut from 25 to 4, then removed). Letters and links stay.
- The main ink buttons no longer darken on hover; the rolling label is the hover.

### Removed
- The small decorative cats (still in history: commits `704d384` and `59f01e1`).

### Good to know
- The background and scanner are drawn on the client only, so the first paint is plain white until the browser is idle.
- Not tested on a real phone yet; phone weight was measured by simulation.
- Not yet pushed to `v2`, so the live site does not have this version until `v2` is pushed.

## v2.0 (2026-12-24)

Tag `v2.0`, commit `31a9280`. The full v2 rebuild, from `83b7cc8` (2026-12-17) to the Faith store case study.

- Black-and-white design with one blue accent, centered Poppins headline, sticky navigation with a phone menu
  (rules in `BIBLE.md`).
- Hero with a rotating word (Websites, Videos, Reels, Posts, Ads), with footage showing through the letters.
- Selected work: website cards with browser frames, a frameless video mosaic with phone frames, sample tags.
- What I make as tabs with small looping sketches; How a project goes as a sample chat player; About with the
  Ask me chat (type a question); Tools strip; simple contact card.
- Soft rise on scroll, green online status dot, one-line footer.
- Case study pages for Discover Malolos and the Faith store.
- Design guard tests, deployment to Vercel from branch `v2`.
