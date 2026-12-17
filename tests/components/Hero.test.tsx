import { render, screen } from "@testing-library/react";
import { Hero } from "@/components/Hero";
import { SITE } from "@/content/site";

test("renders the headline as the only h1", () => {
  render(<Hero />);
  const headings = screen.getAllByRole("heading", { level: 1 });
  expect(headings).toHaveLength(1);
  expect(headings[0]).toHaveTextContent("Websites and videos for small businesses.");
  expect(headings[0]).toHaveTextContent(SITE.hero.headline);
});

test('has two links: "See my work" to #selected-work and "Send a message" to #contact', () => {
  render(<Hero />);
  expect(screen.getByRole("link", { name: "See my work" })).toHaveAttribute("href", "#selected-work");
  expect(screen.getByRole("link", { name: "Send a message" })).toHaveAttribute("href", "#contact");
  expect(screen.getAllByRole("link")).toHaveLength(2);
});

test("shows the sentence about Mark and the status line", () => {
  render(<Hero />);
  expect(screen.getByText(SITE.hero.sub)).toBeInTheDocument();
  expect(screen.getByText("Available for work")).toBeInTheDocument();
});

test("has no timeline or device frame", () => {
  const { container } = render(<Hero />);
  expect(screen.queryByTestId("timeline")).toBeNull();
  expect(screen.queryByRole("slider")).toBeNull();
  expect(container.querySelector(".device")).toBeNull();
});
