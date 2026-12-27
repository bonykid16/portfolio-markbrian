import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { ReelVideo } from "@/components/ReelVideo";

const play = vi.spyOn(HTMLMediaElement.prototype, "play");
const pause = vi.spyOn(HTMLMediaElement.prototype, "pause");
let paused = true;
let report: (visible: boolean) => void = () => {};

function media(...matching: string[]) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: matching.includes(query),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

beforeEach(() => {
  paused = true;
  play.mockImplementation(() => {
    paused = false;
    return Promise.resolve();
  });
  pause.mockImplementation(() => {
    paused = true;
  });
  Object.defineProperty(HTMLMediaElement.prototype, "paused", { configurable: true, get: () => paused });
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(cb: (entries: { isIntersecting: boolean }[]) => void) {
        report = (visible) => cb([{ isIntersecting: visible }]);
      }
      observe() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  play.mockReset();
  pause.mockReset();
  vi.unstubAllGlobals();
});

test("it is a silent looping video that waits on its poster until it is on screen", () => {
  media("(prefers-reduced-motion: no-preference)");
  const { container } = render(<ReelVideo src="/r.mp4" poster="/r.jpg" />);
  const video = container.querySelector("video")!;
  expect(video.getAttribute("src")).toBe("/r.mp4");
  expect(video.getAttribute("poster")).toBe("/r.jpg");
  expect(video.getAttribute("preload")).toBe("none");
  expect(video.muted).toBe(true);
  expect(video).toHaveAttribute("loop");
  expect(video).toHaveAttribute("playsinline");
  expect(video).toHaveAttribute("aria-hidden", "true");
  expect(play).not.toHaveBeenCalled();
});

test("it plays when it comes on screen and pauses when it leaves", () => {
  media("(prefers-reduced-motion: no-preference)");
  render(<ReelVideo src="/r.mp4" poster="/r.jpg" />);
  act(() => report(true));
  expect(play).toHaveBeenCalledTimes(1);
  act(() => report(false));
  expect(pause).toHaveBeenCalledTimes(1);
  act(() => report(true));
  expect(play).toHaveBeenCalledTimes(2);
});

test("it stays on its poster with reduced motion or saved data", () => {
  media();
  render(<ReelVideo src="/r.mp4" poster="/r.jpg" />);
  act(() => report(true));
  expect(play).not.toHaveBeenCalled();
  media("(prefers-reduced-motion: no-preference)");
  vi.stubGlobal("navigator", { ...navigator, connection: { saveData: true } });
  render(<ReelVideo src="/r.mp4" poster="/r.jpg" />);
  act(() => report(true));
  expect(play).not.toHaveBeenCalled();
});

test("the reel file and its poster exist and are small enough for a phone", async () => {
  const { statSync } = await import("node:fs");
  const { join } = await import("node:path");
  const { PROJECTS } = await import("@/content/projects");
  const reels = PROJECTS.flatMap((p) =>
    p.media.type === "site" && p.media.reel ? [p.media.reel, ...(p.media.reel.phone ? [p.media.reel.phone] : [])] : [],
  );
  const slides = PROJECTS.flatMap((p) => (p.media.type === "site" ? (p.media.reel?.slides ?? []) : []));
  for (const slide of slides) {
    const size = statSync(join(process.cwd(), "public", slide.src)).size;
    expect(size).toBeGreaterThan(1000);
    expect(size).toBeLessThan(400 * 1024);
    expect(slide.alt.length).toBeGreaterThan(20);
  }
  expect(reels.length).toBeGreaterThan(0);
  for (const reel of reels) {
    expect(statSync(join(process.cwd(), "public", reel.src)).size).toBeLessThan(8 * 1024 * 1024);
    expect(statSync(join(process.cwd(), "public", reel.poster)).size).toBeGreaterThan(1000);
  }
});
