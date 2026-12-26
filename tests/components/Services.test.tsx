import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { statSync } from "node:fs";
import { join } from "node:path";
import { vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { Services } from "@/components/Services";
import { SITE } from "@/content/site";

test("four services are tabs in track order", () => {
  render(<Services />);
  const tabs = screen.getAllByRole("tab");
  expect(tabs.map((t) => t.textContent)).toEqual([
    "Animated reels",
    "Video editing",
    "Social media design",
    "Websites",
  ]);
});

test("the tabs are the keys of one scanner, and the only panel is its screen", () => {
  const { container } = render(<Services />);
  const scanner = container.querySelector(".scn")!;
  expect(scanner).not.toBeNull();
  expect(scanner.contains(screen.getByRole("tablist"))).toBe(true);
  const panels = screen.getAllByRole("tabpanel");
  expect(panels).toHaveLength(1);
  expect(panels[0]).toHaveClass("scn-screen");
});

test("only the selected key is selected, and the dial points at it", async () => {
  const { container } = render(<Services />);
  const [first, second] = screen.getAllByRole("tab");
  expect(first).toHaveAttribute("aria-selected", "true");
  expect(second).toHaveAttribute("aria-selected", "false");
  expect(first).toHaveAttribute("tabindex", "0");
  expect(second).toHaveAttribute("tabindex", "-1");
  const dial = container.querySelector(".scn-dial") as HTMLElement;
  expect(dial.style.getPropertyValue("--scn-angle")).toBe("-60deg");
  await userEvent.click(screen.getByRole("tab", { name: "Websites" }));
  expect(dial.style.getPropertyValue("--scn-angle")).toBe("60deg");
});

test("the screws, dial, corners, scan line and readout are all decoration", () => {
  const { container } = render(<Services />);
  const decoration = container.querySelectorAll(".scn-screw, .scn-dial, .scn-corner, .scn-beam, .scn-hud");
  expect(decoration.length).toBeGreaterThanOrEqual(10);
  decoration.forEach((el) => expect(el).toHaveAttribute("aria-hidden", "true"));
});

test("the scan line pauses while the scanner is off screen and runs again when it is back", () => {
  let report: (visible: boolean) => void = () => {};
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(cb: (entries: { isIntersecting: boolean }[]) => void) {
        report = (visible) => cb([{ isIntersecting: visible }]);
      }
      observe() {}
      disconnect() {}
    },
  );
  const { container } = render(<Services />);
  const scanner = container.querySelector(".scn")!;
  act(() => report(false));
  expect(scanner).toHaveAttribute("data-live", "false");
  act(() => report(true));
  expect(scanner).toHaveAttribute("data-live", "true");
  vi.unstubAllGlobals();
});

test("no element uses a track colour class", () => {
  const { container } = render(<Services />);
  for (const c of ["bg-animation", "bg-video", "bg-social", "bg-web", "bg-panel", "bg-bench"]) {
    expect(container.innerHTML).not.toContain(c);
  }
});

test("the first service is open and its description shows in the panel", () => {
  render(<Services />);
  expect(screen.getByRole("tab", { name: "Animated reels" })).toHaveAttribute("aria-selected", "true");
  const panel = screen.getByRole("tabpanel");
  expect(panel).toHaveAccessibleName("Animated reels");
  expect(panel).toHaveTextContent(/15–30 second cartoon/);
});

test("clicking a service swaps the panel", async () => {
  render(<Services />);
  await userEvent.click(screen.getByRole("tab", { name: "Websites" }));
  expect(screen.getByRole("tab", { name: "Websites" })).toHaveAttribute("aria-selected", "true");
  expect(screen.getByRole("tab", { name: "Animated reels" })).toHaveAttribute("aria-selected", "false");
  expect(screen.getByRole("tabpanel")).toHaveTextContent(/fast site that works on phones/);
});

test("hovering a service previews it too", async () => {
  render(<Services />);
  await userEvent.hover(screen.getByRole("tab", { name: "Social media design" }));
  expect(screen.getByRole("tabpanel")).toHaveTextContent(/pubmats and ads/);
});

