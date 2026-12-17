import { render, screen, within, fireEvent } from "@testing-library/react";
import { SiteHeader } from "@/components/SiteHeader";

test("shows the name as a link home and the five links", () => {
  render(<SiteHeader />);
  expect(screen.getByRole("link", { name: "Mark Bonilla" })).toHaveAttribute("href", "#top");
  const nav = screen.getByRole("navigation", { name: "Main" });
  const expected = [
    ["Work", "#selected-work"],
    ["What I make", "#services"],
    ["Process", "#process"],
    ["About", "#about"],
    ["Contact", "#contact"],
  ];
  for (const [label, href] of expected) {
    expect(within(nav).getByRole("link", { name: label })).toHaveAttribute("href", href);
  }
});

test("Contact link is the ink button", () => {
  render(<SiteHeader />);
  expect(screen.getByRole("link", { name: "Contact" }).className).toContain("bg-ink");
});

test("the menu button opens and closes the links on phones", () => {
  render(<SiteHeader />);
  const menu = screen.getByRole("button", { name: "Menu" });
  expect(menu).toHaveAttribute("aria-expanded", "false");
  fireEvent.click(menu);
  expect(menu).toHaveAttribute("aria-expanded", "true");
  fireEvent.click(screen.getByRole("link", { name: "About" }));
  expect(menu).toHaveAttribute("aria-expanded", "false");
  fireEvent.click(menu);
  expect(menu).toHaveAttribute("aria-expanded", "true");
  fireEvent.keyDown(document, { key: "Escape" });
  expect(menu).toHaveAttribute("aria-expanded", "false");
});
