# Portfolio "Timeline" Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build Mark's one-page portfolio whose hero is a video-editing timeline (four service tracks, clips = projects, a playhead driving a 9:16 monitor), followed by Services, How I work, and a Web3Forms contact form.

**Architecture:** Next.js App Router, one page. All content lives in typed files under `content/`. Pure logic (timeline layout, playhead math, form validation/submission) lives in `lib/` and is unit-tested with Vitest; React components in `components/` are tested with Testing Library. One client component (`HeroTimeline`) owns playhead state and passes it to `Monitor` and `Timeline`.

**Tech Stack:** Next.js (latest, App Router, TypeScript), Tailwind CSS v4, `next/font/google` (Poppins), Vitest + @testing-library/react + jsdom, Web3Forms (fetch POST).

**Spec:** `docs/superpowers/specs/2026-12-09-portfolio-design.md`

## Global Constraints

- Font: Poppins only. Headings weight 700; hero tracking `-0.05em`, section headings `-0.03em`. Body 400, 16–17px, line-height ~1.6, max ~70ch. Sentence case everywhere.
- Colors (Tailwind `@theme` tokens): bench `#E9E8E4`, panel `#F6F5F2`, ink `#1F1F22`, muted `#5C5B58`, playhead `#E2412F`, line `#CFCDC7`, animation `#F2B544`, video `#B9A6F2`, social `#EE7C9A`, web `#5DC2B5`.
- Track order and labels: Animation, Video, Social, Web. A service's clip color is used everywhere that service appears.
- Radii 3–4px. Thin `line` borders. No drop shadows.
- Only the playhead (and monitor media while playing) moves on its own. No section entrance animations, no hover animations on cards.
- Banned: emoji icons, ALL-CAPS eyebrow labels, `A · B · C` meta strings, `→` in buttons, one word of a headline in a different color/italic.
- Copy in English, plain, for small-business owners. Name placeholder: "Mark".
- Placeholder projects use generic titles ("Sample reel", "Sample website", …) with `sample: true`; never invented client names.
- Clip screen time: `SLOT_SECONDS = 6`.
- Contact: Web3Forms endpoint `https://api.web3forms.com/submit`, key from `process.env.NEXT_PUBLIC_WEB3FORMS_KEY`.
- Form copy (verbatim): sending button "Sending…"; success "Message sent. I'll reply within 1–2 days."; error "Your message didn't send. Check your connection and try again."
- `prefers-reduced-motion`: playhead starts paused, videos show poster + play button, image sets show one image with previous/next.
- Responsive from 360px. Mobile order: headline + button, monitor (max ~60vh), timeline (whole timeline scrolls horizontally together, track labels pinned).
- WCAG AA contrast, visible focus rings, everything keyboard reachable.

## Review Focus

1. **No projects at all** (empty `projects` array): timeline shows only "Coming soon" ghosts and the monitor shows a still "Work coming soon" state instead of crashing. → test in Task 2 (`layoutClips([])`) and Task 4 (`Monitor` with `project={null}`).
2. **Long project title on a narrow clip**: label truncates with an ellipsis; full title stays in `aria-label`. → test in Task 5.
3. **Form send fails** (network error, or Web3Forms `success:false`, or missing key): error message shows and every typed field keeps its value. → tests in Task 3 and Task 7.
4. **Double-click on Send**: only one request goes out; button disabled while sending. → test in Task 7.
5. **Playhead after the tab was hidden for minutes**: on return it does not jump many clips ahead; per-frame delta is clamped to 0.25s, and time always wraps into `[0, total)`. → tests in Task 2 (`advance`).

## File Structure

```
app/layout.tsx            Poppins font, metadata, <body> base classes
app/page.tsx              Composes the sections in order
app/globals.css           Tailwind import + @theme tokens + focus ring + reduced-motion base
content/types.ts          Track, ProjectMedia, Project types
content/tracks.ts         TRACKS metadata (id, label, color class) in display order
content/projects.ts       PROJECTS array (samples for now)
content/site.ts           All page copy (hero, services, steps, form labels)
lib/timeline.ts           layoutClips, clipAt, advance, formatTimecode, SLOT_SECONDS
lib/contact.ts            validateContact, submitContact
hooks/usePlayhead.ts      rAF-driven playhead state (time, playing, seek, toggle)
hooks/usePrefersReducedMotion.ts
components/HeroTimeline.tsx  Client container: headline, Monitor, Timeline
components/Monitor.tsx       9:16 frame rendering one Project's media
components/Timeline.tsx      Ruler, tracks, clips, ghosts, playhead, play/pause
components/Services.tsx
components/HowIWork.tsx
components/ContactForm.tsx
components/SiteHeader.tsx, components/SiteFooter.tsx
public/work/samples/*.svg   Placeholder posters/screenshots
tests/                      Vitest tests mirroring lib/ and components/
HOW-TO-ADD-WORK.md          Tagalog/Taglish guide
```

