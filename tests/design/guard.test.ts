import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "@/app/page";
import { SITE } from "@/content/site";

const ROOT = process.cwd();

/** Every file under `dir` whose name ends in one of `exts`, as { path, text } with LF endings. */
function sources(dir: string, exts: string[]): { path: string; text: string }[] {
  const found: { path: string; text: string }[] = [];
  for (const entry of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
    const rel = `${dir}/${entry.name}`;
    if (entry.isDirectory()) found.push(...sources(rel, exts));
    else if (exts.some((ext) => entry.name.endsWith(ext))) {
      found.push({ path: rel, text: readFileSync(join(ROOT, rel), "utf8").replace(/\r\n/g, "\n") });
    }
  }
  return found;
}

// app/scanner.css is the steel scanner: the one stylesheet allowed gradients and soft shadows. It has its own
// rules in tests/design/scanner.test.ts.
const files = [...sources("components", [".tsx"]), ...sources("app", [".tsx", ".css"])].filter(
  (f) => f.path !== "app/scanner.css",
);
const css = files.find((f) => f.path === "app/globals.css")!.text;

/** Lines that are the Tools edge fade: a mask-image, not a gradient background. */
/** The one soft shadow, on the Send a message card. Wide, low, ink at 12%. */
const CARD_SHADOW = "shadow-[0_16px_40px_-12px_rgba(10,10,10,0.12)]";

const MASK_LINE = /^\s*(?:-webkit-)?mask-image\s*:.*$/gm;

function offenders(pattern: RegExp, scope = files, strip?: RegExp): string[] {
  const hits: string[] = [];
  for (const { path, text } of scope) {
    const body = strip ? text.replace(strip, "") : text;
    for (const m of body.matchAll(new RegExp(pattern.source, pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`))) {
      hits.push(`${path}: ${m[0]}`);
    }
  }
  return hits;
}

describe("no old colour classes", () => {
  const OLD_UTILITIES = /(?<![\w-])(?:[a-z-]+:)*(?:bg-(?:bench|panel|playhead|animation|video|social|web)|text-(?:playhead|animation|video|social|web))(?![\w-])/;
  const OLD_VARS = /var\(--color-(?:animation|video|social|web|playhead|bench|panel)\)/;
  // from-/via-/to- only as a whole class token, so `auto-rows` and `back-to-top` do not match.
  const GRADIENT_STOPS = /(?<![\w-])(?:[a-z-]+:)*(?:from|via|to)-[a-z]/;

  it("uses none of the retired colour utilities", () => {
    expect(offenders(OLD_UTILITIES)).toEqual([]);
  });

  it("uses none of the retired colour variables", () => {
    expect(offenders(OLD_VARS)).toEqual([]);
  });

  it("has no gradient stops or gradient utilities", () => {
    expect(offenders(GRADIENT_STOPS)).toEqual([]);
    expect(offenders(/(?<![\w-])(?:[a-z-]+:)*bg-(?:gradient|linear|radial|conic)/)).toEqual([]);
  });

  it("has no gradient anywhere except the Tools mask-image", () => {
    expect(offenders(/(?:linear|radial|conic)-gradient|gradient/, files, MASK_LINE)).toEqual([]);
    // The exception is exactly the mask, still present.
    expect(css.match(MASK_LINE)?.length).toBeGreaterThan(0);
  });
});

describe("no shadows", () => {
  it("uses no shadow utility class", () => {
    const tsx = files.filter((f) => f.path.endsWith(".tsx"));
    // The contact card's one soft shadow is the exception (BIBLE section 3), and only that exact class.
    const stripped = tsx.map((f) =>
      f.path === "components/ContactForm.tsx" ? { ...f, text: f.text.replace(CARD_SHADOW, "") } : f,
    );
    expect(offenders(/(?<![\w-])(?:[a-z-]+:)*shadow(?:-[\w\[\]./-]+)?(?![\w-])/, stripped)).toEqual([]);
  });

  it("allows the contact card shadow in exactly one place, on the Send a message card", () => {
    const withIt = files.filter((f) => f.text.includes(CARD_SHADOW)).map((f) => f.path);
    expect(withIt).toEqual(["components/ContactForm.tsx"]);
    const form = files.find((f) => f.path === "components/ContactForm.tsx")!.text;
    expect(form.split(CARD_SHADOW)).toHaveLength(2);
  });

  it("uses box-shadow only for flat dots inside .sk-* sketches", () => {
    const bad: string[] = [];
    for (const rule of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const selector = rule[1].trim();
      for (const decl of rule[2].matchAll(/box-shadow\s*:\s*([^;]+);/g)) {
        const sketchOnly = selector.split(",").every((s) => /\.sk-/.test(s));
        // Each shadow: an x and a y offset (an explicit zero blur is allowed) and a colour token.
        const flat = decl[1].split(/,(?![^(]*\))/).every((shadow) => {
          if (!/var\(--color-[a-z]+\)/.test(shadow) || /inset/.test(shadow)) return false;
          const lengths = shadow.replace(/var\([^)]*\)/g, " ").trim().split(/\s+/);
          const numbers = lengths.map((t) => Number.parseFloat(t));
          if (numbers.some(Number.isNaN)) return false;
          return lengths.length === 2 || (lengths.length === 3 && numbers[2] === 0);
        });
        if (!sketchOnly || !flat) bad.push(`${selector}: box-shadow: ${decl[1].trim()}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it("uses no drop-shadow filter or text-shadow", () => {
    expect(offenders(/drop-shadow|text-shadow/)).toEqual([]);
  });
});

describe("every nav target exists", () => {
  it("has a section with that id and a scroll margin under the sticky header", () => {
    const { container } = render(createElement(Home));
    expect(SITE.nav.length).toBeGreaterThan(0);
    for (const { href } of SITE.nav) {
      expect(href.startsWith("#")).toBe(true);
      const target = container.querySelector(`[id="${href.slice(1)}"]`);
      expect(target, `no element with id ${href}`).not.toBeNull();
      expect(target!.className, `${href} has no scroll-mt-`).toMatch(/(?:^|\s)scroll-mt-/);
    }
  });
});

describe("no uppercase labels except the tools strip", () => {
  it("renders exactly one uppercase element, the Tools label", () => {
    const { container } = render(createElement(Home));
    const upper = Array.from(container.querySelectorAll(".uppercase"));
    expect(upper).toHaveLength(1);
    expect(upper[0].closest("#tools")).not.toBeNull();
  });

  it("never sets text-transform: uppercase in the stylesheet", () => {
    expect(css).not.toMatch(/text-transform\s*:\s*uppercase/);
  });
});
