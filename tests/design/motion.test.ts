import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Normalise CRLF so the regexes below work on any checkout.
const css = readFileSync(join(process.cwd(), "app", "globals.css"), "utf8").replace(/\r\n/g, "\n");

const MOTION = "@media (prefers-reduced-motion: no-preference)";

/** Body of the block opened by the first `{` after `header` (searching from `from`), braces balanced. */
function blockAt(source: string, header: string, from = 0): { body: string; end: number } | null {
  const start = source.indexOf(header, from);
  if (start < 0) return null;
  const open = source.indexOf("{", start);
  let depth = 0;
  let i = open;
  for (; i < source.length; i++) {
    if (source[i] === "{") depth++;
    if (source[i] === "}" && --depth === 0) break;
  }
  return { body: source.slice(open + 1, i), end: i + 1 };
}

/** The css with every no-preference media block cut out, plus the blocks themselves. */
function splitMotion(source: string): { outside: string; inside: string } {
  let outside = "";
  let inside = "";
  let from = 0;
  for (;;) {
    const start = source.indexOf(MOTION, from);
    const block = blockAt(source, MOTION, from);
    if (start < 0 || !block) break;
    outside += source.slice(from, start);
    inside += block.body;
    from = block.end;
  }
  return { outside: outside + source.slice(from), inside };
}

describe("tools strip motion", () => {
  it("animates the track only when motion is allowed", () => {
    const { outside, inside } = splitMotion(css);
    expect(inside).toMatch(/\.tools-track\s*\{[^}]*animation:/);
    expect(outside).not.toMatch(/\.tools-track[^{]*\{[^}]*animation/);
  });

  it("stays a scrollable row by default", () => {
    const strip = /\.tools-strip\s*\{([^}]*)\}/.exec(css)?.[1] ?? "";
    expect(strip).toContain("overflow-x: auto");
  });

  it("fades the edges with a mask, over the outer 20% on each side", () => {
    const strip = /\.tools-strip\s*\{([^}]*)\}/.exec(css)?.[1] ?? "";
    expect(strip).toContain("mask-image");
    expect(strip).toMatch(/^\s*mask-image:.*#000 20%.*#000 80%.*transparent/m);
    expect(strip).toMatch(/^\s*-webkit-mask-image:.*#000 20%.*#000 80%.*transparent/m);
  });

  it("blurs the two edges softly and fades the blur inward", () => {
    const shared = /\.tools-fade-left,\s*\.tools-fade-right\s*\{([^}]*)\}/.exec(css)?.[1] ?? "";
    expect(shared).toContain("backdrop-filter: blur(4px)");
    expect(shared).toContain("-webkit-backdrop-filter: blur(4px)");
    expect(shared).toContain("width: 20%");
    expect(shared).toContain("position: absolute");
    for (const [side, dir] of [["left", "right"], ["right", "left"]]) {
      const rule = new RegExp(`\\}\\n\\.tools-fade-${side}\\s*\\{([^}]*)\\}`).exec(css)?.[1] ?? "";
      expect(rule, side).toMatch(new RegExp(`^\\s*mask-image: linear-gradient\\(to ${dir}, #000, transparent\\);$`, "m"));
      expect(rule, side).toMatch(new RegExp(`^\\s*-webkit-mask-image: linear-gradient\\(to ${dir}, #000, transparent\\);$`, "m"));
    }
  });

  it("keeps the fade and blur under reduced motion and animates nothing in them", () => {
    const { outside, inside } = splitMotion(css);
    expect(outside).toContain(".tools-fade-left");
    expect(outside).toContain(".tools-fade-right");
    expect(inside).not.toContain("tools-fade");
    expect(outside).not.toMatch(/\.tools-fade[^{]*\{[^}]*(?:animation|transition)/);
  });
});
