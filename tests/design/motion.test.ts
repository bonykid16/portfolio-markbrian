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

  it("fades the edges with a mask", () => {
    const strip = /\.tools-strip\s*\{([^}]*)\}/.exec(css)?.[1] ?? "";
    expect(strip).toContain("mask-image");
  });
});
