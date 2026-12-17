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

describe("hero rotating word motion", () => {
  it("declares the hero-word animation and keyframes only when motion is allowed", () => {
    const { outside, inside } = splitMotion(css);
    expect(inside).toMatch(/\.hero-word\s*\{[^}]*animation:/);
    expect(inside).toContain("@keyframes hero-word");
    expect(outside).not.toContain("@keyframes hero-word");
    expect(outside).not.toMatch(/hero-word[^{]*\{[^}]*animation/);
  });

  it("shows only the first word by default", () => {
    const { outside } = splitMotion(css);
    expect(/\.hero-word\s*\{([^}]*)\}/.exec(outside)?.[1] ?? "").toContain("opacity: 0");
    expect(/\.hero-word:first-child\s*\{([^}]*)\}/.exec(outside)?.[1] ?? "").toContain("opacity: 1");
  });

  it("staggers five words over one 11s loop and pauses on hover", () => {
    const { inside } = splitMotion(css);
    expect(inside).toContain("11s");
    expect(inside).not.toContain("9.6s");
    for (const [n, delay] of [[1, "0s"], [2, "2.2s"], [3, "4.4s"], [4, "6.6s"], [5, "8.8s"]]) {
      expect(inside).toMatch(new RegExp(`\\.hero-word:nth-child\\(${n}\\)\\s*\\{\\s*animation-delay:\\s*${delay}`));
    }
    expect(inside).toMatch(/hover[^{]*\.hero-word\s*\{[^}]*animation-play-state:\s*paused/);
  });

  it("alternates direction: even words enter from above on the down keyframes", () => {
    const { outside, inside } = splitMotion(css);
    expect(inside).toContain("@keyframes hero-word-down");
    expect(outside).not.toContain("hero-word-down");
    const down = blockAt(inside, "@keyframes hero-word-down")!.body;
    expect(down).toMatch(/0%\s*\{[^}]*opacity:\s*0;[^}]*translateY\(-105%\)/);
    expect(down).toMatch(/100%\s*\{[^}]*opacity:\s*0;[^}]*translateY\(105%\)/);
    expect(inside).toMatch(/\.hero-word:nth-child\(even\)\s*\{[^}]*animation-name:\s*hero-word-down/);
    // Odd words (the base keyframes) enter from below and leave upward.
    const up = blockAt(inside, "@keyframes hero-word {")!.body;
    expect(up).toMatch(/0%\s*\{[^}]*translateY\(105%\)/);
    expect(up).toMatch(/100%\s*\{[^}]*translateY\(-105%\)/);
  });

  it("each word leaves exactly as the next enters (20% of 11s is 2.2s)", () => {
    const { inside } = splitMotion(css);
    for (const name of ["@keyframes hero-word {", "@keyframes hero-word-down {"]) {
      const body = blockAt(inside, name)!.body;
      expect(body, name).toMatch(/3\.5%,\s*17%\s*\{[^}]*opacity:\s*1/);
      expect(body, name).toMatch(/20%,\s*100%\s*\{[^}]*opacity:\s*0/);
    }
  });
});

describe("online status dot", () => {
  it("pings only when motion is allowed, so reduced motion gets a plain green dot", () => {
    const { outside, inside } = splitMotion(css);
    expect(inside).toContain("@keyframes status-ping");
    expect(inside).toMatch(/\.status-ping\s*\{[^}]*animation:[^;}]*1\.8s[^;}]*ease-out[^;}]*infinite/);
    const frames = blockAt(inside, "@keyframes status-ping")!.body;
    expect(frames).toContain("scale(2.4)");
    expect(outside).not.toContain("status-ping");
    expect(outside).not.toMatch(/\.status-(?:dot|ping)[^{]*\{[^}]*(?:animation|transition|box-shadow)/);
  });
});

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

describe("soft rise on scroll", () => {
  const bare = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const SUPPORTS = "@supports (animation-timeline: view())";

  /** The @supports block that sits inside a no-preference block, and everything that is not it. */
  function splitRise(): { gated: string; rest: string } {
    const { outside, inside } = splitMotion(bare);
    const block = blockAt(inside, SUPPORTS);
    if (!block) return { gated: "", rest: outside + inside };
    return { gated: block.body, rest: outside + inside.slice(0, inside.indexOf(SUPPORTS)) + inside.slice(block.end) };
  }

  it("exists only when motion is allowed and view() timelines are supported", () => {
    const { gated, rest } = splitRise();
    expect(gated).toMatch(/@keyframes rise\s*\{/);
    expect(gated).toMatch(/\.rise\s*\{[^}]*animation:\s*rise\s/);
    expect(gated).toMatch(/\.rise\s*\{[^}]*animation-timeline:\s*view\(\)/);
    expect(rest).not.toMatch(/@keyframes rise(?![\w-])/);
    expect(rest).not.toMatch(/\.rise(?![\w])/);
    expect(rest.replaceAll(SUPPORTS, "")).not.toContain("animation-timeline");
  });

  it("fades in while moving up 24px with translate, leaving transforms alone", () => {
    const frames = blockAt(splitRise().gated, "@keyframes rise")?.body ?? "";
    expect(frames).toMatch(/from\s*\{\s*opacity:\s*0;\s*translate:\s*0 24px;/);
    expect(frames).toMatch(/to\s*\{\s*opacity:\s*1;\s*translate:\s*0 0;/);
    expect(frames).not.toContain("transform");
  });

  it("sets the timeline and range after the shorthand, which would otherwise reset them", () => {
    const rule = /\.rise\s*\{([^}]*)\}/.exec(splitRise().gated)?.[1] ?? "";
    const shorthand = rule.search(/animation:/);
    expect(shorthand).toBeGreaterThanOrEqual(0);
    expect(rule.indexOf("animation-timeline:")).toBeGreaterThan(shorthand);
    expect(rule.indexOf("animation-range:")).toBeGreaterThan(shorthand);
    expect(rule).toMatch(/animation-range:\s*entry 0px entry 160px/);
  });

  it("gives the second card of a pair a later range, declared after .rise", () => {
    const { gated } = splitRise();
    expect(gated).toMatch(/\.rise-late\s*\{[^}]*animation-range:\s*entry 40px entry 200px/);
    expect(gated.indexOf(".rise-late")).toBeGreaterThan(gated.search(/\.rise\s*\{/));
  });
});
