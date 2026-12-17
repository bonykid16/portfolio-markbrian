import { render, screen, within } from "@testing-library/react";
import { About } from "@/components/About";
import { Tools } from "@/components/Tools";

test("about introduces Mark and lets visitors ask him questions", () => {
  render(<About />);
  expect(screen.getByRole("heading", { level: 2, name: "Who you'll work with" })).toBeInTheDocument();
  expect(screen.getByText(/I'm Mark Bonilla/)).toBeInTheDocument();
  expect(screen.getByRole("log", { name: "Ask me" })).toBeInTheDocument();
  expect(screen.queryByRole("list", { name: "Tools I use" })).toBeNull();
});

test("about centers its heading and paragraphs", () => {
  const { container } = render(<About />);
  const section = container.querySelector("section#about")!;
  expect(section.className).toContain("scroll-mt-24");
  const h2 = screen.getByRole("heading", { level: 2, name: "Who you'll work with" });
  expect(h2.className).toContain("text-center");
  const paragraphs = screen.getAllByText(/I'm Mark Bonilla/).map((p) => p.closest("p")!);
  expect(paragraphs.length).toBeGreaterThan(0);
  paragraphs.forEach((p) => {
    expect(p.className).toContain("text-center");
    expect(p.className).toContain("max-w-[60ch]");
  });
  expect(section.className).not.toContain("grid");
});

test("the chat sits under the text", () => {
  const { container } = render(<About />);
  const paragraphs = Array.from(container.querySelectorAll("section#about p")).filter((p) => !p.closest('[role="log"]') && !p.closest('[role="group"]'));
  const last = paragraphs[paragraphs.length - 1];
  const log = screen.getByRole("log", { name: "Ask me" });
  expect(last.compareDocumentPosition(log) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});

test("the label above the strip is the tiny spaced label, not a heading", () => {
  const { container } = render(<Tools />);
  const label = screen.getByText("Tools I use");
  expect(label.tagName).not.toBe("H2");
  expect(screen.queryByRole("heading")).toBeNull();
  expect(label.className).toContain("uppercase");
  expect(label.className).toContain("text-base");
  expect(label.className).toContain("md:text-lg");
  expect(label.className).toContain("font-medium");
  expect(label.className).toContain("tracking-[0.18em]");
  expect(label.className).toContain("text-muted");
  expect(label.className).toContain("text-center");
  const section = container.querySelector("section#tools")!;
  expect(section).not.toBeNull();
  expect(section.className).toContain("scroll-mt-24");
  expect(section.getAttribute("aria-labelledby")).toBe(label.id);
});

test("one row of logos, named by alt and with no visible names", () => {
  render(<Tools />);
  const tools = screen.getByRole("list", { name: "Tools I use" });
  const items = within(tools).getAllByRole("listitem");
  expect(items).toHaveLength(14);
  items.forEach((li) => {
    const img = li.querySelector("img")!;
    expect(img).not.toBeNull();
    expect(img.getAttribute("alt")).toBeTruthy();
    expect(li.textContent).toBe("");
    expect(img.className).toContain("grayscale");
    expect(img.className).toContain("opacity-60");
    expect(img.className).toContain("hover:opacity-100");
    expect(img.className).toContain("h-12");
    expect(img.className).toContain("w-auto");
    expect(img.getAttribute("height")).toBe("48");
  });
  expect(within(tools).getByRole("img", { name: "Blender" }).getAttribute("src")).toBe("/tools/blender.svg");
  expect(within(tools).getByRole("img", { name: "Slack" }).getAttribute("src")).toBe("/tools/slack.svg");
});

test("a tool without a logo falls back to its name as text", () => {
  render(<Tools tools={[{ name: "Blender", logo: "/tools/blender.svg" }, { name: "Mystery App" }]} />);
  const tools = screen.getByRole("list", { name: "Tools I use" });
  const items = within(tools).getAllByRole("listitem");
  expect(items).toHaveLength(2);
  expect(items[1].querySelector("img")).toBeNull();
  const name = within(items[1]).getByText("Mystery App");
  expect(name.className).toContain("text-muted");
  expect(name.className).toContain("text-base");
});

test("the loop copy is hidden from screen readers and matches the list", () => {
  const { container } = render(<Tools />);
  const tools = screen.getByRole("list", { name: "Tools I use" });
  const copy = container.querySelector('ul[aria-hidden="true"]')!;
  expect(copy).not.toBeNull();
  expect(copy.querySelectorAll("li")).toHaveLength(14);
  expect(tools.parentElement).toBe(copy.parentElement);
});

test("two decorative fade overlays flank the strip and stay out of the accessibility tree", () => {
  const { container } = render(<Tools />);
  const left = container.querySelector(".tools-fade-left") as HTMLElement;
  const right = container.querySelector(".tools-fade-right") as HTMLElement;
  expect(left).not.toBeNull();
  expect(right).not.toBeNull();
  for (const fade of [left, right]) {
    expect(fade.getAttribute("aria-hidden")).toBe("true");
    expect(fade.className).toContain("pointer-events-none");
    expect(fade.textContent).toBe("");
    expect(fade.children).toHaveLength(0);
  }
  const wrap = container.querySelector(".tools-strip")!.parentElement as HTMLElement;
  expect(wrap.className).toContain("relative");
  expect(left.parentElement).toBe(wrap);
  expect(right.parentElement).toBe(wrap);
  // Nothing exposed: the only lists are the named one (the loop copy is aria-hidden).
  expect(screen.getAllByRole("list")).toHaveLength(1);
});
