# Portfolio site: "Timeline" design

Date: 2026-12-09
Folder: `D:\AI Website\portfolio`

## Intent and the why

Mark is a freelancer who does four kinds of work for clients:

1. **Animated short reels** (cartoon-style shorts for TikTok, Reels, YouTube Shorts)
2. **Video editing**
3. **Social media designs** (posts, pubmats, ads)
4. **Web design**

The site exists to **get hired**. A small-business owner (or any client) lands on it, sees quickly that one person can handle their whole online presence, watches some work, and sends a message through the form.

Mark liked the feel of 12valor.vercel.app (Poppins, big tight headings, clean layout) but wants a style of his own, not a copy. He rejected two rounds of generic, "AI-looking" mockups. The chosen direction is **Timeline**: the hero is a video-editing timeline where each track is a service and each clip is a project.

## Goals

- A client understands within seconds what Mark does: four services, one person.
- The work is the star. The timeline makes browsing projects feel like scrubbing through an edit, which shows the craft instead of claiming it.
- Getting in touch is one obvious step: a contact form that lands in Mark's email.
- Mark can add new work himself without touching layout code: drop a file in a folder, add one entry to a list.
- Works well on phones (most clients will open it on mobile).

## Non-goals (v1)

- No CMS or admin panel. Content lives in one typed file in the repo.
- No blog, no separate project detail pages, no second language.
- No custom domain yet; a `*.vercel.app` address is fine.
- No analytics.

## Anti-goals (would make it a failure even if it works)

- **Looking AI-generated or templated.** Specifically avoid: emoji as icons; identical rounded cards with soft grey shadows; a headline with one word in a different color or italic; ALL-CAPS eyebrow labels above headings; meta text joined with middle dots (`A · B · C`); `→` appended to buttons; fade-and-slide-up on every section; hover animations on every card; dark background with an acid-green accent; cream background with pastel blobs.
- **Copying 12valor.** Same font family is fine; layout, copy, and imagery must be his own.
- **Fake work presented as real.** Placeholder projects are allowed during development, but they must be clearly labeled as samples, and the site must not be deployed publicly with invented client names.
- **A slow site.** Large video files committed to the site would make it slow and exceed Vercel's free limits.

## Constraints

- Mark has no finished work uploaded yet. The site must look complete with placeholders and fill in as he adds work.
- Free hosting (Vercel Hobby).
- Mark is not a full-time developer; adding work must be documented step by step (in Tagalog/Taglish) in `HOW-TO-ADD-WORK.md`.
- Windows PC; Node.js and Git needed for local dev.

## Approaches considered

| | Approach | Trade-off |
|---|---|---|
| **A (chosen)** | **Next.js + TypeScript + Tailwind CSS, hosted on Vercel** | Same stack as the site he admired, free hosting, content in one file, easy to grow. Needs Node.js locally. |
| B | Single static HTML file (like his `bcat79-netlify` page) | Simplest, but every new project means hand-editing HTML, and the timeline logic gets messy. |
| C | Website builder (Framer, Wix) | No code, but monthly cost for a custom domain, less control, and Claude can't build it for him. |

Mark handed over the "how"; A was Claude's pick.

## Visual system

**Type.** Poppins only (via `next/font/google`). Headings 700, tight tracking (about `-0.05em` at hero size, `-0.03em` at section size). Body 400, 16–17px, line-height ~1.6, lines under ~70 characters. Sentence case everywhere.

**Color.**

