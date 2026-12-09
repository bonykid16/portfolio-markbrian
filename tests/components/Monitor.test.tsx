import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Monitor } from "@/components/Monitor";
import type { Project } from "@/content/types";

const siteProject: Project & { media: { type: "site" } } = {
  id: "w1",
  title: "Sample website",
  track: "web",
  description: "A one-page site for a café.",
  media: { type: "site", screenshot: "/work/samples/web-1.svg", url: "https://example.com" },
  sample: true,
};
const videoProject: Project = {
  id: "v1",
  title: "Promo edit",
  track: "video",
  description: "30s promo.",
  media: { type: "video", src: "/work/video/promo.mp4", poster: "/work/video/promo.jpg" },
};
const imagesProject3: Project & { media: { type: "images" } } = {
  id: "s1",
  title: "Pubmat set",
  track: "social",
  description: "Three posts.",
  media: { type: "images", srcs: ["/a.svg", "/b.svg", "/c.svg"] },
};
const ytProject: Project & { media: { type: "youtube" } } = {
  id: "y1",
  title: "Long vlog",
  track: "video",
  description: "Ten minute vlog.",
  media: { type: "youtube", id: "abc123", poster: "/work/video/vlog.jpg" },
};

const srcOf = (el: HTMLElement) => decodeURIComponent(el.getAttribute("src") ?? "");

test("empty state", () => {
  render(<Monitor project={null} playing timecode="00:00" reducedMotion={false} />);
  expect(screen.getByText("Work coming soon")).toBeInTheDocument();
});

test("shows title, timecode, description and sample tag", () => {
  render(<Monitor project={siteProject} playing timecode="00:12" reducedMotion={false} />);
  expect(screen.getByTestId("monitor")).toHaveTextContent("Sample website");
  expect(screen.getByText("00:12")).toBeInTheDocument();
  expect(screen.getByText("A one-page site for a café.")).toBeInTheDocument();
  expect(screen.getByText("Sample")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Visit site" })).toHaveAttribute("href", siteProject.media.url);
});

test("real work has no sample tag", () => {
  render(<Monitor project={videoProject} playing timecode="00:00" reducedMotion={false} />);
  expect(screen.queryByText("Sample")).toBeNull();
});

test("video autoplays muted and loops when playing and not reduced", () => {
  const { container } = render(
    <Monitor project={videoProject} playing timecode="00:00" reducedMotion={false} />,
  );
  const v = container.querySelector("video")!;
  expect(v.muted).toBe(true);
  expect(v).toHaveAttribute("loop");
  expect(v).toHaveAttribute("autoplay");
});

test("reduced motion: video shows poster and a play button, no autoplay", async () => {
  const { container } = render(
    <Monitor project={videoProject} playing timecode="00:00" reducedMotion />,
  );
  expect(container.querySelector("video")).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "Play video" }));
  expect(container.querySelector("video")).not.toBeNull();
});

test("reduced motion: image set has previous/next", async () => {
  render(<Monitor project={imagesProject3} playing timecode="00:00" reducedMotion />);
  expect(srcOf(screen.getByRole("img"))).toContain("/a.svg");
  await userEvent.click(screen.getByRole("button", { name: "Next image" }));
  expect(srcOf(screen.getByRole("img"))).toContain("/b.svg");
  await userEvent.click(screen.getByRole("button", { name: "Previous image" }));
  await userEvent.click(screen.getByRole("button", { name: "Previous image" }));
  expect(srcOf(screen.getByRole("img"))).toContain("/c.svg");
});

test("image set cycles every 2s while playing", () => {
  vi.useFakeTimers();
  render(<Monitor project={imagesProject3} playing timecode="00:00" reducedMotion={false} />);
  expect(srcOf(screen.getByRole("img"))).toContain("/a.svg");
  act(() => vi.advanceTimersByTime(2000));
  expect(srcOf(screen.getByRole("img"))).toContain("/b.svg");
  vi.useRealTimers();
});

test("image set does not cycle when paused", () => {
  vi.useFakeTimers();
  render(<Monitor project={imagesProject3} playing={false} timecode="00:00" reducedMotion={false} />);
  act(() => vi.advanceTimersByTime(6000));
  expect(srcOf(screen.getByRole("img"))).toContain("/a.svg");
  vi.useRealTimers();
});

test("youtube shows poster and a Watch on YouTube link", () => {
  render(<Monitor project={ytProject} playing timecode="00:00" reducedMotion={false} />);
  expect(screen.getByRole("link", { name: "Watch on YouTube" })).toHaveAttribute(
    "href",
    `https://www.youtube.com/watch?v=${ytProject.media.id}`,
  );
});
