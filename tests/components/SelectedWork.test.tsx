import { render, screen, within } from "@testing-library/react";
import { SelectedWork } from "@/components/SelectedWork";
import type { Project } from "@/content/types";

const reel: Project = {
  id: "reel-a",
  title: "Reel A",
  track: "animation",
  description: "A short cartoon.",
  media: { type: "video", src: "/a.mp4", poster: "/a.jpg" },
};
const liveSite: Project = {
  id: "live-site",
  title: "Bakery site",
  track: "web",
  description: "Hours and menu.",
  year: "2026",
  caseStudy: "/work/bakery",
  media: {
    type: "site",
    screenshot: "/s.png",
    desktopScreenshot: "/s-desktop.png",
    url: "https://bakery.example.com/",
  },
};
const sampleSite: Project = {
  id: "sample-site",
  title: "Sample site",
  track: "web",
  description: "A menu page.",
  media: { type: "site", screenshot: "/s2.svg", url: "#" },
  sample: true,
};

test("selected work shows only websites, one card each", () => {
  render(<SelectedWork projects={[reel, liveSite, sampleSite]} />);
  expect(screen.getByRole("heading", { level: 2, name: "Selected work" })).toBeInTheDocument();
  const cards = screen.getAllByRole("listitem");
  expect(cards).toHaveLength(2);
  expect(screen.queryByText("Reel A")).toBeNull();
});

test("a website card shows its address, label, year, title and links", () => {
  render(<SelectedWork projects={[liveSite]} />);
  const card = screen.getByRole("listitem");
  expect(within(card).getByText("bakery.example.com")).toBeInTheDocument();
  expect(within(card).getByText("Website")).toBeInTheDocument();
  expect(within(card).getByText("2026")).toBeInTheDocument();
  expect(within(card).getByRole("heading", { level: 3, name: "Bakery site" })).toBeInTheDocument();
  expect(within(card).getByAltText("Bakery site, home page").getAttribute("src")).toContain("s-desktop.png");
  expect(within(card).getByRole("link", { name: /View case study/ })).toHaveAttribute("href", "/work/bakery");
  expect(within(card).getByRole("link", { name: /Live website/ })).toHaveAttribute(
    "href",
    "https://bakery.example.com/",
  );
});

test("a sample site is tagged and has no links", () => {
  render(<SelectedWork projects={[sampleSite]} />);
  const card = screen.getByRole("listitem");
  expect(within(card).getByText("Sample")).toBeInTheDocument();
  expect(within(card).queryByRole("link")).toBeNull();
});

test("the section is left out when there are no websites yet", () => {
  const { container } = render(<SelectedWork projects={[reel]} />);
  expect(container).toBeEmptyDOMElement();
});

test("a site without a desktop screenshot falls back to its phone screenshot", () => {
  render(<SelectedWork projects={[sampleSite]} />);
  expect(screen.getByAltText("Sample site, home page").getAttribute("src")).toContain("s2.svg");
});
