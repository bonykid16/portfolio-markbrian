import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const globals = readFileSync(join(root, "app", "globals.css"), "utf8").replace(/\r\n/g, "\n");

/** Every source file under a folder, for a scan. */
function files(dir: string, ext: RegExp): string[] {
  return readdirSync(join(root, dir)).flatMap((name) => {
    const path = join(dir, name);
    return statSync(join(root, path)).isDirectory() ? files(path, ext) : ext.test(name) ? [path] : [];
  });
}

describe("the charcoal browser window (a deliberate exception)", () => {
  it("is used only by the browser window on the website cards", () => {
    expect(globals).toMatch(/--color-chrome: #1c1c1e;/);
    const users = [...files("components", /\.tsx$/), ...files("app", /\.tsx$/)].filter((f) =>
      /-chrome(-bar|-text)?\b/.test(readFileSync(join(root, f), "utf8")),
    );
    expect(users).toEqual([join("components", "BrowserBar.tsx")]);
  });
});

describe("the window dots on the website cards (a deliberate exception)", () => {
  it("are the three Mac window colours, set in globals.css on .bar-dot", () => {
    expect(globals).toMatch(/\.bar-dot\[data-dot="close"\]\s*\{[^}]*#ff5f57/i);
    expect(globals).toMatch(/\.bar-dot\[data-dot="min"\]\s*\{[^}]*#febc2e/i);
    expect(globals).toMatch(/\.bar-dot\[data-dot="zoom"\]\s*\{[^}]*#28c840/i);
  });

  it("are the only place those colours are used", () => {
    const sources = [...files("components", /\.tsx$/), ...files("app", /\.(tsx|css)$/)].filter((f) => !f.endsWith("globals.css"));
    for (const file of sources) {
      expect(readFileSync(join(root, file), "utf8"), file).not.toMatch(/#ff5f57|#febc2e|#28c840/i);
    }
  });
});
