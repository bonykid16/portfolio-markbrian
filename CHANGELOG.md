# Changelog

What changed in each version of the portfolio. The newest version is first. Each version is a git tag
(`git checkout v2.1` shows the site exactly as it was then), and `backup/v2` on GitHub always holds the latest work.

How to add a version: commit the work, write a section here (date, what changed, what was removed, anything
to know), then tag it, for example `git tag -a v2.2 -m "v2.2: short summary"` and `git push origin v2.2`.
Only `git push origin v2` publishes the live site.

## Unreleased (after v2.3)

Not tagged yet.

### Added
- **Every case study follows the software development life cycle.** One template for all three websites: the reel and
  the facts as before, then seven phases (Plan, Requirements, Design, Build, Test and security, Launch and SEO,
  Maintain). Each has the same rows, with six security checks and six SEO checks that say Done, Part done, Next or Not
  needed, and the Google Lighthouse scores of each site. The fonts and colours also show large in the Design phase. All
  29 pictures of the old chapters are kept, in the phase they belong to. The names are in `lib/caseTemplate.ts`.
- **"See it in action", a Pinterest-style wall with room for a video advertisement.** Malolos and EarthBloom show
  their phone reels there for now. Faith store has no upright video on the site yet, so visitors do not see its wall.
- **EarthBloom is in Selected work, with a case study.** A reel card like the Malolos one (39 seconds, silent;
  5.3 MB for PC, 3.0 MB for phone) with a swipe row of the phone reel and five screenshots on phones, and a page at
  `/work/earthbloom` with five chapters. It sits after Discover Malolos. The charity is fictional and the site is
  not hosted; the page says both. `made with` and `skills` are left out until Mark confirms them. The pictures and
  the full-quality reel come from `D:\AI Website\Earthbloom\portfolio`.

### Fixed
- **The home page is no longer wider than the phone.** The hidden screen reader words in the website cards escaped
  the swipe row and stretched the page (390px to 478px, more with every card added). The row is now `relative`, so it
  clips them. Check for this with `documentElement.scrollWidth` against `clientWidth`: on phones `innerWidth` grows too.

### Changed
- **Video edits are big and play by themselves.** The small mosaic was mostly grey samples that played nothing. Now the
  wide video takes the whole row and the tall ones sit side by side, each playing silently while it is on screen (on
  phones too), with "Play with sound" on it and its length underneath. The shorts have their sound back: the copies on
  the site had none. "This is Malolos" (20 seconds, from `discover-malolos-hype-16x9.mp4`) takes the place of the two
  samples. Hover previews are gone; a video no longer needs a mouse to move.
