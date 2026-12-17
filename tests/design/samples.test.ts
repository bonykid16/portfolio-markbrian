import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const DIR = join(process.cwd(), "public/work/samples");
const files = readdirSync(DIR).filter((name) => name.endsWith(".svg"));

describe("sample placeholder images", () => {
  it("has all twelve samples", () => {
    expect(files.length).toBeGreaterThanOrEqual(12);
  });

  it.each(files)("%s uses only neutral grey fills", (name) => {
    const svg = readFileSync(join(DIR, name), "utf8");
    const fills = [...svg.matchAll(/fill="(#[0-9a-fA-F]{6})"/g)].map((m) => m[1]);
    expect(fills.length).toBeGreaterThan(0);
    for (const hex of fills) {
      const r = hex.slice(1, 3);
      const g = hex.slice(3, 5);
      const b = hex.slice(5, 7);
      expect([hex, r === g && g === b]).toEqual([hex, true]);
    }
  });
});
