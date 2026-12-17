import { readFileSync } from "node:fs";
import { join } from "node:path";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";
import { VideoEdits } from "@/components/VideoEdits";
import { PROJECTS } from "@/content/projects";
import type { Project } from "@/content/types";
import { isVideoWork } from "@/lib/videoWork";

const reel: Project = {
  id: "reel-a",
  title: "Reel A",
  track: "animation",
  description: "A short cartoon.",
  media: { type: "video", src: "/a.mp4", poster: "/a.jpg" },
};

// jsdom has no modal dialogs, so model the two bits that matter here the way a browser does:
// close() takes the dialog out of the page and then fires "close".
let closeSpy: ReturnType<typeof vi.fn>;

beforeEach(() => {
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", {
    configurable: true,
    value(this: HTMLDialogElement) {
      this.setAttribute("open", "");
    },
  });
  closeSpy = vi.fn(function (this: HTMLDialogElement) {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  });
  Object.defineProperty(HTMLDialogElement.prototype, "close", { configurable: true, value: closeSpy });
});

afterEach(() => {
  // @ts-expect-error removing the stubs again
  delete HTMLDialogElement.prototype.showModal;
  // @ts-expect-error removing the stubs again
  delete HTMLDialogElement.prototype.close;
});

/** Open the player and record whether the card gets focus while the dialog is still open (inert page). */
function openPlayer() {
  render(<VideoEdits videos={[reel]} />);
  const card = screen.getByRole("button", { name: "Play Reel A" });
  const focusWhileOpen: boolean[] = [];
  const realFocus = card.focus.bind(card);
  card.focus = (options?: FocusOptions) => {
    focusWhileOpen.push(document.querySelector("dialog")?.hasAttribute("open") ?? false);
    realFocus(options);
  };
  fireEvent.click(card);
  const dialog = document.querySelector("dialog") as HTMLDialogElement;
  return { card, dialog, focusWhileOpen };
}

test("the Close button closes the dialog element, then focus returns to the card", () => {
  const { card, dialog, focusWhileOpen } = openPlayer();
  expect(dialog).toHaveAttribute("open");
  fireEvent.click(screen.getByRole("button", { name: "Close" }));
  expect(closeSpy).toHaveBeenCalledTimes(1);
  expect(document.querySelector("dialog")).toBeNull();
  expect(card).toHaveFocus();
  expect(focusWhileOpen.every((openAtTheTime) => !openAtTheTime)).toBe(true);
});

test("a click on the backdrop closes the dialog element, then focus returns to the card", () => {
  const { card, dialog, focusWhileOpen } = openPlayer();
  fireEvent.click(dialog);
  expect(closeSpy).toHaveBeenCalledTimes(1);
  expect(document.querySelector("dialog")).toBeNull();
  expect(card).toHaveFocus();
  expect(focusWhileOpen.every((openAtTheTime) => !openAtTheTime)).toBe(true);
});

test("a click inside the player does not close it", () => {
  const { dialog } = openPlayer();
  fireEvent.click(dialog.querySelector("video") as HTMLElement);
  expect(closeSpy).not.toHaveBeenCalled();
  expect(document.querySelector("dialog")).not.toBeNull();
});

test("Escape (the browser's own close event) still closes it and returns focus", () => {
  const { card, dialog } = openPlayer();
  dialog.removeAttribute("open");
  fireEvent(dialog, new Event("close"));
  expect(document.querySelector("dialog")).toBeNull();
  expect(card).toHaveFocus();
});

const wide = (id: string, extra: Partial<Project> = {}): Project => ({
  id,
  title: `Wide ${id}`,
  track: "video",
  description: "A promo.",
  orientation: "landscape",
  media: { type: "images", srcs: [`/${id}.svg`] },
  ...extra,
});
const tall = (id: string, extra: Partial<Project> = {}): Project => ({
  id,
  title: `Tall ${id}`,
  track: "animation",
  description: "A cartoon.",
  orientation: "portrait",
  media: { type: "video", src: `/${id}.mp4`, poster: `/${id}.jpg` },
  ...extra,
});

const PATTERN = [wide("a", { sample: true }), tall("b"), tall("c"), wide("d")];

function mosaic(videos: Project[] = PATTERN) {
  const { container } = render(<VideoEdits videos={videos} />);
  const grid = screen.getByRole("list", { name: "Video edits" });
  const items = Array.from(grid.children) as HTMLElement[];
  const media = items.map((li) => li.querySelector("img")!.parentElement as HTMLElement);
  return { container, grid, items, media };
}