---

### Task 1: Scaffold project, tokens, test setup

**Files:**
- Create: everything `create-next-app` generates, `vitest.config.mts`, `tests/setup.ts`, `tests/smoke.test.ts`
- Modify: `app/globals.css`, `app/layout.tsx`, `.gitignore`, `package.json`

**Interfaces:**
- Produces: Tailwind color utilities `bg-bench bg-panel text-ink text-muted bg-playhead border-line bg-animation bg-video bg-social bg-web`; `npm test` runs Vitest; `@/` import alias to project root.

- [ ] **Step 1: Scaffold into a temp folder and move it up** (the project folder already holds `docs/` and `.superpowers/`)

Run in `D:\AI Website\portfolio`:
`npx create-next-app@latest _scaffold --ts --tailwind --eslint --app --no-src-dir --import-alias "@/*" --use-npm --yes`
then move every file and folder from `_scaffold` (including dotfiles) into the project root and delete `_scaffold`.
Expected: `package.json`, `app/`, `next.config.*` at the root.

- [ ] **Step 2: Install test tooling**

Run: `npm i -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom`
Add script `"test": "vitest run"`. `vitest.config.mts`: react plugin, `environment: 'jsdom'`, `setupFiles: ['tests/setup.ts']`, alias `@` → project root. `tests/setup.ts` imports `@testing-library/jest-dom/vitest`.

- [ ] **Step 3: Write `tests/smoke.test.ts`** asserting `expect(1 + 1).toBe(2)`; run `npm test`. Expected: 1 passed.

- [ ] **Step 4: Tokens and font.** In `app/globals.css` keep `@import "tailwindcss";`, remove the template's dark-mode/variables, add `@theme` with the ten colors from Global Constraints and `--font-sans: var(--font-poppins)`. Add a global `:focus-visible { outline: 2px solid #1F1F22; outline-offset: 2px; }`. In `app/layout.tsx` load Poppins weights 400/500/600/700 as variable `--font-poppins`, body classes `bg-bench text-ink font-sans antialiased`, metadata title "Mark: websites, video editing and animated reels".

- [ ] **Step 5: Verify.** Run `npm run build`. Expected: build succeeds. Add `.superpowers/` to `.gitignore`.

- [ ] **Step 6: Commit**

```bash
git init
git add -A
git commit -m "chore: scaffold Next.js portfolio with tokens and Vitest"
```

---

### Task 2: Content types and timeline logic

**Files:**
- Create: `content/types.ts`, `content/tracks.ts`, `lib/timeline.ts`
- Test: `tests/lib/timeline.test.ts`

**Interfaces:**
- Produces:
  - `type TrackId = "animation" | "video" | "social" | "web"`
  - `type ProjectMedia = { type: "video"; src: string; poster?: string } | { type: "youtube"; id: string; poster: string } | { type: "images"; srcs: string[] } | { type: "site"; screenshot: string; url: string }`
  - `type Project = { id: string; title: string; track: TrackId; description: string; client?: string; media: ProjectMedia; sample?: boolean }`
  - `TRACKS: { id: TrackId; label: string; colorClass: string }[]` in order Animation, Video, Social, Web (`bg-animation` etc.)
  - `SLOT_SECONDS = 6`
  - `type Clip = { project: Project; start: number; end: number }`
  - `layoutClips(projects: Project[], slot = SLOT_SECONDS): { clips: Clip[]; total: number }`
  - `clipAt(clips: Clip[], t: number): Clip | null`
  - `advance(t: number, dt: number, total: number): number`
  - `formatTimecode(t: number): string`

- [ ] **Step 1: Write failing tests**

