import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { SandReveal } from "@/components/SandReveal";
import { SelectedWork } from "@/components/SelectedWork";
import { startSandScroll } from "@/lib/sandScroll";

vi.mock("@/lib/sandScroll", () => ({ startSandScroll: vi.fn() }));

const handle = { stop: vi.fn() };
const start = vi.mocked(startSandScroll);

/** Pretends the browser matches exactly these media queries. */
function media(...matching: string[]) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: matching.includes(query),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

const DESKTOP = "(min-width: 1024px) and (hover: hover) and (pointer: fine)";
const MOTION = "(prefers-reduced-motion: no-preference)";

function page() {
  return render(
    <section id="x">
      <SandReveal />
      <div className="rise">heading</div>
      <ul>
        <li className="rise">one</li>
        <li className="rise rise-late">two</li>
      </ul>
    </section>,
  );
}

beforeEach(() => {
  start.mockReset();
  start.mockReturnValue(handle);
  handle.stop.mockReset();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("is a decoration: aria-hidden, never catches a click, under the header, not printed or in forced colours", () => {
  media(DESKTOP, MOTION);
  const { container } = page();
  const canvas = container.querySelector("canvas")!;
  expect(canvas).toHaveAttribute("aria-hidden", "true");
  expect(canvas).toHaveClass("pointer-events-none", "fixed", "z-30", "print:hidden", "forced-colors:hidden");
});

test("on a desktop with motion it starts on every rise block of its section and takes over from the soft rise", () => {
  media(DESKTOP, MOTION);
  const { container } = page();
  expect(start).toHaveBeenCalledTimes(1);
  const [canvas, blocks, options] = start.mock.calls[0];
  expect(canvas).toBe(container.querySelector("canvas"));
  expect(blocks.map((b) => b.textContent)).toEqual(["heading", "one", "two"]);
  expect(options?.watch).toBe(container.querySelector("section"));
  expect(container.querySelectorAll(".rise, .rise-late")).toHaveLength(0);
  expect(canvas).toHaveAttribute("data-on", "true");
});

test("does nothing on a phone, tablet or touch screen, and the soft rise stays", () => {
  media(MOTION);
  const { container } = page();
  expect(start).not.toHaveBeenCalled();
  expect(container.querySelectorAll(".rise")).toHaveLength(3);
  expect(container.querySelector("canvas")).not.toHaveAttribute("data-on");
});

test("does nothing with reduced motion", () => {
  media(DESKTOP);
  page();
  expect(start).not.toHaveBeenCalled();
});

test("does nothing when the visitor saves data", () => {
  media(DESKTOP, MOTION, "(prefers-reduced-data: reduce)");
  page();
  expect(start).not.toHaveBeenCalled();
});

test("does nothing in forced colours", () => {
  media(DESKTOP, MOTION, "(forced-colors: active)");
  page();
  expect(start).not.toHaveBeenCalled();
});

test("does nothing where matchMedia does not exist", () => {
  page();
  expect(start).not.toHaveBeenCalled();
});

test("stops when it is taken off the page", () => {
  media(DESKTOP, MOTION);
  const { unmount, container } = page();
  const canvas = container.querySelector("canvas")!;
  unmount();
  expect(handle.stop).toHaveBeenCalledTimes(1);
  expect(canvas).not.toHaveAttribute("data-on");
});

test("Selected work carries it inside its own section", () => {
  const { container } = render(<SelectedWork />);
  const canvas = container.querySelector("canvas");
  expect(canvas).not.toBeNull();
  expect(container.querySelector("section#selected-work")!.contains(canvas)).toBe(true);
});
