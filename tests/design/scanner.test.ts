import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(join(process.cwd(), "app", "scanner.css"), "utf8").replace(/\r\n/g, "\n");
const globals = readFileSync(join(process.cwd(), "app", "globals.css"), "utf8").replace(/\r\n/g, "\n");

const MOTION = "@media (prefers-reduced-motion: no-preference)";

/** Splits a stylesheet into what is inside the no-preference blocks (braces balanced) and what is outside. */
function splitMotion(source: string): { inside: string; outside: string } {
  let inside = "";
  let outside = "";
  let from = 0;
  for (;;) {
    const start = source.indexOf(MOTION, from);
    if (start < 0) break;
    const open = source.indexOf("{", start);
    let depth = 0;
    let i = open;
    for (; i < source.length; i++) {
      if (source[i] === "{") depth++;
      if (source[i] === "}" && --depth === 0) break;
    }
    outside += source.slice(from, start);
    inside += source.slice(open + 1, i);
    from = i + 1;
  }
  return { inside, outside: outside + source.slice(from) };
}

describe("the scanner (What I make)", () => {
  it("is loaded by the global stylesheet", () => {
    expect(globals).toMatch(/@import\s+["']\.\/scanner\.css["']/);
  });

  it("styles only its own scn classes", () => {
    const bare = css.replace(/\/\*[\s\S]*?\*\//g, "");
    const selectors = [...bare.matchAll(/(?:^|[{};])\s*([^\s{};@][^{};]*)\{/g)].map((m) => m[1].trim());
    const stray = selectors.filter((s) => !/^(from|to|\d+%)$/.test(s) && !/^\.scn/.test(s));
    expect(stray).toEqual([]);
  });

  it("is a metal surface: it may use gradients and soft shadows, so they live only here", () => {
    expect(css).toMatch(/linear-gradient/);
    expect(css).toMatch(/box-shadow/);
  });

  it("still has no text shadow, drop shadow, blur, backdrop or blend modes (light on phones)", () => {
    expect(css).not.toMatch(/text-shadow|drop-shadow|backdrop-filter|mix-blend-mode|filter\s*:/);
  });

  it("animates only inside no-preference, and only transform and opacity", () => {
    const { inside, outside } = splitMotion(css);
    expect(outside).not.toMatch(/@keyframes/);
    expect(outside).not.toMatch(/animation\s*:/);
    expect(outside).not.toMatch(/transition\s*:/);
    expect(inside).toMatch(/@keyframes scn-sweep/);
    for (const frames of inside.matchAll(/@keyframes[^{]+\{([\s\S]*?\n\s*)\}\s*(?=@|\.|$)/g)) {
      expect(frames[1]).not.toMatch(/\b(top|left|right|bottom|width|height|margin|padding)\s*:/);
    }
  });

  it("stops the scan line while the scanner is off screen", () => {
    expect(css).toMatch(/\.scn\[data-live="false"\][^{]*\{[^}]*animation-play-state:\s*paused/);
  });

  it("has a phone layout", () => {
    expect(css).toMatch(/@media \(max-width: 767px\)/);
  });
});

/** The declarations of the first rule with exactly this selector. */
function rule(selector: string): string {
  const bare = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const start = bare.indexOf(`${selector} {`);
  if (start < 0) return "";
  const open = bare.indexOf("{", start);
  return bare.slice(open + 1, bare.indexOf("}", open));
}

describe("the scanner is black metal", () => {
  it("has a dark body and none of the old light steel", () => {
    const body = rule(".scn");
    expect(body).toMatch(/linear-gradient\(180deg,\s*#[0-2][0-9a-f]{5}/i);
    expect(css).not.toMatch(/#f8f9fa|#e3e6ea|#cbd0d6|#fdfdfd|#dde0e4|#f1f3f5|#aeb4bb/i);
  });

  it("is brushed: fine light lines run across the body", () => {
    expect(rule(".scn")).toMatch(/repeating-linear-gradient\(90deg/);
  });

  it("has dark keys with light labels, and the pressed key is darker still with the blue light", () => {
    expect(rule(".scn-key")).toMatch(/color:\s*#(?:[c-f][0-9a-f]){3}\b/i);
    expect(rule(".scn-key")).toMatch(/linear-gradient\(180deg,\s*#[0-3][0-9a-f]{5}/i);
    expect(css).toMatch(/\.scn-key\[aria-selected="true"\]::before\s*\{[^}]*#2563eb/);
  });

  it("keeps the screen light, so the text and sketches on it keep their contrast", () => {
    expect(rule(".scn-screen")).toMatch(/#fff\b/i);
  });
});

describe("the scanner is a 3D model", () => {
  it("has a thick edge: a stack of hard offset shadows below the body", () => {
    const stack = rule(".scn").match(/0 \d+px 0 #[0-9a-f]{3,6}/gi) ?? [];
    expect(stack.length).toBeGreaterThanOrEqual(5);
  });

  it("is seen in perspective, and the tilt is the scanner's own, not the stage's", () => {
    expect(rule(".scn-stage")).toMatch(/perspective:\s*\d+px/);
    expect(rule(".scn-stage")).not.toMatch(/transform:/);
  });

  it("turns toward the pointer only with a mouse, motion allowed and room on screen", () => {
    const inside = css.slice(css.indexOf("(hover: hover) and (pointer: fine)"));
    expect(css).toMatch(/@media\s*\(prefers-reduced-motion: no-preference\)\s*and\s*\(hover: hover\)\s*and\s*\(pointer: fine\)\s*and\s*\(min-width: 768px\)/);
    expect(inside).toMatch(/transform-style:\s*preserve-3d/);
    expect(inside).toMatch(/rotateX\(var\(--scn-rx/);
    expect(inside).toMatch(/rotateY\(var\(--scn-ry/);
  });

  it("lifts the screen, the dial and the keys off the body, so they shift against it as it turns", () => {
    const tilt = css.slice(css.indexOf("(hover: hover) and (pointer: fine)"));
    for (const part of [".scn-well", ".scn-dial", ".scn-keys"]) {
      expect(tilt).toMatch(new RegExp(`\\${part}\\s*\\{[^}]*translateZ\\(`));
    }
  });

  it("is flat at rest: no 3D transform outside the pointer media query", () => {
    const outside = css.slice(0, css.indexOf("(hover: hover) and (pointer: fine)")).replace(/\/\*[\s\S]*?\*\//g, "");
    expect(outside).not.toMatch(/rotate[XY]\(|translateZ|preserve-3d/);
  });
});

describe("the scanner screen can hold a video", () => {
  it("fills the whole screen, under the readout and the corners", () => {
    expect(css).toMatch(/\.scn-screen > \.scn-video\s*\{[^}]*position:\s*absolute[^}]*inset:\s*0/);
    expect(css).toMatch(/\.scn-video video\s*\{[^}]*object-fit:\s*cover/);
  });

  it("darkens the top of the picture so the readout stays legible, and turns the readout and corners white", () => {
    expect(css).toMatch(/\.scn-video::after\s*\{[^}]*linear-gradient\(180deg,\s*rgba\(0, 0, 0/);
    expect(css).toMatch(/\.scn-screen\[data-video\] \.scn-hud\s*\{[^}]*color:\s*#fff/);
    expect(css).toMatch(/\.scn-screen\[data-video\] \.scn-corner\s*\{[^}]*border-color:\s*#fff/);
  });
});
