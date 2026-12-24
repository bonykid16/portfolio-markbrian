import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import Home from "@/app/page";
import { ParticleDrift } from "@/components/ParticleDrift";
import { setDriftOn } from "@/lib/driftPreference";
import { startParticleDrift } from "@/lib/particleDrift";

vi.mock("@/lib/particleDrift", () => ({ startParticleDrift: vi.fn() }));

const handle = { stop: vi.fn(), pause: vi.fn(), resume: vi.fn() };
const start = vi.mocked(startParticleDrift);

/** Pretends the browser matches exactly these media queries. */
function media(...matching: string[]) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: matching.includes(query),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

const MOTION = "(prefers-reduced-motion: no-preference)";
const NARROW = "(max-width: 639px)";
const TOUCH = "(pointer: coarse)";

let intersect: (visible: boolean) => void;

beforeEach(() => {
  localStorage.clear();
  start.mockReset();
  start.mockReturnValue(handle);
  Object.values(handle).forEach((fn) => fn.mockReset());
  // Run the idle callback at once so the test does not wait for the browser to be idle.
  vi.stubGlobal("requestIdleCallback", (cb: () => void) => {
    cb();
    return 1;
  });
  vi.stubGlobal("cancelIdleCallback", () => {});
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(cb: (entries: { isIntersecting: boolean }[]) => void) {
        intersect = (visible) => cb([{ isIntersecting: visible }]);
      }
      observe() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  cleanup(); // unmount while the stubbed globals still exist
  vi.unstubAllGlobals();
});

test("is a decoration: aria-hidden, never catches a click, not printed or shown in forced colours", () => {
  const { container } = render(<ParticleDrift />);
  const canvas = container.querySelector("canvas")!;
  expect(canvas).toHaveAttribute("aria-hidden", "true");
  expect(canvas).toHaveClass("pointer-events-none", "print:hidden", "forced-colors:hidden");
});

test("stays blank and never starts with reduced motion", () => {
  media();
  const { container } = render(<ParticleDrift />);
  expect(start).not.toHaveBeenCalled();
  expect(container.querySelector("canvas")).not.toHaveAttribute("data-on");
});

test("stays blank when the browser cannot report the motion preference", () => {
  const { container } = render(<ParticleDrift />);
  expect(start).not.toHaveBeenCalled();
  expect(container.querySelector("canvas")).not.toHaveAttribute("data-on");
});

test("stays blank when the visitor asked to save data", () => {
  media(MOTION);
  vi.stubGlobal("navigator", { ...navigator, connection: { saveData: true } });
  render(<ParticleDrift />);
  expect(start).not.toHaveBeenCalled();
});

test("on a desktop it draws the full field at up to 1.5x pixels", () => {
  media(MOTION);
  const { container } = render(<ParticleDrift />);
  expect(start).toHaveBeenCalledWith(container.querySelector("canvas"), { density: 1, maxDpr: 1.5 });
  expect(container.querySelector("canvas")).toHaveAttribute("data-on", "true");
});

test("on a narrow screen it draws a light field: fewer letters, 1x pixels, 30 frames a second", () => {
  media(MOTION, NARROW);
  render(<ParticleDrift />);
  expect(start.mock.calls[0][1]).toEqual({ density: 0.35, maxDpr: 1, fps: 30 });
});

test("on a touch screen it draws the same light field, whatever the width", () => {
  media(MOTION, TOUCH);
  render(<ParticleDrift />);
  expect(start.mock.calls[0][1]).toEqual({ density: 0.35, maxDpr: 1, fps: 30 });
});

test("stays blank when the visitor turned the background off", () => {
  media(MOTION);
  localStorage.setItem("particle-drift", "off");
  const { container } = render(<ParticleDrift />);
  expect(start).not.toHaveBeenCalled();
  expect(container.querySelector("canvas")).not.toHaveAttribute("data-on");
});

test("turning it off stops and hides it; turning it on starts it again", () => {
  media(MOTION);
  const { container } = render(<ParticleDrift />);
  const canvas = container.querySelector("canvas")!;
  expect(canvas).toHaveAttribute("data-on", "true");
  act(() => setDriftOn(false));
  expect(handle.stop).toHaveBeenCalledTimes(1);
  expect(canvas).not.toHaveAttribute("data-on");
  act(() => setDriftOn(true));
  expect(start).toHaveBeenCalledTimes(2);
  expect(canvas).toHaveAttribute("data-on", "true");
});

test("pauses when the page is not showing the canvas and resumes when it is", () => {
  media(MOTION);
  render(<ParticleDrift />);
  intersect(false);
  expect(handle.pause).toHaveBeenCalledTimes(1);
  intersect(true);
  expect(handle.resume).toHaveBeenCalledTimes(1);
});

test("unmounting stops the loop", () => {
  media(MOTION);
  const { unmount } = render(<ParticleDrift />);
  unmount();
  expect(handle.stop).toHaveBeenCalledTimes(1);
});

test("on the home page one canvas is fixed behind the whole page, not inside the hero", () => {
  media(); // the rise-on-scroll effect also reads the motion preference
  const { container } = render(<Home />);
  // The only other canvas on the page is the sand scroll's, inside Selected work.
  const canvases = Array.from(container.querySelectorAll("canvas")).filter((c) => !c.closest("#selected-work"));
  expect(canvases).toHaveLength(1);
  const canvas = canvases[0];
  expect(canvas).toHaveClass("fixed", "-z-10", "h-lvh");
  expect(container.querySelector("section")!.contains(canvas)).toBe(false);
});
