import { act, render, screen } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { GlideIn } from "@/components/GlideIn";

let trigger: (visible: boolean) => void = () => {};
const disconnect = vi.fn();

function stubObserver() {
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(cb: IntersectionObserverCallback) {
        trigger = (visible) =>
          cb([{ isIntersecting: visible } as IntersectionObserverEntry], this as unknown as IntersectionObserver);
      }
      observe() {}
      disconnect = disconnect;
    },
  );
}

afterEach(() => vi.unstubAllGlobals());

test("waits off-screen, then glides in once it scrolls into view", () => {
  stubObserver();
  render(
    <ul>
      <GlideIn side="left">Card</GlideIn>
    </ul>,
  );
  const item = screen.getByRole("listitem");
  expect(item).toHaveAttribute("data-reveal", "hidden");
  act(() => trigger(true));
  expect(item).toHaveAttribute("data-reveal", "visible");
  expect(disconnect).toHaveBeenCalled();
});

test("the card is on the page before any glide, so it shows without scripts", () => {
  stubObserver();
  render(
    <ul>
      <GlideIn side="right">Card</GlideIn>
    </ul>,
  );
  expect(screen.getByRole("listitem")).toHaveTextContent("Card");
});
