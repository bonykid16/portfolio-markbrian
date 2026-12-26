import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { PhoneSlides } from "@/components/PhoneSlides";

const video = { src: "/p.mp4", poster: "/p.jpg" };
const slides = [
  { src: "/a.jpg", alt: "The home page on a phone, with the plaza" },
  { src: "/b.jpg", alt: "The bell tower on a phone" },
  { src: "/c.jpg", alt: "Casa Real in 3D on a phone" },
];

type Watcher = { options?: IntersectionObserverInit; callback: IntersectionObserverCallback };
let watchers: Watcher[] = [];

beforeEach(() => {
  watchers = [];
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
        watchers.push({ callback, options });
      }
      observe() {}
      disconnect() {}
      unobserve() {}
    },
  );
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }));
});
afterEach(() => vi.unstubAllGlobals());

test("it is a sideways swipe row with a name, reachable with the keyboard, and shown on phones only", () => {
  const { container } = render(<PhoneSlides video={video} slides={slides} />);
  const row = screen.getByRole("region", { name: /swipe/i });
  expect(row).toHaveAttribute("tabindex", "0");
  expect(row).toHaveClass("overflow-x-auto", "snap-x", "snap-mandatory");
  expect(container.firstElementChild).toHaveClass("md:hidden");
});

test("the first slide is the phone reel and the rest are screenshots with alt text, loaded lazily", () => {
  const { container } = render(<PhoneSlides video={video} slides={slides} />);
  const row = screen.getByRole("region", { name: /swipe/i });
  expect(row.children).toHaveLength(4);
  expect(row.children[0].querySelector("video")!.getAttribute("src")).toBe("/p.mp4");
  const pictures = [...row.querySelectorAll("img")];
  expect(pictures).toHaveLength(3);
  pictures.forEach((img, i) => {
    expect(img.getAttribute("alt")).toBe(slides[i].alt);
    expect(img.getAttribute("loading")).toBe("lazy");
  });
  expect(container.querySelectorAll("video")).toHaveLength(1);
});

test("nothing slides by itself: there is no timer and no autoplay beyond the reel on screen", () => {
  const timers = vi.spyOn(globalThis, "setInterval");
  render(<PhoneSlides video={video} slides={slides} />);
  expect(timers).not.toHaveBeenCalled();
  timers.mockRestore();
});

test("there is one dot per slide, and the dot of the slide in view is the filled one", () => {
  const { container } = render(<PhoneSlides video={video} slides={slides} />);
  const dots = () => [...container.querySelectorAll("[data-slide-dot]")];
  expect(dots()).toHaveLength(4);
  expect(dots()[0]).toHaveAttribute("data-active", "true");
  const row = screen.getByRole("region", { name: /swipe/i });
  const watcher = watchers.find((w) => w.options?.root === row)!;
  expect(watcher).toBeDefined();
  act(() => watcher.callback([{ target: row.children[2], isIntersecting: true, intersectionRatio: 0.9 } as unknown as IntersectionObserverEntry], {} as IntersectionObserver));
  expect(dots()[2]).toHaveAttribute("data-active", "true");
  expect(dots()[0]).toHaveAttribute("data-active", "false");
  expect(screen.getByText("Screenshot 3 of 4")).toBeInTheDocument();
});

test("the dots are decoration; the position is said in words for screen readers", () => {
  const { container } = render(<PhoneSlides video={video} slides={slides} />);
  expect(container.querySelector("[data-slide-dots]")).toHaveAttribute("aria-hidden", "true");
  expect(screen.getByText("Screenshot 1 of 4")).toHaveClass("sr-only");
});

test("a swipe inside it does not carry on into the page's own sideways row", () => {
  render(<PhoneSlides video={video} slides={slides} />);
  expect(screen.getByRole("region", { name: /swipe/i })).toHaveClass("overscroll-x-contain");
});

test("the frames use no shadow and no gradient", () => {
  const { container } = render(<PhoneSlides video={video} slides={slides} />);
  expect(container.innerHTML).not.toMatch(/shadow|gradient/);
});
