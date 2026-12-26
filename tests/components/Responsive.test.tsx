// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { render, screen, fireEvent, act, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { ContactForm } from "@/components/ContactForm";
import { Hero } from "@/components/Hero";
import { HowIWork } from "@/components/HowIWork";
import { SelectedWork } from "@/components/SelectedWork";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { Tools } from "@/components/Tools";
import { Services } from "@/components/Services";
import { About } from "@/components/About";

const css = readFileSync("app/globals.css", "utf8").replace(/\r\n/g, "\n");

afterEach(cleanup);

describe("phone: the sample conversation comes to the reader", () => {
  let scroll: ReturnType<typeof vi.fn>;
  beforeEach(() => {
    scroll = vi.fn();
    Element.prototype.scrollIntoView = scroll as unknown as Element["scrollIntoView"];
  });
  afterEach(() => {
    delete (Element.prototype as Partial<Element>).scrollIntoView;
    vi.useRealTimers();
  });

  test("nothing scrolls on load", () => {
    render(<HowIWork />);
    expect(scroll).not.toHaveBeenCalled();
  });

  test("tapping a step brings the chat on screen", () => {
    render(<HowIWork />);
    fireEvent.click(screen.getByRole("button", { name: /First draft/ }));
    expect(scroll).toHaveBeenCalledWith({ block: "nearest" });
    expect(scroll.mock.contexts[0]).toContain(screen.getByRole("log", { name: "Sample conversation" }));
  });

  test("so does Play conversation", () => {
    vi.useFakeTimers();
    render(<HowIWork />);
    act(() => {
      fireEvent.click(screen.getByRole("button", { name: "Play conversation" }));
    });
    expect(scroll).toHaveBeenCalledWith({ block: "nearest" });
  });
});

test("the steps are a 2x2 block until there is room for four in a row", () => {
  render(<HowIWork />);
  const list = screen.getByRole("button", { name: /First draft/ }).closest("ol")!;
  expect(list).toHaveClass("grid", "grid-cols-2", "lg:grid-cols-4");
});

test("the email address is never cut mid-word just because the column is narrow", () => {
  render(<ContactForm />);
  const link = screen.getByRole("link", { name: /@/ });
  expect(link).not.toHaveClass("break-all");
  expect(link).toHaveClass("lg:text-2xl", "[overflow-wrap:anywhere]");
});

test("header, work and tools share the same 60rem column as the other sections", () => {
  const header = render(<SiteHeader />).container.querySelector("header > div")!;
  expect(header).toHaveClass("max-w-5xl");
  const work = render(<SelectedWork />).container.querySelector("#selected-work > div")!;
  expect(work).toHaveClass("max-w-[60rem]");
  const tools = render(<Tools />).container.querySelector("#tools")!;
  expect(tools).toHaveClass("max-w-5xl");
});

test("things you tap are at least 44px tall", () => {
  render(
    <>
      <SiteHeader />
      <HowIWork />
      <Services />
      <About />
      <ContactForm />
      <SiteFooter email="someone@example.com" />
    </>,
  );
  const buttons = ["Menu", "Play conversation", "Send", /First draft/, "Where are you based?"].map((name) =>
    screen.getByRole("button", { name }),
  );
  const others = [
    screen.getByRole("textbox", { name: "Type your question" }),
    screen.getByRole("tab", { name: "Websites" }),
    screen.getByRole("link", { name: "someone@example.com" }),
  ];
  for (const el of [...buttons, ...others]) expect(el, el.textContent || el.tagName).toHaveClass("min-h-11");
  expect(screen.getByRole("button", { name: "Copy email" })).toHaveClass("size-11");
});

test("headlines can shrink when the reader makes text very large", () => {
  const { container } = render(
    <>
      <Hero />
      <HowIWork />
      <Services />
      <About />
      <SelectedWork />
      <ContactForm />
    </>,
  );
  expect(container.querySelector("h1")!.className).toContain("clamp(min(3rem,15vw),9vw,6.5rem)");
  const headings = [...container.querySelectorAll("h2")];
  expect(headings).toHaveLength(5);
  for (const h2 of headings) expect(h2.className, h2.textContent!).toContain("clamp(min(2.25rem,11.5vw),5vw,3.75rem)");
});

test("a phone held sideways gets a tighter hero", () => {
  expect(css).toMatch(/@custom-variant short \(@media \(max-height: 500px\)\);/);
  const { container } = render(<Hero />);
  expect(container.querySelector("section")).toHaveClass("short:py-6");
  expect(container.querySelector("h1")!.className).toContain("short:text-[clamp(2rem,11vh,4rem)]");
});

test("on phones the website cards are a swipe row, not a long stack", () => {
  render(<SelectedWork />);
  const list = screen.getByRole("list", { name: "Websites" });
  expect(list).toHaveClass("flex", "snap-x", "snap-mandatory", "overflow-x-auto", "md:grid", "md:grid-cols-2");
  for (const li of list.children) {
    expect(li).toHaveClass("min-w-0", "shrink-0", "snap-start", "md:w-auto");
    // A card whose phone swipe row needs room takes the whole row; the others leave a peek of the next card.
    expect(li.className).toMatch(/\bw-full\b|w-\[85%\]/);
  }
});

test("the tool logos sit closer together on phones and keep their size", () => {
  expect(css).toMatch(/\.tools-list,\n\.tools-copy \{[^}]*gap: 2\.5rem;\n\s*padding-right: 2\.5rem;/);
  expect(css).toMatch(/@media \(min-width: 768px\) \{\n\s*\.tools-list,\n\s*\.tools-copy \{\n\s*gap: 5rem;\n\s*padding-right: 5rem;/);
});

test("a long address in the footer wraps instead of pushing the page sideways", () => {
  render(<SiteFooter email="someone@example.com" />);
  expect(screen.getByRole("link", { name: "someone@example.com" })).toHaveClass("max-w-full", "[overflow-wrap:anywhere]");
});