| Name | Hex | Use |
|---|---|---|
| Bench | `#E9E8E4` | page background (light grey, like an editor's light theme) |
| Panel | `#F6F5F2` | timeline panel, form fields |
| Ink | `#1F1F22` | text, buttons, monitor frame |
| Muted | `#5C5B58` | secondary text |
| Playhead | `#E2412F` | playhead only, plus focus rings if contrast allows |
| Animation clip | `#F2B544` | mango |
| Video clip | `#B9A6F2` | lavender |
| Social clip | `#EE7C9A` | rose |
| Web clip | `#5DC2B5` | teal |

Each service keeps its clip color everywhere it appears (timeline, services section, form option), so color encodes the service. Text on clips is Ink; check contrast.

**Shapes.** Small radii (3–4px) like editor UI, not big pill shapes. Thin `#CFCDC7` borders. No drop shadows.

**Motion.** Only one thing moves on its own: the playhead. Everything else moves only in response to the user (clicking a clip, opening a menu). `prefers-reduced-motion`: playhead does not auto-advance; the first clip is shown.

**Reference mockup.** `.superpowers/brainstorm/632-1796820824/content/visual-style-v2.html`, card B.

## Page structure

```
┌───────────────────────────────────────────────┐
│ Mark                    Work  Services  Contact│
│                                                │
│ Websites, edits and animated     ┌──────────┐ │
│ reels for small businesses.      │ MONITOR  │ │
│ One-line supporting sentence.    │  9:16    │ │
│ [Message me]                     │ title    │ │
│                                  └──────────┘ │
│ ┌ timeline ──────────────────────────────────┐│
│ │ ▶ 00:00   00:10   00:20   00:30   00:40     ││
│ │ Animation [clip]          [clip]            ││
│ │ Video        [clip]   [clip]                ││
│ │ Social           [clip]        [clip]       ││
│ │ Web       [clip]          [clip]            ││
│ │            │ playhead                       ││
│ └────────────────────────────────────────────┘│
├───────────────────────────────────────────────┤
│ Services: four short blocks, one per track     │
├───────────────────────────────────────────────┤
│ How I work: 1 Talk  2 Draft  3 Revisions  4 Final│
├───────────────────────────────────────────────┤
│ Contact form                                   │
├───────────────────────────────────────────────┤
│ Footer: name, year, back to top                │
└───────────────────────────────────────────────┘
```

Left-aligned text throughout.

### 1. Hero + timeline (the memorable part)

- **Headline + one sentence + "Message me" button** (scrolls to the form).
- **Monitor**: a dark (Ink) frame, 9:16, showing the project currently under the playhead, with a small bar under it: timecode on the left, project title on the right. Under the monitor: client/project name, one-line description, and a link when relevant ("Watch on YouTube", "Visit site").
  - Reel/animation: muted, looping, autoplaying MP4.
  - Long video: poster image; clicking opens the YouTube video (embed in a simple dialog or new tab: builder's call).
  - Social design: the image(s); if several, they cycle while the playhead is on that clip.
  - Website: a phone-size screenshot of the site.
  - Landscape media is letterboxed inside the 9:16 frame.
- **Timeline**: ruler with timecodes, four labelled tracks (Animation, Video, Social, Web), colored clips labelled with project titles, a red playhead.
  - **Auto-layout**: Mark never sets clip positions. Clips are laid out in list order and staggered across tracks so that **exactly one clip is under the playhead at any time**, so the monitor always has one thing to show. Each clip gets a fixed screen time (around 6s; builder may tune), so the ruler is a metaphor, not real duration.
  - Playhead sweeps left to right, loops at the end.
  - **Click a clip**: playhead jumps there, auto-advance pauses, that project shows in the monitor.
  - **Play/pause button** at the left of the ruler; Space toggles it when the timeline has focus. Clips are focusable buttons (Tab, Enter), with visible focus rings.
  - Empty track (no projects yet): show one ghost clip with dashed outline labelled "Coming soon". Ghost clips take **no** time slot in the playhead sequence, are not focusable, and do nothing on click; the monitor only ever shows real (or `sample`) projects, so it is never empty. *(Claude's call.)*
- **Monitor media and motion** *(Claude's call)*: the timeline's play/pause button controls everything that moves: pausing stops the playhead, the monitor's video, and image cycling. Clicking a clip pauses the playhead, but that clip's reel still plays (the user chose it). With `prefers-reduced-motion`, nothing autoplays: the playhead stays put, videos show their poster with a play button, and image sets show one image with previous/next buttons.
- **Mobile**: order is headline and button first, then monitor, then timeline, so what Mark does stays above the fold *(Claude's call)*. The monitor is capped in height (about 60% of the viewport) so it doesn't fill the screen. The whole timeline (all tracks together) scrolls horizontally so tracks stay aligned; track labels stay pinned on the left. Playhead behavior is the same; the timeline scrolls to keep the playhead in view.

### 2. Services

Four short blocks, one per service, each marked with its clip color (a colored bar or swatch, not an icon). Each says in plain words what the client gets, e.g. "Animated reels: a 15–30 second cartoon with your product or mascot, ready to post on TikTok and Reels." Clicking a service could jump the timeline to that track's first clip (nice to have).

### 3. How I work

Four numbered steps (numbers are justified; it is a real sequence): Talk about the project, First draft, Revisions, Final files. One sentence each.

### 4. Contact form

- Fields: Name (required), Email (required), Which service (select: Animated reel, Video editing, Social media design, Website, Not sure yet), Budget (optional, free text), Message (required).
- Submits to **Web3Forms** (free, up to 250 submissions/month) which forwards to Mark's email. The access key goes in an environment variable (`NEXT_PUBLIC_WEB3FORMS_KEY`); Mark creates it himself on web3forms.com.
- Spam: Web3Forms honeypot field.
- States: sending (button disabled, "Sending…"), success ("Message sent. I'll reply within 1–2 days." and form clears), error ("Your message didn't send. Check your connection and try again." with the form content kept).
- Client-side validation with clear inline messages.

## Content model

One file, `content/projects.ts`, exporting a typed array. Each project:

- `title` (shown on the clip and monitor)
- `track`: `"animation" | "video" | "social" | "web"`
- `description`: one line
- `client` (optional)
- `media`: one of
  - `{ type: "video", src: "/work/animation/kape.mp4", poster?: string }`
  - `{ type: "youtube", id: string, poster: string }`
  - `{ type: "images", srcs: string[] }`
  - `{ type: "site", screenshot: string, url: string }`
- `sample?: true` for placeholder entries (rendered with a small "Sample" tag on the clip and monitor).

Media files go in `public/work/<track>/`. Short reels as MP4 (H.264, 720p, aim for under ~8 MB each); anything long goes on YouTube. Images as WebP/JPG.

Site copy (headline, services text, steps, form text) lives in `content/site.ts` so Mark can edit words without touching components.

`HOW-TO-ADD-WORK.md` (Tagalog/Taglish): where to put the file, how to compress a video, how to add the entry, how to preview locally, how to deploy.

## Copy

English, plain and specific, written for small-business owners. Name placeholder: "Mark". Placeholder projects use generic sample titles (e.g. "Sample reel", "Sample website") with `sample: true`, not invented client names.

## Quality floor

- Responsive from 360px phones to wide desktop.
- Keyboard: everything reachable, visible focus, Space/Enter work on timeline.
- Reduced motion respected.
- Text contrast meets WCAG AA.
- Lighthouse performance good on mobile: videos lazy-load (only the monitor's current video loads), images sized.
- QA before calling it done: run it in the browser at desktop and phone sizes, check console for errors, run an accessibility pass, run Lighthouse.

## What "done" means for v1 *(Claude's call)*

- Done = the site runs locally (`npm run dev`), passes the QA in "Quality floor", builds cleanly (`npm run build`), and is ready to deploy.
- Going live is a separate step Mark takes when he has some real work in it. It needs his own GitHub and Vercel accounts, which only he can create. `HOW-TO-ADD-WORK.md` covers first-time setup (GitHub repo, linking Vercel, adding the Web3Forms key) as well as adding work later.
- A public site may show clearly labelled `sample` clips next to real work, but should not go live with samples only.

## Left to the builder

- Exact clip screen time, ruler scale, and loop behavior details.
- Component structure, state management for the timeline.
- Whether long videos open in a dialog or a new tab.
- Exact copy wording within the rules above.
- How the monitor transitions between projects (a simple cut is on-theme; avoid fancy transitions).
