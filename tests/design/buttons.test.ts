import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(join(process.cwd(), "app", "buttons.css"), "utf8").replace(/\r\n/g, "\n");
const globals = readFileSync(join(process.cwd(), "app", "globals.css"), "utf8").replace(/\r\n/g, "\n");

const MOTION = "@media (prefers-reduced-motion: no-preference)";

/** The body of the no-preference block, braces balanced. */
function motion(source: string): { inside: string; outside: string } {
  const start = source.indexOf(MOTION);
  if (start < 0) return { inside: "", outside: source };
  const open = source.indexOf("{", start);
  let depth = 0;
  let i = open;
  for (; i < source.length; i++) {
    if (source[i] === "{") depth++;
    if (source[i] === "}" && --depth === 0) break;
  }
  return { inside: source.slice(open + 1, i), outside: source.slice(0, start) + source.slice(i + 1) };
}

describe("the three button moves", () => {
  it("is loaded by the global stylesheet", () => {
    expect(globals).toMatch(/@import\s+["']\.\/buttons\.css["']/);
  });

  it("styles only the btn classes", () => {
    const bare = css.replace(/\/\*[\s\S]*?\*\//g, "");
    const selectors = [...bare.matchAll(/(?:^|[{};])\s*([^\s{};@][^{};]*)\{/g)].map((m) => m[1].trim());
    expect(selectors.filter((s) => !/^\.btn-/.test(s))).toEqual([]);
  });

  it("stays flat: no gradient, shadow, blur or filter", () => {
    const bare = css.replace(/\/\*[\s\S]*?\*\//g, "");
    expect(bare).not.toMatch(/gradient|shadow|blur|filter|backdrop|mix-blend-mode/);
  });

  it("moves things only inside no-preference, and only with transform-like properties", () => {
    const { inside, outside } = motion(css);
    expect(outside).not.toMatch(/transition\s*:|animation\s*:|@keyframes/);
    expect(outside).not.toMatch(/\btranslate\s*:\s*0 \d/);
    expect(outside).not.toMatch(/translateY/);
    expect(inside).toMatch(/transition\s*:/);
    for (const t of inside.matchAll(/transition\s*:\s*([^;]+);/g)) {
      expect(t[1], t[1]).toMatch(/^(transform|translate|scale)\b/);
    }
  });

  it("shows the hover fill at once when motion is reduced", () => {
    const { outside } = motion(css);
    expect(outside).toMatch(/\.btn-fill:is\(:hover, :focus-visible\)::before\s*\{[^}]*scale:\s*1/);
  });

  it("does not move a disabled button", () => {
    expect(css).toMatch(/:not\(:disabled\)/);
  });
});
