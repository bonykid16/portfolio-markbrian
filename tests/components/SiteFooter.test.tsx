import { render, screen } from "@testing-library/react";
import { SiteFooter } from "@/components/SiteFooter";
import { SITE } from "@/content/site";

test("the footer shows the email as a mail link when one is set", () => {
  render(<SiteFooter email="hello@example.com" />);
  expect(screen.getByRole("link", { name: "hello@example.com" })).toHaveAttribute(
    "href",
    "mailto:hello@example.com",
  );
});

test("the footer leaves the email out when none is set", () => {
  render(<SiteFooter email="" />);
  expect(screen.queryByRole("link")).toBeNull();
});

test("the footer is one centered line with the name and the current year", () => {
  render(<SiteFooter email="hello@example.com" />);
  const footer = screen.getByRole("contentinfo");
  expect(footer).toHaveTextContent(SITE.name);
  expect(footer).toHaveTextContent(String(new Date().getFullYear()));
  const line = footer.querySelector(".border-t");
  expect(line?.className).toMatch(/border-line/);
  expect(line?.className).toMatch(/justify-center/);
  expect(footer.className).toMatch(/max-w-5xl/);
});

test("the footer has no back to top link", () => {
  render(<SiteFooter email="hello@example.com" />);
  expect(screen.queryByRole("link", { name: /back to top/i })).toBeNull();
});