const classes = (el: Element) => el.className.split(/\s+/);

describe("frameless mosaic", () => {
  test("has no phone bezel or notch: each tile is one plain bordered box", () => {
    const { container, media } = mosaic();
    expect(container.innerHTML).not.toMatch(/rounded-\[1\.75rem\]|rounded-\[1\.25rem\]/);
    expect(container.querySelector(".w-12.h-1")).toBeNull();
    for (const box of media) {
      expect(classes(box)).toEqual(
        expect.arrayContaining(["rounded-xl", "overflow-hidden", "border", "border-line", "bg-surface"]),
      );
    }
  });

  test("the media box keeps the video's own shape and the poster fills it", () => {
    const { media } = mosaic();
    expect(media.map((box) => classes(box).includes("aspect-video"))).toEqual([true, false, false, true]);
    expect(media.map((box) => classes(box).includes("aspect-[9/16]"))).toEqual([false, true, true, false]);
    for (const box of media) expect(classes(box.querySelector("img")!)).toContain("object-cover");
  });

  test("an entry without an orientation is treated as portrait", () => {
    const { media } = mosaic([tall("x", { orientation: undefined })]);
    expect(classes(media[0])).toContain("aspect-[9/16]");
  });

  test("wide, tall, tall, wide makes one three-column grid from md and two columns below", () => {
    const { container, grid, items } = mosaic();
    expect(container.querySelectorAll("ul")).toHaveLength(1);
    expect(classes(grid)).toEqual(
      expect.arrayContaining(["grid", "grid-cols-2", "gap-3", "md:grid-cols-[81fr_175fr_81fr]"]),
    );
    expect(items.map((li) => classes(li).includes("col-span-2"))).toEqual([true, false, false, true]);
  });

  test("the pattern repeats past four, and a partial last group still counts", () => {
    const { grid } = mosaic([...PATTERN, wide("e"), tall("f")]);
    expect(classes(grid)).toContain("md:grid-cols-[81fr_175fr_81fr]");
  });

  test("entries out of the pattern fall back to equal columns so no tile is stretched", () => {
    const { grid, items } = mosaic([tall("a"), tall("b"), wide("c")]);
    expect(classes(grid)).toContain("md:grid-cols-4");
    expect(classes(grid)).toContain("items-start");
    expect(classes(grid)).not.toContain("md:grid-cols-[81fr_175fr_81fr]");
    expect(items.map((li) => classes(li).includes("col-span-2"))).toEqual([false, false, true]);
  });

  test("the title and Sample badge sit below the box; the play button sits in its middle", () => {
    const { items, media } = mosaic();
    const title = screen.getByText("Wide a");
    const badge = screen.getByText("Sample");
    expect(items[0].contains(badge)).toBe(true);
    for (const label of [title, badge]) {
      expect(media[0].contains(label)).toBe(false);
      expect(media[0].compareDocumentPosition(label) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
    for (const box of media) {
      const disc = box.querySelector("svg")!.closest(".rounded-full") as HTMLElement;
      expect(disc.parentElement!.className).toContain("place-items-center");
    }
  });

  test("one rise per tile, the second of each row a little later", () => {
    const { grid, items } = mosaic();
    expect(items.every((li) => li.classList.contains("rise"))).toBe(true);
    expect(grid.querySelector(".rise .rise")).toBeNull();
    expect(items.map((li) => classes(li).includes("rise-late"))).toEqual([false, true, false, true]);
  });

  test("no shadow and no gradient in the section", () => {
    const { container } = mosaic();
    expect(container.innerHTML).not.toMatch(/shadow|gradient/);
  });

  test("a wide video opens in a wide player", () => {
    mosaic();
    fireEvent.click(screen.getByRole("button", { name: "Play Wide a" }));
    const box = document.querySelector("dialog")!.firstElementChild!;
    expect(classes(box)).toContain("aspect-video");
    expect(classes(box)).not.toContain("aspect-[9/16]");
  });
});

describe("hover preview", () => {
  let play: ReturnType<typeof vi.fn>;
  let pause: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    play = vi.fn(() => Promise.resolve());
    pause = vi.fn();
    vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(play as () => Promise<void>);
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(pause as () => void);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  function setup({ hover = true, reduced = false } = {}) {
    vi.stubGlobal("matchMedia", (query: string) => ({
      media: query,
      matches: query.includes("hover") ? hover : query.includes("reduce") ? reduced : false,
    }));
    render(<VideoEdits videos={[tall("b"), wide("a")]} />);
    const card = screen.getByRole("button", { name: "Play Tall b" });
    return { card, video: card.querySelector("video") as HTMLVideoElement };
  }
  const hoverOn = (el: Element) => act(() => void fireEvent.pointerEnter(el));
  const hoverOff = (el: Element) => act(() => void fireEvent.pointerLeave(el));

  test("nothing downloads or plays before hover", () => {
    const { video } = setup();
    expect(video).toHaveAttribute("src", "/b.mp4");
    expect(video).toHaveAttribute("preload", "none");
    expect(video.autoplay).toBe(false);
    expect(video).toHaveClass("opacity-0");
    expect(play).not.toHaveBeenCalled();
  });

  test("plays muted, looped and inline over the poster, then returns to the poster", () => {
    const { card, video } = setup();
    hoverOn(card);
    expect(play).toHaveBeenCalledTimes(1);
    expect(video.muted).toBe(true);
    expect(video.loop).toBe(true);
    expect(video).toHaveAttribute("playsinline");
    expect(video).toHaveClass("opacity-100");
    hoverOff(card);
    expect(pause).toHaveBeenCalled();
    expect(video).toHaveClass("opacity-0");
  });

  test("keyboard focus on the tile previews too, and blur stops it", () => {
    const { card, video } = setup();
    card.matches = () => true;
    act(() => card.focus());
    expect(play).toHaveBeenCalledTimes(1);
    act(() => card.blur());
    expect(pause).toHaveBeenCalled();
    expect(video).toHaveClass("opacity-0");
  });

  test("focus that is not from the keyboard does not preview", () => {
    const { card } = setup();
    card.matches = () => false;
    act(() => card.focus());
    expect(play).not.toHaveBeenCalled();
  });

  test.each([
    ["on a touch screen", { hover: false }],
    ["with reduced motion", { reduced: true }],
  ])("never plays %s", (_, options) => {
    const { card } = setup(options);
    card.matches = () => true;
    hoverOn(card);
    act(() => card.focus());
    expect(play).not.toHaveBeenCalled();
  });

  test("a refused play() is swallowed", async () => {
    const refused = Promise.reject(new Error("NotAllowedError"));
    const caught = vi.spyOn(refused, "catch");
    play.mockReturnValue(refused);
    const { card } = setup();
    hoverOn(card);
    expect(caught).toHaveBeenCalled();
    await act(async () => {});
  });

  test("opening the player stops the preview", () => {
    const { card, video } = setup();
    hoverOn(card);
    pause.mockClear();
    act(() => void fireEvent.click(card));
    expect(pause).toHaveBeenCalled();
    expect(video).toHaveClass("opacity-0");
    expect(document.querySelector("dialog video")).not.toBeNull();
  });

  test("a tile without a video file keeps its poster", () => {
    setup();
    const still = screen.getByRole("button", { name: "Play Wide a" });
    expect(still.querySelector("video")).toBeNull();
    hoverOn(still);
    expect(play).not.toHaveBeenCalled();
  });
});

describe("the video entries in content", () => {
  const entries = PROJECTS.filter(isVideoWork);
  const posterOf = ({ media }: Project) =>
    media.type === "images" ? media.srcs[0] : media.type === "site" ? "" : (media.poster ?? "");

  test("four entries in the order wide, tall, tall, wide", () => {
    expect(entries.map((p) => p.orientation)).toEqual(["landscape", "portrait", "portrait", "landscape"]);
  });

  test("the two real shorts are portrait and the placeholders are marked as samples", () => {
    expect(entries.map((p) => [p.id, Boolean(p.sample)])).toEqual([
      ["sample-promo", true],
      ["wiper-story", false],
      ["tomato-pill", false],
      ["sample-highlights", true],
    ]);
  });

  test("sample posters are drawn in the entry's shape and say Sample", () => {
    for (const entry of entries.filter((p) => p.sample)) {
      const svg = readFileSync(join(process.cwd(), "public", posterOf(entry)), "utf8");
      const box = entry.orientation === "landscape" ? "0 0 1600 900" : "0 0 900 1600";
      expect(svg, entry.id).toContain(`viewBox="${box}"`);
      expect(svg, entry.id).toContain(">Sample<");
    }
  });
});
