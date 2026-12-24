import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { BackgroundSwitch } from "@/components/BackgroundSwitch";
import { SiteFooter } from "@/components/SiteFooter";

const MOTION = "(prefers-reduced-motion: no-preference)";

function media(...matching: string[]) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: matching.includes(query),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

beforeEach(() => localStorage.clear());

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("is not shown when the background cannot be drawn (reduced motion)", () => {
  media();
  render(<BackgroundSwitch />);
  expect(screen.queryByRole("switch")).toBeNull();
});

test("is not shown when the visitor is saving data", () => {
  media(MOTION);
  vi.stubGlobal("navigator", { ...navigator, connection: { saveData: true } });
  render(<BackgroundSwitch />);
  expect(screen.queryByRole("switch")).toBeNull();
});

test("is an on/off switch named Moving background, on by default", () => {
  media(MOTION);
  render(<BackgroundSwitch />);
  const toggle = screen.getByRole("switch", { name: "Moving background" });
  expect(toggle).toHaveAttribute("aria-checked", "true");
});

test("turning it off is remembered; turning it on forgets it again", async () => {
  media(MOTION);
  const user = userEvent.setup();
  render(<BackgroundSwitch />);
  const toggle = screen.getByRole("switch", { name: "Moving background" });
  await user.click(toggle);
  expect(toggle).toHaveAttribute("aria-checked", "false");
  expect(localStorage.getItem("particle-drift")).toBe("off");
  await user.click(toggle);
  expect(toggle).toHaveAttribute("aria-checked", "true");
  expect(localStorage.getItem("particle-drift")).toBeNull();
});

test("starts off when the visitor turned it off before", () => {
  media(MOTION);
  localStorage.setItem("particle-drift", "off");
  render(<BackgroundSwitch />);
  expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "false");
});

test("works with the keyboard", async () => {
  media(MOTION);
  const user = userEvent.setup();
  render(<BackgroundSwitch />);
  await user.tab();
  expect(screen.getByRole("switch")).toHaveFocus();
  await user.keyboard(" ");
  expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "false");
});

test("lives in the footer", () => {
  media(MOTION);
  render(<SiteFooter email="hello@example.com" />);
  expect(screen.getByRole("contentinfo")).toContainElement(screen.getByRole("switch", { name: "Moving background" }));
});
