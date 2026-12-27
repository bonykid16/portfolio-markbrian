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

test("a website shows its address, title and links", () => {
  render(<SelectedWork projects={[liveSite]} />);
  const card = within(websites()).getByRole("listitem");
  expect(within(card).getByText("bakery.example.com")).toBeInTheDocument();
  expect(within(card).getByRole("heading", { level: 3, name: "Bakery site" })).toBeInTheDocument();
  expect(within(card).getByAltText("Bakery site, home page").getAttribute("src")).toContain("s-desktop.png");
  expect(within(card).getByRole("link", { name: /View case study/ })).toHaveAttribute("href", "/work/bakery");
  expect(within(card).getByRole("link", { name: /Live website/ })).toHaveAttribute(
    "href",
    "https://bakery.example.com/",
  );
});

test("a website is only its browser window: no card around it and no words under it", () => {
  render(<SelectedWork projects={[sampleSite]} />);
  const card = within(websites()).getByRole("listitem");
  expect(card.querySelector("article")!.className).not.toMatch(/border|bg-/);
  expect(within(card).getByRole("heading", { level: 3, name: "Sample site" })).toHaveClass("sr-only");
  for (const text of ["A menu page.", "Website", "Sample"]) expect(within(card).queryByText(text)).toBeNull();
  expect(within(card).queryByRole("link")).toBeNull();
});

test("every sample website says Sample in its name, because the name on the tab is its only label", () => {
  for (const p of PROJECTS.filter((x) => x.sample && x.track === "web")) expect(p.title, p.id).toMatch(/^Sample /);
});

