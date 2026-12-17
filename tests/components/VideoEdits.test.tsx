import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";
import { VideoEdits } from "@/components/VideoEdits";
import type { Project } from "@/content/types";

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

describe("phone frame", () => {
  const sample: Project = { ...reel, id: "reel-b", title: "Reel B", sample: true };

  function frames() {
    const { container } = render(<VideoEdits videos={[reel, sample]} />);
    return { container, cards: screen.getAllByRole("button") };
  }

  test("each thumbnail sits inside a phone bezel with a decorative notch", () => {
    const { cards } = frames();
    expect(cards).toHaveLength(2);
    cards.forEach((card) => {
      const frame = card.querySelector("img")!.closest('[class*="rounded-[1.75rem]"]') as HTMLElement;
      expect(frame).not.toBeNull();
      expect(card.contains(frame)).toBe(true);
      expect(frame.className).toContain("border-line");
      expect(frame.className).toContain("bg-surface");
      const notch = frame.querySelector(".w-12.h-1, .h-1.w-12") as HTMLElement;
      expect(notch).not.toBeNull();
      expect(notch.getAttribute("aria-hidden")).toBe("true");
      expect(notch.className).toContain("rounded-full");
      expect(notch.className).toContain("bg-line");
      const screenEl = card.querySelector("img")!.parentElement as HTMLElement;
      expect(screenEl.className).toContain("rounded-[1.25rem]");
      expect(screenEl.className).toContain("overflow-hidden");
      expect(frame.contains(screenEl)).toBe(true);
    });
  });

  test("the play disc and the Sample tag are inside the screen", () => {
    const { cards } = frames();
    const screenEl = cards[1].querySelector("img")!.parentElement as HTMLElement;
    expect(screenEl.textContent).toContain("Sample");
    expect(screenEl.querySelector("svg")).not.toBeNull();
    const plain = cards[0].querySelector("img")!.parentElement as HTMLElement;
    expect(plain.textContent).not.toContain("Sample");
  });

  test("the title and kind sit below the frame, not inside it", () => {
    const { cards } = frames();
    const frame = cards[0].querySelector("img")!.closest('[class*="rounded-[1.75rem]"]') as HTMLElement;
    const title = screen.getAllByText("Reel A")[0];
    expect(frame.contains(title)).toBe(false);
    expect(frame.compareDocumentPosition(title) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  test("no shadow and no gradient in the section", () => {
    const { container } = frames();
    expect(container.innerHTML).not.toMatch(/shadow/);
    expect(container.innerHTML).not.toMatch(/gradient/);
  });
});
