import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { startParticleDrift } from "@/lib/particleDrift";

type Ctx = ReturnType<typeof makeCtx>;

/** A 2D context that records what is drawn and which fill colour each letter was drawn with. */
function makeCtx() {
  const fills: string[] = [];
  const stops: unknown[][] = [];
  const ctx = {
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 0,
    font: "",
    textAlign: "",
    textBaseline: "",
    scale: vi.fn(),
    clearRect: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    stroke: vi.fn(),
    fillText: vi.fn(() => {
      fills.push(ctx.fillStyle);
    }),
    createLinearGradient: vi.fn(() => ({ addColorStop: (...args: unknown[]) => stops.push(args) })),
  };
  return Object.assign(ctx, { fills, stops });
}

function makeCanvas(ctx: Ctx | null, width = 800, height = 600) {
  const canvas = document.createElement("canvas");
  Object.defineProperty(canvas, "clientWidth", { value: width });
  Object.defineProperty(canvas, "clientHeight", { value: height });
  canvas.getContext = vi.fn(() => ctx) as unknown as HTMLCanvasElement["getContext"];
  return canvas;
}

let queued: FrameRequestCallback[] = [];
const cancel = vi.fn();

/** Runs the frames queued so far, once, as if the browser called them at `time` ms. */
function step(time = 0) {
  const run = queued;
  queued = [];
  run.forEach((cb) => cb(time));
}

