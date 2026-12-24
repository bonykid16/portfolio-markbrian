/*
 * Particle Drift: letters that drift down a white page, linked by thin lines when they come close,
 * with blue streaks rising behind them. Letters near the pointer turn blue and link to it.
 *
 * The drawing code (counts, speeds, link distances, characters) is ported unchanged from the
 * "Particle Drift" background in ThreeUI Community, https://github.com/MengTo/threeui
 * Copyright (c) ThreeUI, MIT License (https://opensource.org/license/mit). The colours are the
 * source's own light-mode palette; the blue is this site's accent. What changed is only around it:
 * no page, fonts or scripts from other servers, it stops when off screen or in a hidden tab,
 * it cleans up after itself, and density and speed are plain options.
 */

const CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ@#$%&*()".split("");
const BLUE = "37, 99, 235";
const INK = "36, 48, 68";

type Node = { x: number; y: number; vy: number; char: string };
type Beam = { x: number; y: number; length: number; speed: number; opacity: number };

export type ParticleDriftOptions = {
  /** Scales the number of letters (90) and streaks (25). */
  density?: number;
  /** Scales how fast both move. */
  speed?: number;
  /** Most device pixels drawn per CSS pixel. Lower is lighter on dense screens. */
  maxDpr?: number;
  /** Most frames drawn per second. Unset draws on every browser frame. Speed looks the same either way. */
  fps?: number;
};

export type ParticleDriftHandle = {
  stop(): void;
  pause(): void;
  resume(): void;
};

export function startParticleDrift(
  canvas: HTMLCanvasElement,
  { density = 1, speed = 1, maxDpr = 2, fps }: ParticleDriftOptions = {},
): ParticleDriftHandle | null {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  let width = 0;
  let height = 0;
  let nodes: Node[] = [];
  let beams: Beam[] = [];
  const mouse = { x: -1000, y: -1000 };

  let frame = 0;
  let running = false;
  let stopped = false;
  let paused = false;
  let lastDrawn = Number.NEGATIVE_INFINITY;
  const minGap = fps ? 1000 / fps : 0;

  const count = (base: number, least: number) => Math.max(least, Math.round(base * density));

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx!.scale(dpr, dpr);
  }

  function initParticles() {
    nodes = Array.from({ length: count(90, 12) }).map(() => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vy: Math.random() * 0.4 + 0.1,
      char: CHARS[Math.floor(Math.random() * CHARS.length)],
    }));

    beams = Array.from({ length: count(25, 4) }).map(() => ({
      x: Math.random() * width,
      y: Math.random() * height,
      length: Math.random() * 100 + 50,
      speed: Math.random() * 6 + 3,
      opacity: Math.random() * 0.5 + 0.3,
    }));
  }

  function draw(time: number) {
    if (!running) return; // a frame that was already queued when it was stopped
    // Capped frame rate: skip frames that come too soon (2ms of slack for timer jitter), and move
    // further on the frames that are drawn so the speed looks the same.
    let step = 1;
    if (minGap) {
      if (time - lastDrawn < minGap - 2) {
        frame = requestAnimationFrame(draw);
        return;
      }
      step = Number.isFinite(lastDrawn) ? Math.min((time - lastDrawn) / (1000 / 60), 3) : 1;
      lastDrawn = time;
    }
    const c = ctx!;
    c.clearRect(0, 0, width, height);

    // 1. Upward streaks (fast)
    beams.forEach((b) => {
      b.y -= b.speed * speed * step;
      if (b.y + b.length < 0) {
        b.y = height + 100;
        b.x = Math.random() * width;
      }
      const g = c.createLinearGradient(b.x, b.y, b.x, b.y + b.length);
      g.addColorStop(0, `rgba(${BLUE}, ${b.opacity})`);
      g.addColorStop(1, "transparent");
      c.strokeStyle = g;
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(b.x, b.y);
      c.lineTo(b.x, b.y + b.length);
      c.stroke();
    });

    // 2. Letters
    c.font = "12px monospace";
    c.textAlign = "center";
    c.textBaseline = "middle";

    // Lines between letters that are close
    c.lineWidth = 0.5;
    for (let i = 0; i < nodes.length; i++) {
      const n1 = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const n2 = nodes[j];
        const d = Math.hypot(n1.x - n2.x, n1.y - n2.y);
        if (d < 120) {
          c.strokeStyle = `rgba(${INK}, ${0.22 * (1 - d / 120)})`;
          c.beginPath();
          c.moveTo(n1.x, n1.y);
          c.lineTo(n2.x, n2.y);
          c.stroke();
        }
      }
    }

    nodes.forEach((n) => {
      n.y += n.vy * speed * step; // slow drift
      if (n.y > height + 20) {
        n.y = -20;
        n.x = Math.random() * width;
      }

      const dist = Math.hypot(mouse.x - n.x, mouse.y - n.y);

      // Letters near the pointer (and now and then any letter) change character
      if (dist < 180 || Math.random() > 0.98) n.char = CHARS[Math.floor(Math.random() * CHARS.length)];

      // Link to the pointer
      if (dist < 180) {
        c.strokeStyle = `rgba(${BLUE}, ${0.5 * (1 - dist / 180)})`;
        c.beginPath();
        c.moveTo(n.x, n.y);
        c.lineTo(mouse.x, mouse.y);
        c.stroke();
      }

      c.fillStyle = dist < 180 ? "#2563EB" : `rgba(${INK}, 0.55)`;
      c.fillText(n.char, n.x, n.y);
    });

    if (running) frame = requestAnimationFrame(draw);
  }

  /** Runs while the host has not paused it and the tab is showing; otherwise it is stopped. */
  function update() {
    const active = !stopped && !paused && !document.hidden;
    if (active && !running) {
      running = true;
      lastDrawn = Number.NEGATIVE_INFINITY;
      frame = requestAnimationFrame(draw);
    } else if (!active && running) {
      running = false;
      cancelAnimationFrame(frame);
    }
  }

  function onMouseMove(e: MouseEvent) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  }

  function onResize() {
    if (canvas.clientWidth === width && canvas.clientHeight === height) return;
    resize();
    initParticles();
  }

  resize();
  initParticles();

  // The canvas follows its parent's size (the hero), not just the window's.
  const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(onResize);
  if (observer) observer.observe(canvas);
  else window.addEventListener("resize", onResize);
  window.addEventListener("mousemove", onMouseMove);
  document.addEventListener("visibilitychange", update);

  update();

  return {
    stop() {
      stopped = true;
      update();
      observer?.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("visibilitychange", update);
    },
    pause() {
      paused = true;
      update();
    },
    resume() {
      paused = false;
      update();
    },
  };
}
