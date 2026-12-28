import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const DIR = join(process.cwd(), "public/work/samples");
const files = readdirSync(DIR).filter((name) => name.endsWith(".svg"));
// The user asked for the original website placeholder look (teal), so web samples skip the grey rule.
const WEB_SAMPLE = /^web-\d+\.svg$/;
const greyFiles = files.filter((name) => !WEB_SAMPLE.test(name));
const webFiles = files.filter((name) => WEB_SAMPLE.test(name));

describe("sample placeholder images", () => {
  it("has all ten samples (the video edits show only real work)", () => {
    expect(files.length).toBeGreaterThanOrEqual(10);
  });

  it("still has the website samples", () => {
    expect(webFiles.length).toBeGreaterThanOrEqual(4);
  });

  it.each(files)("%s has a fill", (name) => {
    const svg = readFileSync(join(DIR, name), "utf8");
    expect(svg.match(/fill="#[0-9a-fA-F]{6}"/g)?.length ?? 0).toBeGreaterThan(0);
  });

  it.each(greyFiles)("%s uses only neutral grey fills", (name) => {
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
