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

/** Width and height of an mp4, read from its video track header. */
function mp4Size(file: Buffer) {
  const at = file.indexOf("tkhd") + 4; // the version byte
  const end = at + (file[at] === 1 ? 96 : 84);
  return { width: file.readUInt32BE(end - 8) / 65536, height: file.readUInt32BE(end - 4) / 65536 };
}

test("the reels are sharp enough for their window and light enough to stream", async () => {
  const { readFileSync, statSync } = await import("node:fs");
  const { join } = await import("node:path");
  const { PROJECTS } = await import("@/content/projects");
  const at = (path: string) => join(process.cwd(), "public", path);
  const reels = PROJECTS.flatMap((p) => (p.media.type === "site" && p.media.reel ? [p.media.reel] : []));
  expect(reels.length).toBeGreaterThan(0);
  const check = (src: string, width: number, height: number, maxMB: number) => {
    const file = readFileSync(at(src));
    const size = mp4Size(file);
    expect(size.width, src).toBeGreaterThanOrEqual(width);
    expect(size.width / size.height, src).toBeCloseTo(width / height, 2);
    expect(file.length, src).toBeLessThan(maxMB * 1024 * 1024);
  };
  for (const reel of reels) {
    check(reel.src, 1920, 1080, 45);
    expect(statSync(at(reel.poster)).size).toBeGreaterThan(1000);
    if (!reel.phone) continue;
    check(reel.phone.src, 720, 1280, 35);
    check(reel.phone.small, 360, 640, 8);
    expect(statSync(at(reel.phone.poster)).size).toBeGreaterThan(1000);
  }
});
