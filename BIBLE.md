# Design bible: portfolio v2

Read this before touching any page. Every visual decision for v2 is here. If a page needs something this file does not cover, add it here first.

Reference studied: https://12valor.vercel.app/ (looked at in December 2026). We borrow its restraint, not its pages.

---

## 1. The feeling

A quiet page. White space, black type, one small blue detail. Almost nothing is decorated, so the work (videos, websites, pubmats) is the only thing with colour. Headings are big and sit in the middle. A client should understand who Mark is and what he makes in five seconds, and then be able to message him.

Three words to check against: **quiet, centered, confident.**

## 2. What we take from 12valor and what we do not

Take:
- Black on white, with colour coming only from the work itself.
- Very large, tight, heavy headings, centered.
- Plenty of empty space between sections. Hairline dividers instead of boxes.
- The "Trusted by clients & collaborators" strip: one slim row of logos, slowly moving, with a tiny spaced label above. Our Tools section copies this almost exactly.
- The contact layout: big two-tone headline on the left, a rounded form card on the right.
- Testimonial style cards, only if Mark has real ones (see section 12).

Do not copy:
- The hero with a photo and outlined letters around it.
- The coloured "Tech stack" bands (purple, blue, yellow, green).
- The GitHub activity block, the hardware section, the floating pill navigation with a clock.
- Any of its words, projects, logos or photos.

## 3. Colour

Almost none. Every colour has one job.

| Token | Value | Used for |
|---|---|---|
| `paper` | `#ffffff` | Page background |
| `surface` | `#fafafa` | Cards, chat window, form card, quiet panels |
| `ink` | `#0a0a0a` | Headings, body text, primary buttons, my chat bubbles |
| `muted` | `#525252` | Secondary text, captions, the grey second line of a headline (contrast 7.8:1 on white) |
| `line` | `#e5e5e5` | Borders and hairline dividers |
| `accent` | `#2563eb` | Focus rings, text links, the selected tab marker, the cursor in the chat box. Nothing else. (contrast 5.2:1 on white) |
| `error` | `#b42318` | Form errors only |
| `online` | `#22c55e` | The one exception colour: the green "online" status dot (hero "Available for work", chat headers). Never text, buttons or backgrounds. |

