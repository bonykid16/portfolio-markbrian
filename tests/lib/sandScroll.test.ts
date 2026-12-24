import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { startSandScroll } from "@/lib/sandScroll";

// The viewport is 1400 x 900, so the formation line is at 702px and the band under it is 405px tall.
const LINE = 702;
const BAND = 405;
/** The top edge a block needs for its target progress to be `p`. */
const topFor = (p: number) => LINE + BAND - p * BAND;

type Ctx = ReturnType<typeof makeCtx>;
function makeCtx() {
  return {
    fillStyle: "",
    globalAlpha: 1,
    setTransform: vi.fn(),
    clearRect: vi.fn(),
    fillRect: vi.fn(),
  };
}

function makeCanvas(ctx: Ctx | null) {
  const canvas = document.createElement("canvas");
  Object.defineProperty(canvas, "clientWidth", { value: 1400 });
  Object.defineProperty(canvas, "clientHeight", { value: 900 });
  canvas.getContext = vi.fn(() => ctx) as unknown as HTMLCanvasElement["getContext"];
  return canvas;
}

/** A block of the page whose top edge the test controls. */
function makeBlock(top: number, height = 300) {
  const el = document.createElement("div");
  const box = { top, height };
  el.getBoundingClientRect = () =>
    ({ top: box.top, bottom: box.top + box.height, height: box.height, left: 100, right: 700, width: 600, x: 100, y: box.top }) as DOMRect;
  document.body.append(el);
  return { el, box };
}

let queued: FrameRequestCallback[] = [];
const cancel = vi.fn();
let report: (visible: boolean) => void = () => {};

/** Runs the queued frames once, as if the browser called them at `time` ms. */
function step(time = 0) {
  const run = queued;
  queued = [];
  run.forEach((cb) => cb(time));
}
/** About a second and a half of frames. */
function settle() {
  for (let i = 0; i < 90; i++) step(i * 16);
}

beforeEach(() => {
  queued = [];
  cancel.mockClear();
  Object.defineProperty(window, "innerWidth", { value: 1400, configurable: true });
  Object.defineProperty(window, "innerHeight", { value: 900, configurable: true });
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => queued.push(cb));
  vi.stubGlobal("cancelAnimationFrame", cancel);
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
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test("returns null when the canvas has no 2d context", () => {
  expect(startSandScroll(makeCanvas(null), [makeBlock(2000).el])).toBeNull();
});

test("a block still below the line starts as dust: invisible, with grains drifting where it will be", () => {
  const ctx = makeCtx();
  const { el } = makeBlock(1120);
  const sand = startSandScroll(makeCanvas(ctx), [el])!;
  step();
  expect(el.style.opacity).toBe("0");
  expect(ctx.fillRect.mock.calls.length).toBeGreaterThan(40);
  sand.stop();
});

test("a block that is already past the line is whole: no inline opacity and no grains", () => {
  const ctx = makeCtx();
  const { el } = makeBlock(100);
  const sand = startSandScroll(makeCanvas(ctx), [el])!;
  step();
  expect(el.style.opacity).toBe("");
  expect(ctx.fillRect).not.toHaveBeenCalled();
  sand.stop();
});

test("a block on its way is part dust, part page", () => {
  const ctx = makeCtx();
  const { el } = makeBlock(topFor(0.9));
  const sand = startSandScroll(makeCanvas(ctx), [el])!;
  step();
  const opacity = Number(el.style.opacity);
  expect(opacity).toBeGreaterThan(0);
  expect(opacity).toBeLessThan(1);
  expect(ctx.fillRect).toHaveBeenCalled();
  sand.stop();
});

test("scrolling up condenses the dust over about a second instead of jumping", () => {
  const ctx = makeCtx();
  const { el, box } = makeBlock(1500);
  const sand = startSandScroll(makeCanvas(ctx), [el])!;
  step(0);
  box.top = 100; // scrolled until the block is past the line
  step(16);
  step(32);
  expect(el.style.opacity).toBe("0"); // still mostly dust a couple of frames later
  settle();
  expect(el.style.opacity).toBe("");
  sand.stop();
});

test("scrolling back down dissolves a block again", () => {
  const ctx = makeCtx();
  const { el, box } = makeBlock(100);
  const sand = startSandScroll(makeCanvas(ctx), [el])!;
  step(0);
  box.top = 1500;
  settle();
  expect(el.style.opacity).toBe("0");
  sand.stop();
});

test("a block with keyboard focus inside is shown at once", () => {
  const ctx = makeCtx();
  const { el } = makeBlock(1500);
  const link = document.createElement("a");
  link.href = "#x";
  el.append(link);
  const sand = startSandScroll(makeCanvas(ctx), [el])!;
  step(0);
  expect(el.style.opacity).toBe("0");
  link.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
  settle();
  expect(el.style.opacity).toBe("");
  sand.stop();
});

test("grains are soft ink, and the canvas is cleared each frame", () => {
  const ctx = makeCtx();
  const sand = startSandScroll(makeCanvas(ctx), [makeBlock(1120).el])!;
  step();
  expect(ctx.fillStyle).toBe("#0a0a0a");
  expect(ctx.clearRect).toHaveBeenCalled();
  sand.stop();
});

test("stop gives every block back to the page, cancels the frame and draws nothing more", () => {
  const ctx = makeCtx();
  const { el } = makeBlock(1500);
  const sand = startSandScroll(makeCanvas(ctx), [el])!;
  step();
  expect(el.style.opacity).toBe("0");
  sand.stop();
  expect(el.style.opacity).toBe("");
  expect(cancel).toHaveBeenCalled();
  ctx.fillRect.mockClear();
  step();
  expect(ctx.fillRect).not.toHaveBeenCalled();
});

test("when the section is off screen the blocks snap to where they belong and no frames run", () => {
  const ctx = makeCtx();
  const { el, box } = makeBlock(1500);
  const sand = startSandScroll(makeCanvas(ctx), [el], { watch: document.body })!;
  step(0);
  box.top = -800; // scrolled far past it
  report(false);
  expect(el.style.opacity).toBe("");
  queued = [];
  step();
  expect(queued).toHaveLength(0);
  sand.stop();
});

test("a hidden tab runs no frames and a scroll wakes it again", () => {
  const ctx = makeCtx();
  const { el } = makeBlock(1500);
  const sand = startSandScroll(makeCanvas(ctx), [el], { watch: document.body })!;
  step(0);
  report(false);
  queued = [];
  report(true);
  expect(queued.length).toBeGreaterThan(0);
  sand.stop();
});
