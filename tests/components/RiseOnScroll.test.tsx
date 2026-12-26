import { act, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Home from "@/app/page";
import { RiseOnScroll } from "@/components/RiseOnScroll";

/** A stand-in for the browser's observer: the test decides what has scrolled into view. */
class FakeObserver {
  static all: FakeObserver[] = [];
  watched = new Set<Element>();
  disconnected = false;

  constructor(
    private callback: IntersectionObserverCallback,
    readonly options?: IntersectionObserverInit,
  ) {
    FakeObserver.all.push(this);
  }
  observe(el: Element) {
    this.watched.add(el);
  }
  unobserve(el: Element) {
    this.watched.delete(el);
  }
  disconnect() {
    this.disconnected = true;
    this.watched.clear();
  }
  scroll(target: Element, isIntersecting = true) {
    act(() => {
      this.callback(
        [{ target, isIntersecting } as IntersectionObserverEntry],
        this as unknown as IntersectionObserver,
      );
    });
  }
}

let reducedMotion = false;

beforeEach(() => {
  reducedMotion = false;
  FakeObserver.all = [];
  vi.stubGlobal("IntersectionObserver", FakeObserver);
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: reducedMotion && query === "(prefers-reduced-motion: reduce)",
  }));
  vi.stubGlobal("innerHeight", 1000);
  // jsdom has no layout: each block says where its top is, anything unmarked is far down the page.
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    return { top: Number(this.getAttribute("data-top") ?? 5000) } as DOMRect;
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function Blocks({ rising = true }: { rising?: boolean }) {
  return (
    <>
      {["-400", "100", "849", "850", "2000"].map((top) => (
        <div key={top} className="rise" data-top={top}>
          <span>inside</span>
        </div>
      ))}
      {rising && <RiseOnScroll />}
    </>
  );
}

function setup() {
  const view = render(<Blocks />);
  const block = (top: string) => view.container.querySelector<HTMLElement>(`[data-top="${top}"]`)!;
  return { ...view, block, observer: FakeObserver.all[0] };
}

const classes = (el: Element) => Array.from(el.classList).join(" ");

describe("RiseOnScroll", () => {
  it("hides and watches only the blocks below the fold", () => {
    const { block, observer } = setup();
    for (const top of ["-400", "100", "849"]) expect(classes(block(top)), top).toBe("rise");
    for (const top of ["850", "2000"]) expect(classes(block(top)), top).toBe("rise rise-hidden");
    expect([...observer.watched]).toEqual([block("850"), block("2000")]);
    expect(observer.options).toEqual({ rootMargin: "0px 0px -15% 0px", threshold: 0 });
  });

  it("reveals a block when it scrolls into view, once", () => {
    const { block, observer } = setup();
    observer.scroll(block("850"), false);
    expect(block("850")).not.toHaveClass("rise-in");
    observer.scroll(block("850"));
    expect(block("850")).toHaveClass("rise-hidden", "rise-in");
    expect(observer.watched.has(block("850"))).toBe(false);
    expect(block("2000")).not.toHaveClass("rise-in");
  });

  it("drops both classes after the block's own transition, not a child's", () => {
    const { block, observer } = setup();
    const el = block("850");
    observer.scroll(el);
    act(() => {
      fireEvent.transitionEnd(el.firstElementChild!);
    });
    expect(el).toHaveClass("rise-hidden", "rise-in");
    act(() => {
      fireEvent.transitionEnd(el);
    });
    expect(classes(el)).toBe("rise");
  });

  it("does nothing with reduced motion", () => {
    reducedMotion = true;
    const { container } = render(<Blocks />);
    expect(container.querySelector(".rise-hidden")).toBeNull();
    expect(FakeObserver.all).toHaveLength(0);
  });

  it("does nothing without IntersectionObserver", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    const { container } = render(<Blocks />);
    expect(container.querySelector(".rise-hidden")).toBeNull();
  });

  it("stops watching and shows everything when it goes away", () => {
    const { block, observer, rerender } = setup();
    observer.scroll(block("850"));
    rerender(<Blocks rising={false} />);
    expect(observer.disconnected).toBe(true);
    expect(classes(block("850"))).toBe("rise");
    expect(classes(block("2000"))).toBe("rise");
  });

  it("is mounted once on the home page", () => {
    const { container } = render(<Home />);
    // The scanner and the demo reel have their own observers (they only pause a clip); the rise one has a margin.
    expect(FakeObserver.all.filter((o) => o.options?.rootMargin)).toHaveLength(1);
    const blocks = container.querySelectorAll(".rise");
    expect(blocks.length).toBeGreaterThan(0);
    expect(container.querySelectorAll(".rise.rise-hidden")).toHaveLength(blocks.length);
  });
});
