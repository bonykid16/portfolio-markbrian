import { render, screen } from "@testing-library/react";
import { Hero } from "@/components/Hero";
import { SITE } from "@/content/site";

test("renders the headline as the only h1, named by one sentence", () => {
  render(<Hero />);
  const headings = screen.getAllByRole("heading", { level: 1 });
  expect(headings).toHaveLength(1);
  expect(headings[0]).toHaveAccessibleName(/Websites, videos, reels, posts and ads for small businesses/);
  expect(SITE.hero.headline.full).toBe("Websites, videos, reels, posts and ads for small businesses.");
});

test("the rotating words sit in one aria-hidden wrapper, first word first", () => {
  const { container } = render(<Hero />);
  const h1 = container.querySelector("h1")!;
  const words = Array.from(h1.querySelectorAll(".hero-word"));
  expect(words.map((w) => w.textContent)).toEqual(["Websites", "Videos", "Reels", "Posts", "Ads"]);
  expect(words.map((w) => w.textContent)).toEqual(SITE.hero.headline.words);
  const wrapper = words[0].closest('[aria-hidden="true"]');
  expect(wrapper).not.toBeNull();
  expect(h1.contains(wrapper)).toBe(true);
  for (const w of words) expect(w.closest('[aria-hidden="true"]')).toBe(wrapper);
  // All five share one parent (one grid cell stack), and the first is the default-visible child.
  expect(new Set(words.map((w) => w.parentElement)).size).toBe(1);
  expect(words[0].parentElement!.firstElementChild).toBe(words[0]);
  expect(wrapper).toHaveTextContent(SITE.hero.headline.rest);
});

test("the sr-only sentence is outside the aria-hidden wrapper", () => {
  const { container } = render(<Hero />);
  const h1 = container.querySelector("h1")!;
  const sr = h1.querySelector(".sr-only")!;
  expect(sr).toHaveTextContent(SITE.hero.headline.full);
  expect(sr.closest('[aria-hidden="true"]')).toBeNull();
  expect(sr).not.toHaveAttribute("aria-hidden");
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

test("the status line has a green online dot with a ping ring, hidden from screen readers", () => {
  render(<Hero />);
  const line = screen.getByText("Available for work");
  const dot = line.querySelector('[data-testid="status-dot"]')!;
  expect(dot).not.toBeNull();
  expect(dot).toHaveAttribute("aria-hidden", "true");
  expect(dot).toHaveClass("bg-online", "rounded-full", "size-2.5");
  expect(dot).not.toHaveClass("bg-ink");
  const ping = dot.querySelector(".status-ping")!;
  expect(ping).not.toBeNull();
  expect(ping).toHaveClass("absolute", "inset-0", "rounded-full", "bg-online");
});

test("has no timeline or device frame", () => {
  const { container } = render(<Hero />);
  expect(screen.queryByTestId("timeline")).toBeNull();
  expect(screen.queryByRole("slider")).toBeNull();
  expect(container.querySelector(".device")).toBeNull();
});
