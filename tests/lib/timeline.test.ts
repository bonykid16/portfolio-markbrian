import type { Project, TrackId } from "@/content/types";
import { TRACKS } from "@/content/tracks";
import { advance, clipAt, formatTimecode, layoutClips, SLOT_SECONDS } from "@/lib/timeline";

const p = (id: string, track: TrackId): Project => ({
  id,
  title: id,
  track,
  description: "",
  media: { type: "images", srcs: ["/x.svg"] },
});

test("tracks are in display order with labels and colors", () => {
  expect(TRACKS.map((t) => [t.id, t.label, t.colorClass])).toEqual([
    ["animation", "Animation", "bg-animation"],
    ["video", "Video", "bg-video"],
    ["social", "Social", "bg-social"],
    ["web", "Web", "bg-web"],
  ]);
});

test("slot length is 6 seconds", () => {
  expect(SLOT_SECONDS).toBe(6);
});

test("layoutClips places clips back to back in list order", () => {
  const { clips, total } = layoutClips([p("a", "web"), p("b", "video"), p("c", "web")], 6);
  expect(clips.map((c) => [c.project.id, c.start, c.end])).toEqual([
    ["a", 0, 6],
    ["b", 6, 12],
    ["c", 12, 18],
  ]);
  expect(total).toBe(18);
});

test("layoutClips with no projects", () => {
  expect(layoutClips([])).toEqual({ clips: [], total: 0 });
});

test("exactly one clip under any time", () => {
  const { clips } = layoutClips([p("a", "web"), p("b", "video")], 6);
  expect(clipAt(clips, 0)?.project.id).toBe("a");
  expect(clipAt(clips, 5.99)?.project.id).toBe("a");
  expect(clipAt(clips, 6)?.project.id).toBe("b");
  expect(clipAt([], 3)).toBeNull();
});

// dt is clamped to 0.25 before adding
test("advance clamps dt to 0.25 and wraps into [0,total)", () => {
  expect(advance(10, 0.1, 18)).toBeCloseTo(10.1);
  expect(advance(10, 300, 18)).toBeCloseTo(10.25);
  expect(advance(17.9, 0.2, 18)).toBeCloseTo(0.1);
  expect(advance(5, 0.1, 0)).toBe(0);
});

test("formatTimecode", () => {
  expect(formatTimecode(0)).toBe("00:00");
  expect(formatTimecode(65)).toBe("01:05");
});
