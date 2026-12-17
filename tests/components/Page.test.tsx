import { readFileSync } from "node:fs";
import { render } from "@testing-library/react";
import Home from "@/app/page";

const css = readFileSync("app/globals.css", "utf8").replace(/\r\n/g, "\n");

function indexOfHeading(items: Element[], tag: string, pattern: RegExp) {
  return items.findIndex((el) => el.tagName.toLowerCase() === tag && pattern.test(el.textContent ?? ""));
}

/** The Tools label is a labelled list: find it by the text of the element that names it. */
function indexOfLabelledList(items: Element[], pattern: RegExp) {
  return items.findIndex(
    (el) =>
      el.tagName.toLowerCase() === "ul" &&
      pattern.test(document.getElementById(el.getAttribute("aria-labelledby") ?? "")?.textContent ?? ""),
  );
}

test("the page has exactly one h1", () => {
  const { container } = render(<Home />);
  expect(container.querySelectorAll("h1")).toHaveLength(1);
});

test("the sections follow the planned order", () => {
  const { container } = render(<Home />);
  const items = Array.from(container.querySelectorAll("h1, h2, ul[aria-labelledby]"));
  const order = [
    indexOfHeading(items, "h1", /for small businesses/),
    indexOfHeading(items, "h2", /Selected work/),
    indexOfHeading(items, "h2", /What I make/),
    indexOfHeading(items, "h2", /How a project goes/),
    indexOfHeading(items, "h2", /Who you'll work with/),
    indexOfLabelledList(items, /Tools I use/),
    indexOfHeading(items, "h2", /Got a project/),
  ];
  expect(order.every((i) => i >= 0)).toBe(true);
  expect([...order].sort((a, b) => a - b)).toEqual(order);
});

test("the tools label is a labelled list, not an h2", () => {
  const { container } = render(<Home />);
  const h2s = Array.from(container.querySelectorAll("h2")).map((h) => h.textContent);
  expect(h2s.some((t) => /Tools I use/.test(t ?? ""))).toBe(false);
});

function dividerRule() {
  const start = css.indexOf("main > section + section::before");
  return css.slice(start, css.indexOf("}", start));
}

test("the section divider is one 1px line on each section's top edge", () => {
  expect(css).toContain("main > section + section::before");
  const rule = dividerRule();
  expect(rule).toMatch(/top:\s*0\s*;/);
  expect(rule).toContain("background: var(--color-line)");
  expect(rule).not.toContain("rgb(");
  expect(css).not.toContain("top: -3rem");
  expect(css).not.toContain("top: -4rem");
});

test("the divider is as wide as the max-w-5xl content, whatever the section box is", () => {
  const rule = dividerRule();
  expect(rule).toMatch(/width:[^;]*60rem/);
  expect(rule).toMatch(/left:\s*50%/);
  // No insets measured from the section box, which differs from section to section.
  expect(rule).not.toMatch(/right:/);
  expect(rule).not.toMatch(/left:\s*\d+(\.\d+)?rem/);
});

test("the footer follows the main content", () => {
  const { container } = render(<Home />);
  const main = container.querySelector("main")!;
  const footer = container.querySelector("footer")!;
  expect(main.compareDocumentPosition(footer) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});