```ts
const p = (id: string, track: TrackId): Project => ({ id, title: id, track, description: "", media: { type: "images", srcs: ["/x.svg"] } });

test("layoutClips places clips back to back in list order", () => {
  const { clips, total } = layoutClips([p("a","web"), p("b","video"), p("c","web")], 6);
  expect(clips.map(c => [c.project.id, c.start, c.end])).toEqual([["a",0,6],["b",6,12],["c",12,18]]);
  expect(total).toBe(18);
});
test("layoutClips with no projects", () => {
  expect(layoutClips([])).toEqual({ clips: [], total: 0 });
});
test("exactly one clip under any time", () => {
  const { clips } = layoutClips([p("a","web"), p("b","video")], 6);
  expect(clipAt(clips, 0)?.project.id).toBe("a");
  expect(clipAt(clips, 5.99)?.project.id).toBe("a");
  expect(clipAt(clips, 6)?.project.id).toBe("b");
  expect(clipAt([], 3)).toBeNull();
});
// dt is clamped to 0.25 before adding
test("advance clamps dt to 0.25 and wraps into [0,total)", () => {
  expect(advance(10, 0.1, 18)).toBeCloseTo(10.1);
  expect(advance(10, 300, 18)).toBeCloseTo(10.25);
  expect(advance(17.9, 0.2, 18)).toBeCloseTo(0.1);
  expect(advance(5, 0.1, 0)).toBe(0);
});
test("formatTimecode", () => {
  expect(formatTimecode(0)).toBe("00:00");
  expect(formatTimecode(65)).toBe("01:05");
});
```

- [ ] **Step 2: Run** `npm test -- timeline`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement** types, `TRACKS`, and the four functions. `clipAt` returns the clip with `start <= t < end`.
- [ ] **Step 4: Run** `npm test -- timeline`. Expected: all pass.
- [ ] **Step 5: Commit** `git commit -am "feat: timeline layout and playhead math"` (add new files first).

---

### Task 3: Contact validation and submission logic

**Files:**
- Create: `lib/contact.ts`
- Test: `tests/lib/contact.test.ts`

**Interfaces:**
- Produces:
  - `type ContactInput = { name: string; email: string; service: "animation" | "video" | "social" | "web" | "unsure"; budget: string; message: string; botcheck: boolean }`
  - `validateContact(input: ContactInput): Partial<Record<"name"|"email"|"message", string>>`
  - `submitContact(input: ContactInput, key: string | undefined, fetchFn = fetch): Promise<{ ok: true } | { ok: false }>`

- [ ] **Step 1: Write failing tests**

```ts
const base = { name: "Ana", email: "ana@example.com", service: "web", budget: "", message: "Hi", botcheck: false } as const;
test("valid input has no errors", () => expect(validateContact({ ...base })).toEqual({}));
test("required fields", () => {
  expect(validateContact({ ...base, name: " ", email: "", message: "" })).toEqual({
    name: "Enter your name.", email: "Enter your email.", message: "Write a short message about your project." });
});
test("bad email", () => expect(validateContact({ ...base, email: "ana@" }).email).toBe("Enter an email like name@example.com."));
test("posts to web3forms and returns ok", async () => {
  const f = vi.fn().mockResolvedValue({ json: async () => ({ success: true }) });
  expect(await submitContact({ ...base }, "KEY", f)).toEqual({ ok: true });
  expect(f).toHaveBeenCalledWith("https://api.web3forms.com/submit", expect.objectContaining({ method: "POST" }));
  const body = JSON.parse(f.mock.calls[0][1].body);
  expect(body).toMatchObject({ access_key: "KEY", name: "Ana", email: "ana@example.com", subject: "New project inquiry from Ana" });
});
test("failure cases return ok:false", async () => {
  expect(await submitContact({ ...base }, undefined, vi.fn())).toEqual({ ok: false });
  expect(await submitContact({ ...base }, "KEY", vi.fn().mockRejectedValue(new Error("offline")))).toEqual({ ok: false });
  expect(await submitContact({ ...base }, "KEY", vi.fn().mockResolvedValue({ json: async () => ({ success: false }) }))).toEqual({ ok: false });
});
```

- [ ] **Step 2: Run** `npm test -- contact`. Expected: FAIL.
- [ ] **Step 3: Implement.** Body sends `access_key, name, email, service, budget, message, subject, botcheck` as JSON with `Content-Type: application/json` and `Accept: application/json`. Missing key → `{ok:false}` without calling fetch, plus `console.error` naming `NEXT_PUBLIC_WEB3FORMS_KEY`.
- [ ] **Step 4: Run** `npm test -- contact`. Expected: pass.
- [ ] **Step 5: Commit** `feat: contact form validation and Web3Forms submit`.

