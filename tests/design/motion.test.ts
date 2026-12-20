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

describe("footage inside the hero words", () => {
  const bare = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const { outside, inside } = splitMotion(bare);
  const guarded = blockAt(inside, "@media screen and (forced-colors: none)")?.body ?? "";
  const rule = (source: string, selector: string) =>
    new RegExp(`(?:^|\\})\\s*${selector.replace(/\./g, "\\.")}\\s*\\{([^}]*)\\}`).exec(source)?.[1] ?? "";

  it("hides the video by default, so reduced motion, print and forced colours get plain ink", () => {
    expect(rule(outside, ".hero-fill video")).toMatch(/display:\s*none/);
    // Nothing else about the footage exists outside the guarded block.
    expect(outside.match(/\.hero-fill[\w-]*/g)).toEqual([".hero-fill"]);
    expect(outside).not.toContain("mix-blend-mode");
    expect(inside.replace(guarded, "")).not.toMatch(/hero-fill|mix-blend-mode/);
  });

  it("shows the video and screen-blends the letters only on screens that allow motion", () => {
    const video = rule(guarded, ".hero-fill video");
    expect(video).toMatch(/display:\s*block/);
    expect(video).toMatch(/position:\s*absolute/);
    expect(video).toMatch(/object-fit:\s*cover/);
    const text = rule(guarded, ".hero-fill-text");
    expect(text).toMatch(/position:\s*relative/);
    expect(text).toMatch(/background:\s*var\(--color-paper\)/);
    expect(text).toMatch(/(?<![\w-])color:\s*#000/);
    expect(text).toMatch(/mix-blend-mode:\s*screen/);
  });

  it("keeps the blend inside the word and leaves the headline the size it was", () => {
    const fill = rule(guarded, ".hero-fill");
    expect(fill).toMatch(/display:\s*inline-block/);
    expect(fill).toMatch(/position:\s*relative/);
    expect(fill).toMatch(/isolation:\s*isolate/);
    expect(fill).toMatch(/overflow:\s*hidden/);
    // Top-aligned, and the negative margin gives back exactly what the text padding adds.
    expect(fill).toMatch(/vertical-align:\s*top/);
    expect(fill).toMatch(/margin:\s*0 -0\.04em -0\.08em/);
    expect(rule(guarded, ".hero-fill-text")).toMatch(/padding:\s*0 0\.04em 0\.08em/);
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

describe("soft rise", () => {
  const bare = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const { outside, inside } = splitMotion(bare);
  const screen = blockAt(inside, "@media screen {")?.body ?? "";
  const rule = (selector: string) =>
    new RegExp(`(?:^|\\})\\s*${selector.replace(/\./g, "\\.")}\\s*\\{([^}]*)\\}`).exec(screen)?.[1] ?? "";

  it("hides only on screens that allow motion, so reduced motion and print show everything", () => {
    expect(screen).toContain(".rise-hidden");
    expect(outside).not.toMatch(/\.rise(?![\w])/);
    expect(inside.replace(screen, "")).not.toMatch(/\.rise(?![\w])/);
  });

  it("starts 40px low and invisible, then plays for 0.8s on its own clock", () => {
    expect(rule(".rise-hidden")).toMatch(/opacity:\s*0;\s*translate:\s*0 40px;/);
    const shown = rule(".rise-hidden.rise-in");
    expect(shown).toMatch(/opacity:\s*1;\s*translate:\s*0 0;/);
    expect(shown).toMatch(/transition:\s*opacity \.8s cubic-bezier\(\.2,\s*\.8,\s*\.2,\s*1\),\s*translate \.8s/);
    expect(shown).not.toContain("transform");
    // The old scroll-linked version barely moved; none of it is left.
    expect(bare).not.toContain("animation-timeline");
    expect(bare).not.toContain("animation-range");
    expect(bare).not.toMatch(/@keyframes rise(?![\w-])/);
    expect(bare).not.toMatch(/\.rise\s*\{/);
  });

  it("delays the second card of a pair, after the shorthand that would reset the delay", () => {
    expect(rule(".rise-late.rise-in")).toMatch(/transition-delay:\s*\.15s/);
    expect(screen.indexOf(".rise-late.rise-in")).toBeGreaterThan(screen.indexOf(".rise-hidden.rise-in"));
  });

  it("never leaves a keyboard-focused block invisible", () => {
    expect(rule(".rise-hidden:focus-within")).toMatch(/opacity:\s*1;\s*translate:\s*0 0;/);
  });
});

describe("the cat", () => {
  const bare = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const { outside, inside } = splitMotion(bare);

  it("moves only when motion is allowed, so reduced motion gets a still, sleeping cat", () => {
    for (const name of ["cat-breath", "cat-z", "cat-blink", "cat-tail", "cat-look", "cat-wave"]) {
      expect(inside, name).toContain(`@keyframes ${name}`);
      expect(outside, name).not.toContain(name);
    }
  });
});