beforeEach(() => {
  queued = [];
  cancel.mockClear();
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => queued.push(cb));
  vi.stubGlobal("cancelAnimationFrame", cancel);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test("draws 90 letters and 25 streaks every frame", () => {
  const ctx = makeCtx();
  const drift = startParticleDrift(makeCanvas(ctx))!;
  step();
  expect(ctx.fillText).toHaveBeenCalledTimes(90);
  expect(ctx.createLinearGradient).toHaveBeenCalledTimes(25);
  drift.stop();
});

test("density scales how many letters and streaks there are", () => {
  const ctx = makeCtx();
  const drift = startParticleDrift(makeCanvas(ctx), { density: 0.5 })!;
  step();
  expect(ctx.fillText).toHaveBeenCalledTimes(45);
  expect(ctx.createLinearGradient).toHaveBeenCalledTimes(13);
  drift.stop();
});

test("the letters drift downward from one frame to the next", () => {
  const ctx = makeCtx();
  const drift = startParticleDrift(makeCanvas(ctx))!;
  step();
  const first = ctx.fillText.mock.calls.map((call) => (call as unknown as [string, number, number])[2]);
  ctx.fillText.mockClear();
  step();
  const second = ctx.fillText.mock.calls.map((call) => (call as unknown as [string, number, number])[2]);
  expect(second).toHaveLength(first.length);
  second.forEach((y, i) => expect(y).toBeGreaterThan(first[i]));
  drift.stop();
});

test("letters are soft ink on white; streaks and mouse links use the accent blue", () => {
  const ctx = makeCtx();
  const drift = startParticleDrift(makeCanvas(ctx))!;
  step();
  expect(new Set(ctx.fills)).toEqual(new Set(["rgba(36, 48, 68, 0.55)"]));
  expect(ctx.stops.filter(([at]) => at === 0).every(([, color]) => String(color).startsWith("rgba(37, 99, 235,"))).toBe(true);
  expect(ctx.stops.filter(([at]) => at === 1).every(([, color]) => color === "transparent")).toBe(true);
  drift.stop();
});

test("letters near the mouse turn accent blue", () => {
  vi.spyOn(Math, "random").mockReturnValue(0.5); // every letter starts in the middle of the canvas
  const ctx = makeCtx();
  const drift = startParticleDrift(makeCanvas(ctx))!;
  window.dispatchEvent(new MouseEvent("mousemove", { clientX: 400, clientY: 300 }));
  step();
  expect(new Set(ctx.fills)).toEqual(new Set(["#2563EB"]));
  drift.stop();
});

test("speed multiplies how fast the letters fall", () => {
  vi.spyOn(Math, "random").mockReturnValue(0.5);
  const slow = makeCtx();
  const fast = makeCtx();
  const a = startParticleDrift(makeCanvas(slow), { speed: 1 })!;
  const b = startParticleDrift(makeCanvas(fast), { speed: 3 })!;
  step();
  const yOf = (ctx: Ctx) => (ctx.fillText.mock.calls[0] as unknown as [string, number, number])[2];
  expect(yOf(fast)).toBeGreaterThan(yOf(slow));
  a.stop();
  b.stop();
});

test("sizes the backing store for the pixel ratio", () => {
  vi.stubGlobal("devicePixelRatio", 2);
  const ctx = makeCtx();
  const canvas = makeCanvas(ctx);
  const drift = startParticleDrift(canvas)!;
  expect(canvas.width).toBe(1600);
  expect(canvas.height).toBe(1200);
  expect(ctx.scale).toHaveBeenCalledWith(2, 2);
  drift.stop();
});

test("returns null when the browser gives no 2D context", () => {
  expect(startParticleDrift(makeCanvas(null))).toBeNull();
});

test("pause stops the loop and resume starts it again", () => {
  const ctx = makeCtx();
  const drift = startParticleDrift(makeCanvas(ctx))!;
  step();
  drift.pause();
  expect(cancel).toHaveBeenCalled();
  ctx.clearRect.mockClear();
  queued = [];
  drift.resume();
  step();
  expect(ctx.clearRect).toHaveBeenCalledTimes(1);
  drift.stop();
});

test("stop cancels the frame, removes its listeners and draws nothing more", () => {
  const remove = vi.spyOn(window, "removeEventListener");
  const ctx = makeCtx();
  const drift = startParticleDrift(makeCanvas(ctx))!;
  step();
  drift.stop();
  expect(cancel).toHaveBeenCalled();
  const removed = remove.mock.calls.map(([type]) => type);
  expect(removed).toContain("mousemove");
  expect(removed).toContain("resize");
  ctx.clearRect.mockClear();
  drift.resume();
  step();
  expect(ctx.clearRect).not.toHaveBeenCalled();
});

test("a hidden tab pauses the loop", () => {
  const ctx = makeCtx();
  const drift = startParticleDrift(makeCanvas(ctx))!;
  step();
  Object.defineProperty(document, "hidden", { configurable: true, value: true });
  document.dispatchEvent(new Event("visibilitychange"));
  expect(cancel).toHaveBeenCalled();
  queued = []; // the cancelled frame never runs in a browser
  Object.defineProperty(document, "hidden", { configurable: true, value: false });
  document.dispatchEvent(new Event("visibilitychange"));
  ctx.clearRect.mockClear();
  step();
  expect(ctx.clearRect).toHaveBeenCalledTimes(1);
  drift.stop();
});

test("maxDpr caps the backing store on dense screens", () => {
  vi.stubGlobal("devicePixelRatio", 3);
  const ctx = makeCtx();
  const canvas = makeCanvas(ctx);
  const drift = startParticleDrift(canvas, { maxDpr: 1 })!;
  expect(canvas.width).toBe(800);
  expect(canvas.height).toBe(600);
  expect(ctx.scale).toHaveBeenCalledWith(1, 1);
  drift.stop();
});

test("fps skips frames that come too soon", () => {
  const ctx = makeCtx();
  const drift = startParticleDrift(makeCanvas(ctx), { fps: 30 })!;
  step(1000);
  expect(ctx.clearRect).toHaveBeenCalledTimes(1);
  step(1016); // 16ms later: too soon for 30 frames a second
  expect(ctx.clearRect).toHaveBeenCalledTimes(1);
  step(1034); // 34ms after the last drawn frame
  expect(ctx.clearRect).toHaveBeenCalledTimes(2);
  drift.stop();
});

test("fps keeps the apparent speed: a longer gap moves the letters further", () => {
  vi.spyOn(Math, "random").mockReturnValue(0.5);
  const ctx = makeCtx();
  const drift = startParticleDrift(makeCanvas(ctx), { fps: 30 })!;
  const y = () => (ctx.fillText.mock.calls[0] as unknown as [string, number, number])[2];
  step(1000);
  const first = y();
  ctx.fillText.mockClear();
  step(1033); // two 60 Hz frames' worth of time
  expect(y() - first).toBeCloseTo(0.3 * (33 / (1000 / 60)), 1);
  drift.stop();
});
