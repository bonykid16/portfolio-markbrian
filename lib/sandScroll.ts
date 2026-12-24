/*
 * Sand scroll: the blocks of a section dissolve into drifting grains below a line near the bottom of the
 * screen and condense back into the page as they scroll up past it. This is the idea of the "Particle
 * Scroll" demo on canvasui.dev, written from scratch for this site. That demo redraws the whole page from
 * an experimental browser feature (HTML-in-Canvas) that most visitors do not have; this version needs
 * nothing special. The grains gather over each block's box while the block itself fades in underneath,
 * and nothing is loaded from another server.
 *
 * It only touches `opacity` on the blocks and draws on one fixed canvas, so the page underneath keeps
 * working: links and buttons stay in the page and the canvas never catches a click.
 */

const INK = "#0a0a0a";

export type SandOptions = {
  /** What to watch for being on screen. The loop sleeps when it is not. Defaults to always on. */
  watch?: Element;
  /** Where the formation line sits, as a fraction of the screen height from the top. */
  line?: number;
  /** How far below the line the dust turns to page, as a fraction of the screen height. */
  band?: number;
  /** Most pixels a grain scatters from its place. */
  spread?: number;
  /** Seconds a block takes to condense. */
  settle?: number;
};

type Grain = { fx: number; fy: number; dx: number; dy: number; sway: number; delay: number; phase: number };
type Block = { el: HTMLElement; p: number; forced: boolean; grains: Grain[]; shown: string | null; off: () => void };

const clamp = (x: number, lo = 0, hi = 1) => Math.min(Math.max(x, lo), hi);
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export function startSandScroll(
  canvas: HTMLCanvasElement,
  blocks: HTMLElement[],
  { watch, line = 0.78, band = 0.45, spread = 240, settle = 1 }: SandOptions = {},
): { stop: () => void } | null {
  const ctx = canvas.getContext("2d");
  if (!ctx || blocks.length === 0) return null;

  let stopped = false;
  let visible = true;
  let raf = 0;
  let last: number | null = null;
  let time = 0;

  const state: Block[] = blocks.map((el) => {
    const block: Block = { el, p: 0, forced: false, grains: [], shown: null, off: () => {} };
    const on = () => (block.forced = true);
    const off = () => (block.forced = false);
    el.addEventListener("focusin", on);
    el.addEventListener("focusout", off);
    block.off = () => {
      el.removeEventListener("focusin", on);
      el.removeEventListener("focusout", off);
    };
    return block;
  });

  function size() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /** Where a block's progress is heading: 0 as dust below the line, 1 as page once it is past the band. */
  function target(b: Block, rect: DOMRect) {
    if (b.forced) return 1;
    const vh = window.innerHeight;
    return clamp((line * vh + band * vh - rect.top) / (band * vh));
  }

  function grainsFor(b: Block, rect: DOMRect) {
    const n = Math.round(clamp((rect.width * rect.height) / 220, 40, 600));
    if (b.grains.length === n) return b.grains;
    b.grains = Array.from({ length: n }, () => {
      const angle = Math.random() * Math.PI * 2;
      const reach = 50 + Math.random() * Math.random() * spread;
      return {
        fx: Math.random(),
        fy: Math.random(),
        dx: Math.cos(angle) * reach,
        dy: Math.sin(angle) * reach + reach * 0.4 + 60, // sand settles downward
        sway: (Math.random() - 0.5) * 60,
        delay: Math.random() * 0.55,
        phase: Math.random() * 40,
      };
    });
    return b.grains;
  }

  function show(b: Block) {
    // Dust only shows through the last stretch of the block's own fade, so the two never fight.
    const opacity = b.p >= 1 ? "" : String(Math.round(smooth(0.72, 1, b.p) * 100) / 100);
    if (opacity === b.shown) return;
    b.shown = opacity;
    if (opacity === "") b.el.style.removeProperty("opacity");
    else b.el.style.opacity = opacity;
  }

  function draw(b: Block, rect: DOMRect) {
    const c = ctx!;
    for (const g of grainsFor(b, rect)) {
      const u = clamp((b.p - g.delay) / (1 - g.delay));
      if (u >= 1) continue;
      const e = 1 - Math.pow(1 - u, 3);
      const x = rect.left + g.fx * rect.width + g.dx * (1 - e) + Math.sin(e * Math.PI) * g.sway + (1 - e) * Math.sin(time * 1.6 + g.phase) * 3;
      const y = rect.top + g.fy * rect.height + g.dy * (1 - e) + (1 - e) * Math.cos(time * 1.3 + g.phase) * 3;
      c.globalAlpha = (0.3 + 0.55 * e) * (u > 0.92 ? (1 - u) / 0.08 : 1);
      const s = 1.2 + e * 1.3;
      c.fillRect(x - s / 2, y - s / 2, s, s);
    }
    c.globalAlpha = 1;
  }

  /** Put every block where it belongs right now, with no animation. */
  function snap() {
    for (const b of state) {
      b.p = target(b, b.el.getBoundingClientRect());
      show(b);
    }
  }

  function frame(now: number) {
    raf = 0;
    if (stopped || !visible) return;
    const dt = last === null ? 0 : clamp((now - last) / 1000, 0, 1 / 30);
    last = now;
    time += dt;
    const vh = window.innerHeight;
    ctx!.clearRect(0, 0, window.innerWidth, vh);
    ctx!.fillStyle = INK;
    for (const b of state) {
      const rect = b.el.getBoundingClientRect();
      const goal = target(b, rect);
      if (b.p < goal) b.p = Math.min(b.p + dt / settle, goal);
      else if (b.p > goal) b.p = Math.max(b.p - dt / (settle * 0.6), goal);
      show(b);
      if (b.p < 1 && rect.bottom > -spread && rect.top < vh + spread) draw(b, rect);
    }
    raf = requestAnimationFrame(frame);
  }

  function wake() {
    if (stopped || !visible || raf) return;
    last = null;
    raf = requestAnimationFrame(frame);
  }

  function sleep() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  function onResize() {
    size();
    wake();
  }
  function onVisibility() {
    visible = intersecting && document.visibilityState !== "hidden";
    if (visible) wake();
    else {
      sleep();
      snap();
      ctx!.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  let intersecting = true;
  const observer =
    watch && typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(
          (entries) => {
            intersecting = entries[entries.length - 1]?.isIntersecting ?? true;
            onVisibility();
          },
          { rootMargin: "300px 0px" },
        )
      : null;
  if (watch) observer?.observe(watch);

  size();
  snap();
  window.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("resize", onResize);
  document.addEventListener("visibilitychange", onVisibility);
  wake();

  return {
    stop() {
      if (stopped) return;
      stopped = true;
      sleep();
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      observer?.disconnect();
      for (const b of state) {
        b.off();
        b.el.style.removeProperty("opacity");
      }
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    },
  };
}