---

### Task 4: Sample content and Monitor

**Files:**
- Create: `content/projects.ts`, `content/site.ts`, `public/work/samples/` (8 SVG placeholders: two per track, each a flat block in that track's color with the text "Sample" in Ink; social has 3 images for one entry), `hooks/usePrefersReducedMotion.ts`, `components/Monitor.tsx`
- Test: `tests/components/Monitor.test.tsx`

**Interfaces:**
- Consumes: `Project`, `TRACKS` (Task 2)
- Produces:
  - `PROJECTS: Project[]`: 8 samples, alternating tracks (animation, web, video, social, animation, social, video, web), titles like "Sample reel", "Sample website", "Sample promo edit", "Sample pubmat set", all `sample: true`. Use `images` media for animation/video samples (no video files exist yet), `site` for web with `url: "#"`.
  - `SITE` copy object: `hero.headline` "Websites, edits and animated reels for small businesses.", `hero.sub` "I handle the whole project, from the first draft to the final export. Click any clip below to see the work.", `hero.cta` "Message me", plus `services`, `steps`, `form` strings used by later tasks.
  - `usePrefersReducedMotion(): boolean`
  - `<Monitor project: Project | null; playing: boolean; timecode: string; reducedMotion: boolean />` (root element has `data-testid="monitor"`)

- [ ] **Step 1: Write failing tests**

```tsx
test("empty state", () => { render(<Monitor project={null} playing timecode="00:00" reducedMotion={false} />);
  expect(screen.getByText("Work coming soon")).toBeInTheDocument(); });
test("shows title, timecode, description and sample tag", () => {
  render(<Monitor project={siteProject} playing timecode="00:12" reducedMotion={false} />);
  expect(screen.getByText("00:12")).toBeInTheDocument();
  expect(screen.getByText("Sample")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Visit site" })).toHaveAttribute("href", siteProject.media.url);
});
test("video autoplays muted when playing and not reduced", () => {
  const { container } = render(<Monitor project={videoProject} playing timecode="00:00" reducedMotion={false} />);
  const v = container.querySelector("video")!; expect(v.muted).toBe(true); expect(v).toHaveAttribute("loop");
});
test("reduced motion: video shows poster and a play button, no autoplay", () => {
  render(<Monitor project={videoProject} playing timecode="00:00" reducedMotion />);
  expect(screen.getByRole("button", { name: "Play video" })).toBeInTheDocument();
});
test("reduced motion: image set has previous/next", async () => {
  render(<Monitor project={imagesProject3} playing timecode="00:00" reducedMotion />);
  await userEvent.click(screen.getByRole("button", { name: "Next image" }));
  expect(screen.getByRole("img")).toHaveAttribute("src", expect.stringContaining(imagesProject3.media.srcs[1]));
});
test("youtube shows poster and a Watch on YouTube link", () => {
  render(<Monitor project={ytProject} playing timecode="00:00" reducedMotion={false} />);
  expect(screen.getByRole("link", { name: "Watch on YouTube" })).toHaveAttribute("href", `https://www.youtube.com/watch?v=${ytProject.media.id}`);
});
```

- [ ] **Step 2: Run** `npm test -- Monitor`. Expected: FAIL.
- [ ] **Step 3: Implement.** Ink frame, inner screen `aspect-[9/16]`, media `object-contain` (letterbox). Bar under the screen: timecode left, title right, small type. Below: client (if any), description, link. `video`: `muted playsInline loop autoPlay={playing && !reducedMotion}`, call `.play()/.pause()` in an effect when `playing` changes; reduced motion shows `poster` + "Play video" button. `images`: when `playing && !reducedMotion` cycle every 2s; otherwise show prev/next buttons ("Previous image", "Next image"); reset index when project changes. Sample tag: small panel-colored badge "Sample". Cut between projects; no transition. Mobile: `max-h-[60vh]` with the width following the aspect ratio.
- [ ] **Step 4: Run** `npm test -- Monitor`. Expected: pass.
- [ ] **Step 5: Commit** `feat: sample content and monitor`.

---

### Task 5: Timeline component and playhead hook

**Files:**
- Create: `hooks/usePlayhead.ts`, `components/Timeline.tsx`
- Test: `tests/components/Timeline.test.tsx`, `tests/hooks/usePlayhead.test.ts`

**Interfaces:**
- Consumes: `layoutClips`, `Clip`, `advance`, `formatTimecode`, `TRACKS`
- Produces:
  - `usePlayhead(total: number, startPlaying: boolean): { time: number; playing: boolean; seek(t: number): void; toggle(): void; pause(): void }` (rAF loop using `advance`; no loop when `!playing` or `total === 0`)
  - `<Timeline clips: Clip[]; total: number; time: number; playing: boolean; activeId: string | null; onSelect(clip: Clip): void; onToggle(): void />`

- [ ] **Step 1: Write failing tests**

```tsx
test("one row per track in order with labels", () => {
  render(<Timeline {...props} />);
  expect(screen.getAllByRole("rowheader").map(r => r.textContent)).toEqual(["Animation","Video","Social","Web"]);
});
test("clips are buttons; click selects", async () => {
  const onSelect = vi.fn(); render(<Timeline {...props} onSelect={onSelect} />);
  await userEvent.click(screen.getByRole("button", { name: /Sample website/ }));
  expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ project: expect.objectContaining({ title: "Sample website" }) }));
});
test("long title keeps full aria-label", () => {
  render(<Timeline {...propsWithTitle("A very long project title that will not fit on the clip")} />);
  expect(screen.getByRole("button", { name: /A very long project title that will not fit on the clip/ })).toHaveClass("truncate");
});
test("empty track shows a non-focusable Coming soon ghost", () => {
  render(<Timeline {...propsWithOnlyWeb} />);
  const ghosts = screen.getAllByText("Coming soon"); expect(ghosts).toHaveLength(3);
  ghosts.forEach(g => expect(g.closest("button")).toBeNull());
});
test("play/pause button and Space key", async () => {
  const onToggle = vi.fn(); render(<Timeline {...props} playing onToggle={onToggle} />);
  await userEvent.click(screen.getByRole("button", { name: "Pause" }));
  screen.getByRole("group", { name: "Project timeline" }).focus();
  await userEvent.keyboard(" ");
  expect(onToggle).toHaveBeenCalledTimes(2);
});
test("active clip is marked", () => {
  render(<Timeline {...props} activeId="s2" />);
  expect(screen.getByRole("button", { name: /Sample website/ })).toHaveAttribute("aria-current", "true");
});
```
`tests/hooks/usePlayhead.test.ts` (fake timers / mocked rAF): `seek(7)` sets `time` 7; `toggle()` flips `playing`; with `startPlaying=false` time stays 0 after 1s; with `total=0` time stays 0.

- [ ] **Step 2: Run** `npm test -- Timeline usePlayhead`. Expected: FAIL.
- [ ] **Step 3: Implement.** Container `role="group" aria-label="Project timeline" tabIndex={0}` handles Space (preventDefault). Header row: play/pause button (accessible name "Play"/"Pause") + ruler with `formatTimecode` ticks every `SLOT_SECONDS*2`. Grid: first column 76px track labels (`role="rowheader"`, `sticky left-0 bg-panel`), second column lanes whose inner width is `max(100%, total * 24px)` so mobile scrolls horizontally with all tracks together (`overflow-x-auto` on the wrapper). Clips absolutely positioned by `start/total` and `(end-start)/total` percentages, track color class, `truncate`, `aria-label` = title, `aria-current` when active, `rounded-[3px]`. Ghost: dashed `border-line` block, plain `div`, `aria-hidden` false text "Coming soon". Playhead: 2px `bg-playhead` line with a small triangle at `time/total`. When playing, auto-scroll the wrapper so the playhead stays in view (only if it would leave the visible area). `usePlayhead`: rAF with `performance.now()`, dt in seconds into `advance`.
- [ ] **Step 4: Run** `npm test`. Expected: all pass.
- [ ] **Step 5: Commit** `feat: timeline component and playhead`.

---

### Task 6: Hero assembly and page shell

**Files:**
- Create: `components/HeroTimeline.tsx`, `components/SiteHeader.tsx`, `components/SiteFooter.tsx`
- Modify: `app/page.tsx`
- Test: `tests/components/HeroTimeline.test.tsx`

**Interfaces:**
- Consumes: `PROJECTS`, `SITE`, `layoutClips`, `clipAt`, `usePlayhead`, `usePrefersReducedMotion`, `Monitor`, `Timeline`
- Produces: `<HeroTimeline projects?: Project[] />` (defaults to `PROJECTS`); section ids `work`, `services`, `process`, `contact` used by header links.

- [ ] **Step 1: Write failing tests**

```tsx
test("clicking a clip shows it in the monitor and pauses", async () => {
  render(<HeroTimeline />);
  await userEvent.click(screen.getByRole("button", { name: /Sample website/ }));
  expect(within(screen.getByTestId("monitor")).getByText("Sample website")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Play" })).toBeInTheDocument();
});
test("renders with no projects", () => {
  render(<HeroTimeline projects={[]} />);
  expect(screen.getByText("Work coming soon")).toBeInTheDocument();
});
```

- [ ] **Step 2: Run** `npm test -- HeroTimeline`. Expected: FAIL.
- [ ] **Step 3: Implement.** Selecting a clip: `seek(clip.start)` then `pause()`; the monitor's media still plays for a chosen clip (pass `playing={playing || selectedByUser}` to Monitor, where `selectedByUser` resets when the user presses play). Desktop grid: text left (`1.3fr`), monitor right (`0.7fr`, bottom-aligned), timeline full width below. Mobile: headline, sub, button, monitor, timeline. `h1` 44–64px responsive, tracking `-0.05em`, leading 1. "Message me" is an Ink button (4px radius) linking to `#contact`. Header: "Mark" left, links "Work", "Services", "Contact" right. Footer: "© {year} Mark" and "Back to top". `app/page.tsx`: header, `<main>` with HeroTimeline (`id="work"`), then placeholders for the next tasks' sections, footer.
- [ ] **Step 4: Run** `npm test` and `npm run build`. Expected: pass.
- [ ] **Step 5: Commit** `feat: hero with monitor and timeline`.

---

### Task 7: Services, How I work, Contact form

**Files:**
- Create: `components/Services.tsx`, `components/HowIWork.tsx`, `components/ContactForm.tsx`
- Modify: `app/page.tsx`, `content/site.ts`
- Test: `tests/components/ContactForm.test.tsx`, `tests/components/Sections.test.tsx`

**Interfaces:**
- Consumes: `TRACKS`, `SITE`, `validateContact`, `submitContact`
- Produces: `<ContactForm submit?: typeof submitContact />` (injectable for tests)

- [ ] **Step 1: Write failing tests**

```tsx
test("services list four items in track order with color swatches", () => {
  render(<Services />);
  expect(screen.getAllByRole("heading", { level: 3 }).map(h => h.textContent))
    .toEqual(["Animated reels","Video editing","Social media design","Websites"]);
});
test("how I work is an ordered list of four steps", () => {
  render(<HowIWork />);
  expect(within(screen.getByRole("list")).getAllByRole("listitem")).toHaveLength(4);
});
test("shows inline errors and does not submit when invalid", async () => {
  const submit = vi.fn(); render(<ContactForm submit={submit} />);
  await userEvent.click(screen.getByRole("button", { name: "Send message" }));
  expect(screen.getByText("Enter your name.")).toBeInTheDocument(); expect(submit).not.toHaveBeenCalled();
});
test("success clears form and shows message", async () => {
  const submit = vi.fn().mockResolvedValue({ ok: true }); render(<ContactForm submit={submit} />);
  await fillValid(); await userEvent.click(screen.getByRole("button", { name: "Send message" }));
  expect(await screen.findByText("Message sent. I'll reply within 1–2 days.")).toBeInTheDocument();
  expect(screen.getByLabelText("Name")).toHaveValue("");
});
test("error keeps typed values", async () => {
  const submit = vi.fn().mockResolvedValue({ ok: false }); render(<ContactForm submit={submit} />);
  await fillValid(); await userEvent.click(screen.getByRole("button", { name: "Send message" }));
  expect(await screen.findByText("Your message didn't send. Check your connection and try again.")).toBeInTheDocument();
  expect(screen.getByLabelText("Name")).toHaveValue("Ana");
});
test("double click sends once", async () => {
  let resolve!: (v: { ok: true }) => void;
  const submit = vi.fn(() => new Promise(r => { resolve = r; })); render(<ContactForm submit={submit} />);
  await fillValid(); const b = screen.getByRole("button", { name: "Send message" });
  await userEvent.dblClick(b);
  expect(submit).toHaveBeenCalledTimes(1); expect(screen.getByRole("button", { name: "Sending…" })).toBeDisabled();
  resolve({ ok: true });
});
```
`fillValid()` types Name "Ana", Email "ana@example.com", Message "Need a reel".

- [ ] **Step 2: Run** `npm test -- ContactForm Sections`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - Services (`id="services"`): heading "What I make". Four blocks, each with a 4px-wide vertical bar in the track color, `h3`, one plain sentence of what the client gets (put the copy in `SITE.services`, e.g. animated reels: "A 15–30 second cartoon with your product or mascot, ready to post on TikTok and Reels."). Two columns on desktop, one on mobile. No cards, no icons.
  - How I work (`id="process"`): heading "How a project goes". `<ol>` with steps "Talk about the project", "First draft", "Revisions", "Final files", one sentence each, numbers shown large in muted.
  - Contact (`id="contact"`): heading "Tell me about your project". Labels: Name, Email, Which service (options Animated reel, Video editing, Social media design, Website, Not sure yet), Budget (optional), Message. Hidden `botcheck` checkbox. Validation on submit, errors under fields with `aria-describedby`, focus first invalid field. Submit button "Send message" → "Sending…" (disabled). Success/error text in an `aria-live="polite"` region. Fields `bg-panel border-line rounded-[4px]`.
  - Add the three sections to `app/page.tsx` in order.
- [ ] **Step 4: Run** `npm test` and `npm run build`. Expected: all pass.
- [ ] **Step 5: Commit** `feat: services, process and contact form`.

---

### Task 8: Guide for adding work and going live

**Files:**
- Create: `HOW-TO-ADD-WORK.md`, `.env.example`

- [ ] **Step 1: Write `.env.example`** with `NEXT_PUBLIC_WEB3FORMS_KEY=` and a comment pointing to web3forms.com.
- [ ] **Step 2: Write `HOW-TO-ADD-WORK.md`** in Tagalog/Taglish with these sections: running the site on your PC (`npm install`, `npm run dev`, open `http://localhost:3000`); adding a project (copy file to `public/work/<track>/`, add an entry to `content/projects.ts` with one example per media type, delete or keep samples); preparing videos (MP4 H.264 720p under ~8 MB, e.g. with HandBrake "Fast 720p30" preset; long videos to YouTube and use the `youtube` type); getting the Web3Forms key (create it with your own email, put it in `.env.local`); first-time going live (GitHub account and repo, push, import on vercel.com, add the env variable in Vercel, deploy); updating later (commit and push, Vercel redeploys). Remind: don't publish with samples only.
- [ ] **Step 3: Verify** every command in the guide by running `npm install`, `npm run build` on a clean checkout of the repo state. Expected: success.
- [ ] **Step 4: Commit** `docs: guide for adding work and deploying`.

---

### Task 9: QA pass

**Files:** fix whatever QA finds in the files above.

- [ ] **Step 1:** `npm run dev`, open `http://localhost:3000` in the built-in browser at desktop width. Check: playhead moves, monitor changes at each clip boundary, clicking a clip pauses and shows it, play resumes, Space works when timeline is focused, header links scroll to sections. Console: no errors or hydration warnings.
- [ ] **Step 2:** Same at 375×812 (mobile preset) and 360 wide: order is headline → monitor → timeline, monitor ≤ ~60vh, timeline scrolls horizontally with labels pinned, no page-level horizontal scroll.
- [ ] **Step 3:** Reduced motion (emulate `prefers-reduced-motion: reduce`): nothing moves on load; image sets have previous/next.
- [ ] **Step 4:** Keyboard only: Tab through header, button, play/pause, every clip, every form field; focus always visible.
- [ ] **Step 5:** Accessibility pass with the `design-skills:accessibility-audit` checklist (contrast of Ink text on each clip color, labels, live region). Lighthouse mobile run if available; target performance ≥ 90 and accessibility ≥ 95.
- [ ] **Step 6:** Anti-slop check against Global Constraints' banned list; screenshot desktop and mobile for Mark.
- [ ] **Step 7:** `npm test` and `npm run build` pass. Commit `fix: QA findings`.