test("each website card has a decorative browser bar with three dots and the address", () => {
  render(<SelectedWork projects={[liveSite, sampleSite]} />);
  const cards = within(websites()).getAllByRole("listitem");
  const expected = ["bakery.example.com", "your-business.com"];
  cards.forEach((card, i) => {
    const browser = card.querySelector("[data-browser-window]")!;
    expect(browser).toHaveClass("bg-chrome");
    const bar = browser.querySelector(':scope > [aria-hidden="true"]')!;
    expect(bar.querySelectorAll("[data-dot]")).toHaveLength(3);
    // The open tab carries the site's name, and the row under it the address.
    expect(bar).toHaveTextContent(["Bakery site", "Sample site"][i]);
    expect(bar).toHaveTextContent(expected[i]);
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

test("a test project says it is not hosted, never the sample address", () => {
  const testSite: Project = { ...sampleSite, id: "test-site", title: "Test store", sample: undefined, testProject: true, caseStudy: "/work/test" };
  render(<SelectedWork projects={[testSite]} />);
  const card = within(websites()).getByRole("listitem");
  expect(within(card).getByText("Not hosted")).toBeInTheDocument();
  expect(within(card).queryByText("your-business.com")).toBeNull();
  expect(within(card).getByRole("link", { name: /View case study/ })).toHaveAttribute("href", "/work/test");
  expect(within(card).queryByRole("link", { name: /Live website/ })).toBeNull();
});

const reelSite: Project = {
  id: "reel-site",
  title: "Reel site",
  track: "web",
  description: "The long story of a site.",
  year: "2026",
  caseStudy: "/work/reel-site",
  media: {
    type: "site",
    screenshot: "/s.png",
    desktopScreenshot: "/s-desktop.png",
    url: "https://reel.example.com/",
    reel: { src: "/reel.mp4", poster: "/reel.jpg", phone: { src: "/phone.mp4", poster: "/phone.jpg" } },
  },
};

test("a site with a demo reel shows only the reel, with no words on the card but its links", () => {
  render(<SelectedWork projects={[reelSite, liveSite]} />);
  const [card] = within(websites()).getAllByRole("listitem");
  const video = card.querySelector("video")!;
  expect(video.getAttribute("src")).toBe("/reel.mp4");
  expect(video.getAttribute("poster")).toBe("/reel.jpg");
  expect(video.muted).toBe(true);
  expect(video).toHaveAttribute("loop");
  expect(card.querySelector("img")).toBeNull();
  // The title stays for screen readers; the description, tags and year are not on this card.
  expect(within(card).getByRole("heading", { level: 3, name: "Reel site" })).toHaveClass("sr-only");
  for (const text of ["The long story of a site.", "2026", "Website"]) {
    expect(within(card).queryByText(text)).toBeNull();
  }
  // The links are still there, and they are visible.
  const study = within(card).getByRole("link", { name: /View case study/ });
  expect(study).toHaveAttribute("href", "/work/reel-site");
  expect(study).not.toHaveClass("sr-only");
  expect(within(card).getByRole("link", { name: /Live website/ })).toHaveAttribute("href", "https://reel.example.com/");
});

test("the case study button stands on its own under the browser window, not in a card around it", () => {
  render(<SelectedWork projects={[reelSite]} />);
  const card = within(websites()).getByRole("listitem");
  const study = within(card).getByRole("link", { name: "View case study: Reel site" });
  expect(study.closest("[data-browser-window]")).toBeNull();
  expect(card.querySelector("article")!.className).not.toMatch(/border|bg-/);
  // The site's primary button (ink), and the live site is the secondary one (outline).
  expect(study).toHaveClass("btn-slide", "min-h-11", "rounded-full", "bg-ink", "text-paper");
  expect(within(card).getByRole("link", { name: "Live website: Reel site" })).toHaveClass("btn-fill", "min-h-11", "rounded-full", "border-ink");
});

test("a reel card takes both columns, and the other cards keep one", () => {
  render(<SelectedWork projects={[reelSite, liveSite]} />);
  const [first, second] = within(websites()).getAllByRole("listitem");
  expect(first).toHaveClass("md:col-span-2");
  expect(second).not.toHaveClass("md:col-span-2");
});

test("the reel card has the same browser bar as the other cards, above the video", () => {
  render(<SelectedWork projects={[reelSite, liveSite]} />);
  const [card] = within(websites()).getAllByRole("listitem");
  const bar = card.querySelector('[data-browser-window] > [aria-hidden="true"]')!;
  expect(bar).not.toBeNull();
  expect(bar).toHaveTextContent("reel.example.com");
  expect(bar.querySelectorAll("[data-dot]")).toHaveLength(3);
  expect(bar.compareDocumentPosition(card.querySelector("video")!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});

test("the three dots of every browser bar are the close, minimise and zoom dots, in that order", () => {
  const { container } = render(<SelectedWork projects={[reelSite, liveSite, sampleSite]} />);
  const dotLists = [...container.querySelectorAll('[data-dot="close"]')].map((dot) => dot.parentElement!);
  expect(dotLists).toHaveLength(3);
  dotLists.forEach((dots) => {
    expect([...dots.children].map((d) => d.getAttribute("data-dot"))).toEqual(["close", "min", "zoom"]);
    [...dots.children].forEach((d) => expect(d).toHaveClass("bar-dot"));
  });
});

test("a real project that is not online yet says Not hosted, never the sample address", () => {
  const offline: Project = { ...sampleSite, id: "offline", title: "Offline site", sample: undefined, caseStudy: "/work/offline" };
  render(<SelectedWork projects={[offline]} />);
  const card = within(websites()).getByRole("listitem");
  expect(within(card).getByText("Not hosted")).toBeInTheDocument();
  expect(within(card).queryByText("your-business.com")).toBeNull();
});

test("a reel with a phone version shows it in the corner of the desktop reel, on wide screens only", () => {
  render(<SelectedWork projects={[reelSite, liveSite]} />);
  const [card] = within(websites()).getAllByRole("listitem");
  const [desktop, phone] = card.querySelectorAll("video");
  expect(desktop.getAttribute("src")).toBe("/reel.mp4");
  expect(phone.getAttribute("src")).toBe("/phone.mp4");
  expect(phone.getAttribute("poster")).toBe("/phone.jpg");
  expect(phone.muted).toBe(true);
  expect(phone).toHaveAttribute("loop");
  expect(phone).toHaveAttribute("aria-hidden", "true");
  // Both videos share one box, so the phone sits on top of the desktop reel; it is hidden below md.
  const frame = phone.parentElement!;
  expect(frame).toHaveClass("hidden", "md:block", "absolute");
  expect(frame.parentElement).toBe(desktop.parentElement);
  expect(frame.parentElement).toHaveClass("relative");
  expect(frame.className).not.toMatch(/shadow|gradient/);
});

test("a reel without a phone version has no second video", () => {
  const plain: Project = { ...reelSite, id: "plain", media: { ...(reelSite.media as { type: "site"; screenshot: string; url: string }), reel: { src: "/r.mp4", poster: "/r.jpg" } } };
  render(<SelectedWork projects={[plain]} />);
  expect(within(websites()).getByRole("listitem").querySelectorAll("video")).toHaveLength(1);
});

test("with phone slides, a phone swaps the desktop reel for a swipe row, and wide screens keep the desktop reel", () => {
  const slidesSite: Project = {
    ...reelSite,
    id: "slides-site",
    media: {
      ...(reelSite.media as { type: "site"; screenshot: string; url: string }),
      reel: {
        src: "/reel.mp4",
        poster: "/reel.jpg",
        phone: { src: "/phone.mp4", poster: "/phone.jpg" },
        slides: [
          { src: "/s1.jpg", alt: "First slide on a phone" },
          { src: "/s2.jpg", alt: "Second slide on a phone" },
        ],
      },
    },
  };
  render(<SelectedWork projects={[slidesSite]} />);
  const card = within(websites()).getByRole("listitem");
  const row = within(card).getByRole("region", { name: /swipe/i });
  expect(row.parentElement).toHaveClass("md:hidden");
  // On a phone this card takes the whole row, so its slides are big enough to read.
  expect(card).toHaveClass("w-full", "md:col-span-2");
  expect(card).not.toHaveClass("w-[85%]");
  const desktop = card.querySelector('video[src="/reel.mp4"]')!;
  expect(desktop.closest(".hidden.md\\:block")).not.toBeNull();
  expect(card.querySelector('video[src="/phone.mp4"]')).not.toBeNull();
});

test("without phone slides, the reel is shown the same on every screen", () => {
  render(<SelectedWork projects={[reelSite]} />);
  const card = within(websites()).getByRole("listitem");
  expect(screen.queryByRole("region", { name: /swipe/i })).toBeNull();
  expect(card.querySelector('video[src="/reel.mp4"]')!.closest(".hidden")).toBeNull();
});

test("the swipe row holds its cards' hidden words, so they cannot make a phone page wider", () => {
  // Screen reader text is absolutely placed. It is only clipped by a scrolling row that is positioned itself.
  render(<SelectedWork projects={[liveSite, sampleSite]} />);
  expect(websites()).toHaveClass("relative", "overflow-x-auto");
});