Rules:
- The four track colours (yellow, purple, pink, teal) are **removed**. Services, chips and tabs are black, white and grey.
- No gradients, no tinted shadows, no coloured backgrounds, no dark mode in v2. (The one soft shadow is on the contact card, see section 3.)
- **One deliberate exception to black and white:** in the hero, footage plays inside the letters of all five rotating words (Websites: https://www.pexels.com/video/colorful-code-on-dark-background-34268861/ , Posts: https://www.pexels.com/video/close-up-on-man-scrolling-pictures-on-phone-10374917/ ). "for small businesses." stays solid ink. The clips are under the Pexels licence: [Videos](https://www.pexels.com/video/advanced-video-editing-timeline-close-up-34386509/), [Reels](https://www.pexels.com/video/stunning-aerial-timelapse-of-city-lights-at-night-33637800/), [Ads](https://www.pexels.com/video/mixture-of-liquid-ink-in-a-water-10223669/). With reduced motion, in print and with forced colours the words are static, plain ink.
- Tool logos are shown in greyscale (`filter: grayscale(1)`), lightly faded, and go to full strength on hover. Work thumbnails keep their real colours.
- **The page background (second deliberate exception):** a faint field of drifting letters and thin grey-blue lines (blue only near the pointer), fixed behind the whole home page (`components/ParticleDrift.tsx`, drawn by `lib/particleDrift.ts`). It is drawn on a canvas, never as a CSS background, gradient or pattern, it stays under everything at 60% opacity, and the opaque cards and header cover it. Case study pages do not have it. The blue is the `accent` and the greys are soft ink; it is never used for buttons or text.
- **The scanner (third deliberate exception):** "What I make" is a black-metal scanner: brushed black aluminium with a thick edge, a paper-white dot-matrix screen (so the text and sketches keep their contrast), a knurled dial and four keys. With a mouse, motion allowed and a screen at least 768px wide it is a small 3D model: it turns up to 5 degrees toward the pointer, seen in perspective, and the screen, dial and keys sit proud of the body so they shift against it as it turns. On phones, touch screens and with reduced motion it is flat. It is the only place gradients and soft shadows are allowed, and only inside `app/scanner.css` (the guard tests skip that one file and `tests/design/scanner.test.ts` guards it instead). Inside the scanner there is still no blur, filter, blend mode or image, and the one colour is the accent blue (scan line, dial pointer, the lit dot on the pressed key).
- **The contact card shadow (fourth deliberate exception):** the "Send a message" card in the contact section has one soft shadow: `shadow-[0_16px_40px_-12px_rgba(10,10,10,0.12)]`, wide, low and `ink` at 12%, never tinted. It makes the form the lifted thing in that section. It is the only shadow outside the scanner and the flat dots of the sketches; `tests/design/guard.test.ts` allows exactly this class, in `components/ContactForm.tsx` only.
- **The window dots (fifth deliberate exception):** the three dots in the browser bar on each website card in Selected work are the Mac window colours: `#ff5f57` (close), `#febc2e` (minimise), `#28c840` (zoom). They are small decoration (`aria-hidden`), set on `.bar-dot` in `app/globals.css` and nowhere else; `tests/design/browserbar.test.ts` guards both.
- **The browser window (sixth deliberate exception):** each website in Selected work sits in a charcoal browser window (`BrowserWindow` in `components/BrowserBar.tsx`): the dots, one open tab with the site's name, back, forward and reload, the address, and a 4px charcoal edge around the site. Three neutral greys, `chrome` `#1c1c1e`, `chrome-bar` `#2f2f32` and `chrome-text` `#d4d4d4`, used only there (`tests/design/browserbar.test.ts`). Flat: no gradient, no shadow.
- Accent is never used for large areas or for buttons.
- `online` is for those status dots only. The accent rule above is unchanged, and no other green appears anywhere.

## 4. Type

One family: **Poppins** (already loaded). Heavy, tight headings; calm body.

| Role | Size | Weight | Tracking | Line height |
|---|---|---|---|---|
| Hero name | `clamp(3rem, 9vw, 6.5rem)` | 700 | -0.05em | 0.95 |
| Section heading (h2) | `clamp(2.25rem, 5vw, 3.75rem)` | 600 | -0.04em | 1.05 |
| Card title (h3) | 1.5rem | 600 | -0.02em | 1.2 |
| Body | 1.0625rem (17px) | 400 | 0 | 1.65 |
| Small | 0.875rem (14px) | 400 to 500 | 0 | 1.5 |
| Strip label | 1rem (16px), 1.125rem (18px) from `md` | 500 | +0.18em, uppercase | 1 |

Rules:
- The uppercase spaced label is used in **one place only**: the small line above the Tools strip, because that is the reference being copied. Other sections get no label above their heading.
- Body text lines stay under about 60 characters (`max-w-[60ch]`).
- Sentence case everywhere. No emoji, no arrows in buttons.
- The contact headline is two lines: first line ink, second line `muted`. It is the only two-tone heading.

## 5. Layout and space

- Content width `max-w-5xl` (1024px) for text and cards; the Tools strip and work grid may use `max-w-6xl`.
- **Centered by default**: section heading, intro line and primary buttons are centered. Long text blocks are centered as a narrow column, never left-aligned across a wide space.
- Exceptions: the contact section (headline left, form right) and the two chat windows (left and right bubbles, as in a real chat).
- Spacing scale in multiples of 8px. Section padding: `py-16` on phones, `py-24` from `md` up (hero `py-20` / `py-28`, the Tools strip `py-12` / `py-16`). The footer adds no top margin of its own. Heading to content: 48px. Intro line under a heading: 16px. The header and every section share one 60rem column (About and the video mosaic are narrower, for reading). Things you tap are at least 44px tall on phones. On phones the website cards are a swipe row.
- Sections are separated by one 1px `line` rule inside the content width. No boxes around sections.
- Radius: 16px for cards and the chat windows, 12px for inputs, fully round for buttons, chips and bubbles' send button. Bubbles use 16px with one 4px corner.
- Depth: borders only. No shadows, except the one soft shadow on the contact card (section 3).

## 5b. Navigation

A simple sticky top bar: **name on the left, links on the right** (Work, What I make, Process, About, Contact). White background, 1px bottom `line`. On phones the links collapse into one "Menu" button that opens a full-width list. The "Contact" link is a small ink button.

## 6. Page, top to bottom

Every section below is centered unless it says otherwise.

1. **Hero.** The headline reads "Websites / Videos / Reels / Ads" on the first line and "for small businesses." on the second. The first word rotates (see section 9); with reduced motion it stays "Websites". A single short sentence of who Mark is, and two buttons: "See my work" (ink) and "Send a message" (outline). Under them a small line "Available for work" with a small ink dot. No timeline, no device frame. "Videos", "Reels" and "Ads" have muted, looping footage inside their letters (the colour exception in section 3): a video under a white box with the word in black, screen blended, pure CSS and no JS (`public/work/hero/`, listed in `SITE.hero.clips`). Until a frame arrives the letters read solid black; with reduced motion nothing plays and the words are plain ink.
2. **Selected work.** Heading "Selected work" and one line of intro. Four website cards in a 2-column grid, then the video edits mosaic. Each website is in a charcoal browser window (section 3); thumbnails keep their colour. On phones the websites stack one under the other; nothing there scrolls sideways. There is no card around the window and no text under it: the name is on the tab, and the buttons stand on their own below, "View case study" as the primary button and "Live website" as the secondary one. A sample has no buttons, and its name must start with "Sample". The mosaic is frameless (no phone bezel, notch or device chrome): each tile is the poster in a 12px-radius box with a 1px `line` border on `surface`, a round play button in the middle, and the title with the "Sample" badge underneath. Videos are wide (16:9) or tall (9:16) and come in the order wide, tall, tall, wide. The mosaic is centred and at most 48rem wide, so all four tiles fit on a desktop screen. From `md` up it is one grid of `81fr 175fr 81fr` with a 12px gap (wide, tall / tall, wide), so each row lines up without cropping; below `md` it is two columns (wide, two talls side by side, wide). Entries out of that order get equal columns instead. With a mouse, hovering a tile (or focusing it from the keyboard) plays its MP4 muted and looped over the poster; not on touch screens or with reduced motion. Websites open as they do today; videos open in the dialog player.
3. **What I make.** Heading, then the scanner: a black-metal device with four keys (Animated reels, Video editing, Social media design, Websites) beside a dial, and a dot-matrix screen. Pressing or hovering a key swaps the screen (title, description, the small looping sketch; the Animated reels key instead plays a muted, looping clip of the Fresca Cola ad edge to edge, with its title and description left for screen readers only and the readout and corners in white; the clip plays only while the scanner is on screen, never with reduced motion or saved data), turns the dial to that key and keeps one blue scan line sweeping the screen. The keys are the tab list (`role="tablist"`, arrow keys work) and the screen is the single `tabpanel`. On phones the screen comes first, with a small dial and the keys in a 2 by 2 grid below it. The sketches are drawn in grey lines until real work replaces them. Labels on the screen are sentence case ("Now showing", "1 of 4").
4. **How a project goes.** Heading, the four steps as a centered row, and the chat window under them (the current chat, in black and white: Mark's messages are ink bubbles, the client's are white with a border).
5. **Who you'll work with.** Heading, two centered paragraphs, then the Ask me chat window centered below. The chat keeps its knowledge-base answers and the fallback to the contact form.
6. **Tools.** The collaborators-style strip (section 8).
7. **Contact.** Two-tone headline left, "Send a message" card right, email and copy button under the headline. The card asks for name, email and a message only.
8. **Footer.** One line: name, email, year. Hairline above.

Testimonials and a "Clients" strip are **not** in v2 until Mark has real ones.

## 7. Components

- **Primary button:** ink background, white text, fully round, 44px tall, `px-6`. Hover: the label rolls up and the same words come in from below (`btn-slide` with `SlideLabel`, 0.25s, transform only). Focus: 2px `accent` ring with 2px offset. Disabled: 40% opacity and no roll.
- **Secondary button:** white, 1px `ink` border (or `line` in the hero), ink text. Hover: ink grows from the point where the pointer came in and the text turns white (`btn-fill` with `FillLink`, 0.45s, scale only); the fill shrinks back to where the pointer leaves. With reduced motion it fills at once.
- **Pressed key:** the chat Send button is a small ledge (`muted`) under an ink face. The face sinks 1px on hover and 3px when pressed (`btn-key`, `app/buttons.css`). Flat: the ledge is a strip, not a shadow.
- All three moves are in `app/buttons.css`, move only inside `prefers-reduced-motion: no-preference`, and use no gradient, shadow or blur (`tests/design/buttons.test.ts`).
- **Link:** ink text with an underline; hover and focus use `accent`.
- **Chip (chat suggestion):** fully round, 1px `line` border, white. Selected: ink background, white text. No coloured dots.
- **Input:** 12px radius, 1px `line` border, white, 16px text. Focus: `accent` ring. Error: `error` border and a one-line message below.
- **Card / chat window:** `surface` background, 1px `line` border, 16px radius, no shadow. The "Send a message" card is the one exception: it also has a soft, wide shadow (`0 16px 40px -12px` in `ink` at 12%), so it lifts a little above the page.
- **Chat bubble:** Mark: ink background, white text. Client or visitor: white, 1px `line` border. Time and "Seen" in 11px `muted`. File and video attachments are white cards with a `line` border; the progress bar on a video card is ink.
- **Tabs:** a row of text buttons; the selected one is ink with a 2px `accent` underline; the others are `muted`. The one exception is the scanner keys in "What I make" (see section 6).

## 8. Tools strip (copies "Trusted by clients & collaborators")

- Centered label above: `TOOLS I USE` (16px, 18px on `md` and up, medium weight, uppercase, +0.18em tracking, `muted`).
- One single row of logos, about 48px tall, each logo about 80px apart, vertically centered, no names, no cards.
- Logos are greyscale at roughly 60% opacity and go to 100% on hover.
- The row moves left slowly (about 40 seconds per loop) and pauses on hover. With reduced motion it stops and can be scrolled. The outer 20% on each side fades out with a mask, and a soft edge blur (about `blur(4px)`, easing to nothing inward, from two decorative overlays) sits over the same edges. The fade and blur stay with reduced motion. Tools without a logo show their name in 16px `muted`.
- The row is a real list with the tool names available to screen readers (`alt` or `aria-label`), because the names are not shown.

## 9. Motion

- There is one scroll effect, the soft rise: a heading or content block moves up 40px while going from opacity 0 to 1, over 0.8s. It plays once, on its own clock, when the element appears (an `IntersectionObserver` in `RiseOnScroll`, no libraries), and does not follow the scroll position. The second card of a side-by-side pair starts 0.15s later. Only blocks that are still below the fold when the page loads are hidden first, and a hidden block that takes keyboard focus shows at once. It goes on headings and content blocks only, never on a whole section (the dividers stay put), never nested, and not on the hero, header or footer. With reduced motion, without JavaScript, and in print, the page is static and fully visible.
- Moving things: the soft rise, the hero's rotating word, the drifting-letters page background, the status dot's ping, the footage inside the rotating hero words, the Tools strip, the typing dots, popping bubbles in the chats, the button hover moves (rolling label, ink fill, pressed key), the scanner (its scan line, the dial turning, the screen swapping with the looping sketches, and its tilt toward the mouse), and the video preview while you hover a mosaic tile. Everything else is still.
- The rotating word is the page's one orchestrated moment on load. Five words (Websites, Videos, Reels, Posts, Ads) share one grid cell inside a masked line and take turns, 2.2s apart (11s loop). Odd words rise in from below and leave upward; even words drop in from above and leave downward, so the line never moves the same way twice in a row. Pure CSS, no JS and no timers. It pauses while the pointer is over it. The h1 keeps one full sentence for screen readers and the visual copy is `aria-hidden`.
- With reduced motion the animation is off and only the first word, "Websites", shows.
- The page background: about 90 letters drift down and link to each other when close (the source's rising blue streaks are left out on purpose), and letters near the mouse turn blue and link to it. It is `aria-hidden`, never catches a click, is not printed and is not drawn in forced colours. It starts when the browser is idle, stops in a hidden tab, and is not drawn at all with reduced motion or when the visitor saves data (the page is plain white). Phones and touch screens get a light version: about a third of the letters, one pixel per CSS pixel and 30 frames a second, on a canvas as tall as the largest viewport so the browser bar never resizes it. The code is ported from ThreeUI Community (MIT), whose copyright notice stays at the top of `lib/particleDrift.ts`; nothing loads from another server.
- The hero's green status dot has a soft ping ring (a flat circle scaling out and fading, 1.8s loop). The ring only runs under `no-preference`; with reduced motion it is a plain solid green dot. The chat-header dots are solid and still.
- Every animation is behind `prefers-reduced-motion: no-preference`.
- Transitions are 150 to 200ms on colour and opacity only.

## 10. Imagery and icons

- The work is the only colour on the page. Use real screenshots, videos and posters. Samples stay clearly marked until replaced.
- Icons: simple 1.5px line icons in `ink`. No emoji. Social icons are greyscale line versions.
- Case study pages (`/work/...`, `components/CaseStudy.tsx`) all share one template, built on the software development life cycle: title and summary, then the demo reel (PC with the phone in its corner, or a "coming soon" placeholder) beside the fixed spec sheet (objective, role, status, fonts, colours, stack, made with, skills, code link; no timeline), then "See it in action", then seven numbered phases: Plan, Requirements, Design, Build, Test and security, Launch and SEO, Maintain. The phases, the three facts in each, and the six security and six SEO checks have the same names and order in every project (`lib/caseTemplate.ts`); only the answers change. There is no separate cover picture: the reel is the front page. Clients skim, so show it, do not tell it: every lead, fact, check note and picture text is one short sentence, or two very short ones (170 characters at most). To add a case study, fill in `content/case-<name>.ts`; TypeScript refuses one with a phase or a check missing.
- **Checks are honest.** Each says Done, Part done, Next or Not needed, in words; the black mark beside it is decoration. A gap says Next, never Done. Numbers come from a check that was run and keep their date. Google Lighthouse scores are left out until they are measured. A public page never explains how to use an open weakness.
- **See it in action** is a wall of five pins of different heights that end on one line: a tall 9:16 video in the middle (the advertisement or demo reel) and four pictures or a second, wide video around it. On phones it is two columns with the tall video first. The video is silent while on screen and opens in the dialog player, with sound, when pressed. With no tall video visitors do not see the section; `npm run dev` shows the empty slot with its size.
- The header of a case study has a second row with the phases; the one being read is ink. It scrolls sideways on phones, and on a phone held sideways the header does not stay on screen.
- The spec sheet and reel stack on phones, reel first. On phones the reel is the tall phone version at full width, never the small PC one, here and in Selected work. Reels keep the quality of their original: 1920x1080 for PC, 1080x1920 for phones (720x1280 at the least), the original frame rate, about 1.3 to 3.7 Mbps, silent, plus a 360x640 copy for the corner of the PC reel. Never cut the frame rate: scrolling then stutters. The project swatches (in the spec sheet, and large in the Design phase) are the only inline colours on the site; they are project data, shown with their name and hex written out. The type samples in the Design phase use the project's own two fonts, loaded only on that page and served by the site itself: the one place besides pictures where a font other than Poppins appears. `made with` and `skills` hold only what the owner confirms; a row with no data is left out. Diagrams are black lines on white in Poppins. One that is too detailed to shrink keeps its size on phones and scrolls sideways inside its own frame; the page itself never does.
- A finished website that was never put online says "Not hosted" in the browser bar; its case study says it is a test project.
- No stock photos, no illustrations, no background patterns (the drifting letters behind the page in section 9 are the one exception).

## 11. Quality floor

- Works from 360px to 1440px with no sideways scroll of the page.
- Text contrast at least 4.5:1. Visible keyboard focus everywhere. All controls reachable by keyboard.
- Chat logs use `role="log"`; tabs use `role="tablist"`; the dialog player returns focus to its trigger.
- All animation respects reduced motion.
- Every component keeps its tests; behaviour tests are written first.

## 12. What stays, what is rebuilt

Stays (works and is tested): all words and data in `content/` (`site.ts`, `projects.ts`, `types.ts`), the chatbot matcher (`lib/matchQuestion.ts`), the contact form validation and submit, the video dialog, the project and track data model, Vitest setup.

Rebuilt: every visual component and `app/globals.css` (new tokens, no track colours), the hero, the navigation, the Tools strip, the layout of every section, the footer.

Removed: the timeline hero and its device frame, the four track colours, the spotlight hover on tools, the gradient block behind the contact card, the card-glide effect on website cards.

## 13. Version plan

- Work happens on a new git branch `v2`. `master` keeps the current site until Mark decides to merge.
- Nothing is pushed or deployed without Mark asking.

## 14. Decisions still open (Mark)

1. A photo of Mark for the hero? Default: no photo, type only.
2. The hero sentence in Mark's own words. Default: "Websites, videos, reels, posts and ads for small businesses."
3. Real clients or collaborators (logos or names) and real testimonials. Default: none shown.
4. Real work for each service. Until it exists, samples stay and are labelled "Sample".
5. Which tools to show (the current list of 14 is the default).

## 15. Never

Gradient washes, coloured section backgrounds, shadows under every card, emoji icons, arrows in buttons, a single coloured word in a heading, labels above every heading, a fade-in on a whole section or any scroll effect besides the soft rise, three identical feature cards, left-aligned wide paragraphs.
