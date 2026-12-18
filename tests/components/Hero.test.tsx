import { existsSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { Hero } from "@/components/Hero";
import { SITE } from "@/content/site";

test("renders the headline as the only h1, named by one sentence", () => {
  render(<Hero />);
  const headings = screen.getAllByRole("heading", { level: 1 });
  expect(headings).toHaveLength(1);
  expect(headings[0]).toHaveAccessibleName(/Websites, videos, reels, posts and ads for small businesses/);
  expect(SITE.hero.headline.full).toBe("Websites, videos, reels, posts and ads for small businesses.");
});

test("the rotating words sit in one aria-hidden wrapper, first word first", () => {
  const { container } = render(<Hero />);
  const h1 = container.querySelector("h1")!;
  const words = Array.from(h1.querySelectorAll(".hero-word"));
  expect(words.map((w) => w.textContent)).toEqual(["Websites", "Videos", "Reels", "Posts", "Ads"]);
  expect(words.map((w) => w.textContent)).toEqual(SITE.hero.headline.words);
  const wrapper = words[0].closest('[aria-hidden="true"]');
  expect(wrapper).not.toBeNull();
  expect(h1.contains(wrapper)).toBe(true);
  for (const w of words) expect(w.closest('[aria-hidden="true"]')).toBe(wrapper);
  // All five share one parent (one grid cell stack), and the first is the default-visible child.
  expect(new Set(words.map((w) => w.parentElement)).size).toBe(1);
  expect(words[0].parentElement!.firstElementChild).toBe(words[0]);
  expect(wrapper).toHaveTextContent(SITE.hero.headline.rest);
});

test("the sr-only sentence is outside the aria-hidden wrapper", () => {
  const { container } = render(<Hero />);
  const h1 = container.querySelector("h1")!;
  const sr = h1.querySelector(".sr-only")!;
  expect(sr).toHaveTextContent(SITE.hero.headline.full);
  expect(sr.closest('[aria-hidden="true"]')).toBeNull();
  expect(sr).not.toHaveAttribute("aria-hidden");
});

test('has two links: "See my work" to #selected-work and "Send a message" to #contact', () => {
  render(<Hero />);
  expect(screen.getByRole("link", { name: "See my work" })).toHaveAttribute("href", "#selected-work");
  expect(screen.getByRole("link", { name: "Send a message" })).toHaveAttribute("href", "#contact");
  expect(screen.getAllByRole("link")).toHaveLength(2);
});

test("shows the sentence about Mark and the status line", () => {
  render(<Hero />);
  expect(screen.getByText(SITE.hero.sub)).toBeInTheDocument();
  expect(screen.getByText("Available for work")).toBeInTheDocument();
});

test("the status line has a green online dot with a ping ring, hidden from screen readers", () => {
  render(<Hero />);
  const line = screen.getByText("Available for work");
  const dot = line.querySelector('[data-testid="status-dot"]')!;
  expect(dot).not.toBeNull();
  expect(dot).toHaveAttribute("aria-hidden", "true");
  expect(dot).toHaveClass("bg-online", "rounded-full", "size-2.5");
  expect(dot).not.toHaveClass("bg-ink");
  const ping = dot.querySelector(".status-ping")!;
  expect(ping).not.toBeNull();
  expect(ping).toHaveClass("absolute", "inset-0", "rounded-full", "bg-online");
});

test("has no timeline or device frame", () => {
  const { container } = render(<Hero />);
  expect(screen.queryByTestId("timeline")).toBeNull();
  expect(screen.queryByRole("slider")).toBeNull();
  expect(container.querySelector(".device")).toBeNull();
});

const CLIPPED = ["Websites", "Videos", "Reels", "Posts", "Ads"];
/** Websites and Posts borrow another word's clip until they have their own. */
const FILE: Record<string, string> = { Websites: "reels", Videos: "videos", Reels: "reels", Posts: "videos", Ads: "ads" };
const wordsOf = (container: HTMLElement) => Array.from(container.querySelectorAll<HTMLElement>(".hero-word"));

test("each word carries muted looping footage inside its letters", () => {
  const { container } = render(<Hero />);
  for (const name of CLIPPED) {
    const word = wordsOf(container).find((w) => w.textContent === name)!;
    const fill = word.querySelector(":scope > .hero-fill")!;
    expect(fill, name).not.toBeNull();
    const video = fill.querySelector("video")!;
    const file = `/work/hero/${FILE[name]}`;
    expect(video.muted, name).toBe(true);
    for (const attr of ["autoplay", "loop", "playsinline", "disablepictureinpicture"]) {
      expect(video.hasAttribute(attr), `${name} ${attr}`).toBe(true);
    }
    expect(video).toHaveAttribute("preload", "auto");
    expect(video).toHaveAttribute("poster", `${file}.jpg`);
    expect(video).toHaveAttribute("aria-hidden", "true");
    expect(video).toHaveAttribute("tabindex", "-1");
    const source = video.querySelector("source")!;
    expect(source).toHaveAttribute("src", `${file}.mp4`);
    expect(source).toHaveAttribute("type", "video/mp4");
    expect(source).toHaveAttribute("media", "(prefers-reduced-motion: no-preference)");
    expect(fill.querySelector(".hero-fill-text")).toHaveTextContent(name);
  }
});

test("every rotating word has footage, and no video sits anywhere else", () => {
  const { container } = render(<Hero />);
  for (const word of wordsOf(container)) {
    expect(word.querySelector(":scope > .hero-fill video"), word.textContent!).not.toBeNull();
  }
  expect(container.querySelectorAll("video")).toHaveLength(CLIPPED.length);
});

test("the server HTML already says muted, so autoplay is allowed on first load", () => {
  const videos = renderToStaticMarkup(<Hero />).match(/<video[^>]*>/g) ?? [];
  expect(videos).toHaveLength(CLIPPED.length);
  for (const tag of videos) expect(tag).toMatch(/\smuted=""/);
});

test("every clip and poster named in the content exists in public/", () => {
  const clips = Object.values(SITE.hero.clips);
  expect(Object.keys(SITE.hero.clips)).toEqual(CLIPPED);
  for (const clip of clips) {
    for (const path of [clip!.src, clip!.poster]) {
      expect(existsSync(join(process.cwd(), "public", path)), path).toBe(true);
    }
  }
});
