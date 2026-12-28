import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { PhaseNav } from "@/components/PhaseNav";

afterEach(() => vi.restoreAllMocks());

const marked = () => document.querySelector("nav [aria-current]")?.textContent ?? null;

test("the last phase is marked at the end of the page, even when it is too short to reach the reading line", () => {
  vi.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(5000);
  render(<PhaseNav />);
  expect(screen.getByRole("navigation", { name: "Phases" })).toBeInTheDocument();
  expect(marked()).toBeNull();

  const scrollTo = (y: number) => {
    vi.spyOn(window, "scrollY", "get").mockReturnValue(y);
    fireEvent.scroll(window);
  };
  scrollTo(5000 - window.innerHeight);
  expect(marked()).toBe("7. Maintain");
  scrollTo(1000);
  expect(marked()).toBeNull();
});