test("arrow keys move between services", async () => {
  render(<Services />);
  screen.getByRole("tab", { name: "Animated reels" }).focus();
  await userEvent.keyboard("{ArrowDown}");
  expect(screen.getByRole("tab", { name: "Video editing" })).toHaveFocus();
  expect(screen.getByRole("tabpanel")).toHaveTextContent(/raw footage/);
  await userEvent.keyboard("{ArrowUp}{ArrowUp}");
  expect(screen.getByRole("tab", { name: "Websites" })).toHaveFocus();
  await userEvent.keyboard("{ArrowRight}");
  expect(screen.getByRole("tab", { name: "Animated reels" })).toHaveFocus();
  await userEvent.keyboard("{ArrowLeft}");
  expect(screen.getByRole("tab", { name: "Websites" })).toHaveFocus();
});

test("the animated sketch is decoration only", () => {
  const { container } = render(<Services />);
  expect(container.querySelector("[data-sketch]")).toHaveAttribute("aria-hidden", "true");
});

/** Pretends the browser matches exactly these media queries. */
function media(...matching: string[]) {
  vi.stubGlobal(
    "matchMedia",
    (query: string) => ({
      matches: matching.includes(query),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }),
  );
}

const TILT_MEDIA = ["(hover: hover) and (pointer: fine)", "(prefers-reduced-motion: no-preference)"];

/** A stage 200 wide and 100 tall at the top left corner, since jsdom has no layout. */
function sizeStage(stage: Element) {
  stage.getBoundingClientRect = () =>
    ({ left: 0, top: 0, right: 200, bottom: 100, width: 200, height: 100, x: 0, y: 0, toJSON() {} }) as DOMRect;
}

describe("the scanner is a 3D model", () => {
  afterEach(() => vi.unstubAllGlobals());

  test("the scanner sits inside a stage; the stage rises with the page, the scanner itself tilts", () => {
    const { container } = render(<Services />);
    const stage = container.querySelector(".scn-stage")!;
    const scanner = container.querySelector(".scn")!;
    expect(stage).not.toBeNull();
    expect(stage.contains(scanner)).toBe(true);
    expect(stage).toHaveClass("rise");
    expect(scanner).not.toHaveClass("rise");
  });

  test("with a mouse, the scanner turns toward the pointer, by at most 5 degrees", () => {
    media(...TILT_MEDIA);
    const { container } = render(<Services />);
    const stage = container.querySelector(".scn-stage")!;
    const scanner = container.querySelector(".scn") as HTMLElement;
    sizeStage(stage);
    fireEvent.pointerMove(stage, { clientX: 200, clientY: 50, pointerType: "mouse" });
    expect(scanner.style.getPropertyValue("--scn-ry")).toBe("5deg");
    expect(scanner.style.getPropertyValue("--scn-rx")).toBe("0deg");
    fireEvent.pointerMove(stage, { clientX: 100, clientY: 100, pointerType: "mouse" });
    expect(scanner.style.getPropertyValue("--scn-ry")).toBe("0deg");
    expect(scanner.style.getPropertyValue("--scn-rx")).toBe("-5deg");
    fireEvent.pointerMove(stage, { clientX: 0, clientY: 0, pointerType: "mouse" });
    expect(scanner.style.getPropertyValue("--scn-ry")).toBe("-5deg");
    expect(scanner.style.getPropertyValue("--scn-rx")).toBe("5deg");
  });

  test("it turns back flat when the pointer leaves", () => {
    media(...TILT_MEDIA);
    const { container } = render(<Services />);
    const stage = container.querySelector(".scn-stage")!;
    const scanner = container.querySelector(".scn") as HTMLElement;
    sizeStage(stage);
    fireEvent.pointerMove(stage, { clientX: 200, clientY: 0, pointerType: "mouse" });
    fireEvent.pointerLeave(stage, { pointerType: "mouse" });
    expect(scanner.style.getPropertyValue("--scn-ry")).toBe("0deg");
    expect(scanner.style.getPropertyValue("--scn-rx")).toBe("0deg");
  });

  test("it stays flat with a finger, without a fine pointer, and with reduced motion", () => {
    for (const matching of [["(prefers-reduced-motion: no-preference)"], ["(hover: hover) and (pointer: fine)"], []]) {
      media(...matching);
      const { container, unmount } = render(<Services />);
      const stage = container.querySelector(".scn-stage")!;
      const scanner = container.querySelector(".scn") as HTMLElement;
      sizeStage(stage);
      fireEvent.pointerMove(stage, { clientX: 200, clientY: 50, pointerType: "mouse" });
      expect(scanner.style.getPropertyValue("--scn-ry")).toBe("");
      unmount();
    }
    media(...TILT_MEDIA);
    const { container } = render(<Services />);
    const stage = container.querySelector(".scn-stage")!;
    sizeStage(stage);
    fireEvent.pointerMove(stage, { clientX: 200, clientY: 50, pointerType: "touch" });
    expect((container.querySelector(".scn") as HTMLElement).style.getPropertyValue("--scn-ry")).toBe("");
  });
});

