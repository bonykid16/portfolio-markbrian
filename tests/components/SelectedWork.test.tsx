import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SelectedWork } from "@/components/SelectedWork";
import { PROJECTS } from "@/content/projects";
import { SITE } from "@/content/site";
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

const pubmat: Project = {
  id: "pubmat",
  title: "Pubmat",
  track: "social",
  description: "A post.",
  media: { type: "images", srcs: ["/p.svg"] },
};
const promo: Project = {
  id: "promo",
  title: "Promo edit",
  track: "video",
  description: "30s promo.",
  media: { type: "images", srcs: ["/promo.svg"] },
  sample: true,
};

const websites = () => screen.getByRole("list", { name: "Websites" });
const videos = () => screen.getByRole("list", { name: "Video edits" });

test("websites get one card each, in their own list", () => {
  render(<SelectedWork projects={[reel, liveSite, sampleSite]} />);
  expect(screen.getByRole("heading", { level: 2, name: "Selected work" })).toBeInTheDocument();
  expect(within(websites()).getAllByRole("listitem")).toHaveLength(2);
  expect(within(websites()).queryByText("Reel A")).toBeNull();
});

test("the site shows every website in the project list", () => {
  render(<SelectedWork />);
  const sites = PROJECTS.filter((p) => p.track === "web" && p.media.type === "site");
  expect(within(websites()).getAllByRole("listitem")).toHaveLength(sites.length);
  expect(within(websites()).getByRole("heading", { level: 3, name: "Discover Malolos" })).toBeInTheDocument();
});

test("a website card shows its address, label, year, title and links", () => {
  render(<SelectedWork projects={[liveSite]} />);
  const card = within(websites()).getByRole("listitem");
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
  const card = within(websites()).getByRole("listitem");
  expect(within(card).getByText("Sample")).toBeInTheDocument();
  expect(within(card).queryByRole("link")).toBeNull();
});

test("each website card has a decorative browser bar with three dots and the address", () => {
  render(<SelectedWork projects={[liveSite, sampleSite]} />);
  const cards = within(websites()).getAllByRole("listitem");
  const expected = ["bakery.example.com", "your-business.com"];
  cards.forEach((card, i) => {
    const bar = card.querySelector('[aria-hidden="true"].border-b.bg-surface');
    expect(bar).not.toBeNull();
    const dots = bar!.querySelectorAll(".size-2\\.5.rounded-full");
    expect(dots).toHaveLength(3);
    const pill = bar!.querySelector(".rounded-full.border.bg-paper");
    expect(pill).toHaveTextContent(expected[i]);
    expect(within(card).getAllByText(expected[i])).toHaveLength(1);
  });
});

test("website cards have no shadow or gradient and keep the screenshot alt", () => {
  const { container } = render(<SelectedWork projects={[liveSite, sampleSite]} />);
  expect(container.innerHTML).not.toMatch(/shadow|gradient/);
  expect(screen.getByAltText("Bakery site, home page")).toBeInTheDocument();
  expect(screen.getByAltText("Sample site, home page")).toBeInTheDocument();
});

test("a sample card (url #) renders no link", () => {
  render(<SelectedWork projects={[sampleSite]} />);
  expect(within(websites()).queryByRole("link")).toBeNull();
});

test("the section is left out when there are no websites or videos yet", () => {
  const { container } = render(<SelectedWork projects={[pubmat]} />);
  expect(container).toBeEmptyDOMElement();
});

test("a site without a desktop screenshot falls back to its phone screenshot", () => {
  render(<SelectedWork projects={[sampleSite]} />);
  expect(screen.getByAltText("Sample site, home page").getAttribute("src")).toContain("s2.svg");
});

test("heading and intro are centered", () => {
  render(<SelectedWork projects={[liveSite]} />);
  expect(screen.getByRole("heading", { level: 2, name: "Selected work" })).toHaveClass("text-center");
  expect(screen.getByText(SITE.work.intro)).toHaveClass("text-center");
});

test("websites render in a two column grid", () => {
  render(<SelectedWork projects={[liveSite, sampleSite]} />);
  expect(websites().className).toContain("md:grid-cols-2");
});

test("the section is a scroll target that clears the sticky header", () => {
  const { container } = render(<SelectedWork projects={[liveSite]} />);
  const section = container.querySelector("section");
  expect(section).toHaveAttribute("id", "selected-work");
  expect(section).toHaveClass("scroll-mt-24");
});

test("cards are plain frames: no glide, shadow, gradient or old colour classes", () => {
  const { container } = render(<SelectedWork projects={[liveSite, sampleSite, reel]} />);
  expect(container.querySelector("[data-glide]")).toBeNull();
  expect(container.innerHTML).not.toMatch(/shadow|gradient|bg-panel|bg-bench|playhead|site-card/);
});

test("video edits and animated shorts get tiles with a title, and samples are badged", () => {
  render(<SelectedWork projects={[reel, promo, pubmat]} />);
  const items = within(videos()).getAllByRole("listitem");
  expect(items).toHaveLength(2);
  expect(within(items[0]).getByText("Reel A")).toBeInTheDocument();
  expect(within(items[0]).queryByText("Sample")).toBeNull();
  expect(within(items[1]).getByText("Promo edit")).toBeInTheDocument();
  expect(within(items[1]).getByText("Sample")).toBeInTheDocument();
  expect(within(videos()).queryByText("Pubmat")).toBeNull();
});

test("clicking a video opens it in a player that closes again", async () => {
  render(<SelectedWork projects={[reel]} />);
  await userEvent.click(screen.getByRole("button", { name: "Play Reel A" }));
  const player = screen.getByRole("dialog", { name: "Reel A" });
  expect(player.querySelector("video")?.getAttribute("src")).toBe("/a.mp4");
  await userEvent.click(within(player).getByRole("button", { name: "Close" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.getByRole("button", { name: "Play Reel A" })).toHaveFocus();
});

test("a test project says so, and that it is not hosted", () => {
  const testSite: Project = { ...sampleSite, id: "test-site", title: "Test store", sample: undefined, testProject: true, caseStudy: "/work/test" };
  render(<SelectedWork projects={[testSite]} />);
  const card = within(websites()).getByRole("listitem");
  expect(within(card).getByText("Test project")).toBeInTheDocument();
  expect(within(card).getByText("Not hosted")).toBeInTheDocument();
  expect(within(card).queryByText("your-business.com")).toBeNull();
  expect(within(card).queryByText("Sample")).toBeNull();
  expect(within(card).getByRole("link", { name: /View case study/ })).toHaveAttribute("href", "/work/test");
  expect(within(card).queryByRole("link", { name: /Live website/ })).toBeNull();
});
