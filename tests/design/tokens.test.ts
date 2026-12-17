import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(join(process.cwd(), "app", "globals.css"), "utf8");

// The colour tokens live in the plain `@theme {` block (not `@theme inline`).
const themeBlock = /@theme\s*\{([^}]*)\}/.exec(css)?.[1] ?? "";

describe("design tokens", () => {
  it("declares exactly the bible colours", () => {
    expect(themeBlock).toContain("--color-paper: #ffffff");
    expect(themeBlock).toContain("--color-surface: #fafafa");
    expect(themeBlock).toContain("--color-ink: #0a0a0a");
    expect(themeBlock).toContain("--color-muted: #525252");
    expect(themeBlock).toContain("--color-line: #e5e5e5");
    expect(themeBlock).toContain("--color-accent: #2563eb");
    expect(themeBlock).toContain("--color-error: #b42318");
  });

  it("declares the one extra colour, online, exactly once, for status dots", () => {
    expect(themeBlock).toContain("--color-online: #22c55e");
    expect(css.match(/--color-online\s*:/g)).toHaveLength(1);
  });

  it("has no track colours left", () => {
    for (const name of [
      "animation",
      "video",
      "social",
      "web",
      "bench",
      "panel",
      "playhead",
    ]) {
      expect(themeBlock).not.toContain(`--color-${name}:`);
    }
  });

  it("focus ring uses the accent", () => {
    const rule = /:focus-visible\s*\{([^}]*)\}/.exec(css)?.[1] ?? "";
    expect(rule).toContain("var(--color-accent)");
  });
});
