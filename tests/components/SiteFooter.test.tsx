import { render, screen } from "@testing-library/react";
import { SiteFooter } from "@/components/SiteFooter";

test("the footer shows the email as a mail link when one is set", () => {
  render(<SiteFooter email="hello@example.com" />);
  expect(screen.getByRole("link", { name: "hello@example.com" })).toHaveAttribute(
    "href",
    "mailto:hello@example.com",
  );
});

test("the footer leaves the email out when none is set", () => {
  render(<SiteFooter email="" />);
  expect(screen.queryByRole("link", { name: /@/ })).toBeNull();
  expect(screen.getByRole("link", { name: "Back to top" })).toBeInTheDocument();
});
