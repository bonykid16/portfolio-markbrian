import { act, render, screen } from "@testing-library/react";
import { vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { Services } from "@/components/Services";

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