- **The demo reels are sharp and smooth.** The first copies were squeezed to 720p, 30 frames and under 1.2 Mbps, so
  they looked soft, broke into blocks when the page scrolled and stuttered. New copies from the originals: 1920x1080
  for PC, 1080x1920 for phones (EarthBloom's is 720x1280, the size of its original), and 60 frames a second where the
  original has 60. EarthBloom's originals are 30. The corner of the PC reel has its own light copy
  (`...-phone-small.mp4`, 360x640), so two heavy videos never play at once. A test checks the size of every reel.
- **On phones the websites stack one under the other and play the phone demo reel.** The sideways swipe row looked
  like the page was too wide, so it is gone, and so is the swipe row of screenshots inside the window
  (`PhoneSlides`; the screenshots stay in the case studies). Each window now plays the tall 9:16 reel at full width,
  and the case studies do the same on phones. This replaces the swipe row entries below.
- **Faith store has its phone reel.** 50 seconds, silent, 540x960, 2.4 MB, from
  `D:\AI Website\Ecommerce\docs\showcase\faith-store-walkthrough-mobile.mp4` (16 MB, left untouched).
- **The websites sit in a charcoal browser window.** A dark window with the Mac dots, one tab with the site's name,
  back, forward and reload, the address, and a thin charcoal edge around the site, in place of the light bar. On
  phones the swipe row keeps a light background inside the window.
- **"View case study" is a real button, on its own under the window.** The card around each website is gone,
  and so are the label, title and description under the samples (the name is on the tab). The link is now the site's primary button (ink, the label rolls on hover) and "Live website" the secondary one. There is more
  room between one website and the next (64px), so each button clearly belongs to the window above it.
- **Faith store has a walkthrough reel (PC only for now).** The Selected work card is now a reel card like
  Malolos and EarthBloom, and the case study shows the video instead of the "coming soon" placeholder. 50 seconds,
  silent, 1280x720, 2.7 MB, from `D:\AI Website\Ecommerce\docs\showcase\faith-store-walkthrough.mp4`
  (1920x1080, 17 MB, left untouched). There is no phone corner and no swipe row yet: when the phone version is
  ready, add `phone` and `slides` to its `reel` in `content/projects.ts` and `content/case-faith-store.ts`.
- **Discover Malolos has the new walkthrough reel.** The card and the case study now play the 78-second
  walkthrough instead of the short reel: 1280x720 for PC (7.0 MB) and 540x960 for phone (5.0 MB), silent, taken from
  the 1920x1080 and 1080x1920 originals in `D:\AI Website\Malolos website\demo\reel` (108 MB and 65 MB, which are
  far too heavy for a web page and are left untouched). Same layout as EarthBloom. The old reel files are removed.
  The reel size limit in the test is now 8 MB because the walkthrough is twice as long as the other reels.
- **On phones, the Malolos card is a swipe row.** The card takes the whole row and shows the 9:16 phone reel
  first, then five phone screenshots (home, bell tower, nave, Casa Real in 3D, map), snapping to the centre
  with dots under it. Nothing slides by itself. Only the first slide loads at once; the rest load as they come
  near. The PC reel with the phone in its corner stays for wide screens (768px and up). Checked for sideways
  page scrolling at 320, 360, 375, 390, 414, 600, 767, 768 and 1024px: none. A swipe inside it does not carry on
  into the row of cards (it stops at its ends; swipe from the bar or the link to move on).
- **Replaced pictures show up within a minute.** `images.minimumCacheTTL` is 60 seconds (the default is four
  hours), because new screenshots under the same file name kept showing the old picture.
- **Discover Malolos now shows its new design.** The screenshots are replaced with the ones in
  `D:\AI Website\Malolos website\demo\screenshots` (same file names for the direct replacements: the home hero,
  credits, map, explore, food and phone hero, plus the card's desktop and phone screenshots). The 3D bell tower,
  nave, Casa Real, cathedral and the book of old photographs are new files. The chapters that described the old
  design are rewritten ("A 3D walk through the plaza", "3D landmarks and old photographs", "On phones"), as are
  the captions, alt text and the project description. A test now checks that each jpg is the size its content
  says, and that nothing mentions the old parallax, then-and-now or layered design. The old pictures that are
  no longer used (sky and church layers, then-and-now, mosaic, people, culture, phone-next) are still in the folder.
- **Chapter text no longer rises on scroll** in case studies, and chapter headings are smaller with balanced
  wrapping, so a title is one line and a last word never drops alone to the next line.
- **Case studies are shorter again.** The old static front-page picture under the reel is gone (the `cover`
  field is removed), each study has five chapters at most (Discover Malolos 7 to 5, Faith store 9 to 5; the
  concept, pages, database, checkout and safety chapters are cut, and the Malolos sections show two pictures),
  and the spec sheet is compact: Role and Status, and Fonts and Made with, sit two to a line. The Malolos page
  went from about 8,700px tall to about 5,200px. The old content is still in git history.
- **Case studies are short and visual.** Timeline is gone from the spec sheet. Every chapter is now a heading,
  one short sentence and its pictures; the brief, planning, motion, checks, deployment and "what's next" text
  chapters are removed, along with the bullet lists and dates. Discover Malolos went from 12 chapters to 7 and
  Faith store from 11 to 9. Tests enforce one sentence of at most 170 characters, no dates or bullets, and at
  least one picture per chapter. The old long text is still in git history.
- **One format for every case study.** The top of each case study page is now the demo reel (PC with the phone in
  its corner) on the left, and a fixed spec sheet on the right: objective, role, timeline, status, fonts, colours
  (swatches with name and hex), stack, made with and skills, plus the code link. On wide screens the reel stays in
  view while the spec is read; on phones the reel comes first. A project with no reel shows a "Demo reel coming
  soon" placeholder in both frames. The step-by-step story is unchanged and optional. Discover Malolos and Faith
  store are migrated; Malolos says "Claude Opus 5.6" and its real palette, and its skills row is empty until Mark
  lists them. Design and plan: `docs/superpowers/specs` and `docs/superpowers/plans`.
- **The browser bar is back on the Malolos reel card**, above the video, and the three dots on every website
  card are now the Mac window colours (red, yellow, green). It is the fifth deliberate exception in `BIBLE.md`.
  The bar is one component now (`components/BrowserBar.tsx`) used by both kinds of card. The address on a real
  project that is not online yet says "Not hosted" instead of the sample address "your-business.com".
- **The Discover Malolos card in "Selected work" is its demo reel.** The card now takes both columns and shows
  the 16:9 reel (29 seconds, silent, looping) with only the "View case study" link under it: no title, summary,
  tags or year on screen (the title stays for screen readers). It plays while it is on screen and stays on its
  poster with reduced motion or saved data. The file is a 4.5 MB 1280x720 copy of the 33 MB original in
  `D:\AI Website\Malolos website\demo\reel`. A site gets this with `media.reel` in `content/projects.ts`;
  sites without a reel keep the picture card.
  On wide screens the tall 9:16 version (1.4 MB, 360x640) sits in the corner of the reel inside a small black
  phone frame; on phones it is hidden, so only the desktop reel loads.
- **The Animated reels key plays the Fresca Cola ad on the scanner's screen**, edge to edge, instead of the small
  phone sketch. The title and description on that screen are hidden from the eye (kept for screen readers) and
  the "Now showing" readout and corners turn white. It is a muted, looping 960x540 copy without sound
  (`fresca-cola-screen.mp4`, 3.3 MB). It plays only while the scanner is on screen and that key is selected,
  and stays on its poster with reduced motion or saved data. The other three keys are unchanged.
- **The scanner in "What I make" is black metal and a small 3D model.** Brushed black aluminium with a thick
  edge, black screws, a knurled black dial and dark keys; the screen stays paper-white so the text and sketches
  keep their contrast. With a mouse on a screen 768px wide or more, it turns up to 5 degrees toward the pointer
  (perspective, transform only) and the screen, dial and keys sit in front of the body so they shift as it turns.
  Phones, touch screens and reduced motion get it flat. (`app/scanner.css`, `components/Services.tsx`.)

### Removed
- **The sand scroll in "Selected work".** That section is back to the soft rise everyone else gets. The files
  `SandReveal.tsx`, `sandScroll.ts` and `sandAvailable.ts`, their tests and the fourth exception in `BIBLE.md`
  are gone. It is still in version `v2.2` if it is ever wanted again (`git checkout v2.2`).
- The contact card shadow is now the fourth deliberate exception in `BIBLE.md` (it was the fifth).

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