describe("the Animated reels screen shows the Fresca Cola ad", () => {
  const play = vi.spyOn(HTMLMediaElement.prototype, "play");
  const pause = vi.spyOn(HTMLMediaElement.prototype, "pause");
  let paused = true;
  beforeEach(() => {
    paused = true;
    play.mockImplementation(function (this: HTMLMediaElement) {
      paused = false;
      return Promise.resolve();
    });
    pause.mockImplementation(() => {
      paused = true;
    });
    Object.defineProperty(HTMLMediaElement.prototype, "paused", { configurable: true, get: () => paused });
  });
  afterEach(() => {
    play.mockReset();
    pause.mockReset();
    vi.unstubAllGlobals();
  });

  test("the first key's screen is a silent looping video, and the phone sketch is gone", () => {
    const { container } = render(<Services />);
    const video = container.querySelector(".scn-screen video") as HTMLVideoElement;
    expect(video).not.toBeNull();
    expect(video.getAttribute("src")).toBe("/work/animation/fresca-cola-screen.mp4");
    expect(video.getAttribute("poster")).toBe("/work/animation/fresca-cola-ad.jpg");
    expect(video.muted).toBe(true);
    expect(video).toHaveAttribute("loop");
    expect(video).toHaveAttribute("playsinline");
    expect(video.getAttribute("preload")).toBe("none");
    expect(video.closest(".scn-video")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector(".sk-phone")).toBeNull();
    expect(container.querySelector(".scn-screen")).toHaveAttribute("data-video", "true");
  });

  test("its title and description are for screen readers only, and the other keys keep their text and sketch", async () => {
    const { container } = render(<Services />);
    const body = () => container.querySelector(".service-in") as HTMLElement;
    expect(body()).toHaveClass("sr-only");
    expect(screen.getByRole("tabpanel")).toHaveTextContent(/15–30 second cartoon/);
    await userEvent.click(screen.getByRole("tab", { name: "Websites" }));
    expect(body()).not.toHaveClass("sr-only");
    expect(container.querySelector(".scn-screen video")).toBeNull();
    expect(container.querySelector(".scn-screen")).not.toHaveAttribute("data-video");
    expect(container.querySelector(".sk-browser")).not.toBeNull();
  });

  test("it plays while the scanner is on screen with motion allowed, and pauses when it leaves", () => {
    let report: (visible: boolean) => void = () => {};
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(cb: (entries: { isIntersecting: boolean }[]) => void) {
          report = (visible) => cb([{ isIntersecting: visible }]);
        }
        observe() {}
        disconnect() {}
      },
    );
    media("(prefers-reduced-motion: no-preference)");
    render(<Services />);
    expect(play).toHaveBeenCalledTimes(1);
    act(() => report(false));
    expect(pause).toHaveBeenCalledTimes(1);
    act(() => report(true));
    expect(play).toHaveBeenCalledTimes(2);
  });

  test("it stays on its poster with reduced motion or saved data", () => {
    media();
    render(<Services />);
    cleanup();
    media("(prefers-reduced-motion: no-preference)");
    vi.stubGlobal("navigator", { ...navigator, connection: { saveData: true } });
    render(<Services />);
    expect(play).not.toHaveBeenCalled();
  });

  test("the files exist and the screen copy is small", () => {
    const animation = SITE.services.items.find((item) => item.track === "animation")!;
    expect(animation.screen).toBeDefined();
    for (const [file, max] of [[animation.screen!.video, 5], [animation.screen!.poster, 1]] as const) {
      const size = statSync(join(process.cwd(), "public", file)).size;
      expect(size, file).toBeGreaterThan(1000);
      expect(size, file).toBeLessThan(max * 1024 * 1024);
    }
    expect(SITE.services.items.filter((item) => item.screen)).toHaveLength(1);
  });
});
