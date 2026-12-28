import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fireEvent, render, screen, within } from "@testing-library/react";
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
  const card = screen.getByRole("button", { name: "Play with sound: Reel A" });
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

const photo = (id: string): Project => wide(id, { sample: true });
const clip = (id: string): Project => wide(id, { media: { type: "video", src: `/${id}.mp4`, poster: `/${id}.jpg` } });

function gallery(videos: Project[]) {
  const { container } = render(<VideoEdits videos={videos} />);
  const list = screen.getByRole("list", { name: "Video edits" });
  return { container, list, items: Array.from(list.children) as HTMLElement[] };
}

describe("the big videos", () => {
  test("a wide video takes the whole row; two tall ones sit side by side, meeting in the middle", () => {
    const { list, items } = gallery([clip("a"), tall("b"), tall("c")]);
    expect(list).toHaveClass("grid", "grid-cols-1", "md:grid-cols-2");
    expect(items[0]).toHaveClass("md:col-span-2");
    expect(items[1]).toHaveClass("md:justify-self-end");
    expect(items[2]).toHaveClass("md:justify-self-start");
    expect(items[1]).not.toHaveClass("md:col-span-2");
  });

  test("wide videos come first, so no row is left half empty", () => {
    const { items } = gallery([tall("b"), clip("a"), tall("c")]);
    expect(items.map((li) => li.querySelector("video")!.getAttribute("src"))).toEqual(["/a.mp4", "/b.mp4", "/c.mp4"]);
  });

  test("a tall video with no partner sits in the middle", () => {
    const { items } = gallery([tall("b"), tall("c"), tall("d")]);
    expect(items[2]).toHaveClass("md:col-span-2", "md:justify-self-center");
  });

  test("each video keeps its own shape, and one without an orientation is tall", () => {
    const { items } = gallery([clip("a"), tall("b", { orientation: undefined })]);
    expect(items[0].querySelector("video")).toHaveClass("aspect-video");
    expect(items[1].querySelector("video")).toHaveClass("aspect-[9/16]");
  });

  test("the title, length and description are under the video, outside the button", () => {
    const { items } = gallery([tall("b", { length: "1:23" })]);
    const button = within(items[0]).getByRole("button");
    for (const text of ["Tall b", "1:23", "A cartoon."]) {
      const el = within(items[0]).getByText(text);
      expect(button.contains(el)).toBe(false);
      expect(button.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
  });

  test("the button says it plays with sound, in words a visitor can see", () => {
    const { items } = gallery([tall("b")]);
    const button = within(items[0]).getByRole("button", { name: "Play with sound: Tall b" });
    expect(within(button).getByText("Play with sound").parentElement).toHaveClass("min-h-11");
  });

  test("a picture in place of a video promises no sound and shows its Sample badge", () => {
    const { items } = gallery([photo("a")]);
    expect(items[0].querySelector("video")).toBeNull();
    expect(within(items[0]).getByRole("button", { name: "Open Wide a" })).toBeInTheDocument();
    expect(within(items[0]).queryByText("Play with sound")).toBeNull();
    expect(within(items[0]).getByText("Sample")).toBeInTheDocument();
  });

  test("no shadow and no gradient in the section", () => {
    expect(gallery([clip("a"), tall("b")]).container.innerHTML).not.toMatch(/shadow|gradient/);
  });

  test("a wide video opens in a wide player, with controls and sound", () => {
    gallery([clip("a")]);
    fireEvent.click(screen.getByRole("button", { name: "Play with sound: Wide a" }));
    const dialog = document.querySelector("dialog")!;
    expect(dialog.firstElementChild).toHaveClass("aspect-video");
    const video = dialog.querySelector("video")!;
    expect(video).toHaveAttribute("controls");
    expect(video.muted).toBe(false);
  });
});

describe("silent playback on the page", () => {
  const play = vi.fn(() => Promise.resolve());
  const pause = vi.fn();
  let watchers: { el?: Element; report: (visible: boolean) => void }[];

  beforeEach(() => {
    watchers = [];
    play.mockClear();
    pause.mockClear();
    vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(play as () => Promise<void>);
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(pause as () => void);
    vi.spyOn(HTMLMediaElement.prototype, "paused", "get").mockReturnValue(false);
    vi.stubGlobal("matchMedia", (query: string) => ({ media: query, matches: query.includes("no-preference") }));
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        me: (typeof watchers)[number];
        constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
          this.me = { report: (visible) => callback([{ isIntersecting: visible }]) };
          watchers.push(this.me);
        }
        observe(el: Element) {
          this.me.el = el;
        }
        disconnect() {}
      },
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  test("a video plays muted and looped by itself when it is on screen, on phones too", () => {
    const { items } = gallery([tall("b")]);
    const video = items[0].querySelector("video")!;
    expect(video).toHaveAttribute("preload", "none");
    expect(play).not.toHaveBeenCalled();
    watchers.find((w) => w.el === video)!.report(true);
    expect(play).toHaveBeenCalledTimes(1);
    expect(video.muted).toBe(true);
    expect(video.loop).toBe(true);
  });

  test("while the player is open the videos on the page are paused, and none starts", () => {
    const { items } = gallery([tall("b")]);
    const video = items[0].querySelector("video")!;
    watchers.find((w) => w.el === video)!.report(true);
    play.mockClear();
    fireEvent.click(within(items[0]).getByRole("button"));
    expect(pause.mock.contexts).toContain(video);
    expect(play).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    const again = watchers.filter((w) => w.el === video);
    expect(again.length).toBeGreaterThan(1);
    again.at(-1)!.report(true);
    expect(play).toHaveBeenCalledTimes(1);
  });
});

describe("the video entries in content", () => {
  const entries = PROJECTS.filter(isVideoWork);

  test("only real work: no grey samples", () => {
    expect(entries.map((p) => [p.id, p.orientation])).toEqual([
      ["malolos-promo", "landscape"],
      ["wiper-story", "portrait"],
      ["tomato-pill", "portrait"],
    ]);
    expect(entries.some((p) => p.sample)).toBe(false);
  });

  test("every video has a length, a poster, and sound to go with its button", () => {
    for (const { id, length, media } of entries) {
      if (media.type !== "video") throw new Error(`${id} is not a video`);
      expect(length, id).toMatch(/^\d+:\d\d$/);
      const file = readFileSync(join(process.cwd(), "public", media.src));
      expect(file.includes("mp4a"), `${id} has a sound track`).toBe(true);
      expect(file.length, id).toBeLessThan(35 * 1024 * 1024);
      expect(readFileSync(join(process.cwd(), "public", media.poster!)).length, id).toBeGreaterThan(1000);
    }
  });
});
