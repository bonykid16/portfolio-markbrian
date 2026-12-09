import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Timeline } from "@/components/Timeline";
import type { Project, TrackId } from "@/content/types";
import { layoutClips } from "@/lib/timeline";

const p = (id: string, track: TrackId, title: string): Project => ({
  id,
  title,
  track,
  description: "",
  media: { type: "images", srcs: ["/x.svg"] },
});

function makeProps(projects: Project[]) {
  const { clips, total } = layoutClips(projects);
  return {
    clips,
    total,
    time: 0,
    playing: false,
    activeId: null as string | null,
    onSelect: vi.fn(),
    onToggle: vi.fn(),
  };
}

const props = makeProps([
  p("s1", "animation", "Sample reel"),
  p("s2", "web", "Sample website"),
  p("s3", "video", "Sample promo"),
  p("s4", "social", "Sample pubmats"),
]);

test("one row per track in order with labels", () => {
  render(<Timeline {...props} />);
  expect(screen.getAllByRole("rowheader").map((r) => r.textContent)).toEqual([
    "Animation",
    "Video",
    "Social",
    "Web",
  ]);
});

test("clips are buttons; click selects", async () => {
  const onSelect = vi.fn();
  render(<Timeline {...props} onSelect={onSelect} />);
  await userEvent.click(screen.getByRole("button", { name: /Sample website/ }));
  expect(onSelect).toHaveBeenCalledWith(
    expect.objectContaining({ project: expect.objectContaining({ title: "Sample website" }) }),
  );
});

test("long title keeps full aria-label and truncates", () => {
  const long = "A very long project title that will not fit on the clip";
  render(<Timeline {...makeProps([p("l1", "web", long)])} />);
  expect(screen.getByRole("button", { name: long })).toHaveClass("truncate");
});

test("empty track shows a non-focusable Coming soon ghost", () => {
  render(<Timeline {...makeProps([p("w1", "web", "Only web")])} />);
  const ghosts = screen.getAllByText("Coming soon");
  expect(ghosts).toHaveLength(3);
  ghosts.forEach((g) => expect(g.closest("button")).toBeNull());
});

test("no projects at all: every track shows a ghost", () => {
  render(<Timeline {...makeProps([])} />);
  expect(screen.getAllByText("Coming soon")).toHaveLength(4);
});

test("play/pause button and Space key", async () => {
  const onToggle = vi.fn();
  render(<Timeline {...props} playing onToggle={onToggle} />);
  await userEvent.click(screen.getByRole("button", { name: "Pause" }));
  screen.getByRole("group", { name: "Project timeline" }).focus();
  await userEvent.keyboard(" ");
  expect(onToggle).toHaveBeenCalledTimes(2);
});

test("Space on a focused clip selects it without toggling", async () => {
  const onToggle = vi.fn();
  const onSelect = vi.fn();
  render(<Timeline {...props} onToggle={onToggle} onSelect={onSelect} />);
  screen.getByRole("button", { name: /Sample reel/ }).focus();
  await userEvent.keyboard(" ");
  expect(onSelect).toHaveBeenCalledTimes(1);
  expect(onToggle).not.toHaveBeenCalled();
});

test("shows Play when paused", () => {
  render(<Timeline {...props} playing={false} />);
  expect(screen.getByRole("button", { name: "Play" })).toBeInTheDocument();
});

test("active clip is marked", () => {
  render(<Timeline {...props} activeId="s2" />);
  expect(screen.getByRole("button", { name: /Sample website/ })).toHaveAttribute(
    "aria-current",
    "true",
  );
  expect(screen.getByRole("button", { name: /Sample reel/ })).not.toHaveAttribute("aria-current");
});

test("ruler has no label at the very end (it would overflow the timeline)", () => {
  const eight = Array.from({ length: 8 }, (_, i) => p(`c${i}`, "web", `Clip ${i}`));
  render(<Timeline {...makeProps(eight)} />);
  expect(screen.getByText("00:36")).toBeInTheDocument();
  expect(screen.queryByText("00:48")).toBeNull();
});

test("stops following the playhead once the visitor scrolls the timeline", () => {
  const eight = Array.from({ length: 8 }, (_, i) => p(`c${i}`, "web", `Clip ${i}`));
  const base = { ...makeProps(eight), playing: true };
  const { rerender } = render(<Timeline {...base} time={0} />);
  const scroller = screen.getByRole("group", { name: "Project timeline" }).firstElementChild as HTMLDivElement;
  Object.defineProperty(scroller, "scrollWidth", { configurable: true, value: 1036 });
  Object.defineProperty(scroller, "clientWidth", { configurable: true, value: 300 });

  rerender(<Timeline {...base} time={30} />);
  expect(scroller.scrollLeft).toBeGreaterThan(0);

  fireEvent.pointerDown(scroller);
  scroller.scrollLeft = 0;
  rerender(<Timeline {...base} time={40} />);
  expect(scroller.scrollLeft).toBe(0);

  // Pressing Play again resumes following.
  rerender(<Timeline {...base} time={40} playing={false} />);
  rerender(<Timeline {...base} time={41} playing={true} />);
  expect(scroller.scrollLeft).toBeGreaterThan(0);
});
