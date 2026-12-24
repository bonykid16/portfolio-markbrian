import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(join(process.cwd(), "app", "scanner.css"), "utf8").replace(/\r\n/g, "\n");
const globals = readFileSync(join(process.cwd(), "app", "globals.css"), "utf8").replace(/\r\n/g, "\n");

const MOTION = "@media (prefers-reduced-motion: no-preference)";

/** Everything inside the first no-preference block, braces balanced. */
function motionBlocks(source: string): string {
  let inside = "";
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
    inside += source.slice(open + 1, i);
    from = i + 1;
  }
  return inside;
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
    const outside = css.replace(motionBlocks(css), "");
    expect(outside).not.toMatch(/@keyframes/);
    expect(outside).not.toMatch(/animation\s*:/);
    expect(outside).not.toMatch(/transition\s*:/);
    const inside = motionBlocks(css);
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
